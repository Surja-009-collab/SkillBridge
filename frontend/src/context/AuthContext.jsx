import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import apiClient from '../services/apiClient';

const AuthContext = createContext(null);

const getStoredUser = () => {
  try {
    const raw = localStorage.getItem('skillbridge_user');
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => getStoredUser());
  const [loading, setLoading] = useState(true);

  const clearSession = useCallback(() => {
    localStorage.removeItem('skillbridge_token');
    localStorage.removeItem('skillbridge_user');
    setUser(null);
  }, []);

  useEffect(() => {
    const token = localStorage.getItem('skillbridge_token');
    if (!token) {
      setLoading(false);
      return;
    }

    apiClient.get('/me')
      .then((res) => {
        if (res.data?.success && res.data?.user) {
          const nextUser = res.data.user;
          localStorage.setItem('skillbridge_user', JSON.stringify(nextUser));
          setUser(nextUser);
        } else {
          clearSession();
        }
      })
      .catch(() => {
        clearSession();
      })
      .finally(() => setLoading(false));
  }, [clearSession]);

  const login = useCallback(async (email, password) => {
    const res = await apiClient.post('/login', { email, password });
    if (res.data?.success) {
      const { token, user: userData } = res.data;
      localStorage.setItem('skillbridge_token', token);
      localStorage.setItem('skillbridge_user', JSON.stringify(userData));
      setUser(userData);
      return userData;
    }
    throw new Error(res.data?.message || 'Login failed');
  }, []);

  const adminLogin = useCallback(async (email, password) => {
    const res = await apiClient.post('/admin/login', { email, password });
    if (res.data?.success) {
      const { token, user: userData } = res.data;
      localStorage.setItem('skillbridge_token', token);
      localStorage.setItem('skillbridge_user', JSON.stringify(userData));
      setUser(userData);
      return userData;
    }
    throw new Error(res.data?.message || 'Invalid admin credentials');
  }, []);

  const register = useCallback(async (data) => {
    const res = await apiClient.post('/register', {
      name: data.name,
      email: data.email,
      password: data.password,
    });
    if (res.data?.success) {
      return { success: true, requiresVerification: res.data.requiresVerification, email: res.data.email };
    }
    throw new Error(res.data?.message || 'Registration failed');
  }, []);

  const logout = useCallback(async () => {
    try {
      await apiClient.post('/logout');
    } catch {
      // ignore logout errors and clear local session anyway
    }
    clearSession();
  }, [clearSession]);

  const updateUser = useCallback(async (updates) => {
    const res = await apiClient.put('/profile', updates);
    if (res.data?.success) {
      const updated = res.data.user;
      localStorage.setItem('skillbridge_user', JSON.stringify(updated));
      setUser(updated);
      return updated;
    }
    throw new Error(res.data?.message || 'Profile update failed');
  }, []);

  const forgotPassword = useCallback(async (email) => {
    const res = await apiClient.post('/forgot-password', { email });
    if (res.data?.success) {
      return res.data;
    }
    throw new Error(res.data?.message || 'Failed to process request');
  }, []);

  const resendVerification = useCallback(async (email) => {
    const res = await apiClient.post('/resend-verification', { email });
    if (res.data?.success) {
      return res.data;
    }
    throw new Error(res.data?.message || 'Failed to resend verification email');
  }, []);

  const verifyEmailOtp = useCallback(async (email, otp) => {
    const res = await apiClient.post('/verify-email-otp', { email, otp });
    if (res.data?.success) return res.data;
    throw new Error(res.data?.message || 'Verification failed');
  }, []);

  const resendVerificationOtp = useCallback(async (email) => {
    const res = await apiClient.post('/resend-verification-otp', { email });
    if (res.data?.success) return res.data;
    throw new Error(res.data?.message || 'Unable to resend verification code');
  }, []);

  const verifyResetOtp = useCallback(async (email, otp) => {
    const res = await apiClient.post('/verify-reset-otp', { email, otp });
    if (res.data?.success) return res.data;
    throw new Error(res.data?.message || 'Reset code verification failed');
  }, []);

  const resetPassword = useCallback(async (token, newPassword) => {
    const res = await apiClient.post('/reset-password', { token, newPassword });
    if (res.data?.success) {
      return res.data;
    }
    throw new Error(res.data?.message || 'Failed to reset password');
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading, login, adminLogin, register, logout, updateUser, forgotPassword, resendVerification, verifyEmailOtp, resendVerificationOtp, verifyResetOtp, resetPassword, isAuthenticated: !!user }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}

export default AuthContext;
