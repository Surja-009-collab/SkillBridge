export const resumeAnalyzerData = {
  fileName: 'Alex_Johnson_Resume.pdf',
  fileType: 'PDF',
  uploadProgress: 100,
  atsScore: 83,
  resumeStrength: 78,
  skillsFound: ['React.js', 'JavaScript', 'TypeScript', 'Node.js', 'HTML/CSS', 'REST APIs', 'Git'],
  missingSkills: ['GraphQL', 'AWS', 'CI/CD', 'System Design', 'Testing'],
  strengths: [
    'Clear and modern technical stack overview',
    'Strong use of action verbs and measurable impact',
    'Readable structure and polished formatting',
  ],
  weaknesses: [
    'Missing some high-demand keywords for ATS optimization',
    'Could include more measurable outcomes',
    'Some sections need stronger role-specific tailoring',
  ],
  keywordMatch: [
    { keyword: 'React', match: 90 },
    { keyword: 'TypeScript', match: 88 },
    { keyword: 'Node.js', match: 82 },
    { keyword: 'AWS', match: 35 },
    { keyword: 'CI/CD', match: 25 },
  ],
  aiSuggestions: [
    { category: 'Keywords', suggestion: 'Add GraphQL, AWS, and CI/CD to improve ATS visibility.' },
    { category: 'Impact', suggestion: 'Quantify achievements with metrics like reduced load time or increased conversion.' },
    { category: 'Tailoring', suggestion: 'Customize your summary for the specific role you are targeting.' },
  ],
  breakdown: [
    { name: 'Formatting', value: 90, color: '#6366f1' },
    { name: 'Keywords', value: 78, color: '#7c3aed' },
    { name: 'Experience', value: 84, color: '#10b981' },
    { name: 'Skills', value: 82, color: '#f59e0b' },
  ],
};
