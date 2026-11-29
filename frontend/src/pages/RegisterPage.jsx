import { ArrowRight, BriefcaseBusiness, CheckCircle2, Eye, EyeOff, GraduationCap, Lock, Mail, Sparkles, UserRound } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { Link, useNavigate } from 'react-router-dom';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import AuthBrand from '../components/shared/AuthBrand';
import AuthHeroPanel from '../components/shared/AuthHeroPanel';
import { useAuth } from '../context/AuthContext';

const featureCards = [
  {
    icon: Sparkles,
    title: 'Real Projects',
    text: 'Build confidence through practical experiences.'
  },
  {
    icon: GraduationCap,
    title: 'Expert Guidance',
    text: 'Get support as you shape your next direction.'
  },
  {
    icon: BriefcaseBusiness,
    title: 'Career Support',
    text: 'Move closer to opportunities that fit your goals.'
  }
];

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

export default function RegisterPage() {
  const { register: createAccount } = useAuth();
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [serverError, setServerError] = useState('');
  const { register, handleSubmit, watch, setError, formState: { errors, isSubmitting } } = useForm();

  const password = watch('password', '');
  const strength = useMemo(() => getPasswordStrength(password), [password]);

  const onSubmit = async (values) => {
    setServerError('');
    try {
      const registration = await createAccount({
        name: values.name,
        email: values.email,
        password: values.password,
        careerGoal: values.careerGoal || 'General'
      });
      toast.success('Verification code sent to your email.');
      navigate(`/verify-email?email=${encodeURIComponent(registration.email || values.email)}`);
    } catch (err) {
      const message = err?.code === 'ECONNABORTED' || err?.code === 'ETIMEDOUT'
        ? 'The server is taking longer than expected to wake up. Please wait a moment and try again.'
        : !err?.response
          ? 'We could not reach the account service. Check your connection and try again.'
          : err.response.data?.message || 'Registration failed. Please try again.';
      setServerError(message);
      if (message.toLowerCase().includes('email already')) {
        setError('email', { message: 'This email is already registered. Try signing in.' });
      } else if (message.toLowerCase().includes('password')) {
        setError('password', { message: message });
      } else {
        toast.error(message);
      }
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card grid grid-cols-1 overflow-hidden border border-slate-200/80 bg-white/90 shadow-[0_24px_70px_rgba(15,23,42,0.14)] lg:grid-cols-[52%_48%]">
        <div className="auth-column auth-form-column flex items-center justify-center">
          <div className="auth-form-content">
            <AuthBrand />

            <div className="auth-badge inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold">
              <CheckCircle2 size={14} />
              Start your journey
            </div>

            <h1 className="auth-title mt-4 text-3xl font-bold leading-[1.08] tracking-tight sm:text-[34px]">
              Create your SkillBridge account
            </h1>
            <p className="mt-3 text-base text-slate-600">
              Start your journey toward your dream career.
            </p>

            <form className="auth-form mt-6 flex flex-col" onSubmit={handleSubmit(onSubmit)} noValidate>
              <div className="space-y-1.5">
                <Input
                  label="Full name"
                  icon={UserRound}
                  autoComplete="name"
                  placeholder="Alex Johnson"
                  className="auth-input"
                  error={errors.name?.message}
                  {...register('name', {
                    required: 'Full name is required',
                    minLength: { value: 2, message: 'Name must be at least 2 characters' }
                  })}
                />
              </div>

              <div className="space-y-1.5">
                <Input
                  label="Email address"
                  type="email"
                  icon={Mail}
                  autoComplete="email"
                  placeholder="you@example.com"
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
                    autoComplete="new-password"
                    placeholder="Create a strong password"
                    error={errors.password?.message}
                    className="auth-input pr-12"
                    {...register('password', {
                      required: 'Password is required',
                      validate: (value) =>
                        /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/.test(value) ||
                        'Password must be at least 8 characters and include uppercase, lowercase, and a number.'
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

                <div className="mt-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2">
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
                  <ul className="mt-2 grid gap-1 text-[11px] text-slate-600 sm:grid-cols-2">
                    <li className="flex items-center gap-2">• At least 8 characters</li>
                    <li className="flex items-center gap-2">• One uppercase letter</li>
                    <li className="flex items-center gap-2">• One lowercase letter</li>
                    <li className="flex items-center gap-2">• One number</li>
                  </ul>
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="relative">
                  <Input
                    label="Confirm password"
                    type={showConfirmPassword ? 'text' : 'password'}
                    icon={Lock}
                    autoComplete="new-password"
                    placeholder="Re-enter your password"
                    error={errors.confirmPassword?.message}
                    className="auth-input pr-12"
                    {...register('confirmPassword', {
                      required: 'Please confirm your password',
                      validate: (value) => value === watch('password') || 'Passwords do not match'
                    })}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword((value) => !value)}
                    className="absolute right-3 top-[58%] -translate-y-1/2 rounded-md p-1 text-slate-500 transition hover:bg-slate-100 hover:text-slate-700"
                    aria-label={showConfirmPassword ? 'Hide confirmation password' : 'Show confirmation password'}
                  >
                    {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-sm font-medium text-slate-700">Career goal</label>
                <select
                  {...register('careerGoal')}
                  className="auth-input w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-900 transition focus:outline-none focus:ring-2"
                >
                  <option value="">Select an option</option>
                  <option value="Computer & Technology">Computer & Technology</option>
                  <option value="Engineering">Engineering</option>
                  <option value="Business & Management">Business & Management</option>
                  <option value="Science & Research">Science & Research</option>
                  <option value="Healthcare & Medical">Healthcare & Medical</option>
                  <option value="Arts, Design & Media">Arts, Design & Media</option>
                  <option value="Education & Social Sciences">Education & Social Sciences</option>
                  <option value="Law & Public Services">Law & Public Services</option>
                  <option value="Agriculture & Environment">Agriculture & Environment</option>
                  <option value="Hospitality & Tourism">Hospitality & Tourism</option>
                  <option value="Finance & Banking">Finance & Banking</option>
                  <option value="Sports & Fitness">Sports & Fitness</option>
                  <option value="Aviation & Transportation">Aviation & Transportation</option>
                  <option value="Other / Not Sure Yet">Other / Not Sure Yet</option>
                </select>
              </div>

              <label className="flex items-start gap-3 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-600">
                <input
                  type="checkbox"
                  {...register('terms', {
                    required: 'You must accept the terms and conditions'
                  })}
                  className="auth-checkbox mt-1 h-4 w-4 rounded border-slate-300"
                />
                <span>
                  I agree to the <Link to="/terms" className="font-medium text-indigo-600 transition hover:text-violet-600">Terms and Conditions</Link> and the <Link to="/privacy" className="font-medium text-indigo-600 transition hover:text-violet-600">privacy policy</Link>.
                </span>
              </label>
              {errors.terms && <p className="text-xs text-rose-500">{errors.terms.message}</p>}

              {serverError && (
                <div role="alert" aria-live="polite" className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">
                  {serverError}
                </div>
              )}

              <Button type="submit" fullWidth loading={isSubmitting} size="lg" className="auth-submit mt-1">
                {isSubmitting ? 'Creating account... this may take a moment' : 'Create Account'}
              </Button>
            </form>

            <p className="mt-6 text-center text-sm text-slate-600">
              Already have an account?{' '}
              <Link to="/login" className="font-semibold text-indigo-600 transition hover:text-violet-600">
                Sign in
              </Link>
            </p>
          </div>
        </div>

        <AuthHeroPanel>
          <div className="auth-hero-cards">
            <div className="auth-glass-card p-5">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-medium uppercase tracking-[0.2em] text-white/90">
                  SkillBridge
                </span>
                <span className="rounded-full border border-white/20 bg-white/10 px-2 py-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-white/90">
                  Live
                </span>
              </div>

              <div className="auth-glass-inset mt-6 rounded-2xl p-4">
                <div className="flex items-center justify-between text-xs text-white/75">
                  <span>Career growth</span>
                  <span>Weekly goals</span>
                </div>
                <div className="mt-6 flex items-end gap-3">
                  {[48, 72, 96, 68, 110].map((height, index) => (
                    <div key={index} className="flex-1 rounded-t-2xl bg-gradient-to-t from-white/80 to-indigo-200/80" style={{ height: `${height}px` }} />
                  ))}
                </div>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-1">
              {featureCards.map(({ icon: Icon, title, text }) => (
                <div key={title} className="auth-glass-card flex items-start gap-3 p-3.5 transition hover:bg-white/15">
                  <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/15 text-white shadow-inner">
                    <Icon size={18} />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-white">{title}</p>
                    <p className="mt-1 text-xs leading-5 text-white/75">{text}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="auth-glass-card flex items-center justify-between px-4 py-3 text-sm text-white/90">
              <span>Ready to launch your next chapter?</span>
              <ArrowRight size={18} />
            </div>
          </div>
        </AuthHeroPanel>
      </div>
    </div>
  );
}
