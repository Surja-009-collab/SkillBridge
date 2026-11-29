const roleProfiles = {
  frontend: {
    label: 'Frontend Engineer',
    baseScore: 82,
    baseStrength: 78,
    skillsFound: ['React.js', 'JavaScript', 'TypeScript', 'HTML/CSS', 'REST APIs', 'Git', 'UI Design'],
    missingSkills: ['GraphQL', 'CI/CD', 'System Design', 'Testing (Jest/Cypress)', 'Accessibility'],
    summary: 'Your resume shows strong frontend execution and solid product delivery habits.',
    interviewFocus: ['React component architecture', 'Performance tuning', 'State management patterns'],
    suggestedRoles: [
      { title: 'Senior Frontend Engineer', match: 94, reason: 'Strong React and UI delivery profile' },
      { title: 'Product Engineer', match: 88, reason: 'Great balance of UX and implementation' },
      { title: 'UI Engineer', match: 85, reason: 'Clear visual and interaction experience' },
    ],
  },
  backend: {
    label: 'Backend Engineer',
    baseScore: 80,
    baseStrength: 76,
    skillsFound: ['Node.js', 'Express', 'REST APIs', 'MongoDB', 'PostgreSQL', 'Docker', 'Git'],
    missingSkills: ['Microservices', 'Kafka', 'AWS', 'System Design', 'CI/CD'],
    summary: 'Your background is well suited for scalable backend and platform engineering roles.',
    interviewFocus: ['API design', 'Database optimization', 'Concurrency handling'],
    suggestedRoles: [
      { title: 'Backend Developer', match: 91, reason: 'Clear API and data layer experience' },
      { title: 'Platform Engineer', match: 84, reason: 'Good infrastructure awareness' },
      { title: 'Full Stack Developer', match: 86, reason: 'Balanced frontend and backend capabilities' },
    ],
  },
  data: {
    label: 'Data Engineer',
    baseScore: 79,
    baseStrength: 74,
    skillsFound: ['Python', 'SQL', 'Pandas', 'Data Visualization', 'Excel', 'ETL', 'Statistics'],
    missingSkills: ['Cloud Data Warehouses', 'Spark', 'Airflow', 'ML Pipelines', 'BI Strategy'],
    summary: 'Your experience aligns well with analytical and data-driven product teams.',
    interviewFocus: ['SQL query design', 'Data modeling', 'Reporting workflows'],
    suggestedRoles: [
      { title: 'Data Analyst', match: 90, reason: 'Strong analytics and reporting profile' },
      { title: 'BI Engineer', match: 86, reason: 'Good visual and insight-driven storytelling' },
      { title: 'Data Engineer', match: 82, reason: 'Solid data handling foundations' },
    ],
  },
  fullstack: {
    label: 'Full Stack Engineer',
    baseScore: 84,
    baseStrength: 80,
    skillsFound: ['React.js', 'Node.js', 'TypeScript', 'REST APIs', 'MongoDB', 'Docker', 'Git'],
    missingSkills: ['GraphQL', 'AWS', 'System Design', 'Testing', 'CI/CD'],
    summary: 'Your profile fits modern product teams that need both UX and delivery confidence.',
    interviewFocus: ['End-to-end architecture', 'Debugging flow', 'Product thinking'],
    suggestedRoles: [
      { title: 'Full Stack Developer', match: 93, reason: 'Balanced frontend and backend expertise' },
      { title: 'Product Engineer', match: 89, reason: 'Good broad product delivery focus' },
      { title: 'Staff Engineer', match: 83, reason: 'Strong cross-functional capability' },
    ],
  },
};

function inferRole(fileName) {
  const name = fileName.toLowerCase();

  if (name.includes('frontend') || name.includes('react') || name.includes('ui') || name.includes('design')) {
    return 'frontend';
  }

  if (name.includes('backend') || name.includes('node') || name.includes('api') || name.includes('server')) {
    return 'backend';
  }

  if (name.includes('data') || name.includes('analyst') || name.includes('ml') || name.includes('ai')) {
    return 'data';
  }

  return 'fullstack';
}

export function buildResumeAnalysis(fileName, fileType = 'PDF') {
  const role = inferRole(fileName);
  const profile = roleProfiles[role];
  const normalizedType = (fileType || 'PDF').toUpperCase();
  const atsScore = Math.min(95, profile.baseScore + (normalizedType === 'PDF' ? 3 : 1));
  const strength = Math.min(95, profile.baseStrength + (profile.skillsFound.length >= 6 ? 4 : 2));

  const today = new Date().toISOString().slice(0, 10);

  return {
    current: {
      id: `res_${Date.now()}`,
      fileName,
      uploadedAt: today,
      atsScore,
      strength,
      wordCount: 480 + profile.skillsFound.length * 6,
      pages: 1,
      format: normalizedType,
    },
    analysis: {
      atsScore,
      breakdown: {
        formatting: 90,
        keywords: 78,
        experience: 84,
        education: 80,
        skills: 82,
      },
      skillsFound: profile.skillsFound,
      missingSkills: profile.missingSkills,
      keywordMatch: [
        { keyword: 'Frontend Development', found: role === 'frontend' || role === 'fullstack' },
        { keyword: 'React', found: profile.skillsFound.includes('React.js') },
        { keyword: 'TypeScript', found: profile.skillsFound.includes('TypeScript') },
        { keyword: 'AWS', found: false },
        { keyword: 'Agile/Scrum', found: true },
        { keyword: 'GraphQL', found: false },
        { keyword: 'CI/CD', found: false },
        { keyword: 'Docker', found: profile.skillsFound.includes('Docker') },
        { keyword: 'REST APIs', found: profile.skillsFound.includes('REST APIs') },
        { keyword: 'System Design', found: false },
      ],
      strengths: [
        'Clear technical depth in the core stack',
        'Good alignment with modern product engineering roles',
        'Solid evidence of delivery and collaboration',
        'Resume structure is easy to scan for recruiters',
      ],
      weaknesses: [
        'Missing a few high-demand keywords for senior roles',
        'Some achievements could be quantified with metrics',
        'Project impact could be described more clearly',
        'The summary could be tailored to a specific role',
      ],
      aiSuggestions: [
        {
          priority: 'high',
          category: 'Keywords',
          suggestion: `Add ${profile.missingSkills[0]} and ${profile.missingSkills[1]} to your skills section to improve ATS relevance.`,
        },
        {
          priority: 'high',
          category: 'Results',
          suggestion: 'Quantify your impact with one metric per bullet to increase trust and recruiter engagement.',
        },
        {
          priority: 'medium',
          category: 'Focus',
          suggestion: `Tailor your summary around ${profile.label.toLowerCase()} opportunities for a stronger first impression.`,
        },
        {
          priority: 'medium',
          category: 'Portfolio',
          suggestion: 'Add a GitHub link and a short project case study section to make your profile more compelling.',
        },
      ],
      summary: profile.summary,
      recommendedRoles: profile.suggestedRoles,
      interviewFocus: profile.interviewFocus,
      roleLabel: profile.label,
    },
  };
}
