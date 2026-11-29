import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import Resume from '../models/Resume.js';
import User from '../models/User.js';
import { sendOtpEmail, sendVerificationEmail } from '../services/emailService.js';
import { hashToken, isStrongPassword, normalizeEmail, sanitizeUser } from '../utils/authUtils.js';

const generateToken = (user) => {
  return jwt.sign(
    { id: user._id, role: user.role },
    env.jwtSecret,
    { expiresIn: '7d' }
  );
};

const setAuthCookie = (res, token) => {
  const isProduction = env.nodeEnv === 'production';
  res.cookie('skillbridge_token', token, {
    httpOnly: true,
    secure: isProduction,
    sameSite: 'lax',
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path: '/'
  });
};

const createVerificationToken = () => crypto.randomBytes(32).toString('hex');
const createPasswordResetToken = () => crypto.randomBytes(32).toString('hex');
const createOtp = () => crypto.randomInt(0, 1000000).toString().padStart(6, '0');
const OTP_EXPIRES_MS = 10 * 60 * 1000;
const OTP_RESEND_COOLDOWN_MS = 60 * 1000;
const MAX_OTP_ATTEMPTS = 5;

const hasResendCooldown = (lastSentAt) => (
  lastSentAt && Date.now() - new Date(lastSentAt).getTime() < OTP_RESEND_COOLDOWN_MS
);

const secondsUntilResend = (lastSentAt) => Math.max(
  1,
  Math.ceil((OTP_RESEND_COOLDOWN_MS - (Date.now() - new Date(lastSentAt).getTime())) / 1000)
);

export const registerUser = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ success: false, message: 'Name, email and password are required' });
    }

    const safeName = String(name).trim();
    const safeEmail = normalizeEmail(email);

    if (safeName.length < 2) {
      return res.status(400).json({ success: false, message: 'Name must be at least 2 characters long' });
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(safeEmail)) {
      return res.status(400).json({ success: false, message: 'Please enter a valid email address' });
    }

    if (!isStrongPassword(password)) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 8 characters and include uppercase, lowercase, and a number.'
      });
    }

    const existingUser = await User.findOne({ email: safeEmail });
    if (existingUser) {
      return res.status(409).json({ success: false, message: 'Email already registered' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const verificationOtp = createOtp();
    const user = await User.create({
      name: safeName,
      email: safeEmail,
      password: hashedPassword,
      role: 'user',
      isEmailVerified: false,
      emailVerificationOtpHash: hashToken(verificationOtp),
      emailVerificationOtpExpires: Date.now() + OTP_EXPIRES_MS,
      emailVerificationOtpAttempts: 0,
      emailVerificationLastSentAt: new Date()
    });

    const emailResult = await sendOtpEmail({
      to: user.email,
      otp: verificationOtp,
      purpose: 'Email Verification Code'
    });

    if (!emailResult.sent) {
      return res.status(503).json({
        success: false,
        message: emailResult.message,
        emailDelivery: { sent: false, code: emailResult.code }
      });
    }

    return res.status(201).json({
      success: true,
      message: 'Registration successful. Enter the verification code sent to your email.',
      requiresVerification: true,
      email: user.email,
      emailDelivery: { sent: true }
    });
  } catch (error) {
    next(error);
  }
};

export const verifyEmailOtp = async (req, res, next) => {
  try {
    const normalizedEmail = normalizeEmail(req.body.email);
    const { otp } = req.body;
    const user = await User.findOne({ email: normalizedEmail });

    if (!user || user.isEmailVerified) {
      return res.status(400).json({ success: false, message: 'Invalid or expired verification code.' });
    }

    if (!user.emailVerificationOtpHash || !user.emailVerificationOtpExpires || user.emailVerificationOtpExpires <= new Date()) {
      return res.status(400).json({ success: false, message: 'This verification code has expired. Request a new code.' });
    }

    if (user.emailVerificationOtpAttempts >= MAX_OTP_ATTEMPTS) {
      return res.status(429).json({ success: false, message: 'Too many incorrect attempts. Request a new code.' });
    }

    if (!/^\d{6}$/.test(String(otp)) || hashToken(otp) !== user.emailVerificationOtpHash) {
      user.emailVerificationOtpAttempts += 1;
      await user.save();
      return res.status(400).json({ success: false, message: 'Invalid verification code.' });
    }

    user.isEmailVerified = true;
    user.emailVerificationOtpHash = null;
    user.emailVerificationOtpExpires = null;
    user.emailVerificationOtpAttempts = 0;
    user.emailVerificationLastSentAt = null;
    await user.save();

    return res.status(200).json({ success: true, message: 'Email verified successfully. You can now log in.' });
  } catch (error) {
    next(error);
  }
};

export const resendVerificationOtp = async (req, res, next) => {
  try {
    const normalizedEmail = normalizeEmail(req.body.email);
    const user = await User.findOne({ email: normalizedEmail });

    if (!user || user.isEmailVerified) {
      return res.status(200).json({ success: true, message: 'If an eligible account exists, a verification code has been sent.' });
    }

    if (hasResendCooldown(user.emailVerificationLastSentAt)) {
      return res.status(429).json({
        success: false,
        message: `Please wait ${secondsUntilResend(user.emailVerificationLastSentAt)} seconds before requesting another code.`
      });
    }

    const otp = createOtp();
    user.emailVerificationOtpHash = hashToken(otp);
    user.emailVerificationOtpExpires = Date.now() + OTP_EXPIRES_MS;
    user.emailVerificationOtpAttempts = 0;
    user.emailVerificationLastSentAt = new Date();
    await user.save();

    const emailResult = await sendOtpEmail({ to: user.email, otp, purpose: 'Email Verification Code' });
    if (!emailResult.sent) {
      return res.status(503).json({ success: false, message: emailResult.message, emailDelivery: { sent: false, code: emailResult.code } });
    }

    return res.status(200).json({ success: true, message: 'A new verification code has been sent.' });
  } catch (error) {
    next(error);
  }
};

export const verifyEmail = async (req, res, next) => {
  try {
    const { token } = req.query;

    if (!token) {
      return res.status(400).json({ success: false, message: 'Verification token is required.' });
    }

    const hashedToken = hashToken(token);
    const user = await User.findOne({
      emailVerificationTokenHash: hashedToken,
      emailVerificationExpires: { $gt: Date.now() }
    });

    if (!user) {
      return res.status(400).json({ success: false, message: 'Invalid or expired verification link.' });
    }

    user.isEmailVerified = true;
    user.emailVerificationTokenHash = null;
    user.emailVerificationExpires = null;
    await user.save();

    return res.status(200).json({
      success: true,
      message: 'Email verified successfully. You can now log in.'
    });
  } catch (error) {
    next(error);
  }
};

export const loginUser = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Email and password are required' });
    }

    const normalizedEmail = normalizeEmail(email);
    const user = await User.findOne({ email: normalizedEmail });
    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    if (!user.isEmailVerified) {
      return res.status(403).json({
        success: false,
        message: 'Please verify your email before logging in.'
      });
    }

    const token = generateToken(user);
    setAuthCookie(res, token);

    return res.status(200).json({
      success: true,
      message: 'Login successful',
      token,
      user: sanitizeUser(user)
    });
  } catch (error) {
    next(error);
  }
};

export const adminLogin = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const normalizedEmail = normalizeEmail(email);
    const user = await User.findOne({ email: normalizedEmail });
    const validPassword = user ? await bcrypt.compare(password, user.password) : false;

    if (!user || !validPassword || user.role !== 'admin' || !user.isEmailVerified) {
      return res.status(401).json({ success: false, message: 'Invalid admin credentials' });
    }

    const token = generateToken(user);
    setAuthCookie(res, token);

    return res.status(200).json({
      success: true,
      message: 'Admin login successful',
      token,
      user: sanitizeUser(user)
    });
  } catch (error) {
    next(error);
  }
};

export const resendVerificationEmail = async (req, res, next) => {
  try {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({ success: false, message: 'Email is required.' });
    }

    const normalizedEmail = normalizeEmail(email);
    const user = await User.findOne({ email: normalizedEmail });

    if (user && !user.isEmailVerified) {
      const newToken = createVerificationToken();
      user.emailVerificationTokenHash = hashToken(newToken);
      user.emailVerificationExpires = Date.now() + 1000 * 60 * 60 * 24;
      await user.save();

      const verifyUrl = `${env.clientUrl}/verify-email?token=${newToken}`;
      const emailResult = await sendVerificationEmail({ to: user.email, verifyUrl });

      if (!emailResult.sent) {
        return res.status(503).json({
          success: false,
          message: emailResult.message,
          emailDelivery: { sent: false, code: emailResult.code }
        });
      }
    }

    return res.status(200).json({
      success: true,
      message: 'If an eligible account exists, a verification email has been sent.'
    });
  } catch (error) {
    next(error);
  }
};

export const getProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id).select('-password');

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    const latestResume = await Resume.findOne({ userId: req.user.id }).sort({ createdAt: -1 });

    const resumeProfile = latestResume ? {
      skills: latestResume.parsedData?.skills || [],
      education: latestResume.parsedData?.education || [],
      experience: latestResume.parsedData?.experience || [],
      certifications: latestResume.parsedData?.certifications || [],
      sourceFileName: latestResume.originalFileName
    } : null;

    return res.status(200).json({ success: true, user, resumeProfile });
  } catch (error) {
    next(error);
  }
};

export const updateProfile = async (req, res, next) => {
  try {
    const { name, email, profileImage } = req.body;
    const updates = {};

    if (name) updates.name = name;
    if (profileImage !== undefined) updates.profileImage = profileImage;

    if (email) {
      const normalizedEmail = email.toLowerCase().trim();
      const currentEmail = req.user.email ? req.user.email.toLowerCase().trim() : '';

      if (normalizedEmail !== currentEmail) {
        const existingUser = await User.findOne({
          email: normalizedEmail,
          _id: { $ne: req.user._id }
        });
        if (existingUser) {
          return res.status(409).json({ success: false, message: 'Email already registered' });
        }
      }
      updates.email = normalizedEmail;
    }

    const user = await User.findByIdAndUpdate(req.user._id, updates, { new: true }).select('-password');

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    return res.status(200).json({ success: true, message: 'Profile updated successfully', user });
  } catch (error) {
    next(error);
  }
};

export const forgotPassword = async (req, res, next) => {
  try {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({ success: false, message: 'Email address is required' });
    }

    const normalizedEmail = normalizeEmail(email);
    const user = await User.findOne({ email: normalizedEmail });

    if (user && user.isEmailVerified) {
      if (hasResendCooldown(user.passwordResetLastSentAt)) {
        return res.status(200).json({ success: true, message: 'If an account exists for this email, a reset code has been sent.', retryAfter: secondsUntilResend(user.passwordResetLastSentAt) });
      }

      const otp = createOtp();
      user.passwordResetOtpHash = hashToken(otp);
      user.passwordResetOtpExpires = Date.now() + OTP_EXPIRES_MS;
      user.passwordResetOtpAttempts = 0;
      user.passwordResetLastSentAt = new Date();
      user.passwordResetAuthorizationHash = null;
      user.passwordResetAuthorizationExpires = null;
      await user.save();

      const emailResult = await sendOtpEmail({ to: user.email, otp, purpose: 'Password Reset Code' });
      if (!emailResult.sent) {
        return res.status(503).json({ success: false, message: emailResult.message, emailDelivery: { sent: false, code: emailResult.code } });
      }
    }

    return res.status(200).json({
      success: true,
      message: 'If an account exists for this email, a reset code has been sent.'
    });
  } catch (error) {
    next(error);
  }
};

export const resetPassword = async (req, res, next) => {
  try {
    const { token, resetToken, newPassword } = req.body;
    const suppliedToken = resetToken || token;

    if (!suppliedToken || !newPassword) {
      return res.status(400).json({ success: false, message: 'Token and new password are required' });
    }

    if (!isStrongPassword(newPassword)) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 8 characters and include uppercase, lowercase, and a number.'
      });
    }

    const hashedToken = hashToken(suppliedToken);
    const user = await User.findOne({
      $or: [
        { passwordResetAuthorizationHash: hashedToken, passwordResetAuthorizationExpires: { $gt: Date.now() } },
        { passwordResetTokenHash: hashedToken, passwordResetExpires: { $gt: Date.now() } }
      ]
    });

    if (!user) {
      return res.status(400).json({ success: false, message: 'Invalid or expired password reset token' });
    }

    user.password = await bcrypt.hash(newPassword, 10);
    user.passwordResetTokenHash = null;
    user.passwordResetExpires = null;
    user.passwordResetAuthorizationHash = null;
    user.passwordResetAuthorizationExpires = null;
    user.passwordResetOtpHash = null;
    user.passwordResetOtpExpires = null;
    user.passwordResetOtpAttempts = 0;
    user.resetPasswordToken = null;
    user.resetPasswordExpires = null;
    await user.save();

    return res.status(200).json({ success: true, message: 'Your password has been reset successfully. You can now log in with your new password.' });
  } catch (error) {
    next(error);
  }
};

export const verifyResetOtp = async (req, res, next) => {
  try {
    const normalizedEmail = normalizeEmail(req.body.email);
    const { otp } = req.body;
    const user = await User.findOne({ email: normalizedEmail, isEmailVerified: true });

    if (!user || !user.passwordResetOtpHash || !user.passwordResetOtpExpires || user.passwordResetOtpExpires <= new Date()) {
      return res.status(400).json({ success: false, message: 'Invalid or expired reset code.' });
    }

    if (user.passwordResetOtpAttempts >= MAX_OTP_ATTEMPTS) {
      return res.status(429).json({ success: false, message: 'Too many incorrect attempts. Request a new code.' });
    }

    if (!/^\d{6}$/.test(String(otp)) || hashToken(otp) !== user.passwordResetOtpHash) {
      user.passwordResetOtpAttempts += 1;
      await user.save();
      return res.status(400).json({ success: false, message: 'Invalid reset code.' });
    }

    const resetToken = createPasswordResetToken();
    user.passwordResetAuthorizationHash = hashToken(resetToken);
    user.passwordResetAuthorizationExpires = Date.now() + 10 * 60 * 1000;
    user.passwordResetOtpHash = null;
    user.passwordResetOtpExpires = null;
    user.passwordResetOtpAttempts = 0;
    await user.save();

    return res.status(200).json({ success: true, resetToken, message: 'Reset code verified. Create a new password.' });
  } catch (error) {
    next(error);
  }
};

export const logoutUser = async (req, res) => {
  res.clearCookie('skillbridge_token', { path: '/' });
  return res.status(200).json({ success: true, message: 'Logout successful' });
};

