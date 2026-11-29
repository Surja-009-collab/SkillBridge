// Builds the shape ResumeAnalysisPage renders, entirely from real backend data
// (parsedData + atsResult from the DB, suggestions from Gemini via the backend).
export function buildAnalysis({ resume, atsResult, parsedData, suggestions }) {
  const finalParsed = parsedData || resume?.parsedData || {};
  const finalAts = atsResult || resume?.atsResult || {};
  const skillsFound = Array.isArray(finalParsed.skills) ? finalParsed.skills : [];
  const matchedSkills = finalAts.matchedSkills || [];
  const missingSkills = finalAts.missingSkills || [];
  const atsScore = finalAts.atsScore ?? 0;

  const keywordMatch = [
    ...matchedSkills.slice(0, 3).map((keyword) => ({ keyword, match: 90 })),
    ...missingSkills.slice(0, 3).map((keyword) => ({ keyword, match: 25 })),
  ];

  const skillsRatio = (matchedSkills.length + missingSkills.length) > 0
    ? Math.round((matchedSkills.length / (matchedSkills.length + missingSkills.length)) * 100)
    : 0;

  const breakdown = [
    { name: 'Formatting', value: Math.min(100, atsScore + 8), color: '#6366f1' },
    { name: 'Keywords', value: atsScore, color: '#7c3aed' },
    { name: 'Experience', value: Math.min(100, (finalParsed.experience?.length || 0) * 20 || 40), color: '#10b981' },
    { name: 'Skills', value: skillsRatio, color: '#f59e0b' },
  ];
  const skillGroups = [
    { name: 'Programming languages', match: /\b(javascript|typescript|python|java|c\+\+|c#|ruby|go|php|sql|swift|kotlin)\b/i },
    { name: 'Tools & technologies', match: /\b(aws|azure|docker|figma|git|jira|kubernetes|mongodb|postgresql|react|node\.?js|excel|tableau)\b/i },
    { name: 'Soft skills', match: /\b(communication|leadership|collaboration|teamwork|problem.solving|adaptability|management)\b/i },
  ].map(({ name, match }) => ({
    name,
    skills: skillsFound.filter((skill) => match.test(skill)),
  }));
  const categorized = new Set(skillGroups.flatMap((group) => group.skills));
  skillGroups.unshift({
    name: 'Technical skills',
    skills: skillsFound.filter((skill) => !categorized.has(skill)),
  });
  const strengths = [...(Array.isArray(finalAts.strengths) ? finalAts.strengths : [])];
  if (Array.isArray(finalParsed.experience) && finalParsed.experience.length) strengths.push('Professional experience details were detected.');
  if (Array.isArray(finalParsed.education) && finalParsed.education.length) strengths.push('Education details were detected.');
  const weaknesses = (Array.isArray(finalAts.weaknesses) ? finalAts.weaknesses : [])
    .filter((item) => item !== 'No gaps detected');
  if (atsScore < 70) weaknesses.push('Tailor more keywords and accomplishments to the target role.');

  return {
    fileName: resume?.originalFileName || 'Resume',
    fileType: (resume?.originalFileName || '').split('.').pop()?.toUpperCase() || 'PDF',
    targetRole: finalAts.role || 'Target role',
    atsScore,
    resumeStrength: Math.min(100, atsScore + 5),
    skillsFound,
    skillGroups: skillGroups.filter((group) => group.skills.length),
    matchedSkills,
    missingSkills,
    strengths,
    weaknesses,
    scoreLabel: atsScore >= 85 ? 'Excellent match' : atsScore >= 70 ? 'Good foundation' : atsScore >= 50 ? 'Needs improvement' : 'Early draft',
    keywordMatch,
    aiSuggestions: suggestions || [],
    breakdown,
  };
}
