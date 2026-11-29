import { Router } from 'express';
import { createUser, deleteUser, getAllUsers, updateUser } from '../controllers/adminController.js';
import { authorize, protect } from '../middleware/authMiddleware.js';

const router = Router();

router.get('/admin/users', protect, authorize('admin'), getAllUsers);
router.post('/admin/users', protect, authorize('admin'), createUser);
router.put('/admin/users/:id', protect, authorize('admin'), updateUser);
router.delete('/admin/users/:id', protect, authorize('admin'), deleteUser);

export default router;
