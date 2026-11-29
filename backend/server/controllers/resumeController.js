import fs from 'fs';
import { randomUUID } from 'crypto';
import multer from 'multer';
import path from 'path';
import { fileURLToPath } from 'url';
import Application from '../models/Application.js';
import Job from '../models/Job.js';
import Notification from '../models/Notification.js';
import Resume from '../models/Resume.js';
import Roadmap from '../models/Roadmap.js';
import { calculateAtsScore } from '../services/atsService.js';
import { buildRecommendedJobs, getDefaultJobs } from '../services/careerRecommendationService.js';
import { evaluateCodingSolution, evaluateInterviewAnswer, generateInterviewQuestions, generateResumeSuggestions } from '../services/geminiService.js';
import { createNotification } from '../services/notificationService.js';
import { extractResumeText, parseResumeText } from '../services/resumeParser.js';
import { validateResumeText } from '../services/resumeValidator.js';
import {
  getActiveCareerRole,
  getPersistedCareerRoadmap,
  selectCareerRoadmap,
  startCareerCourse,
  updateCareerLesson,
} from '../services/roadmapProgressService.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const uploadDir = path.resolve(__dirname, '..', 'uploads');

if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => cb(null, `${randomUUID()}${path.extname(file.originalname).toLowerCase()}`)
});

const fileFilter = (req, file, cb) => {
  const extension = path.extname(file.originalname).toLowerCase();

  if (['.pdf', '.docx'].includes(extension)) {
    cb(null, true);
  } else {
    cb(new Error('Only PDF and DOCX files are allowed'), false);
  }
};

export const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 10 * 1024 * 1024 }
});

export const uploadResume = async (req, res, next) => {
  const removeUploadedFile = () => {
    if (req.file?.path && fs.existsSync(req.file.path)) fs.unlinkSync(req.file.path);
  };

  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No file uploaded' });
    }

    let extractedText;
    try {
      extractedText = await extractResumeText(req.file.path);
    } catch {
      removeUploadedFile();
      return res.status(400).json({
        success: false,
        isResume: false,
        message: 'We could not read this file. Please upload an uncorrupted PDF or DOCX document.',
      });
    }

    const validation = validateResumeText(extractedText);
    console.info(`[resume-upload] extractedTextLength=${extractedText.length} matchedKeywords=${JSON.stringify(validation.matchedKeywords)}`);
    if (validation.wordCount < 10) {
      removeUploadedFile();
      return res.status(422).json({
        success: false,
        isResume: false,
        errorCode: 'TEXT_EXTRACTION_FAILED',
        message: "We couldn't extract text from this document. It may be scanned or image-based. Please upload a text-based PDF or DOCX.",
      });
    }

    if (!validation.isResume) {
      removeUploadedFile();
      return res.status(422).json({
        success: false,
        isResume: false,
        validationScore: validation.validationScore,
        detectedSections: validation.detectedSections,
        matchedKeywords: validation.matchedKeywords,
        message: "This document doesn't appear to be a resume.",
      });
    }

    const parsedData = parseResumeText(extractedText);
    const resume = await Resume.create({
      userId: req.user.id,
      originalFileName: req.file.originalname,
      filePath: req.file.path,
      resumeText: '',
      parsedData
    });

    await createNotification(req.user.id, 'Resume validated and uploaded successfully', 'upload');

    return res.status(201).json({
      success: true,
      isResume: true,
      validationScore: validation.validationScore,
      detectedSections: validation.detectedSections,
      message: 'Resume validated successfully.',
      resume: {
        id: resume._id,
        originalFileName: resume.originalFileName
      }
    });
  } catch (error) {
    if (error.code === 'LIMIT_FILE_SIZE') {
      if (req.file?.path) removeUploadedFile();
      return res.status(413).json({ success: false, message: 'File too large. Maximum size is 10MB.' });
    }

    if (req.file?.path) removeUploadedFile();
    next(error);
  }
};

export const getResumes = async (req, res, next) => {
  try {
    const resumes = await Resume.find({ userId: req.user.id }).sort({ uploadDate: -1 });
    return res.status(200).json({ success: true, resumes });
  } catch (error) {
    next(error);
  }
};

export const deleteResume = async (req, res, next) => {
  try {
    const resume = await Resume.findOneAndDelete({ _id: req.params.id, userId: req.user.id });
    if (!resume) {
      return res.status(404).json({ success: false, message: 'Resume not found' });
    }

    if (fs.existsSync(resume.filePath)) {
      fs.unlinkSync(resume.filePath);
    }

    return res.status(200).json({ success: true, message: 'Resume deleted successfully' });
  } catch (error) {
    next(error);
  }
};

export const analyzeResume = async (req, res, next) => {
  try {
    const { resumeId, targetRole = 'Frontend Developer' } = req.body;
    if (typeof targetRole !== 'string' || !targetRole.trim() || targetRole.trim().length > 100) {
      return res.status(400).json({ success: false, message: 'targetRole must be a non-empty string of at most 100 characters' });
    }
    const resume = await Resume.findOne({ _id: resumeId, userId: req.user.id });

    if (!resume) {
      return res.status(404).json({ success: false, message: 'Resume not found' });
    }

    let extractedText;
    try {
      extractedText = await extractResumeText(resume.filePath);
    } catch {
      return res.status(422).json({
        success: false,
        isResume: false,
        message: "This document doesn't appear to be a readable resume. Upload a valid resume before ATS analysis.",
      });
    }

    const validation = validateResumeText(extractedText);
    if (!validation.isResume) {
      return res.status(422).json({
        success: false,
        isResume: false,
        validationScore: validation.validationScore,
        detectedSections: validation.detectedSections,
        message: "This document doesn't appear to be a resume. Upload a valid resume before ATS analysis.",
      });
    }

    const parsedData = parseResumeText(extractedText);
    resume.parsedData = parsedData;
    resume.resumeText = JSON.stringify(parsedData);

    const atsResult = calculateAtsScore(parsedData.skills || [], targetRole.trim());
    resume.atsResult = atsResult;
    await resume.save();

    await createNotification(req.user.id, `Resume analyzed — ATS score ${atsResult.atsScore}/100 for ${atsResult.role}`, 'analysis');

    return res.status(200).json({ success: true, parsedData, atsResult });
  } catch (error) {
    next(error);
  }
};

export const atsScore = async (req, res, next) => {
  try {
    const { skills = [], targetRole = 'Frontend Developer' } = req.body;

    if (!Array.isArray(skills)) {
      return res.status(400).json({ success: false, message: 'skills must be an array' });
    }
    if (typeof targetRole !== 'string' || !targetRole.trim() || targetRole.trim().length > 100) {
      return res.status(400).json({ success: false, message: 'targetRole must be a non-empty string of at most 100 characters' });
    }

    const result = calculateAtsScore(skills, targetRole.trim());

    return res.status(200).json({
      success: true,
      message: 'ATS score calculated successfully',
      result
    });
  } catch (error) {
    next(error);
  }
};

export const getJobs = async (req, res, next) => {
  try {
    const existingJobs = await Job.countDocuments();
    if (existingJobs === 0) {
      await Job.insertMany(getDefaultJobs());
    }

    const jobs = await Job.find({}).sort({ createdAt: 1 });
    return res.status(200).json({ success: true, jobs });
  } catch (error) {
    next(error);
  }
};

export const recommendJobs = async (req, res, next) => {
  try {
    const { skills = [], targetRole = '' } = req.body;

    if (targetRole && (typeof targetRole !== 'string' || targetRole.trim().length > 100)) {
      return res.status(400).json({ success: false, message: 'targetRole must be a string of at most 100 characters' });
    }

    let candidateSkills = Array.isArray(skills) ? skills : [];
    let latestResume;

    if (candidateSkills.length === 0 || !targetRole) {
      latestResume = await Resume.findOne({ userId: req.user.id }).sort({ createdAt: -1 });
    }
    if (candidateSkills.length === 0) {
      const parsedSkills = latestResume?.parsedData?.skills || [];
      candidateSkills = parsedSkills;
    }
    const selectedRole = typeof targetRole === 'string' && targetRole.trim()
      ? targetRole.trim()
      : latestResume?.atsResult?.role || '';

    let jobs = await Job.find({});

    if (jobs.length === 0) {
      await Job.insertMany(getDefaultJobs());
      jobs = await Job.find({});
    }

    const recommendedJobs = buildRecommendedJobs(jobs, candidateSkills, selectedRole);

    return res.status(200).json({
      success: true,
      message: 'Recommended jobs generated successfully',
      targetRole: selectedRole || undefined,
      recommendedJobs
    });
  } catch (error) {
    next(error);
  }
};

export const getDashboard = async (req, res, next) => {
  try {
    const resumes = await Resume.find({ userId: req.user.id }).sort({ createdAt: -1 });
    const latestResume = resumes[0];

    const atsScoreValue = latestResume?.atsResult?.atsScore || 0;
    const careerMatch = latestResume?.atsResult ? latestResume.atsResult.atsScore : 0;

    let jobs = await Job.find({}).sort({ createdAt: 1 });
    if (jobs.length === 0) {
      await Job.insertMany(getDefaultJobs());
      jobs = await Job.find({}).sort({ createdAt: 1 });
    }

    const resumeSkills = latestResume?.parsedData?.skills || [];
    const targetRole = latestResume?.atsResult?.role || '';
    const recommendedJobs = buildRecommendedJobs(jobs, resumeSkills, targetRole).slice(0, 3);

    // Skill progress — matched skills (from the latest ATS result) score high,
    // everything else the user listed scores lower until validated against a role.
    const matchedSkills = latestResume?.atsResult?.matchedSkills || [];
    const skillProgress = resumeSkills.slice(0, 6).map((skill) => ({
      skill,
      level: matchedSkills.includes(skill) ? 90 : 45
    }));

    // Application growth — real resume upload counts grouped by month, last 6 months.
    const now = new Date();
    const activityData = Array.from({ length: 6 }).map((_, index) => {
      const monthDate = new Date(now.getFullYear(), now.getMonth() - (5 - index), 1);
      const monthLabel = monthDate.toLocaleString('en-US', { month: 'short' });
      const count = resumes.filter((r) => {
        const created = new Date(r.createdAt);
        return created.getFullYear() === monthDate.getFullYear() && created.getMonth() === monthDate.getMonth();
      }).length;
      return { month: monthLabel, applications: count };
    });

    const recentNotifications = await Notification.find({ userId: req.user.id }).sort({ createdAt: -1 }).limit(5);
    const recentActivity = recentNotifications.map((n) => ({
      id: n._id,
      action: n.message,
      time: n.createdAt
    }));

    const activeCareerRole = await getActiveCareerRole(req.user.id);
    const careerRoadmap = activeCareerRole
      ? (await getPersistedCareerRoadmap(req.user.id, activeCareerRole)).roadmap
      : null;

    const dashboard = {
      atsScore: atsScoreValue,
      resumeHistory: resumes.length,
      careerMatch,
      interviewReadiness: Math.min(100, atsScoreValue + 10),
      learningProgress: Math.min(100, atsScoreValue + 5),
      careerRoadmap: careerRoadmap ? {
        role: careerRoadmap.selectedRole,
        progress: careerRoadmap.progress,
        completedLessons: careerRoadmap.completedLessons,
        totalLessons: careerRoadmap.totalLessons,
        status: careerRoadmap.status,
      } : null,
      recentAnalysis: latestResume ? {
        id: latestResume._id,
        originalFileName: latestResume.originalFileName,
        parsedData: latestResume.parsedData,
        atsResult: latestResume.atsResult,
        createdAt: latestResume.createdAt
      } : null,
      recommendedJobs,
      skillProgress,
      activityData,
      recentActivity
    };

    return res.status(200).json({ success: true, dashboard });
  } catch (error) {
    next(error);
  }
};

export const getApplications = async (req, res, next) => {
  try {
    const applications = await Application.find({ userId: req.user.id }).sort({ createdAt: -1 });
    return res.status(200).json({ success: true, applications });
  } catch (error) {
    next(error);
  }
};

export const applyToJob = async (req, res, next) => {
  try {
    const {
      jobId,
      jobTitle,
      company,
      location = 'Remote',
      salary = '',
      type = '',
      experience = '',
      applyUrl = '',
      message = ''
    } = req.body;

    let job = null;
    if (jobId) {
      job = await Job.findById(jobId);
    }

    const application = await Application.create({
      userId: req.user.id,
      jobId: job?._id || jobId,
      jobTitle: job?.title || jobTitle,
      company: job?.company || company,
      location: job?.location || location,
      salary: job?.salary || salary,
      type: job?.type || type,
      experience: job?.experience || experience,
      applyUrl: job?.applyUrl || applyUrl,
      message,
      status: 'submitted',
      source: 'skillbridge'
    });

    await createNotification(req.user.id, `Applied for ${application.jobTitle} at ${application.company}`, 'system');

    return res.status(201).json({ success: true, message: 'Application submitted successfully', application });
  } catch (error) {
    next(error);
  }
};

export const generateSuggestions = async (req, res, next) => {
  try {
    const { resumeText, targetRole } = req.body;
    const result = await generateResumeSuggestions(resumeText, targetRole);

    if (!result.success) {
      return res.status(500).json({ success: false, message: result.message || 'Resume suggestions generation failed', data: null });
    }

    await createNotification(req.user.id, 'AI resume suggestions generated', 'suggestions');

    return res.status(200).json({ success: true, message: 'Resume suggestions generated successfully', data: result.data });
  } catch (error) {
    next(error);
  }
};

export const generateRoadmap = async (req, res, next) => {
  try {
    const { targetRole } = req.body;
    if (typeof targetRole !== 'string' || !targetRole.trim() || targetRole.trim().length > 100) {
      return res.status(400).json({ success: false, message: 'A target role of 100 characters or fewer is required.' });
    }

    const roadmap = await selectCareerRoadmap(req.user.id, targetRole.trim());
    return res.status(200).json({ success: true, message: 'Career roadmap loaded', data: roadmap });
  } catch (error) {
    next(error);
  }
};

export const getRoadmap = async (req, res, next) => {
  try {
    const requestedRole = typeof req.query.targetRole === 'string' ? req.query.targetRole.trim() : '';
    if (requestedRole.length > 100) {
      return res.status(400).json({ success: false, message: 'Target role must be 100 characters or fewer.' });
    }

    const targetRole = requestedRole || await getActiveCareerRole(req.user.id);
    if (!targetRole) {
      return res.status(200).json({ success: true, data: null, activeRole: '' });
    }

    const result = await getPersistedCareerRoadmap(req.user.id, targetRole);
    return res.status(200).json({ success: true, data: result.roadmap, activeRole: result.activeRole });
  } catch (error) {
    next(error);
  }
};

export const saveRoadmap = async (req, res, next) => {
  try {
    const roadmapData = req.body?.data;
    if (!roadmapData) {
      return res.status(400).json({ success: false, message: 'Missing roadmap data' });
    }

    const existing = await Roadmap.findOne({ userId: req.user.id });
    if (existing) {
      existing.data = {
        ...roadmapData,
        ...(existing.data?.roleProgress ? { roleProgress: existing.data.roleProgress } : {}),
        ...(existing.data?.activeRole ? { activeRole: existing.data.activeRole } : {}),
      };
      await existing.save();
    } else {
      await Roadmap.create({ userId: req.user.id, data: roadmapData });
    }

    await createNotification(req.user.id, 'Roadmap progress saved', 'roadmap');

    return res.status(200).json({ success: true, message: 'Roadmap saved successfully' });
  } catch (error) {
    next(error);
  }
};

export const getRoadmapProgress = async (req, res, next) => {
  try {
    const requestedRole = typeof req.query.targetRole === 'string' ? req.query.targetRole.trim() : '';
    if (requestedRole.length > 100) {
      return res.status(400).json({ success: false, message: 'Target role must be 100 characters or fewer.' });
    }

    const targetRole = requestedRole || await getActiveCareerRole(req.user.id);
    if (!targetRole) {
      return res.status(200).json({ success: true, activeRole: '', roadmap: null });
    }

    const result = await getPersistedCareerRoadmap(req.user.id, targetRole);
    return res.status(200).json({ success: true, ...result });
  } catch (error) {
    next(error);
  }
};

export const selectRoadmapRole = async (req, res, next) => {
  try {
    const { targetRole } = req.body || {};
    if (typeof targetRole !== 'string' || !targetRole.trim() || targetRole.trim().length > 100) {
      return res.status(400).json({ success: false, message: 'A target role of 100 characters or fewer is required.' });
    }

    const roadmap = await selectCareerRoadmap(req.user.id, targetRole.trim());
    return res.status(200).json({ success: true, roadmap });
  } catch (error) {
    next(error);
  }
};

export const startRoadmapCourse = async (req, res, next) => {
  try {
    const { targetRole, courseId } = req.body || {};
    if (typeof targetRole !== 'string' || !targetRole.trim() || targetRole.trim().length > 100 || typeof courseId !== 'string') {
      return res.status(400).json({ success: false, message: 'A valid target role and course are required.' });
    }

    const roadmap = await startCareerCourse(req.user.id, targetRole.trim(), courseId);
    if (!roadmap) {
      return res.status(404).json({ success: false, message: 'That learning resource is not part of this career roadmap.' });
    }

    return res.status(200).json({ success: true, roadmap });
  } catch (error) {
    next(error);
  }
};

export const updateRoadmapLesson = async (req, res, next) => {
  try {
    const { targetRole, courseId, lessonId, completed } = req.body || {};
    if (
      typeof targetRole !== 'string'
      || !targetRole.trim()
      || targetRole.trim().length > 100
      || typeof courseId !== 'string'
      || typeof lessonId !== 'string'
      || typeof completed !== 'boolean'
    ) {
      return res.status(400).json({ success: false, message: 'Valid role, course, lesson, and completion status are required.' });
    }

    const roadmap = await updateCareerLesson(req.user.id, targetRole.trim(), courseId, lessonId, completed);
    if (!roadmap) {
      return res.status(404).json({ success: false, message: 'That learning step is not part of this career roadmap.' });
    }

    return res.status(200).json({ success: true, roadmap });
  } catch (error) {
    next(error);
  }
};

export const generateInterview = async (req, res, next) => {
  try {
    const { resumeText: bodyResumeText, targetRole } = req.body;

    // Prefer explicit resumeText passed from client; otherwise load latest resume for the user
    let resumeText = bodyResumeText || '';
    const latestResume = await Resume.findOne({ userId: req.user.id }).sort({ createdAt: -1 });

    const options = {};
    if (latestResume) {
      if (!resumeText) resumeText = latestResume.resumeText || JSON.stringify(latestResume.parsedData || {});
      const parsed = latestResume.parsedData || {};
      options.skills = parsed.skills || [];
      options.projects = parsed.projects || [];
      // derive an experienceLevel heuristic from number of experience entries
      const expCount = Array.isArray(parsed.experience) ? parsed.experience.length : 0;
      options.experienceLevel = expCount >= 5 ? 'Senior' : expCount >= 2 ? 'Mid' : expCount === 1 ? 'Entry' : 'Unknown';
      // missingSkills can be derived from atsResult if present
      options.missingSkills = latestResume.atsResult?.missingSkills || [];
    }

    const result = await generateInterviewQuestions(resumeText, targetRole, options);

    if (!result.success) {
      return res.status(500).json({ success: false, message: result.message || 'Interview questions generation failed', data: null });
    }

    await createNotification(req.user.id, `Interview questions generated for ${targetRole || 'your target role'}`, 'interview');

    return res.status(200).json({ success: true, message: 'Interview questions generated successfully', data: result.data });
  } catch (error) {
    next(error);
  }
};

export const evaluateAnswer = async (req, res, next) => {
  try {
    const { question, answer, expected, category } = req.body;
    if (!question || !answer) {
      return res.status(400).json({ success: false, message: 'question and answer are required' });
    }

    const context = '';
    const result = await evaluateInterviewAnswer({ question, answer, expected, context, category });
    if (!result.success) {
      return res.status(500).json({ success: false, message: 'Evaluation failed' });
    }

    return res.status(200).json({ success: true, data: result.data });
  } catch (error) {
    next(error);
  }
};

export const evaluateCode = async (req, res, next) => {
  try {
    const { question, code, language = 'javascript', tests = [] } = req.body;
    if (!question || !code) {
      return res.status(400).json({ success: false, message: 'question and code are required' });
    }

    const result = await evaluateCodingSolution({ question, code, language, tests });
    if (!result.success) {
      return res.status(500).json({ success: false, message: 'Code evaluation failed' });
    }

    return res.status(200).json({ success: true, data: result.data });
  } catch (error) {
    next(error);
  }
};
