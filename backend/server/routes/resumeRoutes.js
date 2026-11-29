import { Router } from 'express';
import {
    analyzeResume,
    applyToJob,
    atsScore,
    deleteResume,
    evaluateAnswer,
    evaluateCode,
    generateInterview,
    generateRoadmap,
    generateSuggestions,
    getApplications,
    getDashboard,
    getJobs,
    getRoadmapProgress,
    getResumes,
    getRoadmap,
    recommendJobs,
    saveRoadmap,
    selectRoadmapRole,
    startRoadmapCourse,
    updateRoadmapLesson,
    upload,
    uploadResume
} from '../controllers/resumeController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = Router();

router.post('/resume/upload', protect, (req, res, next) => {
  upload.single('resume')(req, res, (error) => {
    if (error) {
      if (error.code === 'LIMIT_FILE_SIZE') {
        return res.status(413).json({ success: false, message: 'File too large. Maximum size is 10MB.' });
      }
      return res.status(400).json({ success: false, message: error.message || 'File upload failed' });
    }
    next();
  });
}, uploadResume);
router.get('/resume', protect, getResumes);
router.delete('/resume/:id', protect, deleteResume);
router.post('/resume/analyze', protect, analyzeResume);
router.post('/resume/ats-score', protect, atsScore);
router.get('/jobs', protect, getJobs);
router.post('/career/recommend', protect, recommendJobs);
router.post('/jobs/apply', protect, applyToJob);
router.get('/applications', protect, getApplications);
router.get('/dashboard', protect, getDashboard);
router.post('/resume/suggestions', protect, generateSuggestions);
router.post('/career/roadmap', protect, generateRoadmap);
router.get('/career/roadmap/progress', protect, getRoadmapProgress);
router.post('/career/roadmap/progress/select', protect, selectRoadmapRole);
router.post('/career/roadmap/progress/start', protect, startRoadmapCourse);
router.patch('/career/roadmap/progress/lesson', protect, updateRoadmapLesson);
router.get('/career/roadmap', protect, getRoadmap);
router.post('/career/roadmap/save', protect, saveRoadmap);
router.post('/interview/evaluate', protect, evaluateAnswer);
router.post('/interview/questions', protect, generateInterview);
router.post('/interview/evaluate-code', protect, evaluateCode);

export default router;
