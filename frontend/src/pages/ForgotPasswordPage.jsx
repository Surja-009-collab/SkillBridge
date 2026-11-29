import { ArrowLeft, Eye, EyeOff, Lock, Mail, RefreshCw, ShieldCheck } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import toast from 'react-hot-toast';
import { Link, useNavigate } from 'react-router-dom';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import { useAuth } from '../context/AuthContext';

const OTP_LENGTH = 6;
const OTP_SECONDS = 10 * 60;
const RESEND_SECONDS = 60;

function OtpFields({ value, onChange }) {
  const digits = value.split('').concat(Array(OTP_LENGTH).fill('')).slice(0, OTP_LENGTH);
  const refs = useRef([]);
  const setDigits = (next) => onChange(next.join(''));
  const handleChange = (index, input) => {
    const next = [...digits];
    next[index] = input.replace(/\D/g, '').slice(-1);
    setDigits(next);
    if (next[index] && index < OTP_LENGTH - 1) refs.current[index + 1]?.focus();
  };
  const handleKeyDown = (index, event) => {
    if (event.key === 'Backspace' && !digits[index] && index > 0) refs.current[index - 1]?.focus();
  };
  const handlePaste = (event) => {
    event.preventDefault();
    const pasted = event.clipboardData.getData('text').replace(/\D/g, '').slice(0, OTP_LENGTH);
    setDigits(pasted.split('').concat(Array(OTP_LENGTH - pasted.length).fill('')));
  };

  return <div className="flex justify-between gap-2 sm:gap-3" onPaste={handlePaste}>
    {digits.map((digit, index) => <input key={index} ref={(element) => { refs.current[index] = element; }} value={digit} onChange={(event) => handleChange(index, event.target.value)} onKeyDown={(event) => handleKeyDown(index, event)} onPaste={handlePaste} inputMode="numeric" maxLength={1} aria-label={`Reset code digit ${index + 1}`} className="h-14 w-11 rounded-xl border border-slate-200 bg-slate-50 text-center text-xl font-bold text-slate-900 outline-none transition focus:border-primary-500 focus:bg-white focus:ring-2 focus:ring-primary-200 sm:w-14" />)}
  </div>;
}

export default function ForgotPasswordPage() {
  const { forgotPassword, verifyResetOtp, resetPassword } = useAuth();
  const navigate = useNavigate();
  const [step, setStep] = useState('email');
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [resetToken, setResetToken] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(OTP_SECONDS);
  const [resendLeft, setResendLeft] = useState(RESEND_SECONDS);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (step !== 'otp') return undefined;
    const timer = window.setInterval(() => {
      setSecondsLeft((value) => Math.max(0, value - 1));
      setResendLeft((value) => Math.max(0, value - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [step]);

  const submitEmail = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError('');
    try {
      await forgotPassword(email);
      setStep('otp');
      setSecondsLeft(OTP_SECONDS);
      setResendLeft(RESEND_SECONDS);
      toast.success('If an account exists, a reset code has been sent.');
    } catch (err) {
      setError(err?.response?.data?.message || err.message || 'Unable to send reset code.');
    } finally { setLoading(false); }
  };

  const verifyOtp = async (event) => {
    event.preventDefault();
    if (!/^\d{6}$/.test(otp)) {
      setError('Enter all 6 digits of the reset code.');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const response = await verifyResetOtp(email, otp);
      setResetToken(response.resetToken);
      setStep('password');
    } catch (err) {
      setError(err?.response?.data?.message || err.message || 'Unable to verify reset code.');
    } finally { setLoading(false); }
  };

  const resend = async () => {
    if (resendLeft) return;
    setLoading(true);
    setError('');
    try {
      await forgotPassword(email);
      setOtp('');
      setSecondsLeft(OTP_SECONDS);
      setResendLeft(RESEND_SECONDS);
      toast.success('A new reset code has been sent.');
    } catch (err) {
      setError(err?.response?.data?.message || err.message || 'Unable to resend reset code.');
    } finally { setLoading(false); }
  };

  const submitPassword = async (event) => {
    event.preventDefault();
    if (!/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/.test(password)) {
      setError('Password must be at least 8 characters and include uppercase, lowercase, and a number.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    setLoading(true);
    setError('');
    try {
      await resetPassword(resetToken, password);
      toast.success('Password reset successfully. You can now log in.');
      navigate('/login', { replace: true });
    } catch (err) {
      setError(err?.response?.data?.message || err.message || 'Unable to reset password.');
    } finally { setLoading(false); }
  };

  const formatTime = (value) => `${String(Math.floor(value / 60)).padStart(2, '0')}:${String(value % 60).padStart(2, '0')}`;
  const title = step === 'email' ? 'Forgot your password?' : step === 'otp' ? 'Enter reset code' : 'Create a new password';
  const subtitle = step === 'email' ? 'Enter your registered email to receive a password reset code.' : step === 'otp' ? `Enter the 6-digit code sent to ${email}.` : 'Choose a new secure password for your SkillBridge account.';

  return (
    <div className="recovery-page relative flex items-center justify-center overflow-hidden">
      <div className="pointer-events-none absolute -left-24 top-8 h-64 w-64 rounded-full bg-primary-100/35 blur-3xl" />
      <div className="pointer-events-none absolute -right-24 bottom-0 h-72 w-72 rounded-full bg-secondary-100/30 blur-3xl" />
      <div className="recovery-card relative border border-white/90 bg-white/95 shadow-[0_20px_55px_rgba(15,23,42,0.12)]">
        <div className="text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-primary-600 to-secondary-600 text-white shadow-lg shadow-primary-200/60">
            <ShieldCheck size={25} />
          </div>
          <p className="mt-4 text-sm font-semibold uppercase tracking-[0.22em] text-primary-600">Account recovery</p>
          <h1 className="mt-[var(--recovery-title-gap)] text-[30px] font-bold tracking-tight text-slate-950 sm:text-[32px]">{title}</h1>
          <p className="mx-auto mt-2 max-w-[420px] text-base leading-6 text-slate-500">{subtitle}</p>
        </div>

        {step === 'email' && (
          <form onSubmit={submitEmail} className="recovery-form space-y-5">
            <Input label="Email address" type="email" icon={Mail} placeholder="you@example.com" value={email} onChange={(event) => setEmail(event.target.value)} className="recovery-input" autoComplete="email" required />
            <Button type="submit" fullWidth loading={loading} size="lg" className="recovery-button shadow-[0_8px_18px_rgba(99,102,241,0.22)] hover:-translate-y-0.5">Send Reset Code</Button>
          </form>
        )}

        {step === 'otp' && (
          <form onSubmit={verifyOtp} className="recovery-form">
            <OtpFields value={otp} onChange={setOtp} />
            <div className="mt-5 flex items-center justify-between gap-3 text-sm">
              <span className={secondsLeft ? 'text-slate-500' : 'text-rose-600'}>{secondsLeft ? `Code expires in ${formatTime(secondsLeft)}` : 'Code expired'}</span>
              <button type="button" onClick={resend} disabled={Boolean(resendLeft) || loading} className="inline-flex items-center gap-1 font-semibold text-primary-600 transition hover:text-secondary-600 disabled:text-slate-400">
                <RefreshCw size={15} />{resendLeft ? `Resend in ${resendLeft}s` : 'Resend Code'}
              </button>
            </div>
            <Button type="submit" fullWidth loading={loading} size="lg" className="recovery-button mt-6">Verify Reset Code</Button>
          </form>
        )}

        {step === 'password' && (
          <form onSubmit={submitPassword} className="recovery-form space-y-5">
            <div className="relative">
              <Input label="New password" type={showPassword ? 'text' : 'password'} icon={Lock} value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Create a strong password" className="recovery-input pr-12" autoComplete="new-password" required />
              <button type="button" onClick={() => setShowPassword((value) => !value)} className="absolute right-3 top-[58%] rounded-md p-1 text-slate-500 transition hover:bg-slate-100 hover:text-slate-700" aria-label="Toggle password visibility">{showPassword ? <EyeOff size={18} /> : <Eye size={18} />}</button>
            </div>
            <div className="relative">
              <Input label="Confirm password" type={showConfirm ? 'text' : 'password'} icon={Lock} value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} placeholder="Confirm your password" className="recovery-input pr-12" autoComplete="new-password" required />
              <button type="button" onClick={() => setShowConfirm((value) => !value)} className="absolute right-3 top-[58%] rounded-md p-1 text-slate-500 transition hover:bg-slate-100 hover:text-slate-700" aria-label="Toggle confirmation visibility">{showConfirm ? <EyeOff size={18} /> : <Eye size={18} />}</button>
            </div>
            <p className="text-xs text-slate-500">Use at least 8 characters with uppercase, lowercase, and a number.</p>
            <Button type="submit" fullWidth loading={loading} size="lg" className="recovery-button">Reset Password</Button>
          </form>
        )}

        {error && <div className="mt-5 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700" role="alert">{error}</div>}
        <p className="mt-6 text-center text-sm text-slate-500">
          <Link to="/login" className="inline-flex items-center gap-1.5 font-semibold text-primary-600 transition hover:text-secondary-600 focus:outline-none focus:ring-2 focus:ring-primary-400 focus:ring-offset-2">
            <ArrowLeft size={16} /> Back to Login
          </Link>
        </p>
      </div>
    </div>
  );
}
