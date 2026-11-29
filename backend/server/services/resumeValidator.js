import { resumeValidationConfig } from '../config/resumeValidation.js';

const sectionPatterns = {
  education: /\b(?:education|academic background|academic qualifications|qualifications)\b/i,
  skills: /\b(?:skills|technical skills|core competencies|areas of expertise)\b/i,
  experience: /\b(?:work experience|professional experience|employment history|experience|internships?|work history)\b/i,
  projects: /\b(?:projects|selected projects|academic projects|personal projects)\b/i,
  summary: /\b(?:career objective|professional summary|summary|objective|profile)\b/i,
  certifications: /\b(?:certifications?|achievements?|training|languages|publications)\b/i,
  resumeIndicator: /^\s*(?:curriculum vitae|curriculum vit[aæ]e|resume|résumé|cv)\s*$/im,
};

const contactPatterns = {
  email: /\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/i,
  phone: /(?:^|\D)(?:\+?\d{1,3}[\s.-]?)?(?:\(?\d{2,4}\)?[\s.-]?)?\d{3,4}[\s.-]?\d{3,4}(?:\D|$)/,
  linkedin: /\b(?:https?:\/\/)?(?:www\.)?linkedin\.com\/(?:in|pub)\/[A-Z0-9_%./-]+/i,
  github: /\b(?:https?:\/\/)?(?:www\.)?github\.com\/[A-Z0-9_-]+/i,
  portfolio: /\b(?:portfolio|personal website|https?:\/\/[A-Z0-9.-]+\.[A-Z]{2,}(?:\/[^\s]*)?)/i,
};

const resumeIndicators = {
  education: /\b(?:education|university|college|b\.?\s?tech|bachelor(?:'s)?|degree|academic background)\b/i,
  skills: /\b(?:skills?|technical skills|competencies|proficiencies)\b/i,
  experience: /\b(?:experience|employment|work history|internships?|work)\b/i,
  projects: /\bprojects?\b/i,
  summary: /\b(?:summary|objective|profile|career objective)\b/i,
  certifications: /\bcertifications?|achievements?|training\b/i,
  email: /(?:\bemail\b|@)/i,
  phone: contactPatterns.phone,
  linkedin: contactPatterns.linkedin,
  github: contactPatterns.github,
};

const countWords = (text) => text.match(/[\p{L}\p{N}][\p{L}\p{N}'’+#.-]*/gu)?.length || 0;

export function validateResumeText(text = '') {
  const content = String(text || '')
    .replace(/\0/g, '')
    .replace(/\u00a0/g, ' ')
    .replace(/[\u200B-\u200D\uFEFF]/g, '')
    .replace(/\r\n?/g, '\n')
    .replace(/[ \t]+/g, ' ');
  const normalized = content.trim();
  const wordCount = countWords(normalized);
  const detectedSections = [];
  const signals = {};
  const weights = resumeValidationConfig.sectionWeights;
  let score = 0;
  const matchedKeywords = Object.entries(resumeIndicators)
    .filter(([, pattern]) => pattern.test(normalized))
    .map(([keyword]) => keyword);

  const email = contactPatterns.email.test(normalized);
  const phone = contactPatterns.phone.test(normalized);
  const contactScore = (email ? 10 : 0) + (phone ? 5 : 0);
  signals.contact = { email, phone };
  score += contactScore;
  if (contactScore) detectedSections.push('Contact');

  for (const [key, pattern] of Object.entries(sectionPatterns)) {
    const found = pattern.test(content);
    signals[key] = found;
    if (found) {
      score += weights[key];
      if (key === 'resumeIndicator') detectedSections.push('Resume/CV');
      else detectedSections.push(key[0].toUpperCase() + key.slice(1));
    }
  }

  const links = ['linkedin', 'github', 'portfolio'].filter((key) => contactPatterns[key].test(normalized));
  signals.professionalLinks = links;
  if (links.length) {
    score += Math.min(weights.professionalLinks, Math.ceil(weights.professionalLinks * links.length / 2));
    detectedSections.push('Professional Links');
  }

  const professionalWording = /\b(?:managed|developed|designed|created|led|coordinated|analyzed|implemented|improved|supported|delivered|researched|taught|treated|operated|achieved|responsible for|proficient in|experienced with)\b/i.test(normalized);
  const bulletLines = content.split('\n').filter((line) => /^\s*(?:[-*•▪]|\d+[.)])\s+\S/.test(line)).length;
  const structuredLines = content.split('\n').filter((line) => line.trim().length > 2).length;
  signals.professionalWording = professionalWording;
  signals.bulletLines = bulletLines;

  if (professionalWording) score += 5;
  if (bulletLines >= 2) score += 5;
  if (wordCount < resumeValidationConfig.minimumWordCount) score -= 20;
  else if (wordCount > resumeValidationConfig.maximumWordCount) score -= 10;
  if (structuredLines < 4) score -= 10;

  const documentHeading = content
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .slice(0, 3)
    .join('\n');
  const invalidDocumentMatch = resumeValidationConfig.invalidDocumentPatterns
    .find(({ pattern }) => pattern.test(documentHeading));
  if (invalidDocumentMatch) {
    score -= 35;
    signals.nonResumeDocument = true;
    detectedSections.push(invalidDocumentMatch.label);
  } else {
    signals.nonResumeDocument = false;
  }

  signals.matchedKeywords = matchedKeywords;
  const hasEnoughIndicators = matchedKeywords.length >= resumeValidationConfig.minimumDetectedSections;
  const hasSufficientReadableText = wordCount >= resumeValidationConfig.minimumWordCount;
  const clearlyNonResume = Boolean(invalidDocumentMatch) && (!signals.resumeIndicator || wordCount < 180);
  const meetsStructuralChecks = normalized.length > 0 && (hasEnoughIndicators || hasSufficientReadableText);
  const rawScore = Math.max(0, Math.min(100, score));
  const validationScore = clearlyNonResume
    ? Math.min(resumeValidationConfig.thresholds.possible - 1, rawScore)
    : !meetsStructuralChecks && rawScore >= resumeValidationConfig.thresholds.valid
      ? resumeValidationConfig.thresholds.valid - 1
      : rawScore;
  const valid = meetsStructuralChecks && !clearlyNonResume;
  const status = valid
    ? 'VALID_RESUME'
    : validationScore >= resumeValidationConfig.thresholds.possible
      ? 'POSSIBLE_RESUME'
      : 'NOT_A_RESUME';

  return {
    isResume: valid,
    status,
    confidence: Number((valid ? validationScore / 100 : Math.max(0.5, 1 - validationScore / 100)).toFixed(2)),
    validationScore,
    detectedSections: [...new Set(detectedSections)],
    matchedKeywords,
    signals,
    wordCount,
  };
}
