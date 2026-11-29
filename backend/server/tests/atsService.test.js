import assert from 'node:assert/strict';
import test from 'node:test';

import { careerRoles, getRoleSkills } from '../../../shared/careerRoles.mjs';
import { calculateAtsScore } from '../services/atsService.js';
import { buildRecommendedJobs } from '../services/careerRecommendationService.js';
import { parseResumeText } from '../services/resumeParser.js';

const supportedRoles = [
  'Frontend Developer',
  'Data Analyst',
  'Business Analyst',
  'Financial Analyst',
  'Graphic Designer',
  'Digital Marketing Specialist',
  'Mechanical Engineer',
  'Teacher',
  'Healthcare Administrator',
  'Marketing Manager',
];

test('ATS analysis evaluates role-specific skills for every requested career field', () => {
  supportedRoles.forEach((role) => {
    const result = calculateAtsScore(getRoleSkills(role).requiredSkills, role);

    assert.equal(result.role, role);
    assert.equal(result.atsScore, 100);
    assert.equal(result.missingSkills.length, 0);
  });
});

test('custom marketing roles use marketing skills instead of technology defaults', () => {
  const result = calculateAtsScore(['SEO', 'Campaign Management'], 'Marketing Manager');

  assert.equal(result.category, 'Marketing & Media');
  assert.ok(result.matchedSkills.includes('SEO'));
  assert.ok(result.missingSkills.includes('Analytics'));
  assert.ok(!result.requiredSkills.includes('React'));
});

test('resume skill extraction recognizes skills across career categories', () => {
  const parsed = parseResumeText('Financial Modeling, Social Media Strategy, CAD, Lesson Planning, SQL');

  assert.ok(parsed.skills.includes('Financial Modeling'));
  assert.ok(parsed.skills.includes('Social Media Strategy'));
  assert.ok(parsed.skills.includes('CAD'));
  assert.ok(parsed.skills.includes('Lesson Planning'));
  assert.ok(parsed.skills.includes('SQL'));
});

test('career-match scoring responds to the selected role profile', () => {
  const jobs = [
    { title: 'Graphic Designer', requiredSkills: ['Typography', 'Graphic Design'] },
    { title: 'Frontend Developer', requiredSkills: ['React', 'JavaScript'] },
  ];

  const designResults = buildRecommendedJobs(jobs, [], 'Graphic Designer');
  const developerResults = buildRecommendedJobs(jobs, [], 'Frontend Developer');

  assert.equal(designResults[0].title, 'Graphic Designer');
  assert.equal(developerResults[0].title, 'Frontend Developer');
});

test('shared career catalog includes all requested fields and role names', () => {
  const categories = new Set(careerRoles.map(({ category }) => category));

  [
    'Technology & IT',
    'Business & Management',
    'Finance & Commerce',
    'Marketing & Media',
    'Design & Creative',
    'Engineering',
    'Science & Research',
    'Education',
    'Healthcare',
    'Other',
  ].forEach((category) => assert.ok(categories.has(category)));

  assert.ok(getRoleSkills('Healthcare Administrator').requiredSkills.includes('Healthcare Operations'));
});
