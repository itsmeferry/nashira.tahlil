import { useEffect, useRef, useState } from 'react';
import type { ClipboardEvent, FormEvent, KeyboardEvent } from 'react';
import { NashiraBrandMark } from '../NashiraBrandMark';
import '../../styles/auth.css';

export type AuthStep = 'sign-in' | 'sign-up' | 'verify';

export interface NashiraAuthFlowProps {
  initialStep?: AuthStep;
  loading?: boolean;
  onGoogleSignIn?: () => Promise<void> | void;
  onEmailSignIn?: (payload: { email: string; password: string }) => Promise<void> | void;
  onEmailSignUp?: (payload: { name: string; email: string; password: string }) => Promise<void> | void;
  onVerifyOtp?: (payload: { email: string; code: string }) => Promise<void> | void;
  onResendOtp?: (email: string) => Promise<void> | void;
  onForgotPassword?: (email: string) => void;
  onContinueOffline?: () => void;
  onOpenTerms?: () => void;
}

export function NashiraAuthFlow({
  initialStep = 'sign-in',
  loading = false,
  onGoogleSignIn,
  onEmailSignIn,
  onEmailSignUp,
  onVerifyOtp,
  onResendOtp,
  onForgotPassword,
  onContinueOffline,
  onOpenTerms,
}: NashiraAuthFlowProps) {
  const [step, setStep] = useState<AuthStep>(initialStep);
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showLoginPw, setShowLoginPw] = useState(false);

  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [showRegPw, setShowRegPw] = useState(false);
  const [termsAccepted, setTermsAccepted] = useState(true);

  const [otpDigits, setOtpDigits] = useState<string[]>(['', '', '', '']);
  const otpRefs = useRef<Array<HTMLInputElement | null>>([]);

  const [toast, setToast] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const triggerToast = (message: string) => {
    setToast(message);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 2200);
  };

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  const handleSignInSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const email = loginEmail.trim();
    if (!email) {
      triggerToast('Masukkan email');
      return;
    }
    await onEmailSignIn?.({ email, password: loginPassword });
  };

  const handleSignUpSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const name = regName.trim();
    const email = regEmail.trim();
    if (!name || !email) {
      triggerToast('Lengkapi nama & email');
      return;
    }
    if (!termsAccepted) {
      triggerToast('Setujui Syarat & Ketentuan');
      return;
    }
    await onEmailSignUp?.({ name, email, password: regPassword });
    setOtpDigits(['', '', '', '']);
    setStep('verify');
    window.setTimeout(() => otpRefs.current[0]?.focus(), 80);
  };

  const handleOtpChange = (index: number, raw: string) => {
    const val = raw.replace(/\D/g, '').slice(0, 1);
    setOtpDigits((prev) => {
      const next = [...prev];
      next[index] = val;
      return next;
    });
    if (val && index < 3) {
      otpRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpKeyDown = (index: number, e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !otpDigits[index] && index > 0) {
      otpRefs.current[index - 1]?.focus();
    }
  };

  const handleOtpPaste = (e: ClipboardEvent<HTMLDivElement>) => {
    e.preventDefault();
    const digits = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 4).split('');
    if (digits.length === 0) return;
    setOtpDigits([
      digits[0] ?? '',
      digits[1] ?? '',
      digits[2] ?? '',
      digits[3] ?? '',
    ]);
    otpRefs.current[Math.min(digits.length, 3)]?.focus();
  };

  const handleVerifySubmit = async () => {
    const code = otpDigits.join('');
    if (code.length < 4) {
      triggerToast('Masukkan 4 digit kode');
      return;
    }
    await onVerifyOtp?.({ email: regEmail.trim(), code });
  };

  const renderSocialRow = (label: string) => (
    <>
      <div className="flex items-center gap-3">
        <div className="nashira-auth-divider" />
        <span className="text-[11.5px] font-medium shrink-0" style={{ color: 'var(--nashira-text-muted)' }}>
          {label}
        </span>
        <div className="nashira-auth-divider" />
      </div>

      <div className="flex items-center justify-center gap-4">
        <button
          type="button"
          onClick={() => triggerToast('Coming soon')}
          aria-label="Masuk dengan Apple (Segera hadir)"
          className="nashira-auth-social nashira-tap cursor-pointer opacity-75 hover:opacity-100"
          style={{ color: 'var(--nashira-text)' }}
        >
          <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="M16.365 12.64c-.022-2.094 1.71-3.104 1.787-3.153-.974-1.426-2.49-1.621-3.028-1.643-1.288-.13-2.515.758-3.168.758-.654 0-1.664-.739-2.735-.719-1.407.021-2.703.818-3.428 2.078-1.461 2.536-.373 6.294 1.05 8.352.696 1.007 1.525 2.138 2.616 2.097 1.05-.042 1.448-.679 2.717-.679 1.269 0 1.626.679 2.737.658 1.13-.021 1.847-1.027 2.538-2.037.8-1.169 1.129-2.301 1.149-2.36-.025-.011-2.212-.85-2.235-3.352ZM14.28 6.45c.578-.7.968-1.674.862-2.644-.833.034-1.84.555-2.437 1.255-.535.619-1.004 1.61-.878 2.561.929.072 1.875-.472 2.453-1.172Z" />
          </svg>
        </button>

        <button
          type="button"
          disabled={loading}
          onClick={() => void onGoogleSignIn?.()}
          aria-label="Lanjutkan dengan Google"
          className="nashira-auth-social nashira-auth-social--google nashira-tap cursor-pointer disabled:opacity-60"
        >
          <svg className="w-5 h-5" viewBox="0 0 24 24" aria-hidden="true">
            <path fill="#EA4335" d="M12 10.2v3.9h5.5c-.24 1.25-.95 2.31-2.02 3.02l3.27 2.54c1.91-1.76 3.01-4.35 3.01-7.43 0-.72-.06-1.41-.18-2.03H12Z" />
            <path fill="#4285F4" d="M12 22c2.73 0 5.02-.9 6.69-2.44l-3.27-2.54c-.9.61-2.06.97-3.42.97-2.63 0-4.86-1.78-5.65-4.17H2.97v2.62A10 10 0 0 0 12 22Z" />
            <path fill="#FBBC05" d="M6.35 13.82A5.97 5.97 0 0 1 6.03 12c0-.63.11-1.24.32-1.82V7.56H2.97A10 10 0 0 0 2 12c0 1.61.39 3.14 1.07 4.44l3.28-2.62Z" />
            <path fill="#34A853" d="M12 6.01c1.48 0 2.81.51 3.86 1.51l2.89-2.89C17.01 3 14.72 2 12 2A10 10 0 0 0 2.97 7.56l3.38 2.62C7.14 7.79 9.37 6.01 12 6.01Z" />
          </svg>
        </button>

        <button
          type="button"
          onClick={() => triggerToast('Coming soon')}
          aria-label="Masuk dengan Facebook (Segera hadir)"
          className="nashira-auth-social nashira-tap cursor-pointer opacity-75 hover:opacity-100"
        >
          <svg className="w-5 h-5" viewBox="0 0 24 24" fill="#1877F2" aria-hidden="true">
            <path d="M22 12a10 10 0 1 0-11.56 9.88v-6.99H7.9V12h2.54V9.8c0-2.5 1.49-3.89 3.77-3.89 1.09 0 2.23.2 2.23.2v2.46h-1.26c-1.24 0-1.63.77-1.63 1.56V12h2.78l-.44 2.89h-2.34v6.99A10 10 0 0 0 22 12Z" />
          </svg>
        </button>
      </div>
    </>
  );

  return (
    <div
      className="relative min-h-dvh w-full flex items-center justify-center px-4 py-8 sm:py-10 nashira-auth-ambient"
      style={{ backgroundColor: 'var(--nashira-bg)', color: 'var(--nashira-text)' }}
    >
      <div className="w-full max-w-[420px]">
        {step === 'sign-in' && (
          <section className="nashira-auth-enter nashira-auth-card rounded-[32px] p-6 sm:p-8 space-y-5">
            <div className="flex flex-col items-center text-center space-y-2.5">
              <NashiraBrandMark size={56} />
              <div className="space-y-1">
                <h1 className="text-[24px] font-bold tracking-tight">Masuk</h1>
                <p className="text-[13px]" style={{ color: 'var(--nashira-text-muted)' }}>
                  Assalamu’alaikum! Selamat datang kembali di NASHIRA
                </p>
              </div>
            </div>

            <form onSubmit={handleSignInSubmit} className="space-y-3.5" noValidate>
              <div className="space-y-1.5">
                <label htmlFor="nashira-login-email" className="block text-xs font-semibold pl-1">
                  Email
                </label>
                <input
                  id="nashira-login-email"
                  type="email"
                  autoComplete="email"
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  placeholder="contoh@gmail.com"
                  className="nashira-auth-input w-full h-[50px] px-4 text-sm"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="nashira-login-pw" className="block text-xs font-semibold pl-1">
                  Kata Sandi
                </label>
                <div className="relative">
                  <input
                    id="nashira-login-pw"
                    type={showLoginPw ? 'text' : 'password'}
                    autoComplete="current-password"
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    placeholder="Masukkan kata sandi"
                    className="nashira-auth-input w-full h-[50px] pl-4 pr-12 text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => setShowLoginPw((v) => !v)}
                    aria-label="Tampilkan atau sembunyikan kata sandi"
                    className="nashira-tap absolute right-2 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full inline-flex items-center justify-center cursor-pointer"
                    style={{ color: 'var(--nashira-text-muted)' }}
                  >
                    <svg className="w-[18px] h-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M9.88 9.88a3 3 0 1 0 4.24 4.24" />
                      <path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68" />
                      <path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61" />
                      <line x1="2" x2="22" y1="2" y2="22" />
                    </svg>
                  </button>
                </div>
                <div className="flex justify-end pt-0.5">
                  <button
                    type="button"
                    onClick={() =>
                      onForgotPassword
                        ? onForgotPassword(loginEmail.trim())
                        : triggerToast('Coming soon')
                    }
                    className="text-xs font-semibold underline underline-offset-2 cursor-pointer"
                    style={{ color: 'var(--nashira-primary)' }}
                  >
                    Lupa Kata Sandi?
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="nashira-tap w-full min-h-[52px] px-6 rounded-full text-sm font-semibold cursor-pointer mt-1 disabled:opacity-60"
                style={{
                  backgroundColor: 'var(--nashira-primary)',
                  color: 'var(--nashira-on-primary)',
                  boxShadow: '0 8px 22px color-mix(in srgb, var(--nashira-primary) 28%, transparent)',
                }}
              >
                {loading ? 'Memproses…' : 'Masuk'}
              </button>
            </form>

            {renderSocialRow('Atau masuk dengan')}

            <div className="space-y-3 pt-1">
              <p className="text-xs text-center" style={{ color: 'var(--nashira-text-muted)' }}>
                Belum punya akun?{' '}
                <button
                  type="button"
                  onClick={() => setStep('sign-up')}
                  className="font-semibold underline underline-offset-2 cursor-pointer"
                  style={{ color: 'var(--nashira-primary)' }}
                >
                  Daftar
                </button>
              </p>

              <button
                type="button"
                onClick={onContinueOffline}
                className="nashira-tap w-full min-h-[44px] px-5 rounded-full text-[12.5px] font-semibold cursor-pointer"
                style={{
                  backgroundColor: 'var(--nashira-surface-container)',
                  color: 'var(--nashira-text)',
                  border: '1px solid color-mix(in srgb, var(--nashira-outline) 58%, transparent)',
                }}
              >
                Lanjut Tanpa Akun (Mode Offline)
              </button>
            </div>
          </section>
        )}

        {step === 'sign-up' && (
          <section className="nashira-auth-enter nashira-auth-card rounded-[32px] p-6 sm:p-8 space-y-5">
            <div className="flex flex-col items-center text-center space-y-1.5">
              <h1 className="text-[24px] font-bold tracking-tight">Buat Akun</h1>
              <p className="text-[13px] max-w-[290px]" style={{ color: 'var(--nashira-text-muted)' }}>
                Isi data di bawah atau daftar cepat menggunakan akun Google Anda.
              </p>
            </div>

            <form onSubmit={handleSignUpSubmit} className="space-y-3.5" noValidate>
              <div className="space-y-1.5">
                <label htmlFor="nashira-reg-name" className="block text-xs font-semibold pl-1">
                  Nama Lengkap
                </label>
                <input
                  id="nashira-reg-name"
                  type="text"
                  autoComplete="name"
                  value={regName}
                  onChange={(e) => setRegName(e.target.value)}
                  placeholder="Nama lengkap Anda"
                  className="nashira-auth-input w-full h-[48px] px-4 text-sm"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="nashira-reg-email" className="block text-xs font-semibold pl-1">
                  Email
                </label>
                <input
                  id="nashira-reg-email"
                  type="email"
                  autoComplete="email"
                  value={regEmail}
                  onChange={(e) => setRegEmail(e.target.value)}
                  placeholder="contoh@gmail.com"
                  className="nashira-auth-input w-full h-[48px] px-4 text-sm"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="nashira-reg-pw" className="block text-xs font-semibold pl-1">
                  Kata Sandi
                </label>
                <div className="relative">
                  <input
                    id="nashira-reg-pw"
                    type={showRegPw ? 'text' : 'password'}
                    autoComplete="new-password"
                    value={regPassword}
                    onChange={(e) => setRegPassword(e.target.value)}
                    placeholder="Minimal 6 karakter"
                    className="nashira-auth-input w-full h-[48px] pl-4 pr-12 text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => setShowRegPw((v) => !v)}
                    aria-label="Tampilkan atau sembunyikan kata sandi"
                    className="nashira-tap absolute right-2 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full inline-flex items-center justify-center cursor-pointer"
                    style={{ color: 'var(--nashira-text-muted)' }}
                  >
                    <svg className="w-[18px] h-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M9.88 9.88a3 3 0 1 0 4.24 4.24" />
                      <path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68" />
                      <path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61" />
                      <line x1="2" x2="22" y1="2" y2="22" />
                    </svg>
                  </button>
                </div>
              </div>

              <div className="flex items-center gap-2.5 pt-0.5 pl-0.5">
                <button
                  type="button"
                  role="checkbox"
                  aria-checked={termsAccepted}
                  aria-label="Setuju dengan Syarat & Ketentuan"
                  onClick={() => setTermsAccepted((v) => !v)}
                  className="nashira-auth-checkbox nashira-tap shrink-0 cursor-pointer"
                >
                  <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="m5 12 5 5L20 7" />
                  </svg>
                </button>
                <span className="text-xs leading-snug" style={{ color: 'var(--nashira-text-muted)' }}>
                  Setuju dengan{' '}
                  <button
                    type="button"
                    onClick={onOpenTerms}
                    className="font-semibold underline underline-offset-2 cursor-pointer"
                    style={{ color: 'var(--nashira-primary)' }}
                  >
                    Syarat &amp; Ketentuan
                  </button>
                </span>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="nashira-tap w-full min-h-[52px] px-6 rounded-full text-sm font-semibold cursor-pointer mt-1 disabled:opacity-60"
                style={{
                  backgroundColor: 'var(--nashira-primary)',
                  color: 'var(--nashira-on-primary)',
                  boxShadow: '0 8px 22px color-mix(in srgb, var(--nashira-primary) 28%, transparent)',
                }}
              >
                Daftar
              </button>
            </form>

            {renderSocialRow('Atau daftar dengan')}

            <p className="text-xs text-center pt-0.5" style={{ color: 'var(--nashira-text-muted)' }}>
              Sudah punya akun?{' '}
              <button
                type="button"
                onClick={() => setStep('sign-in')}
                className="font-semibold underline underline-offset-2 cursor-pointer"
                style={{ color: 'var(--nashira-primary)' }}
              >
                Masuk
              </button>
            </p>
          </section>
        )}

        {step === 'verify' && (
          <section className="nashira-auth-enter nashira-auth-card rounded-[32px] p-6 sm:p-8 space-y-6">
            <div className="flex items-center justify-between">
              <button
                type="button"
                onClick={() => setStep('sign-up')}
                aria-label="Kembali"
                className="nashira-auth-glass-btn nashira-tap w-10 h-10 rounded-full inline-flex items-center justify-center cursor-pointer"
                style={{ color: 'var(--nashira-text)' }}
              >
                <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M19 12H5" />
                  <path d="m12 19-7-7 7-7" />
                </svg>
              </button>
              <span className="w-10" />
            </div>

            <div className="flex flex-col items-center text-center space-y-1.5 -mt-2">
              <h1 className="text-[24px] font-bold tracking-tight">Verifikasi Kode</h1>
              <p className="text-[13px] leading-relaxed" style={{ color: 'var(--nashira-text-muted)' }}>
                Masukkan 4 digit kode yang kami kirim ke
                <br />
                <span className="font-semibold" style={{ color: 'var(--nashira-primary)' }}>
                  {regEmail.trim() || 'contoh@gmail.com'}
                </span>
              </p>
            </div>

            <div className="flex items-center justify-center gap-3 py-1" onPaste={handleOtpPaste}>
              {otpDigits.map((digit, idx) => (
                <input
                  key={idx}
                  ref={(el) => {
                    otpRefs.current[idx] = el;
                  }}
                  type="text"
                  inputMode="numeric"
                  maxLength={1}
                  value={digit}
                  placeholder="–"
                  aria-label={`Digit ${idx + 1}`}
                  onChange={(e) => handleOtpChange(idx, e.target.value)}
                  onKeyDown={(e) => handleOtpKeyDown(idx, e)}
                  className={`nashira-auth-otp ${digit ? 'nashira-auth-otp--filled' : ''}`}
                />
              ))}
            </div>

            <div className="text-center space-y-1">
              <p className="text-xs" style={{ color: 'var(--nashira-text-muted)' }}>
                Belum menerima kode OTP?
              </p>
              <button
                type="button"
                onClick={() => {
                  void onResendOtp?.(regEmail.trim());
                  triggerToast('Kode dikirim ulang');
                }}
                className="text-xs font-semibold underline underline-offset-2 cursor-pointer"
                style={{ color: 'var(--nashira-primary)' }}
              >
                Kirim ulang kode
              </button>
            </div>

            <button
              type="button"
              disabled={loading}
              onClick={() => void handleVerifySubmit()}
              className="nashira-tap w-full min-h-[52px] px-6 rounded-full text-sm font-semibold cursor-pointer disabled:opacity-60"
              style={{
                backgroundColor: 'var(--nashira-primary)',
                color: 'var(--nashira-on-primary)',
                boxShadow: '0 8px 22px color-mix(in srgb, var(--nashira-primary) 28%, transparent)',
              }}
            >
              Verifikasi
            </button>
          </section>
        )}
      </div>

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-4 left-1/2 -translate-x-1/2 z-50 px-3.5 py-1.5 rounded-full border text-[11px] leading-none font-semibold tracking-wide whitespace-nowrap nashira-auth-enter"
          style={{
            backgroundColor: 'color-mix(in srgb, var(--nashira-surface-high) 94%, transparent)',
            borderColor: 'color-mix(in srgb, var(--nashira-primary) 55%, var(--nashira-outline))',
            color: 'var(--nashira-text)',
            boxShadow: 'var(--nashira-elevation-2, 0 8px 24px rgba(0, 0, 0, 0.28))',
            backdropFilter: 'blur(12px)',
            WebkitBackdropFilter: 'blur(12px)',
          }}
        >
          {toast}
        </div>
      )}
    </div>
  );
}
