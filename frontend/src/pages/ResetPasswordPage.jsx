import { CheckCircle2, Eye, EyeOff, Lock, ShieldCheck } from 'lucide-react';
import { useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import { useAuth } from '../context/AuthContext';

const getPasswordStrength = (password = '') => {
  if (!password) return { label: 'No password', score: 0, valid: false };
  let score = 0;
  if (password.length >= 8) score += 1;
  if (/[A-Z]/.test(password)) score += 1;
  if (/[a-z]/.test(password)) score += 1;
  if (/\d/.test(password)) score += 1;
  if (/[^A-Za-z0-9]/.test(password)) score += 1;

  if (score <= 2) return { label: 'Weak', score, valid: false };
  if (score <= 4) return { label: 'Good', score, valid: true };
  return { label: 'Strong', score, valid: true };
};

export default function ResetPasswordPage() {
  const { token: routeToken } = useParams();
  const [searchParams] = useSearchParams();
  const { resetPassword } = useAuth();
  const navigate = useNavigate();

  const [token, setToken] = useState(routeToken || searchParams.get('resetToken') || searchParams.get('token') || '');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const strength = useMemo(() => getPasswordStrength(newPassword), [newPassword]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!token) {
      toast.error('Reset token is required');
      return;
    }

    if (!/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/.test(newPassword)) {
      toast.error('Password must be at least 8 characters and include uppercase, lowercase, and a number.');
      return;
    }

    if (newPassword !== confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }

    setLoading(true);
    try {
      const data = await resetPassword(token, newPassword);
      toast.success(data.message || 'Password reset successfully!');
      setSuccess(true);
    } catch (err) {
      const msg = err.response?.data?.message || err.message || 'Failed to reset password';
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="recovery-page relative flex items-center justify-center px-4 py-8 sm:px-6">
      <div className="w-full max-w-md rounded-[24px] border border-white/80 bg-white p-5 shadow-[0_28px_70px_rgba(15,23,42,0.14)] sm:p-7">
        <div className="text-center">
          <div className={`mx-auto flex h-12 w-12 items-center justify-center rounded-2xl ${success ? 'bg-emerald-100 text-emerald-600' : 'bg-primary-50 text-primary-600'}`}>
            {success ? <CheckCircle2 size={24} /> : <ShieldCheck size={24} />}
          </div>
          <p className="mt-4 text-xs font-semibold uppercase tracking-[0.3em] text-primary-600">Account security</p>
          <h1 className="mt-2 text-2xl font-bold text-slate-900">{success ? 'Password reset successfully!' : 'Create a new password'}</h1>
          <p className="mt-2 text-sm text-slate-600">{success ? 'Your account is secure again. You can now sign in with your new password.' : 'Choose a strong password to keep your account safe.'}</p>
        </div>

        {success ? (
          <Button type="button" fullWidth size="lg" className="mt-8" onClick={() => navigate('/login')}>
            Back to Login
          </Button>
        ) : (

        <form onSubmit={handleSubmit} className="mt-8 space-y-5">
          {!routeToken && (
            <Input
              label="Reset token"
              type="text"
              placeholder="Paste the reset token here"
              value={token}
              onChange={(e) => setToken(e.target.value)}
              required
            />
          )}

          <div className="relative">
            <Input
              label="New Password"
              type={showPassword ? 'text' : 'password'}
              icon={Lock}
              placeholder="Enter your new password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="pr-12"
              required
            />
            <button
              type="button"
              onClick={() => setShowPassword((value) => !value)}
              className="absolute right-3 top-[58%] -translate-y-1/2 rounded-md p-1 text-slate-500 transition hover:bg-slate-100 hover:text-slate-700"
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2">
            <div className="mb-2 flex items-center justify-between text-xs font-medium text-slate-600">
              <span>Password strength</span>
              <span className={strength.valid ? 'text-emerald-600' : 'text-amber-600'}>{strength.label}</span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200">
              <div
                className={`h-full rounded-full transition-all duration-300 ${
                  strength.score <= 2 ? 'bg-rose-400' : strength.score <= 4 ? 'bg-amber-400' : 'bg-emerald-500'
                }`}
                style={{ width: `${Math.min((strength.score / 5) * 100, 100)}%` }}
              />
            </div>
            <ul className="mt-3 grid gap-1 text-xs text-slate-600 sm:grid-cols-2">
              <li className={newPassword.length >= 8 ? 'text-emerald-600' : ''}>8+ characters</li>
              <li className={/[A-Z]/.test(newPassword) ? 'text-emerald-600' : ''}>Uppercase letter</li>
              <li className={/[a-z]/.test(newPassword) ? 'text-emerald-600' : ''}>Lowercase letter</li>
              <li className={/\d/.test(newPassword) ? 'text-emerald-600' : ''}>Number</li>
            </ul>
          </div>

          <div className="relative">
            <Input
              label="Confirm New Password"
              type={showConfirmPassword ? 'text' : 'password'}
              icon={Lock}
              placeholder="Confirm your new password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="pr-12"
              required
            />
            <button
              type="button"
              onClick={() => setShowConfirmPassword((value) => !value)}
              className="absolute right-3 top-[58%] -translate-y-1/2 rounded-md p-1 text-slate-500 transition hover:bg-slate-100 hover:text-slate-700"
              aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
            >
              {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>

          <Button type="submit" fullWidth loading={loading} size="lg">
            {loading ? 'Resetting...' : 'Reset Password'}
          </Button>
        </form>
        )}

        <p className="mt-6 text-center text-sm text-slate-500">
          Back to <Link to="/login" className="font-semibold text-primary-600">Sign in</Link>
        </p>
      </div>
    </div>
  );
}
