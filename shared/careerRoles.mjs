const role = (name, skills) => ({ name, skills });

export const careerRoles = [
  {
    category: 'Technology & IT',
    roles: [
      role('Frontend Developer', ['HTML', 'CSS', 'JavaScript', 'React', 'Accessibility', 'Git']),
      role('Backend Developer', ['APIs', 'Databases', 'Authentication', 'Security', 'Testing', 'Git']),
      role('Full Stack Developer', ['HTML', 'CSS', 'JavaScript', 'React', 'APIs', 'Databases']),
      role('Software Developer', ['Programming', 'Data Structures', 'Algorithms', 'Testing', 'Git', 'Problem Solving']),
      role('Data Analyst', ['Excel', 'SQL', 'Python', 'Data Cleaning', 'Data Visualization', 'Communication']),
      role('Data Scientist', ['Python', 'Statistics', 'Machine Learning', 'SQL', 'Data Visualization', 'Experimentation']),
      role('AI/ML Engineer', ['Python', 'Machine Learning', 'Deep Learning', 'Model Evaluation', 'Data Pipelines', 'MLOps']),
      role('Cybersecurity Analyst', ['Networking', 'Linux', 'Security', 'Risk Assessment', 'Incident Response', 'SIEM']),
      role('Cloud Engineer', ['Cloud Platforms', 'Linux', 'Networking', 'Infrastructure as Code', 'Security', 'Monitoring']),
      role('DevOps Engineer', ['Linux', 'CI/CD', 'Docker', 'Cloud Platforms', 'Infrastructure as Code', 'Monitoring']),
      role('Database Administrator', ['SQL', 'Database Design', 'Backups', 'Performance Tuning', 'Security', 'Disaster Recovery']),
      role('UI/UX Designer', ['User Research', 'Wireframing', 'Prototyping', 'Figma', 'Usability Testing', 'Accessibility']),
    ],
  },
  {
    category: 'Business & Management',
    roles: [
      role('Business Analyst', ['Requirements Analysis', 'Process Mapping', 'Excel', 'SQL', 'Stakeholder Communication', 'Reporting']),
      role('Product Manager', ['Product Strategy', 'Roadmapping', 'User Research', 'Prioritization', 'Analytics', 'Stakeholder Communication']),
      role('Project Manager', ['Project Planning', 'Scheduling', 'Risk Management', 'Budgeting', 'Agile', 'Communication']),
      role('Operations Manager', ['Process Improvement', 'Operations Planning', 'Data Analysis', 'Budgeting', 'Team Leadership', 'Reporting']),
      role('HR Manager', ['Recruitment', 'Employee Relations', 'HR Policies', 'Performance Management', 'HRIS', 'Communication']),
      role('Business Development Executive', ['Lead Generation', 'Market Research', 'Sales', 'Negotiation', 'CRM', 'Communication']),
      role('Sales Executive', ['Prospecting', 'Sales Presentations', 'Negotiation', 'CRM', 'Account Management', 'Communication']),
      role('Management Consultant', ['Business Analysis', 'Market Research', 'Financial Analysis', 'Problem Solving', 'Presentation', 'Client Communication']),
      role('Entrepreneur', ['Business Planning', 'Market Research', 'Budgeting', 'Sales', 'Product Development', 'Leadership']),
    ],
  },
  {
    category: 'Finance & Commerce',
    roles: [
      role('Accountant', ['Bookkeeping', 'Financial Statements', 'Reconciliation', 'Tax Compliance', 'Excel', 'Accounting Software']),
      role('Financial Analyst', ['Financial Modeling', 'Financial Statements', 'Valuation', 'Excel', 'Forecasting', 'Data Analysis']),
      role('Banking Professional', ['Financial Products', 'Customer Service', 'Credit Analysis', 'Compliance', 'Risk Assessment', 'Communication']),
      role('Investment Analyst', ['Valuation', 'Financial Modeling', 'Equity Research', 'Portfolio Analysis', 'Excel', 'Market Research']),
      role('Finance Manager', ['Financial Planning', 'Budgeting', 'Financial Reporting', 'Forecasting', 'Risk Management', 'Leadership']),
      role('Tax Consultant', ['Tax Compliance', 'Tax Research', 'Tax Returns', 'Accounting', 'Regulations', 'Client Communication']),
      role('Chartered Accountant', ['Accounting', 'Auditing', 'Tax Compliance', 'Financial Reporting', 'Regulatory Standards', 'Excel']),
    ],
  },
  {
    category: 'Marketing & Media',
    roles: [
      role('Digital Marketing Specialist', ['Digital Marketing', 'Campaign Management', 'SEO', 'Paid Advertising', 'Analytics', 'Content Strategy']),
      role('SEO Specialist', ['SEO', 'Keyword Research', 'Technical SEO', 'Content Optimization', 'Analytics', 'Link Building']),
      role('Social Media Manager', ['Social Media Strategy', 'Content Planning', 'Community Management', 'Copywriting', 'Analytics', 'Campaign Management']),
      role('Content Writer', ['Writing', 'Research', 'Editing', 'SEO', 'Content Strategy', 'Communication']),
      role('Copywriter', ['Copywriting', 'Audience Research', 'Brand Voice', 'Editing', 'Marketing', 'Persuasion']),
      role('Brand Manager', ['Brand Strategy', 'Market Research', 'Campaign Management', 'Positioning', 'Analytics', 'Communication']),
      role('Public Relations Specialist', ['Media Relations', 'Press Releases', 'Public Relations', 'Writing', 'Crisis Communication', 'Research']),
    ],
  },
  {
    category: 'Design & Creative',
    roles: [
      role('Graphic Designer', ['Graphic Design', 'Typography', 'Layout', 'Adobe Creative Suite', 'Branding', 'Visual Communication']),
      role('UI/UX Designer', ['User Research', 'Wireframing', 'Prototyping', 'Figma', 'Usability Testing', 'Accessibility']),
      role('Product Designer', ['Product Design', 'User Research', 'Prototyping', 'Figma', 'Design Systems', 'Usability Testing']),
      role('Video Editor', ['Video Editing', 'Storytelling', 'Adobe Premiere Pro', 'Audio Editing', 'Color Correction', 'File Management']),
      role('Animator', ['Animation', 'Storyboarding', 'Motion Design', 'Adobe After Effects', '3D Modeling', 'Visual Storytelling']),
      role('Photographer', ['Photography', 'Lighting', 'Composition', 'Photo Editing', 'Client Communication', 'File Management']),
      role('Creative Director', ['Creative Direction', 'Brand Strategy', 'Art Direction', 'Campaign Development', 'Team Leadership', 'Presentation']),
    ],
  },
  {
    category: 'Engineering',
    roles: [
      role('Mechanical Engineer', ['Mechanical Design', 'CAD', 'Thermodynamics', 'Materials Science', 'Manufacturing', 'Problem Solving']),
      role('Civil Engineer', ['Structural Design', 'AutoCAD', 'Construction Planning', 'Materials', 'Building Codes', 'Project Management']),
      role('Electrical Engineer', ['Circuit Design', 'Electrical Systems', 'Power Systems', 'MATLAB', 'Testing', 'Safety Standards']),
      role('Electronics Engineer', ['Circuit Design', 'PCB Design', 'Embedded Systems', 'Electronics Testing', 'Microcontrollers', 'Troubleshooting']),
      role('Chemical Engineer', ['Chemical Processes', 'Process Design', 'Thermodynamics', 'Process Safety', 'Quality Control', 'Data Analysis']),
      role('Automotive Engineer', ['Automotive Systems', 'Vehicle Design', 'CAD', 'Testing', 'Manufacturing', 'Safety Standards']),
      role('Environmental Engineer', ['Environmental Regulations', 'Environmental Impact Assessment', 'Water Treatment', 'Data Analysis', 'Sustainability', 'Technical Reporting']),
    ],
  },
  {
    category: 'Science & Research',
    roles: [
      role('Research Assistant', ['Literature Review', 'Research Methods', 'Data Collection', 'Data Analysis', 'Documentation', 'Communication']),
      role('Research Scientist', ['Research Design', 'Experimental Methods', 'Data Analysis', 'Scientific Writing', 'Statistics', 'Laboratory Safety']),
      role('Laboratory Technician', ['Laboratory Techniques', 'Sample Preparation', 'Equipment Calibration', 'Quality Control', 'Documentation', 'Laboratory Safety']),
      role('Biotech Professional', ['Biotechnology', 'Molecular Biology', 'Laboratory Techniques', 'Data Analysis', 'Quality Control', 'Regulatory Compliance']),
      role('Environmental Scientist', ['Environmental Sampling', 'Environmental Regulations', 'Data Analysis', 'GIS', 'Field Research', 'Technical Reporting']),
      role('Data Researcher', ['Research Methods', 'Data Collection', 'Data Cleaning', 'Statistics', 'Excel', 'Documentation']),
    ],
  },
  {
    category: 'Education',
    roles: [
      role('Teacher', ['Lesson Planning', 'Classroom Management', 'Curriculum Design', 'Assessment', 'Communication', 'Subject Knowledge']),
      role('Lecturer', ['Subject Expertise', 'Course Design', 'Lecturing', 'Assessment', 'Research', 'Student Support']),
      role('Academic Researcher', ['Research Design', 'Literature Review', 'Statistics', 'Academic Writing', 'Grant Writing', 'Presentation']),
      role('Education Coordinator', ['Program Coordination', 'Curriculum Support', 'Scheduling', 'Student Support', 'Reporting', 'Communication']),
      role('Instructional Designer', ['Instructional Design', 'Learning Management Systems', 'Curriculum Design', 'E-learning', 'Assessment', 'Accessibility']),
    ],
  },
  {
    category: 'Healthcare',
    roles: [
      role('Healthcare Administrator', ['Healthcare Operations', 'Healthcare Regulations', 'Scheduling', 'Budgeting', 'Health Information Systems', 'Communication']),
      role('Clinical Research Associate', ['Clinical Research', 'Clinical Trial Monitoring', 'Good Clinical Practice', 'Documentation', 'Regulatory Compliance', 'Communication']),
      role('Medical Researcher', ['Research Design', 'Clinical Research', 'Data Analysis', 'Scientific Writing', 'Ethics', 'Literature Review']),
      role('Pharmacist', ['Pharmacology', 'Medication Safety', 'Dispensing', 'Patient Counseling', 'Drug Interactions', 'Regulatory Compliance']),
      role('Healthcare Data Analyst', ['Healthcare Data', 'SQL', 'Statistics', 'Data Visualization', 'Health Information Systems', 'Privacy Regulations']),
    ],
  },
  {
    category: 'Other',
    roles: [
      role('Freelancer', ['Client Communication', 'Project Planning', 'Time Management', 'Service Delivery', 'Invoicing', 'Portfolio Development']),
      role('Consultant', ['Problem Solving', 'Research', 'Business Analysis', 'Presentation', 'Client Communication', 'Project Management']),
      role('Government/Public Sector', ['Policy Analysis', 'Public Administration', 'Research', 'Regulatory Compliance', 'Report Writing', 'Communication']),
      role('Entrepreneur', ['Business Planning', 'Market Research', 'Budgeting', 'Sales', 'Product Development', 'Leadership']),
      role('Other', ['Communication', 'Problem Solving', 'Research', 'Planning', 'Collaboration', 'Adaptability']),
    ],
  },
];

export const careerRoleNames = [...new Set(careerRoles.flatMap(({ roles }) => roles.map(({ name }) => name)))];

const categorySkillProfiles = new Map([
  ['Technology & IT', ['Problem Solving', 'Data Analysis', 'Communication', 'Project Management']],
  ['Business & Management', ['Business Analysis', 'Communication', 'Project Management', 'Data Analysis']],
  ['Finance & Commerce', ['Financial Analysis', 'Excel', 'Accounting', 'Data Analysis']],
  ['Marketing & Media', ['Marketing', 'Content Strategy', 'Campaign Management', 'Analytics']],
  ['Design & Creative', ['Design', 'Visual Communication', 'Adobe Creative Suite', 'Portfolio Development']],
  ['Engineering', ['Engineering Design', 'Problem Solving', 'Project Management', 'Safety Standards']],
  ['Science & Research', ['Research Methods', 'Data Analysis', 'Documentation', 'Statistics']],
  ['Education', ['Communication', 'Curriculum Design', 'Assessment', 'Student Support']],
  ['Healthcare', ['Healthcare Regulations', 'Patient Safety', 'Documentation', 'Communication']],
  ['Other', ['Communication', 'Problem Solving', 'Research', 'Project Management']],
]);

export function findCareerRole(name) {
  return careerRoles.flatMap(({ category, roles }) => roles.map((item) => ({ ...item, category })))
    .find((item) => item.name.toLocaleLowerCase() === String(name || '').trim().toLocaleLowerCase());
}

function inferRoleCategory(name) {
  if (['market', 'seo', 'brand', 'social media', 'content', 'public relation', 'advertis', 'copywrit'].some((term) => name.includes(term))) return 'Marketing & Media';
  if (['finance', 'financial', 'accountant', 'accounting', 'bank', 'tax', 'investment'].some((term) => name.includes(term))) return 'Finance & Commerce';
  if (['health', 'medical', 'clinical', 'pharma', 'nursing', 'patient'].some((term) => name.includes(term))) return 'Healthcare';
  if (['teach', 'education', 'lectur', 'instruction', 'academic'].some((term) => name.includes(term))) return 'Education';
  if (['research', 'scientist', 'laboratory', 'biotech', 'environmental science'].some((term) => name.includes(term))) return 'Science & Research';
  if (['software', 'data engineer', 'cloud engineer', 'developer', 'programmer', 'devops', 'cybersecurity', 'database', 'machine learning', 'front-end', 'frontend', 'back-end', 'backend', 'full stack'].some((term) => name.includes(term))) return 'Technology & IT';
  if (['engineer', 'mechanical', 'civil', 'electrical', 'chemical', 'automotive'].some((term) => name.includes(term))) return 'Engineering';
  if (['design', 'creative', 'video', 'photo', 'animat', 'art direction'].some((term) => name.includes(term))) return 'Design & Creative';
  if (['business', 'manager', 'sales', 'consult', 'entrepreneur', 'operations', 'project manager'].some((term) => name.includes(term))) return 'Business & Management';
  return 'Other';
}

export function getRoleSkills(name) {
  const normalizedName = String(name || '').trim();
  const configuredRole = findCareerRole(normalizedName);
  if (configuredRole && normalizedName.toLocaleLowerCase() !== 'other') {
    return { role: normalizedName, category: configuredRole.category, requiredSkills: configuredRole.skills };
  }

  const normalized = normalizedName.toLocaleLowerCase();
  if (normalized.includes('marketing manager')) {
    return {
      role: normalizedName,
      category: 'Marketing & Media',
      requiredSkills: ['Marketing Strategy', 'Campaign Management', 'Budgeting', 'Team Leadership', 'Analytics', 'SEO'],
    };
  }

  const category = inferRoleCategory(normalized);

  return {
    role: normalizedName || 'Other',
    category,
    requiredSkills: categorySkillProfiles.get(category),
  };
}
