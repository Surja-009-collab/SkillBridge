import { careerRoles, getRoleSkills } from '../../../shared/careerRoles.mjs';

const normalize = (value) => String(value || '').trim().toLocaleLowerCase();

export const calculateAtsScore = (resumeSkills = [], targetRole = 'Frontend Developer') => {
  const { role, category, requiredSkills } = getRoleSkills(targetRole);
  const normalizedResumeSkills = new Set(resumeSkills.map(normalize));
  const matchedSkills = requiredSkills.filter((skill) => normalizedResumeSkills.has(normalize(skill)));
  const missingSkills = requiredSkills.filter((skill) => !normalizedResumeSkills.has(normalize(skill)));
  const score = requiredSkills.length ? Math.round((matchedSkills.length / requiredSkills.length) * 100) : 0;

  return {
    role,
    category,
    requiredSkills,
    atsScore: score,
    matchedSkills,
    missingSkills,
    strengths: matchedSkills.length > 0 ? matchedSkills : ['No matching skills found'],
    weaknesses: missingSkills.length > 0 ? missingSkills : ['No gaps detected'],
  };
};

export const getJobRoleDataset = () => careerRoles.flatMap(({ category, roles }) => roles.map(({ name, skills }) => ({
  title: name,
  category,
  requiredSkills: skills,
})));
