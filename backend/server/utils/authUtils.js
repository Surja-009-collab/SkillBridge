import crypto from 'crypto';

export const normalizeEmail = (value = '') => String(value).trim().toLowerCase();

export const isStrongPassword = (value = '') => /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/.test(String(value));

export const hashToken = (token = '') => crypto.createHash('sha256').update(String(token)).digest('hex');

export const sanitizeUser = (user) => {
  if (!user) return null;

  const rawUser = typeof user.toObject === 'function' ? user.toObject() : { ...user };
  const {
    password,
    passwordHash,
    resetPasswordToken,
    resetPasswordExpires,
    emailVerificationTokenHash,
    emailVerificationOtpExpires,
    emailVerificationOtpAttempts,
    emailVerificationLastSentAt,
    emailVerificationExpires,
    emailVerificationOtpHash,
    passwordResetTokenHash,
    passwordResetOtpExpires,
    passwordResetOtpAttempts,
    passwordResetLastSentAt,
    passwordResetAuthorizationExpires,
    passwordResetOtpHash,
    passwordResetAuthorizationHash,
    __v,
    ...safeUser
  } = rawUser;
  const userId = safeUser._id || safeUser.id;

  return {
    ...safeUser,
    id: userId,
    _id: userId,
  };
};
