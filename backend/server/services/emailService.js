import nodemailer from 'nodemailer';
import { env } from '../config/env.js';

const createTransporter = () => {
  if (!isSmtpConfigured()) {
    return null;
  }

  return nodemailer.createTransport({
    host: env.smtpHost,
    port: env.smtpPort,
    secure: env.smtpSecure,
    connectionTimeout: 10000,
    greetingTimeout: 10000,
    socketTimeout: 10000,
    auth: {
      user: env.smtpUser,
      pass: env.smtpPass
    }
  });
};

const isPlaceholder = (value) => !value || value.startsWith('YOUR_') || value.startsWith('your-');

export const isSmtpConfigured = () => (
  !isPlaceholder(env.smtpUser) && !isPlaceholder(env.smtpPass)
);

const getSmtpError = (error) => {
  const code = String(error?.code || '').toUpperCase();
  const responseCode = Number(error?.responseCode);

  if (code === 'EAUTH' || responseCode === 535 || responseCode === 534) {
    return {
      code: 'SMTP_AUTH_FAILED',
      message: 'Email service authentication failed. Please check the SMTP configuration.'
    };
  }

  return {
    code: 'SMTP_SEND_FAILED',
    message: 'Email service is temporarily unavailable. Please try again later.'
  };
};

export const verifySmtpConnection = async () => {
  if (!isSmtpConfigured()) {
    console.warn('[email] Email service is not configured. Set SMTP_USER and SMTP_PASS in backend/server/.env.');
    return { configured: false, connected: false };
  }

  try {
    await createTransporter().verify();
    console.log(`[email] SMTP connection verified for ${env.smtpHost} as ${env.smtpUser}`);
    return { configured: true, connected: true };
  } catch (error) {
    const smtpError = getSmtpError(error);
    console.error(`[email] SMTP connection failed (${smtpError.code}) for ${env.smtpHost} as ${env.smtpUser}`);
    return { configured: true, connected: false, code: smtpError.code };
  }
};

const buildVerificationHtml = (verifyUrl) => `
  <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;padding:24px;border:1px solid #e2e8f0;border-radius:12px;background:#fff;">
    <div style="text-align:center;margin-bottom:24px;">
      <h2 style="color:#4f46e5;margin:0;font-size:24px;">SkillBridge</h2>
      <p style="color:#64748b;font-size:14px;margin-top:4px;">Email Verification</p>
    </div>
    <p style="color:#334155;font-size:16px;">Welcome to SkillBridge!</p>
    <p style="color:#334155;font-size:16px;line-height:1.6;">Please verify your email address to activate your account.</p>
    <div style="text-align:center;margin:32px 0;">
      <a href="${verifyUrl}" style="background-color:#4f46e5;color:#fff;padding:12px 28px;text-decoration:none;border-radius:8px;font-weight:bold;display:inline-block;font-size:16px;">Verify Email Address</a>
    </div>
    <p style="color:#64748b;font-size:14px;line-height:1.5;">This link will expire soon. If you did not sign up for SkillBridge, you can ignore this message.</p>
  </div>
`;

const buildPasswordResetHtml = (resetUrl) => `
  <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;padding:24px;border:1px solid #e2e8f0;border-radius:12px;background:#fff;">
    <div style="text-align:center;margin-bottom:24px;">
      <h2 style="color:#4f46e5;margin:0;font-size:24px;">SkillBridge</h2>
      <p style="color:#64748b;font-size:14px;margin-top:4px;">Password Reset</p>
    </div>
    <p style="color:#334155;font-size:16px;">Hello,</p>
    <p style="color:#334155;font-size:16px;line-height:1.6;">We received a request to reset your password.</p>
    <p style="color:#334155;font-size:16px;line-height:1.6;">Click below to create a new password.</p>
    <div style="text-align:center;margin:32px 0;">
      <a href="${resetUrl}" style="background-color:#4f46e5;color:#fff;padding:12px 28px;text-decoration:none;border-radius:8px;font-weight:bold;display:inline-block;font-size:16px;">Reset Password</a>
    </div>
    <p style="color:#64748b;font-size:14px;line-height:1.5;">This link expires in 15 minutes. If you did not request this, you can ignore this email.</p>
  </div>
`;

const buildOtpHtml = ({ otp, purpose }) => `
  <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;padding:32px;border:1px solid #e2e8f0;border-radius:16px;background:#fff;color:#334155;">
    <div style="text-align:center;margin-bottom:28px;">
      <div style="display:inline-block;padding:10px 14px;border-radius:12px;background:#4f46e5;color:#fff;font-size:20px;font-weight:bold;">S</div>
      <h2 style="color:#0f172a;margin:12px 0 4px;font-size:24px;">SkillBridge</h2>
      <p style="color:#64748b;font-size:14px;margin:0;">${purpose}</p>
    </div>
    <p style="font-size:16px;line-height:1.6;">Hello,</p>
    <p style="font-size:16px;line-height:1.6;">Welcome to SkillBridge. Use the verification code below to continue:</p>
    <div style="margin:28px auto;padding:18px;text-align:center;border-radius:12px;background:#eef2ff;color:#3730a3;font-size:32px;font-weight:bold;letter-spacing:8px;">${otp}</div>
    <p style="color:#64748b;font-size:14px;line-height:1.6;">This code expires in 10 minutes. If you did not request this code, you can safely ignore this email.</p>
    <p style="color:#64748b;font-size:14px;margin-top:28px;">Regards,<br />SkillBridge Team</p>
  </div>
`;

export const sendOtpEmail = async ({ to, otp, purpose = 'Email Verification Code' }) => {
  const transporter = createTransporter();

  if (!transporter) {
    return {
      sent: false,
      code: 'SMTP_NOT_CONFIGURED',
      message: 'Email service is not configured. Please contact the administrator.'
    };
  }

  try {
    const info = await transporter.sendMail({
      from: env.emailFrom,
      to,
      subject: purpose === 'Password Reset Code' ? 'Your SkillBridge Password Reset Code' : 'Your SkillBridge Email Verification Code',
      html: buildOtpHtml({ otp, purpose })
    });

    return { sent: true, messageId: info.messageId };
  } catch (error) {
    const smtpError = getSmtpError(error);
    console.error(`[email] OTP email failed (${smtpError.code}) for recipient ${to}`);
    return { sent: false, code: smtpError.code, message: smtpError.message };
  }
};

export const sendVerificationEmail = async ({ to, verifyUrl }) => {
  const transporter = createTransporter();

  if (!transporter) {
    return {
      sent: false,
      code: 'SMTP_NOT_CONFIGURED',
      message: 'Email service is not configured. Please contact the administrator.'
    };
  }

  try {
    const info = await transporter.sendMail({
      from: env.emailFrom,
      to,
      subject: 'Verify your SkillBridge Email Address',
      html: buildVerificationHtml(verifyUrl)
    });

    return { sent: true, messageId: info.messageId };
  } catch (error) {
    const smtpError = getSmtpError(error);
    console.error(`[email] Verification email failed (${smtpError.code}) for recipient ${to}`);
    return { sent: false, code: smtpError.code, message: smtpError.message };
  }
};

export const sendPasswordResetEmail = async ({ to, resetUrl }) => {
  const transporter = createTransporter();

  if (!transporter) {
    return {
      sent: false,
      code: 'SMTP_NOT_CONFIGURED',
      message: 'Email service is not configured. Please contact the administrator.'
    };
  }

  try {
    const info = await transporter.sendMail({
      from: env.emailFrom,
      to,
      subject: 'Reset Your SkillBridge Password',
      html: buildPasswordResetHtml(resetUrl)
    });

    return { sent: true, messageId: info.messageId };
  } catch (error) {
    const smtpError = getSmtpError(error);
    console.error(`[email] Password reset email failed (${smtpError.code}) for recipient ${to}`);
    return { sent: false, code: smtpError.code, message: smtpError.message };
  }
};

