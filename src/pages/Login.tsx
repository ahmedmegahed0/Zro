import { useState, useEffect } from 'react';
import { useNavigate, Navigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { FiMail, FiKey, FiArrowRight, FiRefreshCw } from 'react-icons/fi';
import { FcGoogle } from 'react-icons/fc';
import { SiPlaystation } from 'react-icons/si';
import { sendOtp, verifyOtp, initiateGoogleLogin } from '@/api/authApi';
import { useAuthStore } from '@/store/authStore';
import { useQueryClient } from '@tanstack/react-query';
import { useToast } from '@/hooks/useToast';

// ─── Step 1: Email form ───────────────────────────────────────
const emailSchema = z.object({
  email: z.string().email('اكتب إيميل صحيح'),
});
type EmailForm = z.infer<typeof emailSchema>;

// ─── Step 2: OTP form ────────────────────────────────────────
const otpSchema = z.object({
  code: z.string().min(6, 'الكود لازم يبقى 6 أرقام على الأقل').max(10),
});
type OtpForm = z.infer<typeof otpSchema>;

export default function Login() {
  const [step, setStep] = useState<'email' | 'otp'>('email');
  const [email, setEmail] = useState('');
  const [countdown, setCountdown] = useState(0);

  const { setTokens, isAuthenticated, user } = useAuthStore();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  // Already logged in
  if (isAuthenticated) {
    return <Navigate to={user?.isAdmin ? '/admin' : '/'} replace />;
  }

  // Countdown timer for OTP resend
  useEffect(() => {
    if (countdown <= 0) return;
    const id = setInterval(() => setCountdown((c) => c - 1), 1000);
    return () => clearInterval(id);
  }, [countdown]);

  // ─── Email step ───
  const emailForm = useForm<EmailForm>({ resolver: zodResolver(emailSchema) });

  async function onSendOtp(values: EmailForm) {
    try {
      await sendOtp(values.email);
      setEmail(values.email);
      setStep('otp');
      setCountdown(60);
      showToast('تم إرسال كود التحقق على الإيميل!', 'success');
    } catch (err: any) {
      const message = err?.response?.data?.message ?? 'فشل إرسال الكود. جرّب تاني.';
      showToast(message, 'error');
    }
  }

  // ─── OTP step ───
  const otpForm = useForm<OtpForm>({ resolver: zodResolver(otpSchema) });

  async function onVerifyOtp(values: OtpForm) {
    try {
      const tokens = await verifyOtp(email, values.code);
      // Clear any cached data from a previous user/guest session before
      // setting new tokens, so the next fetches use the correct role.
      queryClient.clear();
      setTokens(tokens);
      showToast('أهلاً بيك في ZERO!', 'success');
      navigate('/');
    } catch (err: any) {
      const message = err?.response?.data?.message ?? 'الكود غلط. جرّب تاني.';
      showToast(message, 'error');
    }
  }

  async function handleResend() {
    if (countdown > 0) return;
    try {
      await sendOtp(email);
      setCountdown(60);
      showToast('تم إرسال كود جديد!', 'info');
    } catch {
      showToast('فشل إعادة إرسال الكود.', 'error');
    }
  }

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: 'var(--gradient-hero)',
      padding: '1rem',
      position: 'relative',
      overflow: 'hidden',
    }}>
      {/* Background glow */}
      <div style={{
        position: 'absolute', width: '500px', height: '500px',
        background: 'radial-gradient(circle, rgba(0,112,243,0.1) 0%, transparent 70%)',
        top: '50%', left: '50%', transform: 'translate(-50%,-50%)',
        pointerEvents: 'none',
      }} />

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        style={{ width: '100%', maxWidth: '420px', position: 'relative', zIndex: 1 }}
      >
        {/* Card */}
        <div style={{
          background: 'var(--bg-card)',
          border: '1px solid var(--border-card)',
          borderRadius: '24px',
          padding: '2.5rem 2rem',
          boxShadow: '0 30px 60px rgba(0,0,0,0.5)',
        }}>
          {/* Logo */}
          <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
            <SiPlaystation style={{ fontSize: '2.5rem', color: 'var(--accent-blue)', marginBottom: '0.75rem' }} />
            <h1 className="font-display" style={{ fontSize: '2rem', fontWeight: 900, letterSpacing: '0.05em', background: 'linear-gradient(135deg, #fff, var(--accent-blue))', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>
              ZERO
            </h1>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
              {step === 'email' ? 'اكتب إيميلك عشان تكمل' : `تم إرسال الكود إلى ${email}`}
            </p>
          </div>

          {/* Step progress indicator */}
          <div style={{ display: 'flex', gap: '6px', marginBottom: '1.75rem' }}>
            {['email', 'otp'].map((s, i) => (
              <div key={s} style={{
                flex: 1, height: '3px', borderRadius: '2px',
                background: i === 0 || step === 'otp' ? 'var(--accent-blue)' : 'var(--border-card)',
                transition: 'background 0.3s',
              }} />
            ))}
          </div>

          <AnimatePresence mode="wait">
            {step === 'email' ? (
              <motion.div
                key="email"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.25 }}
              >
                <form onSubmit={emailForm.handleSubmit(onSendOtp)}>
                  <div style={{ marginBottom: '1.25rem' }}>
                    <label className="label">البريد الإلكتروني</label>
                    <div style={{ position: 'relative' }}>
                      <FiMail style={{ position: 'absolute', left: '0.875rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', fontSize: '1rem' }} />
                      <input
                        {...emailForm.register('email')}
                        className={`input ${emailForm.formState.errors.email ? 'error' : ''}`}
                        placeholder="you@example.com"
                        style={{ paddingLeft: '2.5rem' }}
                        type="email"
                        autoComplete="email"
                      />
                    </div>
                    {emailForm.formState.errors.email && (
                      <p className="error-message">{emailForm.formState.errors.email.message}</p>
                    )}
                  </div>

                  <button
                    type="submit"
                    className="btn-glow btn-primary"
                    style={{ width: '100%', padding: '0.75rem', fontSize: '0.95rem', marginBottom: '1rem' }}
                    disabled={emailForm.formState.isSubmitting}
                  >
                    {emailForm.formState.isSubmitting ? 'جاري الإرسال…' : (
                      <><span>إرسال كود التحقق</span><FiArrowRight size={15} /></>
                    )}
                  </button>
                </form>

                {/* Divider */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
                  <div style={{ flex: 1, height: '1px', background: 'var(--border-card)' }} />
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>أو كمّل بـ</span>
                  <div style={{ flex: 1, height: '1px', background: 'var(--border-card)' }} />
                </div>

                <button
                  type="button"
                  onClick={() => initiateGoogleLogin(`${window.location.origin}/auth/callback`)}
                  className="btn-glow btn-ghost"
                  style={{ width: '100%', padding: '0.75rem', fontSize: '0.9rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.625rem' }}
                >
                  <FcGoogle size={18} /> سجل بجوجل
                </button>
              </motion.div>
            ) : (
              <motion.div
                key="otp"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.25 }}
              >
                <form onSubmit={otpForm.handleSubmit(onVerifyOtp)}>
                  <div style={{ marginBottom: '1.25rem' }}>
                    <label className="label">كود التحقق</label>
                    <div style={{ position: 'relative' }}>
                      <FiKey style={{ position: 'absolute', left: '0.875rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', fontSize: '1rem' }} />
                      <input
                        {...otpForm.register('code')}
                        className={`input ${otpForm.formState.errors.code ? 'error' : ''}`}
                        placeholder="اكتب الكود المكون من 6 أرقام"
                        style={{ paddingLeft: '2.5rem', letterSpacing: '0.15em', fontSize: '1.1rem' }}
                        autoComplete="one-time-code"
                        maxLength={10}
                      />
                    </div>
                    {otpForm.formState.errors.code && (
                      <p className="error-message">{otpForm.formState.errors.code.message}</p>
                    )}
                  </div>

                  <button
                    type="submit"
                    className="btn-glow btn-primary"
                    style={{ width: '100%', padding: '0.75rem', fontSize: '0.95rem', marginBottom: '1rem' }}
                    disabled={otpForm.formState.isSubmitting}
                  >
                    {otpForm.formState.isSubmitting ? 'جاري التحقق…' : 'تحقق وسجل دخول'}
                  </button>
                </form>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <button
                    type="button"
                    onClick={() => { setStep('email'); otpForm.reset(); }}
                    style={{ fontSize: '0.8rem', color: 'var(--text-muted)', background: 'none', border: 'none', cursor: 'pointer' }}
                  >
                    ← تغيير الإيميل
                  </button>
                  <button
                    type="button"
                    onClick={handleResend}
                    disabled={countdown > 0}
                    style={{ fontSize: '0.8rem', color: countdown > 0 ? 'var(--text-muted)' : 'var(--accent-blue)', background: 'none', border: 'none', cursor: countdown > 0 ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', gap: '4px' }}
                  >
                    <FiRefreshCw size={11} />
                    {countdown > 0 ? `إعادة الإرسال بعد ${countdown}ث` : 'إعادة إرسال الكود'}
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </div>
  );
}
