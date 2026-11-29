/**
 * AI-powered services — all backed by the Gemini API via the Express backend.
 * Resume analysis, interview questions, career-specific roadmap progress, and job
 * recommendations are all real API calls (no more useMock).
 */
import apiClient from './apiClient';

// Upload a resume file (multipart/form-data)
export const uploadResume = async (file) => {
  const formData = new FormData();
  formData.append('resume', file);
  return apiClient.post('/resume/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
};

// Analyze a resume by resumeId and targetRole
export const analyzeResume = async ({ resumeId, targetRole = 'Frontend Developer' } = {}) => {
  return apiClient.post('/resume/analyze', { resumeId, targetRole });
};

// Generate AI resume suggestions (Gemini)
export const generateResumeSuggestions = async ({ resumeText, targetRole = 'Frontend Developer' } = {}) => {
  return apiClient.post('/resume/suggestions', { resumeText, targetRole });
};

// Generate interview questions (Gemini)
export const generateInterviewQuestions = async ({ resumeText = '', targetRole = 'Frontend Developer', skills = [], projects = [], missingSkills = [], experienceLevel = '' } = {}) => {
  return apiClient.post('/interview/questions', { resumeText, targetRole, skills, projects, missingSkills, experienceLevel });
};

// Evaluate a user's answer to an interview question
export const evaluateInterviewAnswer = async ({ question = '', answer = '', expected = '' } = {}) => {
  return apiClient.post('/interview/evaluate', { question, answer, expected });
};

// Evaluate coding answer (code is a string, tests is an array of { input: [...], expected: any })
export const evaluateCodingAnswer = async ({ question = '', code = '', language = 'javascript', tests = [] } = {}) => {
  return apiClient.post('/interview/evaluate-code', { question, code, language, tests });
};

// Recommend jobs based on user skills
export const recommendJobs = async ({ skills = [], targetRole = '' } = {}) => {
  return apiClient.post('/career/recommend', { skills, targetRole });
};

// Load and persist the selected role's career-specific roadmap
export const generateCareerRoadmap = async ({ targetRole = 'Frontend Developer' } = {}) => {
  return apiClient.post('/career/roadmap', { targetRole });
};

// Fetch the active role's career-specific roadmap
export const getSavedRoadmap = async () => {
  return apiClient.get('/career/roadmap');
};

// Save roadmap progress for the user
export const saveRoadmap = async ({ data } = {}) => {
  return apiClient.post('/career/roadmap/save', { data });
};

export const getRoadmapProgress = async (targetRole) => {
  return apiClient.get('/career/roadmap/progress', {
    params: targetRole ? { targetRole } : undefined,
  });
};

export const selectRoadmapRole = async (targetRole) => {
  return apiClient.post('/career/roadmap/progress/select', { targetRole });
};

export const startRoadmapCourse = async ({ targetRole, courseId }) => {
  return apiClient.post('/career/roadmap/progress/start', { targetRole, courseId });
};

export const updateRoadmapLesson = async ({ targetRole, courseId, lessonId, completed }) => {
  return apiClient.patch('/career/roadmap/progress/lesson', {
    targetRole,
    courseId,
    lessonId,
    completed,
  });
};

// Apply directly to a job from SkillBridge
export const applyToJob = async ({
  jobId,
  jobTitle,
  company,
  location = 'Remote',
  salary = '',
  type = '',
  experience = '',
  applyUrl = '',
  message = ''
} = {}) => {
  return apiClient.post('/jobs/apply', {
    jobId,
    jobTitle,
    company,
    location,
    salary,
    type,
    experience,
    applyUrl,
    message
  });
};

// ---- Interview persistence ----
export const saveQuestion = async ({ question, category, jobRole, difficulty, expectedAnswer, metadata } = {}) => {
  return apiClient.post('/interview/save', { question, category, jobRole, difficulty, expectedAnswer, metadata });
};

export const removeSavedQuestion = async (id) => {
  return apiClient.delete(`/interview/saved/${id}`);
};

export const getSavedQuestions = async () => {
  return apiClient.get('/interview/saved');
};

export const recordPractice = async ({ questionId, attemptId, question, category, jobRole, difficulty, expectedAnswer, userAnswer, result, score, improvement, metadata } = {}) => {
  return apiClient.post('/interview/practice', { questionId, attemptId, question, category, jobRole, difficulty, expectedAnswer, userAnswer, result, score, improvement, metadata });
};

export const getPracticeHistory = async () => {
  return apiClient.get('/interview/history');
};

export const getInterviewDashboard = async () => {
  return apiClient.get('/interview/dashboard');
};

export const getInterviewStats = async () => {
  return apiClient.get('/interview/stats');
};

// Calculate ATS score for a skill set
export const calculateAtsScore = async ({ skills = [], targetRole = 'Frontend Developer' } = {}) => {
  return apiClient.post('/resume/ats-score', { skills, targetRole });
};
