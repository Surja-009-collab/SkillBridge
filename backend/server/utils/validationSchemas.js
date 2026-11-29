export const registerSchema = {
  name: { required: true, type: 'string', minLength: 2 },
  email: { required: true, type: 'string', format: 'email' },
  password: { required: true, type: 'string', minLength: 8 }
};

export const loginSchema = {
  email: { required: true, type: 'string', format: 'email' },
  password: { required: true, type: 'string', minLength: 8 }
};

export const profileUpdateSchema = {
  name: { type: 'string', minLength: 2 },
  email: { type: 'string', format: 'email' },
  profileImage: { type: 'string' }
};

export const forgotPasswordSchema = {
  email: { required: true, type: 'string', format: 'email' }
};

export const resendVerificationSchema = {
  email: { required: true, type: 'string', format: 'email' }
};

export const resetPasswordSchema = {
  token: { type: 'string' },
  resetToken: { type: 'string' },
  newPassword: { required: true, type: 'string', minLength: 8 }
};

export const emailOtpSchema = {
  email: { required: true, type: 'string', format: 'email' },
  otp: { required: true, type: 'string', minLength: 6 }
};

export const resetTokenPasswordSchema = {
  resetToken: { required: true, type: 'string' },
  newPassword: { required: true, type: 'string', minLength: 8 }
};

