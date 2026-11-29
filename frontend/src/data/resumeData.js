export const resumeData = {
  current: {
    id: 'res_001',
    fileName: 'Alex_Johnson_Resume_2024.pdf',
    uploadedAt: '2024-07-10',
    atsScore: 82,
    strength: 76,
    wordCount: 487,
    pages: 1,
    format: 'PDF',
  },
  analysis: {
    atsScore: 82,
    breakdown: {
      formatting: 90,
      keywords: 78,
      experience: 85,
      education: 80,
      skills: 75,
    },
    radarData: [
      { subject: 'Formatting', A: 90, fullMark: 100 },
      { subject: 'Keywords', A: 78, fullMark: 100 },
      { subject: 'Experience', A: 85, fullMark: 100 },
      { subject: 'Education', A: 80, fullMark: 100 },
      { subject: 'Skills', A: 75, fullMark: 100 },
      { subject: 'Clarity', A: 88, fullMark: 100 },
    ],
    skillsFound: [
      'React.js', 'JavaScript', 'TypeScript', 'Node.js', 'HTML/CSS',
      'REST APIs', 'Git', 'MongoDB', 'PostgreSQL', 'Docker',
    ],
    missingSkills: [
      'GraphQL', 'Kubernetes', 'Redis', 'AWS Lambda', 'CI/CD',
      'System Design', 'Microservices', 'Testing (Jest/Cypress)',
    ],
    keywordMatch: [
      { keyword: 'Frontend Development', found: true },
      { keyword: 'React', found: true },
      { keyword: 'TypeScript', found: true },
      { keyword: 'AWS', found: false },
      { keyword: 'Agile/Scrum', found: true },
      { keyword: 'GraphQL', found: false },
      { keyword: 'CI/CD', found: false },
      { keyword: 'Docker', found: true },
      { keyword: 'REST APIs', found: true },
      { keyword: 'System Design', found: false },
    ],
    strengths: [
      'Clear professional summary with quantifiable achievements',
      'Good use of action verbs throughout experience section',
      'Strong technical skills section with relevant technologies',
      'Consistent formatting and easy-to-read layout',
      'Education section properly highlighted',
    ],
    weaknesses: [
      'Missing key industry keywords (GraphQL, Kubernetes)',
      'Work experience lacks specific metrics in some bullets',
      'No certifications or professional development listed',
      'GitHub/portfolio links not included',
      'Summary could be more targeted to specific role',
    ],
    aiSuggestions: [
      {
        priority: 'high',
        category: 'Keywords',
        suggestion: 'Add GraphQL and Kubernetes to your skills section — these appear in 70% of senior engineer job descriptions.',
      },
      {
        priority: 'high',
        category: 'Metrics',
        suggestion: 'Quantify your impact: "Reduced load time by 40%" is more compelling than "Improved performance".',
      },
      {
        priority: 'medium',
        category: 'Links',
        suggestion: 'Add GitHub profile and portfolio website links to your header section.',
      },
      {
        priority: 'medium',
        category: 'Summary',
        suggestion: 'Tailor your professional summary to specifically mention the type of role and company size you target.',
      },
      {
        priority: 'low',
        category: 'Certifications',
        suggestion: 'Consider adding AWS or GCP certifications to boost credibility for cloud-native roles.',
      },
    ],
  },
};

export const resumeHistory = [
  { id: 'res_001', fileName: 'Alex_Johnson_Resume_2024_v3.pdf', atsScore: 82, uploadedAt: '2024-07-10', status: 'analyzed' },
  { id: 'res_002', fileName: 'Alex_Johnson_Resume_2024_v2.pdf', atsScore: 74, uploadedAt: '2024-06-15', status: 'analyzed' },
  { id: 'res_003', fileName: 'Alex_Johnson_Resume_2024_v1.pdf', atsScore: 65, uploadedAt: '2024-05-20', status: 'analyzed' },
  { id: 'res_004', fileName: 'Alex_Johnson_Resume_2023.pdf', atsScore: 58, uploadedAt: '2023-12-01', status: 'analyzed' },
];
