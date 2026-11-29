import { getRoleSkills } from '../../../shared/careerRoles.mjs';

const jobSearchUrl = (title, company) =>
  `https://www.linkedin.com/jobs/search/?keywords=${encodeURIComponent(`${title} ${company}`)}`;

const DEFAULT_JOBS = [
  {
    title: 'Senior Frontend Engineer',
    company: 'Vercel',
    isSample: true,
    source: 'company_careers',
    salary: '$150k-$200k',
    requiredSkills: ['React', 'TypeScript', 'Next.js', 'Node.js', 'GraphQL'],
    experience: '4+ years',
    description: 'Build the frontend and developer experience for the Vercel platform.',
    location: 'Remote',
    type: 'Full-time',
    applyUrl: 'https://vercel.com/careers',
    companyLogo: 'https://logo.clearbit.com/vercel.com'
  },
  {
    title: 'Full Stack Engineer',
    company: 'Stripe',
    isSample: true,
    source: 'company_careers',
    salary: '$140k-$180k',
    requiredSkills: ['React', 'Node.js', 'PostgreSQL', 'Docker', 'AWS'],
    experience: '3+ years',
    description: 'Work on payments infrastructure and developer APIs.',
    location: 'San Francisco, CA / Remote',
    type: 'Full-time',
    applyUrl: 'https://careers.stripe.com/',
    companyLogo: 'https://logo.clearbit.com/stripe.com'
  },
  {
    title: 'Software Engineer',
    company: 'GitHub',
    isSample: true,
    source: 'company_careers',
    salary: '$130k-$190k',
    requiredSkills: ['Ruby', 'React', 'TypeScript', 'MySQL', 'Redis'],
    experience: '3+ years',
    description: 'Build tools and features used by millions of developers on GitHub.',
    location: 'Remote',
    type: 'Full-time',
    applyUrl: 'https://github.com/about/careers',
    companyLogo: 'https://logo.clearbit.com/github.com'
  },
  {
    title: 'Frontend Engineer',
    company: 'Notion',
    isSample: true,
    source: 'company_careers',
    salary: '$120k-$170k',
    requiredSkills: ['React', 'TypeScript', 'Python', 'PostgreSQL', 'Redis'],
    experience: '3+ years',
    description: "Work on Notion's web app and collaboration features.",
    location: 'New York, NY / Remote',
    type: 'Full-time',
    applyUrl: 'https://www.notion.so/careers',
    companyLogo: 'https://logo.clearbit.com/notion.so'
  },
  {
    title: 'Frontend Architect',
    company: 'Figma',
    isSample: true,
    source: 'company_careers',
    salary: '$160k-$220k',
    requiredSkills: ['TypeScript', 'WebGL', 'React', 'WebAssembly', 'CSS'],
    experience: '5+ years',
    description: 'Lead frontend architecture for Figma’s collaborative design tools.',
    location: 'San Francisco, CA / Remote',
    type: 'Full-time',
    applyUrl: 'https://www.figma.com/careers',
    companyLogo: 'https://logo.clearbit.com/figma.com'
  }
];

const normalizeSkills = (skills = []) => {
  if (!Array.isArray(skills)) {
    return [];
  }

  return [...new Set(skills.map((skill) => String(skill).trim().toLowerCase()).filter(Boolean))];
};

export const getDefaultJobs = () => DEFAULT_JOBS;

export const buildRecommendedJobs = (jobs = [], candidateSkills = [], targetRole = '') => {
  const normalizedCandidateSkills = normalizeSkills(candidateSkills);
  const roleSkills = targetRole ? normalizeSkills(getRoleSkills(targetRole).requiredSkills) : [];

  return jobs
    .map((job) => {
      const normalizedJobSkills = normalizeSkills(job.requiredSkills || []);
      const matchedSkills = normalizedJobSkills.filter((skill) => normalizedCandidateSkills.includes(skill));
      const candidateMatch = normalizedJobSkills.length === 0
        ? 0
        : Math.round((matchedSkills.length / normalizedJobSkills.length) * 100);
      const roleMatch = roleSkills.length && normalizedJobSkills.length
        ? Math.round((normalizedJobSkills.filter((skill) => roleSkills.includes(skill)).length / normalizedJobSkills.length) * 100)
        : 0;
      const titleMatch = targetRole && String(job.title || '').toLocaleLowerCase().includes(targetRole.toLocaleLowerCase()) ? 100 : 0;
      const matchPercentage = targetRole
        ? Math.round(candidateMatch * 0.5 + roleMatch * 0.3 + titleMatch * 0.2)
        : candidateMatch;

      return {
        ...job.toObject?.() || job,
        matchedSkills: matchedSkills.map((skill) => skill.charAt(0).toUpperCase() + skill.slice(1)),
        matchPercentage,
        targetRole: targetRole || undefined,
      };
    })
    .sort((a, b) => b.matchPercentage - a.matchPercentage);
};
