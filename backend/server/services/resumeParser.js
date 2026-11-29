import fs from 'fs';
import mammoth from 'mammoth';
import pdfParse from 'pdf-parse';
import { careerRoles } from '../../../shared/careerRoles.mjs';

export const normalizeExtractedText = (text = '') => String(text)
  .replace(/\0/g, '')
  .replace(/\u00a0/g, ' ')
  .replace(/[\u200B-\u200D\uFEFF]/g, '')
  .replace(/\r\n?/g, '\n')
  .replace(/[ \t]+\n/g, '\n')
  .replace(/\n[ \t]+/g, '\n')
  .replace(/[ \t]{2,}/g, ' ')
  .replace(/\n{3,}/g, '\n\n')
  .trim();

const normalizeText = (text = '') => normalizeExtractedText(text).replace(/\s+/g, ' ').trim();

const extractEmail = (text) => {
  const match = text.match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i);
  return match ? match[0] : '';
};

const extractPhone = (text) => {
  const match = text.match(/\+?\d[\d\s().-]{7,}\d/i);
  return match ? match[0].trim() : '';
};

const extractSkills = (text) => {
  const skillKeywords = [...new Set(careerRoles.flatMap(({ roles }) => roles.flatMap(({ skills }) => skills)))];
  const normalizedText = text.toLocaleLowerCase();
  return skillKeywords.filter((skill) => {
    const escaped = skill.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const pattern = new RegExp(`(^|[^\\p{L}\\p{N}])${escaped}($|[^\\p{L}\\p{N}])`, 'iu');
    return pattern.test(normalizedText);
  });
};

export const parseResumeText = (text) => {
  const normalizedText = normalizeText(text);

  return {
    name: '',
    email: extractEmail(normalizedText),
    phone: extractPhone(normalizedText),
    skills: extractSkills(normalizedText),
    education: [],
    experience: [],
    projects: [],
    certifications: []
  };
};

export const extractResumeText = async (filePath) => {
  const fileBuffer = fs.readFileSync(filePath);
  const extension = filePath.toLowerCase().slice(filePath.lastIndexOf('.'));

  if (extension === '.pdf') {
    if (fileBuffer.length < 5 || fileBuffer.subarray(0, 5).toString() !== '%PDF-') {
      throw new Error('The uploaded file is not a readable PDF.');
    }
    const pdfData = await pdfParse(fileBuffer);
    return normalizeExtractedText(pdfData.text || '');
  }

  if (extension === '.docx') {
    if (fileBuffer.length < 4 || fileBuffer.subarray(0, 2).toString() !== 'PK') {
      throw new Error('The uploaded file is not a readable DOCX document.');
    }
    const docxData = await mammoth.extractRawText({ buffer: fileBuffer });
    return normalizeExtractedText(docxData.value || '');
  }

  throw new Error('Only PDF and DOCX files are allowed.');
};

export const parseResumeFile = async (filePath) => parseResumeText(await extractResumeText(filePath));
