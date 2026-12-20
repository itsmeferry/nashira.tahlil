import { useEffect, useRef, useState } from 'react';
import type { ChangeEvent, FormEvent } from 'react';
import {
  Camera,
  Check,
  ChevronDown,
  ChevronRight,
  ExternalLink,
  Fingerprint,
  HelpCircle,
  KeyRound,
  Loader2,
  Lock,
  Mail,
  MessageCircle,
  RefreshCw,
  ShieldCheck,
  Smartphone,
  Sparkles,
} from 'lucide-react';
import { NASHIRA_APP_ID } from '../../../shared/domain/models';
import { Android17Switch } from '../../components/Android17Controls';
import {
  AVATAR_FRAME_CATALOG,
  FramedAvatar,
  NASHIRA_FAQ_ITEMS,
  NASHIRA_PRIVACY_SECTIONS,
  VerifiedSealIcon,
  evaluateAvatarFrameUnlock,
  generateUsernameSuggestions,
  getProfileVerificationStatus,
  normalizeUsername,
  validateUsername,
  type AvatarFrameId,
  type GenderOption,
  type MajelisRole,
  type NashiraUserProfile,
} from '../../components/profile';
import {
  checkUsernameAvailability,
  claimUsernameInFirestore,
  type NashiraAuthUser,
  type UsernameAvailabilityResult,
} from '../../services/authService';
import type { AvatarFrameStats } from '../../services/frameProgressService';
import {
  appendFeedbackEntry,
  getInitials,
  type FeedbackEntry,
  type SecurityPreferences,
} from '../../services/profileService';

const DEVELOPER_EMAIL = 'fsurya1992@gmail.com';
const REPO_FULL_NAME = 'itsmeferry/nashira.tahlil';
const REPO_ISSUES_URL = 'https://github.com/itsmeferry/nashira.tahlil/issues';

export interface ProfileSubHeaderProps {
  title: string;
  onBack?: () => void;
  backLabel?: string;
}

export function ProfileSubHeader({
  title,
  onBack,
  backLabel = 'Kembali',
}: ProfileSubHeaderProps) {
  return (
    <header className="nashira-profile-sticky-header sticky top-0 z-20 -mx-4 sm:-mx-6 lg:-mx-8 px-4 sm:px-6 lg:px-8 pt-[max(14px,env(safe-area-inset-top),var(--nashira-safe-top,0px))] pb-3 flex items-center justify-between gap-3">
      {onBack ? (
        <button
          type="button"
          onClick={onBack}
          aria-label={backLabel}
          className="nashira-glass-circle nashira-tap w-10 h-10 rounded-full inline-flex items-center justify-center shrink-0 cursor-pointer"
          style={{ color: 'var(--nashira-text)' }}
        >
          <svg
            className="w-5 h-5"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="m15 18-6-6 6-6" />
          </svg>
        </button>
      ) : (
        <span className="w-10 shrink-0" />
      )}
      <h1 className="text-[17px] font-bold tracking-tight truncate text-center flex-1">
        {title}
      </h1>
      <span className="w-10 shrink-0" />
    </header>
  );
}

interface MyProfileSubViewProps {
  profile: NashiraUserProfile;
  authUser: NashiraAuthUser | null;
  securityPrefs: SecurityPreferences;
  frameStats: AvatarFrameStats;
  onSaveProfile: (next: NashiraUserProfile) => void;
  onOpenAuth?: () => void;
  onOpenSecurity?: () => void;
  onBack: () => void;
  onToast: (message: string) => void;
}

const MAJELIS_ROLES: MajelisRole[] = [
  'Jamaah',
  'Pengurus / Admin',
  'Imam / Qari',
  'Pembawa Acara',
];

export function MyProfileSubView({
  profile,
  authUser,
  securityPrefs,
  frameStats,
  onSaveProfile,
  onOpenAuth,
  onOpenSecurity,
  onBack,
  onToast,
}: MyProfileSubViewProps) {
  const [draft, setDraft] = useState<NashiraUserProfile>(profile);
  const [saving, setSaving] = useState(false);
  const [suggestionSeed, setSuggestionSeed] = useState(0);
  const [suggestions, setSuggestions] = useState<string[]>(() =>
    generateUsernameSuggestions(profile.fullName || authUser?.displayName || 'jamaah', 4, 0)
  );
  const [usernameStatus, setUsernameStatus] = useState<UsernameAvailabilityResult>({
    status: profile.username ? 'available' : 'idle',
    normalized: normalizeUsername(profile.username ?? ''),
    source: 'local',
    message: profile.username ? `@${normalizeUsername(profile.username)} aktif.` : '',
  });
  const avatarInputRef = useRef<HTMLInputElement | null>(null);

  const effectiveAvatar = draft.avatarUrl || authUser?.photoURL;
  const usernameNormalized = normalizeUsername(draft.username ?? '');
  const usernameCheck = validateUsername(usernameNormalized);
  const isUsernameAvailable =
    usernameCheck.valid &&
    usernameStatus.status !== 'taken' &&
    usernameStatus.status !== 'invalid';

  const verification = getProfileVerificationStatus(
    { ...draft, avatarUrl: effectiveAvatar },
    {
      isGoogleLinked: authUser?.provider === 'google',
      appPasscodeEnabled: Boolean(securityPrefs.appPasscodeEnabled && securityPrefs.appPasscodeHash),
      avatarUrl: effectiveAvatar,
      usernameAvailable: isUsernameAvailable,
    }
  );
  const initials = getInitials(draft.fullName || authUser?.displayName || 'N', draft.email);

  // Debounced real-time username availability check ke Firestore `usernames/{username}`
  useEffect(() => {
    const clean = normalizeUsername(draft.username ?? '');
    if (!clean) {
      setUsernameStatus({
        status: 'idle',
        normalized: '',
        source: 'local',
        message: 'Wajib 4–20 karakter (a-z, 0-9, titik, garis bawah).',
      });
      return;
    }

    const fmt = validateUsername(clean);
    if (!fmt.valid) {
      setUsernameStatus({
        status: 'invalid',
        normalized: clean,
        source: 'local',
        message: fmt.error || 'Format username belum valid.',
      });
      return;
    }

    let cancelled = false;
    setUsernameStatus({
      status: 'checking',
      normalized: clean,
      source: 'local',
      message: 'Memeriksa ketersediaan username…',
    });

    const timer = window.setTimeout(() => {
      void checkUsernameAvailability(
        clean,
        authUser?.uid,
        profile.username,
        authUser?.email,
        authUser?.isVerifiedEmail
      ).then((res) => {
        if (!cancelled) setUsernameStatus(res);
      });
    }, 420);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [draft.username, authUser?.uid, authUser?.email, authUser?.isVerifiedEmail, profile.username]);

  const handleRefreshSuggestions = () => {
    const nextSeed = suggestionSeed + 1;
    setSuggestionSeed(nextSeed);
    setSuggestions(
      generateUsernameSuggestions(draft.fullName || authUser?.displayName || 'jamaah', 4, nextSeed)
    );
  };

  const handleAvatarChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 1_500_000) {
      onToast('Ukuran foto maksimal 1,5 MB.');
      e.target.value = '';
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setDraft((prev) => ({ ...prev, avatarUrl: reader.result as string }));
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleSelectFrame = (frameId: AvatarFrameId) => {
    const unlock = evaluateAvatarFrameUnlock(frameId, {
      verifiedPercent: verification.percent,
      stats: frameStats,
    });
    if (!unlock.unlocked) {
      onToast('Bingkai masih terkunci — selesaikan syaratnya dulu.');
      return;
    }
    setDraft((prev) => ({ ...prev, avatarFrameId: frameId }));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const cleanUsername = normalizeUsername(draft.username ?? '');
    if (cleanUsername) {
      const check = validateUsername(cleanUsername);
      if (!check.valid) {
        onToast(check.error || 'Format @username belum valid.');
        return;
      }
      if (usernameStatus.status === 'taken') {
        onToast(`@${cleanUsername} sudah dipakai. Pilih username lain.`);
        return;
      }
    }

    setSaving(true);
    try {
      if (cleanUsername && authUser && authUser.provider !== 'local') {
        const claim = await claimUsernameInFirestore(
          authUser.uid,
          cleanUsername,
          profile.username,
          authUser.email,
          authUser.isVerifiedEmail
        );
        if (!claim.ok) {
          setUsernameStatus({
            status: 'taken',
            normalized: cleanUsername,
            source: 'firestore',
            message: claim.message || `@${cleanUsername} sudah dipakai.`,
          });
          onToast(claim.message || 'Username sudah dipakai.');
          return;
        }
      }

      const chosenFrame = draft.avatarFrameId ?? 'none';
      const cleaned: NashiraUserProfile = {
        ...draft,
        fullName: draft.fullName.trim(),
        username: cleanUsername,
        phone: draft.phone.trim(),
        email: draft.email.trim(),
        city: draft.city.trim(),
        majelisName: draft.majelisName?.trim() ?? '',
        avatarFrameId: chosenFrame,
      };
      onSaveProfile(cleaned);

      const nextStatus = getProfileVerificationStatus(
        { ...cleaned, avatarUrl: cleaned.avatarUrl || authUser?.photoURL },
        {
          isGoogleLinked: authUser?.provider === 'google',
          appPasscodeEnabled: Boolean(securityPrefs.appPasscodeEnabled && securityPrefs.appPasscodeHash),
          avatarUrl: cleaned.avatarUrl || authUser?.photoURL,
          usernameAvailable: Boolean(cleanUsername && validateUsername(cleanUsername).valid),
        }
      );
      onToast(
        nextStatus.isVerified
          ? 'Profil disimpan · Segel Verified aktif 100%!'
          : `Profil disimpan · Progress Verified ${nextStatus.percent}%`
      );
    } finally {
      setSaving(false);
    }
  };

  const selectedFrameId: AvatarFrameId = draft.avatarFrameId ?? 'none';

  return (
    <div className="max-w-2xl mx-auto pb-8">
      <ProfileSubHeader title="My Profile" onBack={onBack} backLabel="Kembali ke Profile" />

      <div className="space-y-5 pt-2">
        {/* Hero Avatar + Frame + Segel Verified */}
        <div
          className="nashira-group-card p-5 flex flex-col items-center text-center space-y-3"
          style={{
            background:
              'linear-gradient(145deg, color-mix(in srgb, var(--nashira-primary-container) 72%, var(--nashira-surface)), var(--nashira-surface))',
          }}
        >
          <div className="relative">
            <FramedAvatar
              frameId={selectedFrameId}
              src={effectiveAvatar}
              alt={draft.fullName || 'Foto Profil'}
              initials={initials}
              size={92}
            />

            <input
              ref={avatarInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleAvatarChange}
            />
            <button
              type="button"
              onClick={() => avatarInputRef.current?.click()}
              aria-label="Ubah foto profil"
              className="nashira-tap absolute bottom-0.5 right-0.5 z-20 w-8 h-8 rounded-full inline-flex items-center justify-center cursor-pointer border-2"
              style={{
                backgroundColor: 'var(--nashira-primary)',
                color: 'var(--nashira-on-primary)',
                borderColor: 'var(--nashira-surface)',
              }}
            >
              <Camera className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="space-y-0.5">
            <div className="inline-flex items-center justify-center gap-1.5">
              <span className="text-[17px] font-bold tracking-tight">
                {draft.fullName.trim() || authUser?.displayName || 'Jamaah NASHIRA'}
              </span>
              {verification.isVerified && <VerifiedSealIcon size={19} />}
            </div>
            <p className="text-xs font-medium" style={{ color: 'var(--nashira-primary)' }}>
              {usernameNormalized ? `@${usernameNormalized}` : 'Belum mengatur @username'}
            </p>
          </div>
        </div>

        {/* Progress Bar Persentase Verified (otomatis tersembunyi saat 100% lengkap) */}
        {!verification.isVerified && (
          <section className="nashira-group-card p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <ShieldCheck className="w-[18px] h-[18px] shrink-0" style={{ color: 'var(--nashira-primary)' }} />
                <div className="min-w-0">
                  <h2 className="text-[13.5px] font-bold leading-tight">
                    Progress Verifikasi Akun
                  </h2>
                  <p className="text-[11px]" style={{ color: 'var(--nashira-text-muted)' }}>
                    {verification.completedCount} dari {verification.totalCount} syarat selesai
                  </p>
                </div>
              </div>
              <span
                className="text-sm font-extrabold tabular-nums shrink-0"
                style={{ color: 'var(--nashira-primary)' }}
              >
                {verification.percent}%
              </span>
            </div>

            {/* Rounded pill progress track */}
            <div
              role="progressbar"
              aria-valuenow={verification.percent}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="Progress verifikasi akun Verified"
              className="w-full h-2.5 rounded-full overflow-hidden"
              style={{ backgroundColor: 'var(--nashira-surface-container)' }}
            >
              <div
                className="h-full rounded-full transition-all duration-300 ease-out"
                style={{
                  width: `${verification.percent}%`,
                  background: 'linear-gradient(90deg, #10B981, #34D399)',
                }}
              />
            </div>

            {/* Daftar ringkas 4 syarat wajib */}
            <ul className="space-y-2 pt-0.5">
              {verification.items.map((item) => {
                const actionHandler =
                  !item.done && item.id === 'google' && onOpenAuth
                    ? onOpenAuth
                    : !item.done && item.id === 'pin' && onOpenSecurity
                      ? onOpenSecurity
                      : !item.done && item.id === 'avatar'
                        ? () => avatarInputRef.current?.click()
                        : undefined;

                return (
                  <li
                    key={item.id}
                    className="flex items-start justify-between gap-2.5 text-xs"
                  >
                    <div className="flex items-start gap-2 min-w-0">
                      <span
                        className="mt-0.5 w-4 h-4 rounded-full inline-flex items-center justify-center shrink-0"
                        style={{
                          backgroundColor: item.done
                            ? 'var(--nashira-primary)'
                            : 'var(--nashira-surface-container)',
                          color: item.done
                            ? 'var(--nashira-on-primary)'
                            : 'var(--nashira-text-muted)',
                        }}
                      >
                        {item.done ? (
                          <Check className="w-2.5 h-2.5" strokeWidth={3.4} />
                        ) : (
                          <span className="w-1.5 h-1.5 rounded-full bg-current opacity-55" />
                        )}
                      </span>
                      <div className="min-w-0">
                        <span
                          className={`block font-semibold leading-snug ${item.done ? '' : 'opacity-90'}`}
                          style={{ color: 'var(--nashira-text)' }}
                        >
                          {item.label}
                        </span>
                        <span
                          className="block text-[11px] leading-snug"
                          style={{ color: 'var(--nashira-text-muted)' }}
                        >
                          {item.detail}
                        </span>
                      </div>
                    </div>

                    {actionHandler && (
                      <button
                        type="button"
                        onClick={actionHandler}
                        className="shrink-0 text-[11px] font-semibold underline underline-offset-2 cursor-pointer pt-0.5"
                        style={{ color: 'var(--nashira-primary)' }}
                      >
                        Atur
                      </button>
                    )}
                  </li>
                );
              })}
            </ul>
          </section>
        )}

        {/* Katalog 6 Bingkai Foto Profil Islami */}
        <section className="nashira-group-card p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 shrink-0" style={{ color: 'var(--nashira-primary)' }} />
              <h2 className="text-[13.5px] font-bold">Bingkai Foto Profil</h2>
            </div>
            <span className="text-[11px] font-medium tabular-nums" style={{ color: 'var(--nashira-text-muted)' }}>
              {AVATAR_FRAME_CATALOG.filter((f) =>
                evaluateAvatarFrameUnlock(f.id, { verifiedPercent: verification.percent, stats: frameStats }).unlocked
              ).length}
              /{AVATAR_FRAME_CATALOG.length} terbuka
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
            {AVATAR_FRAME_CATALOG.map((frame) => {
              const unlock = evaluateAvatarFrameUnlock(frame.id, {
                verifiedPercent: verification.percent,
                stats: frameStats,
              });
              const selected = selectedFrameId === frame.id;

              return (
                <button
                  key={frame.id}
                  type="button"
                  onClick={() => handleSelectFrame(frame.id)}
                  aria-pressed={selected}
                  aria-disabled={!unlock.unlocked}
                  className={`nashira-tap relative rounded-2xl border p-3 flex flex-col items-center text-center gap-2 transition-colors ${
                    unlock.unlocked ? 'cursor-pointer' : 'cursor-not-allowed opacity-80'
                  }`}
                  style={{
                    backgroundColor: selected
                      ? 'color-mix(in srgb, var(--nashira-primary-container) 55%, var(--nashira-surface))'
                      : 'var(--nashira-surface-container-low)',
                    borderColor: selected
                      ? 'var(--nashira-primary)'
                      : 'color-mix(in srgb, var(--nashira-outline) 58%, transparent)',
                  }}
                >
                  <div className="relative">
                    <FramedAvatar
                      frameId={frame.id}
                      src={effectiveAvatar}
                      alt={frame.label}
                      initials={initials}
                      size={58}
                    />
                    {!unlock.unlocked && (
                      <span
                        className="absolute -bottom-0.5 -right-0.5 z-20 w-5 h-5 rounded-full inline-flex items-center justify-center border"
                        style={{
                          backgroundColor: 'var(--nashira-surface-high)',
                          borderColor: 'var(--nashira-outline)',
                          color: 'var(--nashira-text-muted)',
                        }}
                      >
                        <Lock className="w-2.5 h-2.5" />
                      </span>
                    )}
                    {selected && unlock.unlocked && (
                      <span
                        className="absolute -bottom-0.5 -right-0.5 z-20 w-5 h-5 rounded-full inline-flex items-center justify-center border"
                        style={{
                          backgroundColor: 'var(--nashira-primary)',
                          borderColor: 'var(--nashira-surface)',
                          color: 'var(--nashira-on-primary)',
                        }}
                      >
                        <Check className="w-2.5 h-2.5" strokeWidth={3.2} />
                      </span>
                    )}
                  </div>

                  <div className="space-y-0.5 min-w-0 w-full">
                    <div className="text-[11.5px] font-bold leading-tight truncate">
                      {frame.label}
                    </div>
                    <div
                      className="text-[10px] leading-snug"
                      style={{
                        color: unlock.unlocked ? 'var(--nashira-primary)' : 'var(--nashira-text-muted)',
                      }}
                    >
                      {unlock.unlocked
                        ? selected
                          ? 'Digunakan'
                          : 'Terbuka'
                        : `${frame.requirementLabel} (${unlock.progressLabel})`}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        <form onSubmit={(e) => void handleSubmit(e)} className="space-y-5" noValidate>
          {/* Detail Dasar */}
          <section className="nashira-group-card p-4 space-y-3.5">
            <h2 className="text-xs font-bold tracking-wide" style={{ color: 'var(--nashira-primary)' }}>
              Detail Dasar
            </h2>

            <div className="space-y-1.5">
              <label htmlFor="mp-name" className="block text-xs font-semibold pl-1">
                Nama Lengkap <span style={{ color: 'var(--nashira-primary)' }}>*</span>
              </label>
              <input
                id="mp-name"
                type="text"
                value={draft.fullName}
                onChange={(e) => setDraft((prev) => ({ ...prev, fullName: e.target.value }))}
                placeholder="Nama lengkap Anda"
                className="nashira-profile-input w-full h-[46px] px-4 text-sm"
              />
            </div>

            {/* Username dengan normalisasi, cek ketersediaan real-time, & saran Islami */}
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2 pl-1">
                <label htmlFor="mp-username" className="block text-xs font-semibold">
                  Username <span style={{ color: 'var(--nashira-primary)' }}>*</span>
                </label>
                <span className="text-[11px] tabular-nums" style={{ color: 'var(--nashira-text-muted)' }}>
                  {usernameNormalized.length}/20
                </span>
              </div>

              <div className="relative">
                <span
                  aria-hidden="true"
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-bold select-none"
                  style={{ color: 'var(--nashira-primary)' }}
                >
                  @
                </span>
                <input
                  id="mp-username"
                  type="text"
                  autoCapitalize="none"
                  autoCorrect="off"
                  spellCheck={false}
                  value={draft.username ?? ''}
                  onChange={(e) =>
                    setDraft((prev) => ({
                      ...prev,
                      username: normalizeUsername(e.target.value),
                    }))
                  }
                  placeholder="ferrysurya"
                  className="nashira-profile-input w-full h-[46px] pl-8 pr-10 text-sm"
                  style={{
                    borderColor:
                      usernameStatus.status === 'taken' || usernameStatus.status === 'invalid'
                        ? 'var(--nashira-danger)'
                        : usernameStatus.status === 'available'
                          ? 'var(--nashira-primary)'
                          : undefined,
                  }}
                />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 inline-flex items-center justify-center">
                  {usernameStatus.status === 'checking' && (
                    <Loader2 className="w-4 h-4 animate-spin" style={{ color: 'var(--nashira-text-muted)' }} />
                  )}
                  {(usernameStatus.status === 'available' || usernameStatus.status === 'local-fallback') && (
                    <Check className="w-4 h-4" strokeWidth={2.8} style={{ color: 'var(--nashira-primary)' }} />
                  )}
                </span>
              </div>

              {usernameStatus.message && (
                <p
                  role={usernameStatus.status === 'taken' || usernameStatus.status === 'invalid' ? 'alert' : 'status'}
                  className="text-[11px] font-medium pl-1 leading-snug"
                  style={{
                    color:
                      usernameStatus.status === 'taken' || usernameStatus.status === 'invalid'
                        ? 'var(--nashira-danger)'
                        : usernameStatus.status === 'available' || usernameStatus.status === 'local-fallback'
                          ? 'var(--nashira-primary)'
                          : 'var(--nashira-text-muted)',
                  }}
                >
                  {usernameStatus.message}
                </p>
              )}

              {/* Saran Username Acak Islami/NASHIRA */}
              <div className="space-y-1.5 pt-0.5">
                <div className="flex items-center justify-between gap-2 pl-1">
                  <span className="text-[11px] font-medium" style={{ color: 'var(--nashira-text-muted)' }}>
                    Saran username:
                  </span>
                  <button
                    type="button"
                    onClick={handleRefreshSuggestions}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold cursor-pointer"
                    style={{ color: 'var(--nashira-primary)' }}
                  >
                    <RefreshCw className="w-3 h-3" />
                    <span>Acak ulang</span>
                  </button>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {suggestions.map((sug) => {
                    const active = usernameNormalized === sug;
                    return (
                      <button
                        key={sug}
                        type="button"
                        onClick={() => setDraft((prev) => ({ ...prev, username: sug }))}
                        className={`nashira-chip-option nashira-tap px-2.5 py-1 text-[11px] cursor-pointer whitespace-nowrap ${
                          active ? 'nashira-chip-option--active' : ''
                        }`}
                      >
                        @{sug}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="mp-dob" className="block text-xs font-semibold pl-1">
                Tanggal Lahir <span style={{ color: 'var(--nashira-primary)' }}>*</span>
              </label>
              <input
                id="mp-dob"
                type="date"
                value={draft.dateOfBirth}
                onChange={(e) => setDraft((prev) => ({ ...prev, dateOfBirth: e.target.value }))}
                className="nashira-profile-input w-full h-[46px] px-4 text-sm"
              />
            </div>

            <div className="space-y-1.5">
              <span className="block text-xs font-semibold pl-1">
                Jenis Kelamin <span style={{ color: 'var(--nashira-primary)' }}>*</span>
              </span>
              <div className="grid grid-cols-2 gap-2.5">
                {(['Laki-laki', 'Perempuan'] as GenderOption[]).map((option) => {
                  const active = draft.gender === option;
                  return (
                    <button
                      key={option}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setDraft((prev) => ({ ...prev, gender: option }))}
                      className={`nashira-chip-option nashira-tap h-[42px] text-xs cursor-pointer ${
                        active ? 'nashira-chip-option--active' : ''
                      }`}
                    >
                      {option}
                    </button>
                  );
                })}
              </div>
            </div>
          </section>

          {/* Detail Kontak */}
          <section className="nashira-group-card p-4 space-y-3.5">
            <h2 className="text-xs font-bold tracking-wide" style={{ color: 'var(--nashira-primary)' }}>
              Detail Kontak
            </h2>

            <div className="space-y-1.5">
              <label htmlFor="mp-phone" className="block text-xs font-semibold pl-1">
                Nomor WhatsApp / HP <span style={{ color: 'var(--nashira-primary)' }}>*</span>
              </label>
              <input
                id="mp-phone"
                type="tel"
                value={draft.phone}
                onChange={(e) => setDraft((prev) => ({ ...prev, phone: e.target.value }))}
                placeholder="+62 8xx xxxx xxxx"
                className="nashira-profile-input w-full h-[46px] px-4 text-sm"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="mp-email" className="block text-xs font-semibold pl-1">
                Email Akun
              </label>
              <input
                id="mp-email"
                type="email"
                value={draft.email}
                onChange={(e) => setDraft((prev) => ({ ...prev, email: e.target.value }))}
                placeholder="contoh@gmail.com"
                className="nashira-profile-input w-full h-[46px] px-4 text-sm"
              />
            </div>
          </section>

          {/* Info Jamaah & Lokasi */}
          <section className="nashira-group-card p-4 space-y-3.5">
            <h2 className="text-xs font-bold tracking-wide" style={{ color: 'var(--nashira-primary)' }}>
              Info Jamaah &amp; Lokasi
            </h2>

            <div className="space-y-1.5">
              <label htmlFor="mp-city" className="block text-xs font-semibold pl-1">
                Kota / Wilayah Sholat <span style={{ color: 'var(--nashira-primary)' }}>*</span>
              </label>
              <input
                id="mp-city"
                type="text"
                value={draft.city}
                onChange={(e) => setDraft((prev) => ({ ...prev, city: e.target.value }))}
                placeholder="Contoh: Kota Malang"
                className="nashira-profile-input w-full h-[46px] px-4 text-sm"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="mp-majelis" className="block text-xs font-semibold pl-1">
                Nama Majelis / Mushola
              </label>
              <input
                id="mp-majelis"
                type="text"
                value={draft.majelisName ?? ''}
                onChange={(e) => setDraft((prev) => ({ ...prev, majelisName: e.target.value }))}
                placeholder="Opsional — mis. Mushola Al-Ikhlas"
                className="nashira-profile-input w-full h-[46px] px-4 text-sm"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="mp-role" className="block text-xs font-semibold pl-1">
                Peran di Majelis
              </label>
              <select
                id="mp-role"
                value={draft.role}
                onChange={(e) =>
                  setDraft((prev) => ({ ...prev, role: e.target.value as MajelisRole }))
                }
                className="nashira-profile-input w-full h-[46px] px-4 text-sm"
              >
                {MAJELIS_ROLES.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </div>
          </section>

          <button
            type="submit"
            disabled={saving || usernameStatus.status === 'checking'}
            className="nashira-tap w-full min-h-[50px] rounded-full text-sm font-semibold cursor-pointer disabled:opacity-60"
            style={{
              backgroundColor: 'var(--nashira-primary)',
              color: 'var(--nashira-on-primary)',
              boxShadow: '0 8px 20px color-mix(in srgb, var(--nashira-primary) 26%, transparent)',
            }}
          >
            {saving ? 'Menyimpan…' : 'Simpan Profil'}
          </button>
        </form>
      </div>
    </div>
  );
}

interface SecuritySubViewProps {
  prefs: SecurityPreferences;
  authUser: NashiraAuthUser | null;
  onUpdatePrefs: (next: SecurityPreferences) => void;
  onBack: () => void;
  onToast: (message: string) => void;
}

export function SecuritySubView({
  prefs,
  authUser,
  onUpdatePrefs,
  onBack,
  onToast,
}: SecuritySubViewProps) {
  const [pinDraft, setPinDraft] = useState('');
  const [pinEditorOpen, setPinEditorOpen] = useState(false);

  const handleSavePin = () => {
    const digits = pinDraft.replace(/\D/g, '');
    if (digits.length < 4 || digits.length > 6) {
      onToast('Masukkan PIN 4–6 digit angka.');
      return;
    }
    onUpdatePrefs({
      ...prefs,
      appPasscodeEnabled: true,
      appPasscodeHash: `${digits.length}:${digits}`,
    });
    setPinDraft('');
    setPinEditorOpen(false);
    onToast('App Passcode (PIN) disimpan');
  };

  return (
    <div className="max-w-2xl mx-auto pb-8">
      <ProfileSubHeader title="Password & Security" onBack={onBack} backLabel="Kembali ke Settings" />

      <div className="space-y-5 pt-1">
        <section>
          <h2 className="nashira-section-label">App Protection</h2>
          <div className="nashira-group-card">
            <div className="nashira-row-item">
              <span className="nashira-icon-badge">
                <Fingerprint className="w-[18px] h-[18px]" />
              </span>
              <span className="flex-1 min-w-0">
                <span className="block text-[14px] font-medium">Biometric Lock</span>
                <span className="block text-[11px] truncate" style={{ color: 'var(--nashira-text-muted)' }}>
                  Sidik jari / Face Unlock saat membuka catatan
                </span>
              </span>
              <Android17Switch
                checked={prefs.biometricLock}
                ariaLabel="Biometric Lock"
                onChange={(next) => {
                  onUpdatePrefs({ ...prefs, biometricLock: next });
                  onToast(next ? 'Biometric Lock aktif' : 'Biometric Lock nonaktif');
                }}
              />
            </div>

            <div className="nashira-row-divider" />

            <button
              type="button"
              onClick={() => setPinEditorOpen((v) => !v)}
              className="nashira-row-item cursor-pointer"
            >
              <span className="nashira-icon-badge">
                <KeyRound className="w-[18px] h-[18px]" />
              </span>
              <span className="flex-1 min-w-0">
                <span className="block text-[14px] font-medium">App Passcode (PIN)</span>
                <span className="block text-[11px]" style={{ color: 'var(--nashira-text-muted)' }}>
                  {prefs.appPasscodeEnabled ? 'Aktif (terpasang)' : 'Belum diatur'}
                </span>
              </span>
              <ChevronRight className="nashira-profile-chevron" />
            </button>

            {pinEditorOpen && (
              <div
                className="px-4 pb-4 pt-1 space-y-2.5 border-t"
                style={{
                  borderColor: 'color-mix(in srgb, var(--nashira-outline) 45%, transparent)',
                  backgroundColor: 'color-mix(in srgb, var(--nashira-surface-container) 45%, transparent)',
                }}
              >
                <div className="flex items-center gap-2 pt-2">
                  <input
                    type="password"
                    inputMode="numeric"
                    maxLength={6}
                    value={pinDraft}
                    onChange={(e) => setPinDraft(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    placeholder="PIN 4–6 digit"
                    className="nashira-profile-input flex-1 h-[42px] px-3.5 text-sm tracking-widest"
                  />
                  <button
                    type="button"
                    onClick={handleSavePin}
                    className="nashira-tap h-[42px] px-4 rounded-full text-xs font-semibold cursor-pointer"
                    style={{
                      backgroundColor: 'var(--nashira-primary)',
                      color: 'var(--nashira-on-primary)',
                    }}
                  >
                    Simpan
                  </button>
                </div>
                {prefs.appPasscodeEnabled && (
                  <button
                    type="button"
                    onClick={() => {
                      onUpdatePrefs({ ...prefs, appPasscodeEnabled: false, appPasscodeHash: '' });
                      setPinEditorOpen(false);
                      onToast('App Passcode dinonaktifkan');
                    }}
                    className="text-xs font-semibold cursor-pointer"
                    style={{ color: 'var(--nashira-danger)' }}
                  >
                    Nonaktifkan PIN
                  </button>
                )}
              </div>
            )}

            <div className="nashira-row-divider" />

            <button
              type="button"
              onClick={() => onToast('Fitur 2-Step Verification segera hadir')}
              className="nashira-row-item cursor-pointer"
              aria-label="2-Step Verification, segera hadir"
            >
              <span className="nashira-icon-badge">
                <ShieldCheck className="w-[18px] h-[18px]" />
              </span>
              <span className="flex-1 min-w-0">
                <span className="block text-[14px] font-medium">2-Step Verification</span>
                <span className="block text-[11px]" style={{ color: 'var(--nashira-text-muted)' }}>
                  Perlindungan tambahan akun dengan OTP
                </span>
              </span>
              <span
                className="text-[10.5px] font-bold tracking-wide px-2.5 py-0.5 rounded-full border shrink-0 whitespace-nowrap"
                style={{
                  backgroundColor:
                    'color-mix(in srgb, var(--nashira-primary-container) 78%, var(--nashira-surface))',
                  color: 'var(--nashira-on-primary-container)',
                  borderColor: 'color-mix(in srgb, var(--nashira-primary) 28%, transparent)',
                }}
              >
                Coming soon
              </span>
            </button>
          </div>
        </section>

        <section>
          <h2 className="nashira-section-label">Account &amp; Devices</h2>
          <div className="nashira-group-card">
            <button
              type="button"
              onClick={() =>
                onToast(
                  authUser?.provider === 'google'
                    ? 'Kata sandi dikelola melalui akun Google'
                    : authUser?.provider === 'facebook'
                      ? 'Kata sandi dikelola melalui akun Facebook'
                      : authUser
                        ? 'Gunakan menu Lupa Kata Sandi saat login untuk mengganti sandi'
                        : 'Masuk terlebih dahulu untuk mengatur kata sandi akun'
                )
              }
              className="nashira-row-item cursor-pointer"
            >
              <span className="nashira-icon-badge">
                <Lock className="w-[18px] h-[18px]" />
              </span>
              <span className="flex-1 min-w-0">
                <span className="block text-[14px] font-medium">Change Password</span>
                <span className="block text-[11px]" style={{ color: 'var(--nashira-text-muted)' }}>
                  {authUser?.provider === 'google'
                    ? 'Akun Google terhubung'
                    : authUser?.provider === 'facebook'
                      ? 'Akun Facebook terhubung'
                      : authUser
                        ? authUser.email
                        : 'Mode Offline (belum login)'}
                </span>
              </span>
              <ChevronRight className="nashira-profile-chevron" />
            </button>

            <div className="nashira-row-divider" />

            <div className="nashira-row-item">
              <span className="nashira-icon-badge">
                <Smartphone className="w-[18px] h-[18px]" />
              </span>
              <span className="flex-1 min-w-0">
                <span className="block text-[14px] font-medium">Linked Devices</span>
                <span className="block text-[11px]" style={{ color: 'var(--nashira-text-muted)' }}>
                  Perangkat ini · Aktif sekarang
                </span>
              </span>
              <span
                className="text-[10.5px] font-bold px-2.5 py-0.5 rounded-full shrink-0"
                style={{
                  backgroundColor: 'var(--nashira-primary-container)',
                  color: 'var(--nashira-on-primary-container)',
                }}
              >
                1 Active
              </span>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

export function FaqSubView({ onBack }: { onBack: () => void }) {
  const [openId, setOpenId] = useState<string | null>(NASHIRA_FAQ_ITEMS[0]?.id ?? null);

  return (
    <div className="max-w-2xl mx-auto pb-8">
      <ProfileSubHeader title="FAQ" onBack={onBack} backLabel="Kembali ke Profile" />

      <div className="space-y-3 pt-1">
        {NASHIRA_FAQ_ITEMS.map((item) => {
          const isOpen = openId === item.id;
          return (
            <div key={item.id} className="nashira-group-card">
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => setOpenId(isOpen ? null : item.id)}
                className="nashira-row-item cursor-pointer"
              >
                <span className="nashira-icon-badge">
                  <HelpCircle className="w-[18px] h-[18px]" />
                </span>
                <span className="flex-1 text-[13.5px] font-semibold leading-snug">
                  {item.question}
                </span>
                <ChevronDown
                  className={`nashira-profile-chevron transition-transform duration-200 ${
                    isOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>
              {isOpen && (
                <div
                  className="px-4 pb-4 pt-1 text-xs leading-relaxed border-t"
                  style={{
                    borderColor: 'color-mix(in srgb, var(--nashira-outline) 42%, transparent)',
                    color: 'var(--nashira-text-muted)',
                  }}
                >
                  <p className="pt-2.5">{item.answer}</p>
                </div>
              )}
            </div>
          );
        })}

        <div className="nashira-group-card p-4 text-xs leading-relaxed flex items-center justify-between gap-3">
          <span style={{ color: 'var(--nashira-text-muted)' }}>Package ID Aplikasi</span>
          <span className="font-mono font-semibold">{NASHIRA_APP_ID}</span>
        </div>
      </div>
    </div>
  );
}

export function PrivacyPolicySubView({ onBack }: { onBack: () => void }) {
  return (
    <div className="max-w-2xl mx-auto pb-8">
      <ProfileSubHeader title="Privacy Policy" onBack={onBack} backLabel="Kembali ke Profile" />

      <div className="space-y-3.5 pt-1">
        <div className="nashira-group-card p-5 space-y-4">
          {NASHIRA_PRIVACY_SECTIONS.map((sec) => (
            <section key={sec.title}>
              <h2 className="text-[13.5px] font-bold mb-1" style={{ color: 'var(--nashira-text)' }}>
                {sec.title}
              </h2>
              <p className="text-xs leading-relaxed" style={{ color: 'var(--nashira-text-muted)' }}>
                {sec.body}
              </p>
            </section>
          ))}
        </div>

        <div className="nashira-group-card p-4 space-y-2 text-xs">
          <div className="flex items-center justify-between gap-3">
            <span style={{ color: 'var(--nashira-text-muted)' }}>Package ID</span>
            <span className="font-mono font-semibold">{NASHIRA_APP_ID}</span>
          </div>
          <div className="nashira-row-divider" style={{ marginLeft: 0, marginRight: 0 }} />
          <div className="flex items-center justify-between gap-3">
            <span style={{ color: 'var(--nashira-text-muted)' }}>Kontak Privasi</span>
            <a
              href={`mailto:${DEVELOPER_EMAIL}`}
              className="font-semibold hover:underline"
              style={{ color: 'var(--nashira-primary)' }}
            >
              {DEVELOPER_EMAIL}
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}

export function HelpSupportSubView({
  onBack,
  onToast,
}: {
  onBack: () => void;
  onToast: (message: string) => void;
}) {
  return (
    <div className="max-w-2xl mx-auto pb-8">
      <ProfileSubHeader title="Help & Support" onBack={onBack} backLabel="Kembali ke Profile" />

      <div className="space-y-5 pt-1">
        <section>
          <h2 className="nashira-section-label">Contact Channels</h2>
          <div className="nashira-group-card">
            <a
              href={`mailto:${DEVELOPER_EMAIL}?subject=Dukungan%20NASHIRA%20(${NASHIRA_APP_ID})`}
              className="nashira-row-item cursor-pointer"
            >
              <span className="nashira-icon-badge">
                <Mail className="w-[18px] h-[18px]" />
              </span>
              <span className="flex-1 min-w-0">
                <span className="block text-[14px] font-medium">Email Pengembang</span>
                <span className="block text-[11px] truncate" style={{ color: 'var(--nashira-text-muted)' }}>
                  {DEVELOPER_EMAIL}
                </span>
              </span>
              <ExternalLink className="nashira-profile-chevron" />
            </a>

            <div className="nashira-row-divider" />

            <button
              type="button"
              onClick={() => onToast('Siapkan nomor WhatsApp dukungan di Pengaturan rilis')}
              className="nashira-row-item cursor-pointer"
            >
              <span className="nashira-icon-badge">
                <MessageCircle className="w-[18px] h-[18px]" />
              </span>
              <span className="flex-1 min-w-0">
                <span className="block text-[14px] font-medium">WhatsApp Dukungan</span>
                <span className="block text-[11px]" style={{ color: 'var(--nashira-text-muted)' }}>
                  Respon cepat kendala majelis &amp; aplikasi
                </span>
              </span>
              <ChevronRight className="nashira-profile-chevron" />
            </button>

            <div className="nashira-row-divider" />

            <a
              href={REPO_ISSUES_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="nashira-row-item cursor-pointer"
            >
              <span className="nashira-icon-badge">
                <ExternalLink className="w-[18px] h-[18px]" />
              </span>
              <span className="flex-1 min-w-0">
                <span className="block text-[14px] font-medium">GitHub Issues</span>
                <span className="block text-[11px] truncate" style={{ color: 'var(--nashira-text-muted)' }}>
                  {REPO_FULL_NAME}
                </span>
              </span>
              <ChevronRight className="nashira-profile-chevron" />
            </a>
          </div>
        </section>

        <section>
          <h2 className="nashira-section-label">Quick Troubleshooting</h2>
          <div className="nashira-group-card p-4 space-y-3 text-xs leading-relaxed">
            <div>
              <div className="font-bold mb-0.5">Adzan tidak berbunyi</div>
              <p style={{ color: 'var(--nashira-text-muted)' }}>
                Pastikan izin notifikasi aktif, Quiet Mode tidak menyala, dan kecualikan NASHIRA ({NASHIRA_APP_ID}) dari Battery Optimization di Pengaturan Android.
              </p>
            </div>
            <div className="nashira-row-divider" style={{ marginLeft: 0, marginRight: 0 }} />
            <div>
              <div className="font-bold mb-0.5">Kompas kiblat kurang akurat</div>
              <p style={{ color: 'var(--nashira-text-muted)' }}>
                Jauhkan perangkat dari casing magnetik, lalu gerakkan ponsel membentuk angka 8 untuk mengkalibrasi ulang sensor magnetometer.
              </p>
            </div>
            <div className="nashira-row-divider" style={{ marginLeft: 0, marginRight: 0 }} />
            <div>
              <div className="font-bold mb-0.5">Widget sholat belum memperbarui</div>
              <p style={{ color: 'var(--nashira-text-muted)' }}>
                Buka tab Profile → Settings → Home Screen &amp; Widgets lalu simpan ulang ukuran widget atau segarkan lokasi sholat.
              </p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

const FEEDBACK_CATEGORIES: FeedbackEntry['category'][] = [
  'Saran Fitur',
  'Lapor Bug',
  'Koreksi Bacaan',
  'Lainnya',
];

export function FeedbackSubView({
  onBack,
  onToast,
}: {
  onBack: () => void;
  onToast: (message: string) => void;
}) {
  const [rating, setRating] = useState(5);
  const [category, setCategory] = useState<FeedbackEntry['category']>('Saran Fitur');
  const [message, setMessage] = useState('');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const cleaned = message.trim();
    if (!cleaned) {
      onToast('Tulis pesan masukan terlebih dahulu');
      return;
    }
    appendFeedbackEntry({ rating, category, message: cleaned });
    setMessage('');
    onToast('Terima kasih! Masukan berhasil disimpan');
  };

  return (
    <div className="max-w-2xl mx-auto pb-8">
      <ProfileSubHeader title="Feedback" onBack={onBack} backLabel="Kembali ke Profile" />

      <div className="pt-1">
        <form onSubmit={handleSubmit} className="nashira-group-card p-5 space-y-4">
          <div className="space-y-2">
            <span className="block text-xs font-bold">Penilaian Aplikasi</span>
            <div className="flex items-center gap-2">
              {[1, 2, 3, 4, 5].map((value) => {
                const active = value <= rating;
                return (
                  <button
                    key={value}
                    type="button"
                    aria-label={`Nilai ${value} dari 5`}
                    aria-pressed={value === rating}
                    onClick={() => setRating(value)}
                    className={`nashira-chip-option nashira-tap flex-1 h-10 text-xs font-bold cursor-pointer ${
                      active ? 'nashira-chip-option--active' : ''
                    }`}
                  >
                    {value}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-2">
            <span className="block text-xs font-bold">Kategori</span>
            <div className="flex flex-wrap gap-2">
              {FEEDBACK_CATEGORIES.map((cat) => {
                const active = category === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setCategory(cat)}
                    className={`nashira-chip-option nashira-tap px-3.5 py-2 text-xs cursor-pointer ${
                      active ? 'nashira-chip-option--active' : ''
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="nashira-feedback-msg" className="block text-xs font-bold">
              Pesan Kamu
            </label>
            <textarea
              id="nashira-feedback-msg"
              rows={4}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Tulis saran fitur, koreksi teks Arab/terjemahan, atau kendala yang kamu temui..."
              className="nashira-profile-input w-full p-3.5 text-sm resize-none"
            />
          </div>

          <button
            type="submit"
            className="nashira-tap w-full min-h-[48px] rounded-full text-sm font-semibold cursor-pointer"
            style={{
              backgroundColor: 'var(--nashira-primary)',
              color: 'var(--nashira-on-primary)',
            }}
          >
            Kirim Masukan
          </button>

          <p className="text-[11px] text-center" style={{ color: 'var(--nashira-text-muted)' }}>
            Butuh balasan langsung? Kirim email ke{' '}
            <a
              href={`mailto:${DEVELOPER_EMAIL}`}
              className="font-semibold hover:underline"
              style={{ color: 'var(--nashira-primary)' }}
            >
              {DEVELOPER_EMAIL}
            </a>
          </p>
        </form>
      </div>
    </div>
  );
}
