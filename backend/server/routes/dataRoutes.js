import { Router } from 'express';
import { getBlogs, getPodcasts, getResources } from '../controllers/dataController.js';

const router = Router();

// Public routes — no auth required for content pages
router.get('/blogs', getBlogs);
router.get('/podcasts', getPodcasts);
router.get('/resources', getResources);

export default router;
