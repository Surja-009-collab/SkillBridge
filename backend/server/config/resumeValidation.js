export const resumeValidationConfig = {
  thresholds: {
    valid: 70,
    possible: 40,
  },
  minimumWordCount: 60,
  maximumWordCount: 12000,
  minimumDetectedSections: 4,
  sectionWeights: {
    contact: 15,
    education: 15,
    skills: 15,
    experience: 15,
    projects: 10,
    summary: 10,
    certifications: 5,
    resumeIndicator: 10,
    professionalLinks: 5,
  },
  invalidDocumentPatterns: [
    { label: 'Assignment', pattern: /\b(?:assignment|coursework|lab report|term paper)\b/i },
    { label: 'Project Report', pattern: /\bproject report\b/i },
    { label: 'Research Paper', pattern: /\b(?:research paper|journal paper)\b/i },
    { label: 'Marksheet', pattern: /\b(?:marksheet|mark sheet|transcript|statement of marks|academic record)\b/i },
    { label: 'Certificate', pattern: /\b(?:certificate of (?:completion|participation|achievement|training)|this is to certify that|certifies that)\b/i },
    { label: 'Question Paper', pattern: /\b(?:question paper|examination paper)\b/i },
    { label: 'Cover Letter', pattern: /\bcover letter\b/i },
  ],
};
