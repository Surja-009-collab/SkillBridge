import assert from 'node:assert/strict';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import test from 'node:test';

import { resumeValidationConfig } from '../config/resumeValidation.js';
import { extractResumeText, normalizeExtractedText } from '../services/resumeParser.js';
import { validateResumeText } from '../services/resumeValidator.js';

const fresherResume = `Asha Patel
asha.patel@example.com | +1 415 555 0198
Career Objective
Recent graduate seeking an entry-level teaching role, with a focus on clear instruction and student growth.
Education
Bachelor of Education, State University, 2025
Skills
Lesson Planning, Classroom Management, Curriculum Design, Assessment
Academic Projects
Designed and delivered a lesson plan for a mixed-ability classroom; evaluated learning outcomes through student participation and assessment results.
Internship
Supported classroom activities and coordinated learning materials during a teaching placement.
Achievements
Recognized for clear communication and collaborative work.`;

const professionalResume = `Jordan Lee
jordan.lee@example.com | +1 415 555 0198 | linkedin.com/in/jordanlee
Professional Summary
Financial analyst with experience building forecasts and explaining business performance.
Education
Bachelor of Commerce, 2022
Skills
Financial Modeling, Excel, Forecasting, Data Analysis
Professional Experience
Analyzed monthly results, developed forecasts, and improved reporting for business stakeholders.
Projects
Created a financial model to compare investment scenarios and presented findings.
Certifications
Financial modeling training completed.`;

test('accepts a fresher resume without prior employment or professional links', () => {
  const result = validateResumeText(fresherResume);

  assert.equal(result.isResume, true);
  assert.equal(result.status, 'VALID_RESUME');
  assert.ok(result.detectedSections.includes('Education'));
  assert.ok(result.detectedSections.includes('Skills'));
  assert.ok(!result.detectedSections.includes('Professional Links'));
});

test('accepts a structured resume without specific action-verb wording', () => {
  const result = validateResumeText(`Samira Noor
samira.noor@example.com | +1 415 555 0198
Profile
Organized accounting professional with a background in monthly reports and reconciliations. Seeking a role supporting finance operations and accurate records.
Education
Bachelor of Accounting, North University, 2022
Skills
Accounts payable, Excel, financial reporting, reconciliation, budgeting
Experience
Finance Assistant, North Company, 2022-2025
Monthly close, invoice processing, supplier accounts, expense records, budget tracking.
Projects
Budget analysis, year-end reporting, vendor account review, cash flow forecast.`);

  assert.equal(result.isResume, true);
  assert.equal(result.signals.professionalWording, false);
});

test('accepts a short resume when at least three resume indicators are found case-insensitively', () => {
  const result = validateResumeText('B.TECH graduate | EDUCATION: North College | SKILLS: Java | Internship: 2024');

  assert.equal(result.isResume, true);
  assert.deepEqual(result.matchedKeywords, ['education', 'skills', 'experience']);
});

test('accepts readable text over 50 words when it has few resume indicators', () => {
  const readableText = Array(51).fill('Readable content').join(' ');

  assert.equal(validateResumeText(readableText).isResume, true);
});

test('normalizes extracted text whitespace and line endings', () => {
  assert.equal(
    normalizeExtractedText('  Name\u00a0 Here  \r\n  Skills\t\tJava\u200b\n\n\nExperience  '),
    'Name Here\nSkills Java\n\nExperience',
  );
});

test('accepts resumes from non-IT career fields', () => {
  const careerFields = [
    ['Data Analyst', 'SQL and data visualization'],
    ['Teacher', 'lesson planning and assessment'],
    ['Accountant', 'financial reporting and reconciliation'],
    ['Mechanical Engineer', 'CAD and mechanical design'],
    ['Digital Marketing Specialist', 'SEO and campaign management'],
  ];
  const fieldResumes = careerFields.map(([role, skills]) => `${role}
${role.toLowerCase().replaceAll(' ', '.')}@example.com | +1 415 555 0198
Professional Summary
Experienced ${role} with practical knowledge of ${skills}, focused on reliable outcomes and clear communication.
Education
Bachelor degree, State University, 2023
Skills
${skills}, project planning, communication
Professional Experience
Developed work plans, analyzed results, and improved processes with a cross-functional team.
Projects
Created and delivered a practical project using ${skills}, then evaluated outcomes and documented findings.
Achievements
Recognized for collaborative work and consistent project delivery.`);

  for (const text of [fresherResume, professionalResume, ...fieldResumes]) {
    const result = validateResumeText(text);
    assert.equal(result.isResume, true);
  }
});

test('rejects assignments with sparse resume-like headings', () => {
  const result = validateResumeText(`Assignment 4
Student Name: Asha
Education: University
Skills: Research
Project: Answer the following questions.
Question 1: Explain the topic in detail.`);

  assert.equal(result.isResume, false);
  assert.equal(result.status, 'NOT_A_RESUME');
  assert.ok(result.detectedSections.includes('Assignment'));
});

test('does not reject a resume for mentioning a research paper in a project description', () => {
  const result = validateResumeText(`Rashmi Sharma
rashmi.sharma@example.com | +91 98765 43210
Education
Bachelor of Science, North University, 2024
Skills
Research, data analysis, writing
Projects
Reviewed a research paper on community health data, summarized its findings, and presented recommendations to a student project group.`);

  assert.equal(result.isResume, true);
});

test('rejects project reports, marksheets, certificates, and research papers', () => {
  const documents = [
    'Project Report: Student Name, Education, Skills, Project, Results and Conclusion. This report explains the system design and methodology for the course project.',
    'Statement of Marks: Student Name, Education, Academic Record, Semester 1, Semester 2, Total Marks, Grade and Result.',
    'Certificate of Completion: This certifies that the student completed the training program and met all course requirements.',
    'Research Paper: Abstract, Literature Review, Methodology, Results, Discussion and References. This paper examines the research question and reports findings.',
  ];

  for (const text of documents) {
    assert.equal(validateResumeText(text).isResume, false);
  }
});

test('rejects empty and text-poor documents', () => {
  assert.equal(validateResumeText('').isResume, false);
  assert.equal(validateResumeText('Education Skills').isResume, false);
});

test('rejects files with invalid PDF and DOCX signatures before parsing', async (t) => {
  const directory = await mkdtemp(path.join(tmpdir(), 'skillbridge-resume-validation-'));
  t.after(() => rm(directory, { recursive: true, force: true }));

  const invalidPdf = path.join(directory, 'invalid.pdf');
  const invalidDocx = path.join(directory, 'invalid.docx');
  await writeFile(invalidPdf, 'This is not a PDF document.');
  await writeFile(invalidDocx, 'This is not a DOCX document.');

  await assert.rejects(extractResumeText(invalidPdf), /readable PDF/);
  await assert.rejects(extractResumeText(invalidDocx), /readable DOCX/);
});

test('validation thresholds remain configurable in one configuration module', () => {
  assert.equal(resumeValidationConfig.thresholds.valid, 70);
  assert.equal(resumeValidationConfig.thresholds.possible, 40);
  assert.equal(resumeValidationConfig.minimumWordCount, 51);
  assert.equal(resumeValidationConfig.minimumDetectedSections, 3);
});
