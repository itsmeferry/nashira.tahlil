import { useMemo, useRef, useState } from 'react';
import type { ClipboardEvent, FormEvent, KeyboardEvent } from 'react';
import {
  Check,
  Dices,
  Eye,
  EyeOff,
  Lock,
  Mail,
  ShieldCheck,
  User,
} from 'lucide-react';
import { showGlobalToast } from '../GlobalToast';
import { NashiraBrandMark } from '../NashiraBrandMark';
import { normalizeUsername } from '../profile';
import '../../styles/auth.css';

export type AuthStep = 'sign-in' | 'sign-up' | 'verify';

const SUGGESTED_USERNAME_BASES = [
  'ahmad.santri',
  'nur.hidayah',
  'fathur.rahman',
  'siti.mutiara',
  'zaki.nusantara',
  'alya.hikmah',
  'hafizh.qalam',
  'salma.barakah',
  'rafi.istiqamah',
  'nadia.sakinah',
];

function buildSuggestedUsernames(name: string, salt: number): string[] {
  const clean = name
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, '')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  const dynamic: string[] = [];
  if (clean.length > 0) {
    const first = clean[0].slice(0, 12);
    const second = clean[1]?.slice(0, 10);
    const num = ((salt * 17 + 13) % 89) + 10;
    if (second) dynamic.push(normalizeUsername(`${first}.${second}`));
    dynamic.push(normalizeUsername(`${first}.nashira`));
    dynamic.push(normalizeUsername(`${first}${num}`));
  }
  const pooled: string[] = [];
  for (let i = 0; i < 4; i += 1) {
    const base = SUGGESTED_USERNAME_BASES[(salt + i * 2) % SUGGESTED_USERNAME_BASES.length];
    pooled.push(normalizeUsername(base));
  }
  return Array.from(new Set([...dynamic, ...pooled])).filter(Boolean).slice(0, 5);
}

export interface NashiraAuthFlowProps {
  initialStep?: AuthStep;
  loading?: boolean;
  onGoogleSignIn?: () => Promise<void> | void;
  onFacebookSignIn?: () => Promise<void> | void;
  onEmailSignIn?: (payload: { email: string; password: string }) => Promise<void> | void;
  onEmailSignUp?: (payload: { name: string; username?: string; email: string; password: string }) => Promise<void> | void;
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
  onFacebookSignIn,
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
  const [regUsername, setRegUsername] = useState('');
  const [regUsernameSalt, setRegUsernameSalt] = useState(1);
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regConfirmPassword, setRegConfirmPassword] = useState('');
  const [showRegPw, setShowRegPw] = useState(false);
  const [showRegConfirmPw, setShowRegConfirmPw] = useState(false);
  const [termsAccepted, setTermsAccepted] = useState(true);

  const suggestedUsernames = useMemo(
    () => buildSuggestedUsernames(regName, regUsernameSalt),
    [regName, regUsernameSalt]
  );

  const passwordRules = useMemo(
    () => [
      { id: 'len', label: 'Minimal 8 karakter', ok: regPassword.length >= 8 },
      { id: 'upper', label: 'Huruf besar (A–Z)', ok: /[A-Z]/.test(regPassword) },
      { id: 'lower', label: 'Huruf kecil (a–z)', ok: /[a-z]/.test(regPassword) },
      { id: 'num', label: 'Angka (0–9)', ok: /\d/.test(regPassword) },
      { id: 'sym', label: 'Simbol (!@#$...)', ok: /[^A-Za-z0-9]/.test(regPassword) },
    ],
    [regPassword]
  );
  const passwordScore = passwordRules.filter((r) => r.ok).length;
  const allPasswordRulesMet = passwordScore === 5;
  const passwordsMatch = regConfirmPassword.length > 0 && regPassword === regConfirmPassword;
  const canSubmitSignUp =
    !loading &&
    regName.trim().length > 0 &&
    normalizeUsername(regUsername).length >= 3 &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(regEmail.trim()) &&
    allPasswordRulesMet &&
    passwordsMatch &&
    termsAccepted;

  const [otpDigits, setOtpDigits] = useState<string[]>(['', '', '', '']);
  const otpRefs = useRef<Array<HTMLInputElement | null>>([]);

  const triggerToast = (message: string) => {
    showGlobalToast(message, { durationMs: 2200, bottomOffset: 'safe' });
  };

  const handleSignInSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const email = loginEmail.trim();
    if (!email) {
      triggerToast('Masukkan email');
      return;
    }
    await onEmailSignIn?.({ email, password: loginPassword });
  };

  const handleRandomizeUsername = () => {
    const nextSalt = regUsernameSalt + 1;
    setRegUsernameSalt(nextSalt);
    const pool = buildSuggestedUsernames(regName, nextSalt);
    if (pool[0]) setRegUsername(pool[0]);
  };

  const handleSignUpSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const name = regName.trim();
    const username = normalizeUsername(regUsername);
    const email = regEmail.trim();
    if (!name || !email) {
      triggerToast('Lengkapi nama & email');
      return;
    }
    if (username.length < 3) {
      triggerToast('Masukkan username minimal 3 karakter');
      return;
    }
    if (!allPasswordRulesMet) {
      triggerToast('Penuhi seluruh 5 syarat kata sandi');
      return;
    }
    if (!passwordsMatch) {
      triggerToast('Konfirmasi kata sandi belum cocok');
      return;
    }
    if (!termsAccepted) {
      triggerToast('Setujui Syarat & Ketentuan');
      return;
    }
    await onEmailSignUp?.({ name, username, email, password: regPassword });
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
          disabled={loading}
          onClick={() => void onFacebookSignIn?.()}
          aria-label="Lanjutkan dengan Facebook"
          className="nashira-auth-social nashira-auth-social--facebook nashira-tap cursor-pointer disabled:opacity-60"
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
                    aria-label={showLoginPw ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
                    aria-pressed={showLoginPw}
                    className="nashira-tap absolute right-2 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full inline-flex items-center justify-center cursor-pointer"
                    style={{ color: 'var(--nashira-text-muted)' }}
                  >
                    {showLoginPw ? (
                      <EyeOff className="w-[18px] h-[18px]" aria-hidden="true" />
                    ) : (
                      <Eye className="w-[18px] h-[18px]" aria-hidden="true" />
                    )}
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
          <section className="nashira-auth-enter nashira-auth-card rounded-[32px] p-6 sm:p-8 space-y-4">
            <div className="flex flex-col items-center text-center space-y-1.5">
              <NashiraBrandMark size={48} variant="circle" />
              <h1 className="text-[24px] font-bold tracking-tight">Buat akun</h1>
              <p className="text-[12.5px] max-w-[300px] leading-relaxed" style={{ color: 'var(--nashira-text-muted)' }}>
                Satu akun untuk lanjut ke NASHIRA di semua perangkat.
              </p>
            </div>

            <form onSubmit={handleSignUpSubmit} className="space-y-3" noValidate>
              {/* Nama panggilan */}
              <div className="space-y-1">
                <label htmlFor="nashira-reg-name" className="block text-xs font-semibold pl-1">
                  Nama panggilan
                </label>
                <div className="relative">
                  <User
                    className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                    style={{ color: 'var(--nashira-text-muted)' }}
                    aria-hidden="true"
                  />
                  <input
                    id="nashira-reg-name"
                    type="text"
                    autoComplete="nickname"
                    value={regName}
                    onChange={(e) => setRegName(e.target.value)}
                    placeholder="Contoh: Ahmad"
                    className="nashira-auth-input w-full h-[46px] pl-10 pr-4 text-sm"
                  />
                </div>
              </div>

              {/* Username (@) + Dice button + Horizontal suggestion pills */}
              <div className="space-y-1.5">
                <label htmlFor="nashira-reg-username" className="block text-xs font-semibold pl-1">
                  Username (@)
                </label>
                <div className="relative">
                  <span
                    className="text-sm font-bold absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                    style={{ color: 'var(--nashira-primary)' }}
                    aria-hidden="true"
                  >
                    @
                  </span>
                  <input
                    id="nashira-reg-username"
                    type="text"
                    autoComplete="username"
                    value={regUsername}
                    onChange={(e) => setRegUsername(normalizeUsername(e.target.value))}
                    placeholder="ahmad.santri"
                    className="nashira-auth-input w-full h-[46px] pl-9 pr-12 text-sm"
                  />
                  <button
                    type="button"
                    onClick={handleRandomizeUsername}
                    aria-label="Acak saran username"
                    title="Acak saran username"
                    className="nashira-tap absolute right-1.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full inline-flex items-center justify-center cursor-pointer"
                    style={{
                      backgroundColor: 'var(--primary-soft, var(--nashira-primary-container))',
                      color: 'var(--primary, var(--nashira-primary))',
                    }}
                  >
                    <Dices className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
                <div className="nashira-auth-chip-scroll" aria-label="Saran username Islami">
                  {suggestedUsernames.map((u) => (
                    <button
                      key={u}
                      type="button"
                      onClick={() => setRegUsername(u)}
                      className="nashira-auth-suggest-pill nashira-tap"
                    >
                      @{u}
                    </button>
                  ))}
                </div>
              </div>

              {/* Email */}
              <div className="space-y-1">
                <label htmlFor="nashira-reg-email" className="block text-xs font-semibold pl-1">
                  Email
                </label>
                <div className="relative">
                  <Mail
                    className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                    style={{ color: 'var(--nashira-text-muted)' }}
                    aria-hidden="true"
                  />
                  <input
                    id="nashira-reg-email"
                    type="email"
                    autoComplete="email"
                    value={regEmail}
                    onChange={(e) => setRegEmail(e.target.value)}
                    placeholder="contoh@gmail.com"
                    className="nashira-auth-input w-full h-[46px] pl-10 pr-4 text-sm"
                  />
                </div>
              </div>

              {/* Kata sandi + strength bar + 5 live rules */}
              <div className="space-y-1.5">
                <label htmlFor="nashira-reg-pw" className="block text-xs font-semibold pl-1">
                  Kata sandi
                </label>
                <div className="relative">
                  <Lock
                    className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                    style={{ color: 'var(--nashira-text-muted)' }}
                    aria-hidden="true"
                  />
                  <input
                    id="nashira-reg-pw"
                    type={showRegPw ? 'text' : 'password'}
                    autoComplete="new-password"
                    value={regPassword}
                    onChange={(e) => setRegPassword(e.target.value)}
                    placeholder="Minimal 8 karakter kuat"
                    className="nashira-auth-input w-full h-[46px] pl-10 pr-12 text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => setShowRegPw((v) => !v)}
                    aria-label={showRegPw ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
                    aria-pressed={showRegPw}
                    className="nashira-tap absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full inline-flex items-center justify-center cursor-pointer"
                    style={{ color: 'var(--nashira-text-muted)' }}
                  >
                    {showRegPw ? (
                      <EyeOff className="w-[17px] h-[17px]" aria-hidden="true" />
                    ) : (
                      <Eye className="w-[17px] h-[17px]" aria-hidden="true" />
                    )}
                  </button>
                </div>

                {/* Strength bar (5 segments) */}
                <div className="nashira-auth-strength-track" aria-label={`Kekuatan sandi ${passwordScore} dari 5`}>
                  {[0, 1, 2, 3, 4].map((idx) => {
                    const active = idx < passwordScore;
                    const color =
                      passwordScore <= 2
                        ? '#dc2626'
                        : passwordScore <= 4
                          ? '#d97706'
                          : 'var(--primary, var(--nashira-primary))';
                    return (
                      <span
                        key={idx}
                        className="nashira-auth-strength-seg"
                        style={{ backgroundColor: active ? color : undefined }}
                      />
                    );
                  })}
                </div>

                {/* Live 5 requirement checklist */}
                <ul className="grid grid-cols-2 gap-x-2 gap-y-1 pt-0.5 px-0.5" data-password-checklist="5">
                  {passwordRules.map((rule) => (
                    <li
                      key={rule.id}
                      className="flex items-center gap-1.5 text-[10.5px] font-semibold"
                      style={{
                        color: rule.ok
                          ? 'var(--primary, var(--nashira-primary))'
                          : 'var(--nashira-text-muted)',
                      }}
                    >
                      <span
                        className="w-3.5 h-3.5 rounded-full inline-flex items-center justify-center shrink-0"
                        style={{
                          backgroundColor: rule.ok
                            ? 'var(--primary, var(--nashira-primary))'
                            : 'color-mix(in srgb, var(--nashira-text-muted) 16%, transparent)',
                          color: rule.ok ? 'var(--on-primary, #fff)' : 'transparent',
                        }}
                      >
                        <Check className="w-2.5 h-2.5 stroke-[3]" />
                      </span>
                      <span className="truncate">{rule.label}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Konfirmasi kata sandi */}
              <div className="space-y-1">
                <div className="flex items-center justify-between px-1">
                  <label htmlFor="nashira-reg-pw-confirm" className="block text-xs font-semibold">
                    Konfirmasi kata sandi
                  </label>
                  {regConfirmPassword.length > 0 && (
                    <span
                      className="text-[10.5px] font-bold"
                      style={{
                        color: passwordsMatch
                          ? 'var(--primary, var(--nashira-primary))'
                          : '#dc2626',
                      }}
                    >
                      {passwordsMatch ? 'Cocok' : 'Belum cocok'}
                    </span>
                  )}
                </div>
                <div className="relative">
                  <ShieldCheck
                    className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                    style={{
                      color: passwordsMatch
                        ? 'var(--primary, var(--nashira-primary))'
                        : 'var(--nashira-text-muted)',
                    }}
                    aria-hidden="true"
                  />
                  <input
                    id="nashira-reg-pw-confirm"
                    type={showRegConfirmPw ? 'text' : 'password'}
                    autoComplete="new-password"
                    value={regConfirmPassword}
                    onChange={(e) => setRegConfirmPassword(e.target.value)}
                    placeholder="Ulangi kata sandi"
                    className="nashira-auth-input w-full h-[46px] pl-10 pr-12 text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => setShowRegConfirmPw((v) => !v)}
                    aria-label={showRegConfirmPw ? 'Sembunyikan konfirmasi kata sandi' : 'Tampilkan konfirmasi kata sandi'}
                    aria-pressed={showRegConfirmPw}
                    className="nashira-tap absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full inline-flex items-center justify-center cursor-pointer"
                    style={{ color: 'var(--nashira-text-muted)' }}
                  >
                    {showRegConfirmPw ? (
                      <EyeOff className="w-[17px] h-[17px]" aria-hidden="true" />
                    ) : (
                      <Eye className="w-[17px] h-[17px]" aria-hidden="true" />
                    )}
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
                  <Check className="w-3.5 h-3.5 stroke-[3]" aria-hidden="true" />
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
                disabled={!canSubmitSignUp}
                className="nashira-tap w-full min-h-[50px] px-6 rounded-full text-sm font-bold cursor-pointer mt-1 disabled:opacity-45 disabled:cursor-not-allowed"
                style={{
                  backgroundColor: 'var(--nashira-primary)',
                  color: 'var(--nashira-on-primary)',
                  boxShadow: canSubmitSignUp ? 'var(--good-shadow-sm)' : 'none',
                  border: 'none',
                }}
              >
                {loading ? 'Memproses…' : 'Buat akun'}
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
    </div>
  );
}
