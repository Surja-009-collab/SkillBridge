import { ArrowLeft, MailCheck, RefreshCw, ShieldCheck } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import toast from 'react-hot-toast';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import Button from '../components/ui/Button';
import { useAuth } from '../context/AuthContext';

const OTP_LENGTH = 6;
const OTP_SECONDS = 10 * 60;
const RESEND_SECONDS = 60;

const maskEmail = (email = '') => {
  const [name, domain] = email.split('@');
  if (!name || !domain) return email;
  return `${name.slice(0, 2)}${'*'.repeat(Math.max(2, name.length - 2))}@${domain}`;
};

export default function VerifyEmailPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { verifyEmailOtp, resendVerificationOtp } = useAuth();
  const email = searchParams.get('email') || '';
  const [digits, setDigits] = useState(Array(OTP_LENGTH).fill(''));
  const [secondsLeft, setSecondsLeft] = useState(OTP_SECONDS);
  const [resendLeft, setResendLeft] = useState(RESEND_SECONDS);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const inputRefs = useRef([]);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setSecondsLeft((value) => Math.max(0, value - 1));
      setResendLeft((value) => Math.max(0, value - 1));
    }, 1000);
    inputRefs.current[0]?.focus();
    return () => window.clearInterval(timer);
  }, []);

  const otp = digits.join('');
  const formatTime = (value) => `${String(Math.floor(value / 60)).padStart(2, '0')}:${String(value % 60).padStart(2, '0')}`;

  const handleChange = (index, value) => {
    const cleanValue = value.replace(/\D/g, '').slice(-1);
    const nextDigits = [...digits];
    nextDigits[index] = cleanValue;
    setDigits(nextDigits);
    setError('');
    if (cleanValue && index < OTP_LENGTH - 1) inputRefs.current[index + 1]?.focus();
  };

  const handleKeyDown = (index, event) => {
    if (event.key === 'Backspace' && !digits[index] && index > 0) inputRefs.current[index - 1]?.focus();
    if (event.key === 'ArrowLeft' && index > 0) inputRefs.current[index - 1]?.focus();
    if (event.key === 'ArrowRight' && index < OTP_LENGTH - 1) inputRefs.current[index + 1]?.focus();
  };

  const handlePaste = (event) => {
    event.preventDefault();
    const pasted = event.clipboardData.getData('text').replace(/\D/g, '').slice(0, OTP_LENGTH);
    if (!pasted) return;
    setDigits([...pasted.split(''), ...Array(OTP_LENGTH - pasted.length).fill('')]);
    inputRefs.current[Math.min(pasted.length, OTP_LENGTH) - 1]?.focus();
  };

  const handleVerify = async (event) => {
    event.preventDefault();
    if (!email) {
      setError('Your verification email is missing. Please register again.');
      return;
    }
    if (otp.length !== OTP_LENGTH) {
      setError('Enter all 6 digits of the verification code.');
      return;
    }
    setLoading(true);
    setError('');
    try {
      await verifyEmailOtp(email, otp);
      toast.success('Email verified successfully.');
      navigate('/login', { replace: true });
    } catch (err) {
      setError(err?.response?.data?.message || err.message || 'Unable to verify the code.');
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    if (resendLeft || !email) return;
    try {
      await resendVerificationOtp(email);
      setDigits(Array(OTP_LENGTH).fill(''));
      setSecondsLeft(OTP_SECONDS);
      setResendLeft(RESEND_SECONDS);
      setError('');
      toast.success('A new verification code has been sent.');
      inputRefs.current[0]?.focus();
    } catch (err) {
      setError(err?.response?.data?.message || err.message || 'Unable to resend the code.');
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-[#0B0F19] px-3 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto grid max-w-4xl overflow-hidden rounded-[24px] border border-white/10 bg-[#111827] shadow-[0_28px_70px_rgba(0,0,0,0.4)] lg:grid-cols-[0.88fr_1.12fr]">
        <div className="relative overflow-hidden bg-gradient-to-br from-slate-900 via-indigo-950 to-violet-950 p-6 text-white sm:p-8">
          <div className="relative z-10 flex h-full flex-col justify-between gap-12">
            <Link to="/" className="flex items-center gap-3 text-white"><span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/15 text-lg font-bold">S</span><span className="text-lg font-bold">SkillBridge</span></Link>
            <div><div className="mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-white/15"><ShieldCheck size={32} /></div><h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Verify your email address</h1><p className="mt-4 text-base leading-7 text-blue-50">One quick step unlocks your personalized career workspace.</p></div>
            <div className="flex items-center gap-3 text-sm text-blue-50"><MailCheck size={18} /> Secure email ownership verification</div>
          </div>
        </div>

        <div className="p-5 sm:p-8"><div className="mx-auto max-w-md">
          <p className="text-sm font-semibold uppercase tracking-[0.25em] text-primary-600">Verification code</p>
          <h2 className="mt-2 text-2xl font-bold text-slate-900">Check your inbox</h2>
          <p className="mt-3 text-sm leading-6 text-slate-600">We sent a 6-digit code to <strong className="text-slate-900">{maskEmail(email)}</strong>.</p>
          <form onSubmit={handleVerify} className="mt-8">
            <div className="flex justify-between gap-2 sm:gap-3" onPaste={handlePaste}>
              {digits.map((digit, index) => <input key={index} ref={(element) => { inputRefs.current[index] = element; }} value={digit} onChange={(event) => handleChange(index, event.target.value)} onKeyDown={(event) => handleKeyDown(index, event)} onPaste={handlePaste} inputMode="numeric" maxLength={1} aria-label={`Verification digit ${index + 1}`} className="h-14 w-11 rounded-xl border border-slate-200 bg-slate-50 text-center text-xl font-bold text-slate-900 outline-none transition focus:border-primary-500 focus:bg-white focus:ring-2 focus:ring-primary-200 sm:w-14" />)}
            </div>
            <div className="mt-5 flex items-center justify-between text-sm"><span className={secondsLeft ? 'text-slate-500' : 'font-medium text-rose-600'}>{secondsLeft ? `Code expires in ${formatTime(secondsLeft)}` : 'Code expired'}</span><button type="button" onClick={handleResend} disabled={Boolean(resendLeft) || !email} className="inline-flex items-center gap-1 font-semibold text-primary-600 disabled:cursor-not-allowed disabled:text-slate-400"><RefreshCw size={15} /> {resendLeft ? `Resend in ${resendLeft}s` : 'Resend Code'}</button></div>
            {error && <div className="mt-5 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">{error}</div>}
            <Button type="submit" fullWidth loading={loading} size="lg" className="mt-6">Verify Email</Button>
          </form>
          <Link to="/register" className="mt-6 flex items-center justify-center gap-2 text-sm font-semibold text-slate-500 hover:text-primary-600"><ArrowLeft size={16} /> Change email</Link>
        </div></div>
      </div>
    </div>
  );
}
