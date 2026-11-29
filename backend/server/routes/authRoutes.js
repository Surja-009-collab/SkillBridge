import { Router } from 'express';
import {
    adminLogin,
    forgotPassword,
    getProfile,
    loginUser,
    logoutUser,
    registerUser,
    resendVerificationEmail,
    resendVerificationOtp,
    resetPassword,
    updateProfile,
    verifyEmail,
    verifyEmailOtp,
    verifyResetOtp
} from '../controllers/authController.js';
import { protect } from '../middleware/authMiddleware.js';
import { otpRateLimit } from '../middleware/otpRateLimit.js';
import { validateRequest } from '../middleware/validateRequest.js';
import { emailOtpSchema, forgotPasswordSchema, loginSchema, profileUpdateSchema, registerSchema, resendVerificationSchema, resetPasswordSchema } from '../utils/validationSchemas.js';

const router = Router();

router.get('/verify-email', verifyEmail);
router.post('/register', validateRequest(registerSchema), registerUser);
router.post('/verify-email-otp', otpRateLimit, validateRequest(emailOtpSchema), verifyEmailOtp);
router.post('/resend-verification-otp', otpRateLimit, validateRequest(resendVerificationSchema), resendVerificationOtp);
router.post('/login', validateRequest(loginSchema), loginUser);
router.post('/admin/login', validateRequest(loginSchema), adminLogin);
router.post('/forgot-password', otpRateLimit, validateRequest(forgotPasswordSchema), forgotPassword);
router.post('/resend-verification', validateRequest(resendVerificationSchema), resendVerificationEmail);
router.post('/verify-reset-otp', otpRateLimit, validateRequest(emailOtpSchema), verifyResetOtp);
router.post('/reset-password', validateRequest(resetPasswordSchema), resetPassword);
router.get('/me', protect, getProfile);
router.get('/profile', protect, getProfile);
router.put('/profile', protect, validateRequest(profileUpdateSchema), updateProfile);
router.post('/logout', logoutUser);

export default router;
