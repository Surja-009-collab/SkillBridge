import { ArrowRight, BriefcaseBusiness, CheckCircle2, Eye, EyeOff, GraduationCap, Lock, Mail, Sparkles } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import AuthBrand from '../components/shared/AuthBrand';
import AuthHeroPanel from '../components/shared/AuthHeroPanel';
import { useAuth } from '../context/AuthContext';

const featureCards = [
  {
    icon: Sparkles,
    title: 'Discover Your Potential',
  },
  {
    icon: GraduationCap,
    title: 'Learn New Skills'
  },
  {
    icon: BriefcaseBusiness,
    title: 'Build Your Career'
  }
];

export default function LoginPage({ adminOnly = false }) {
  const { login, adminLogin, resendVerification } = useAuth();
  const location = useLocation();
  const isAdminLogin = adminOnly || location.pathname === '/admin/login';
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [serverError, setServerError] = useState('');
  const [resendState, setResendState] = useState({ loading: false, email: '', sent: false });
  const { register, handleSubmit, setError, getValues, formState: { errors, isSubmitting } } = useForm();

  const onSubmit = async (values) => {
    setServerError('');

    try {
      const userData = isAdminLogin
        ? await adminLogin(values.email, values.password)
        : await login(values.email, values.password);
      toast.success(isAdminLogin ? 'Admin access granted.' : 'Welcome back to SkillBridge!');
      navigate(userData?.role === 'admin' ? '/dashboard/admin/users' : userData?.role === 'author' ? '/dashboard/author' : '/dashboard');
    } catch (err) {
      const message = err?.response?.data?.message || err?.message || 'Sign in failed';
      setServerError(message);
      if (!isAdminLogin && message.toLowerCase().includes('verify your email')) {
        setResendState({ loading: false, email: values.email, sent: false });
      }
      if (message.toLowerCase().includes('invalid') || message.toLowerCase().includes('credentials')) {
        setError('email', { message: 'Invalid email or password' });
        setError('password', { message: 'Invalid email or password' });
      } else {
        toast.error(message);
      }
    }
  };

  const handleResendVerification = async () => {
    const email = getValues('email');
    if (!email) {
      setServerError('Enter your email first to resend the verification link.');
      return;
    }

    setResendState({ loading: true, email, sent: false });
    try {
      const response = await resendVerification(email);
      setResendState({ loading: false, email, sent: true });
      toast.success(response.message || 'Verification email sent.');
    } catch (err) {
      const message = err?.response?.data?.message || err?.message || 'Unable to resend verification email.';
      setServerError(message);
      toast.error(message);
      setResendState({ loading: false, email, sent: false });
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card grid grid-cols-1 overflow-hidden border border-slate-200/80 bg-white/90 shadow-[0_24px_70px_rgba(15,23,42,0.14)] lg:grid-cols-[52%_48%]">
        <div className="auth-column auth-form-column relative flex items-center justify-center">
          <div className="auth-form-content relative">
            <AuthBrand />

            <div className="auth-badge inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold">
              <CheckCircle2 size={14} />
              {isAdminLogin ? 'Administrator access' : 'Welcome back'}
            </div>

            <h1 className="auth-title mt-4 text-3xl font-bold leading-[1.08] tracking-tight sm:text-[34px]">
              {isAdminLogin ? 'Sign in to the SkillBridge admin console' : <>Sign in to<br />your <span className="auth-gradient-text">SkillBridge</span> account</>}
            </h1>
            {isAdminLogin ? (
              <p className="mt-3 text-base text-slate-600">Manage users and platform operations from one secure workspace.</p>
            ) : (
              <>
                <p className="mt-2 text-base font-semibold text-slate-600">Your journey toward a brighter career starts here.</p>
                <p className="mt-1 max-w-lg text-[15px] leading-6 text-slate-500">Discover your strengths, develop new skills, and prepare for the career you want.</p>
              </>
            )}

            <form className="auth-form mt-6 flex flex-col" onSubmit={handleSubmit(onSubmit)} noValidate>
              <div className="space-y-1.5">
                <Input
                  label="Email"
                  type="email"
                  icon={Mail}
                  autoComplete="email"
                  placeholder="you@gmail.com"
                  error={errors.email?.message}
                  className="auth-input"
                  {...register('email', {
                    required: 'Email is required',
                    pattern: {
                      value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                      message: 'Enter a valid email address'
                    }
                  })}
                />
              </div>

              <div className="space-y-1.5">
                <div className="relative">
                  <Input
                    label="Password"
                    type={showPassword ? 'text' : 'password'}
                    icon={Lock}
                    autoComplete="current-password"
                    placeholder="Enter your password"
                    error={errors.password?.message}
                    className="auth-input pr-12"
                    {...register('password', {
                      required: 'Password is required',
                      minLength: { value: 8, message: 'Password must be at least 8 characters' }
                    })}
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
              </div>

              <div className="flex items-center justify-between gap-3 pt-0.5 text-sm">
                <label className="flex items-center gap-2 text-slate-600">
                    <input type="checkbox" className="auth-checkbox h-4 w-4 rounded border-slate-300" />
                  Remember me
                </label>
                  <Link to={isAdminLogin ? '/login' : '/forgot-password'} className="font-medium text-indigo-600 transition hover:text-violet-600">
                  {isAdminLogin ? 'Return to standard login' : 'Forgot password?'}
                </Link>
              </div>

              {serverError && (
                <div className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">
                  {serverError}
                  {serverError.toLowerCase().includes('verify your email') && (
                    <button
                      type="button"
                      onClick={handleResendVerification}
                      disabled={resendState.loading}
                      className="mt-2 inline-flex items-center font-semibold text-indigo-700 underline disabled:opacity-60"
                    >
                      {resendState.loading ? 'Sending...' : 'Resend Verification Email'}
                    </button>
                  )}
                </div>
              )}

              {resendState.sent && (
                <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-700">
                  Verification email sent to {resendState.email}.
                </div>
              )}

              <Button type="submit" fullWidth loading={isSubmitting} size="lg" icon={ArrowRight} className="auth-submit mt-1">
                {isSubmitting ? 'Signing in...' : isAdminLogin ? 'Admin Sign In' : 'Sign In'}
              </Button>
            </form>

            <p className="mt-3 text-center text-sm text-slate-600">
              {isAdminLogin ? 'Authorized administrators only.' : <>Don’t have an account?{' '}<Link to="/register" className="font-semibold text-indigo-600 transition hover:text-violet-600">Create one <ArrowRight className="inline" size={15} /></Link></>}
            </p>
          </div>
        </div>

        <AuthHeroPanel>
          <div className="auth-hero-cards">
            {featureCards.map(({ icon: Icon, title }) => (
              <div key={title} className="auth-glass-card auth-feature-card flex min-h-[70px] items-center gap-3 px-4 py-3 transition hover:-translate-y-0.5 hover:bg-white/15">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/15 text-white"><Icon size={17} /></span>
                <span className="min-w-0 flex-1 text-sm font-semibold text-white">{title}</span>
                <ArrowRight size={15} className="shrink-0 text-white/80" />
              </div>
            ))}
            <div className="auth-glass-card px-4 py-3">
              <p className="text-sm font-semibold leading-5 text-white">Every student has a unique journey.<br />Every skill opens a new opportunity.</p>
            </div>
          </div>
        </AuthHeroPanel>
      </div>
    </div>
  );
}
