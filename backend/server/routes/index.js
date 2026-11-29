import { Router } from 'express';
import adminRoutes from './adminRoutes.js';
import authRoutes from './authRoutes.js';
import dataRoutes from './dataRoutes.js';
import interviewRoutes from './interviewRoutes.js';
import notificationRoutes from './notificationRoutes.js';
import resumeRoutes from './resumeRoutes.js';

const router = Router();

router.get('/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'SkillBridge API is running',
    version: 'v1'
  });
});

router.use('/', authRoutes);
router.use('/auth', authRoutes);
router.use('/', resumeRoutes);
router.use('/', dataRoutes);
router.use('/', notificationRoutes);
router.use('/', adminRoutes);
router.use('/', interviewRoutes);

export default router;

