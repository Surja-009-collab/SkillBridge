import { Router } from 'express';
import {
    getInterviewDashboard,
    getInterviewStats,
    getPracticeHistory,
    getSavedQuestions,
    recordPractice,
    removeSavedQuestion,
    saveQuestion
} from '../controllers/interviewController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = Router();

router.post('/interview/save', protect, saveQuestion);
router.delete('/interview/saved/:id', protect, removeSavedQuestion);
router.get('/interview/saved', protect, getSavedQuestions);
router.post('/interview/practice', protect, recordPractice);
router.get('/interview/history', protect, getPracticeHistory);
router.get('/interview/dashboard', protect, getInterviewDashboard);
router.get('/interview/stats', protect, getInterviewStats);

export default router;
