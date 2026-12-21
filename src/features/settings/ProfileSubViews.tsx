import { useEffect, useRef, useState } from 'react';
import type { ChangeEvent, FormEvent } from 'react';
import {
  Award,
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
  SlidersHorizontal,
  Smartphone,
  Trash2,
} from 'lucide-react';
import { CleanSelectDropdown } from '../../components/ui/CleanSelectDropdown';
import { NASHIRA_APP_ID } from '../../../shared/domain/models';
import { Android17Switch } from '../../components/Android17Controls';
import { useAppStrings } from '../../data/i18n';
import type { AppLanguageCode } from '../../data/languages';
import {
  AVATAR_FRAME_CATALOG,
  FramedAvatar,
  NASHIRA_FAQ_ITEMS,
  NASHIRA_PRIVACY_SECTIONS,
  UsernamePill,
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
import {
  checkBiometricAvailability,
  markBiometricGracePeriod,
  verifyBiometricIdentity,
} from '../../services/biometricService';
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
    <header className="nashira-profile-sticky-header sticky top-0 z-40 -mx-4 sm:-mx-6 lg:-mx-8 px-4 sm:px-6 lg:px-8 pt-[max(14px,env(safe-area-inset-top),var(--nashira-safe-top,0px))] pb-3 flex items-center justify-between gap-3">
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
  language?: AppLanguageCode;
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
  language = 'ID',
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
  const t = useAppStrings(language);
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
  const savedUsername = normalizeUsername(profile.username ?? '');
  const isUsernameLocked = Boolean(savedUsername);
  const usernameNormalized = normalizeUsername(draft.username ?? '');
  const usernameCheck = validateUsername(usernameNormalized);
  const isUsernameAvailable =
    isUsernameLocked ||
    (usernameCheck.valid &&
      usernameStatus.status !== 'taken' &&
      usernameStatus.status !== 'invalid');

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
    if (isUsernameLocked) {
      setUsernameStatus({
        status: 'available',
        normalized: savedUsername,
        source: 'local',
        message: '',
      });
      return;
    }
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
  }, [draft.username, authUser?.uid, authUser?.email, authUser?.isVerifiedEmail, profile.username, isUsernameLocked, savedUsername]);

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
      onToast('Maks. 1,5 MB');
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
      onToast('Bingkai terkunci');
      return;
    }
    setDraft((prev) => ({ ...prev, avatarFrameId: frameId }));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const cleanUsername = isUsernameLocked
      ? savedUsername
      : normalizeUsername(draft.username ?? '');
    if (!isUsernameLocked && cleanUsername) {
      const check = validateUsername(cleanUsername);
      if (!check.valid) {
        onToast(check.error || 'Username tidak valid');
        return;
      }
      if (usernameStatus.status === 'taken') {
        onToast('Username sudah dipakai');
        return;
      }
    }

    setSaving(true);
    try {
      if (!isUsernameLocked && cleanUsername && authUser && authUser.provider !== 'local') {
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
          onToast(claim.message || 'Username sudah dipakai');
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
          ? 'Profil disimpan · Verified'
          : `Profil disimpan · ${nextStatus.percent}%`
      );
    } finally {
      setSaving(false);
    }
  };

  const selectedFrameId: AvatarFrameId = draft.avatarFrameId ?? 'none';

  return (
    <div className="max-w-2xl mx-auto pb-8">
      <ProfileSubHeader title={t.profile.manageProfile} onBack={onBack} backLabel={t.profile.backToProfile} />

      <div className="space-y-5 pt-2">
        {/* Personalisasi Profil Akun (menggantikan Hero Card besar) */}
        <section
          data-profile-personalize-card="true"
          className="nashira-group-card p-4 sm:p-5 space-y-4"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-3 min-w-0">
              <span className="nashira-icon-badge shrink-0 mt-0.5">
                <SlidersHorizontal className="w-[18px] h-[18px]" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <h2 className="text-[14.5px] font-bold leading-tight tracking-tight">
                  Personalisasi Profil
                </h2>
                <p
                  className="text-[11.5px] leading-snug mt-0.5"
                  style={{ color: 'var(--nashira-text-muted)' }}
                >
                  Atur foto profil, bingkai avatar, dan tampilan identitas akun Anda.
                </p>
              </div>
            </div>
            {verification.isVerified && (
              <span className="inline-flex items-center gap-1 shrink-0 pt-0.5">
                <VerifiedSealIcon size={18} />
              </span>
            )}
          </div>

          <div
            className="rounded-2xl border p-3.5 flex items-center gap-3.5"
            style={{
              backgroundColor: 'var(--nashira-surface-container-low)',
              borderColor: 'color-mix(in srgb, var(--nashira-outline) 62%, transparent)',
            }}
          >
            <div className="relative shrink-0 inline-flex items-center justify-center">
              <FramedAvatar
                frameId={selectedFrameId}
                src={effectiveAvatar}
                alt={draft.fullName || 'Foto Profil'}
                initials={initials}
                size={76}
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
                data-profile-photo-icon-btn="true"
                onClick={() => {
                  markBiometricGracePeriod(15_000);
                  avatarInputRef.current?.click();
                }}
                aria-label={t.profile.changePhoto}
                title={t.profile.changePhoto}
                className="nashira-tap absolute -top-0.5 -right-0.5 w-8 h-8 rounded-full inline-flex items-center justify-center cursor-pointer transition-transform active:scale-90"
                style={{
                  backgroundColor: 'var(--nashira-primary)',
                  color: 'var(--nashira-on-primary)',
                  border: '2px solid var(--nashira-surface)',
                  boxShadow: '0 3px 10px rgba(0, 0, 0, 0.2)',
                }}
              >
                <Camera className="w-3.5 h-3.5" strokeWidth={2.2} aria-hidden="true" />
              </button>
            </div>

            <div className="flex-1 min-w-0 space-y-1.5">
              <div className="flex items-center gap-1.5 min-w-0">
                <span className="text-[15px] font-bold tracking-tight truncate">
                  {draft.fullName.trim() || authUser?.displayName || 'Jamaah NASHIRA'}
                </span>
                {verification.isVerified && <VerifiedSealIcon size={16} />}
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <UsernamePill
                  label={usernameNormalized ? `@${usernameNormalized}` : t.profile.unsetUsername}
                  isPlaceholder={!usernameNormalized}
                  size="xs"
                />
              </div>

              <p
                className="text-[11px] font-medium truncate"
                style={{ color: 'var(--nashira-text-muted)' }}
              >
                {draft.city.trim() ? `${draft.role} · ${draft.city.trim()}` : draft.role}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                markBiometricGracePeriod(15_000);
                avatarInputRef.current?.click();
              }}
              className="nashira-tap min-h-[38px] px-4 rounded-full text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
              style={{
                backgroundColor: 'var(--nashira-primary)',
                color: 'var(--nashira-on-primary)',
              }}
            >
              <Camera className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t.profile.changePhoto}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                document.getElementById('mp-avatar-frames')?.scrollIntoView({
                  behavior: 'smooth',
                  block: 'start',
                });
              }}
              className="nashira-tap min-h-[38px] px-4 rounded-full border text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
              style={{
                backgroundColor: 'var(--nashira-surface-container)',
                borderColor: 'color-mix(in srgb, var(--nashira-primary) 26%, var(--nashira-outline))',
                color: 'var(--nashira-text)',
              }}
            >
              <Award className="w-3.5 h-3.5" style={{ color: 'var(--nashira-primary)' }} aria-hidden="true" />
              <span>Pilih Bingkai</span>
            </button>

            {draft.avatarUrl && (
              <button
                type="button"
                onClick={() => {
                  setDraft((prev) => ({ ...prev, avatarUrl: '' }));
                  onToast('Foto profil dihapus — simpan untuk menerapkan');
                }}
                aria-label="Hapus foto profil"
                className="nashira-tap min-h-[38px] px-3.5 rounded-full border text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                style={{
                  backgroundColor: 'transparent',
                  borderColor: 'color-mix(in srgb, var(--nashira-danger) 35%, transparent)',
                  color: 'var(--nashira-danger)',
                }}
              >
                <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Hapus</span>
              </button>
            )}
          </div>
        </section>

        {/* Progress Bar Persentase Verified (otomatis tersembunyi saat 100% lengkap) */}
        {!verification.isVerified && (
          <section className="nashira-group-card p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <ShieldCheck className="w-[18px] h-[18px] shrink-0" style={{ color: 'var(--nashira-primary)' }} />
                <div className="min-w-0">
                  <h2 className="text-[13.5px] font-bold leading-tight">
                    {t.profile.verificationProgressTitle}
                  </h2>
                  <p className="text-[11px]" style={{ color: 'var(--nashira-text-muted)' }}>
                    {t.profile.verificationProgressDetail(verification.completedCount, verification.totalCount)}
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
                        {t.profile.setupAction}
                      </button>
                    )}
                  </li>
                );
              })}
            </ul>
          </section>
        )}

        {/* Katalog 6 Bingkai Foto Profil Islami */}
        <section id="mp-avatar-frames" className="nashira-group-card p-4 space-y-3 scroll-mt-20">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Award className="w-[17px] h-[17px] shrink-0" style={{ color: 'var(--nashira-primary)' }} aria-hidden="true" />
              <h2 className="text-[13.5px] font-bold leading-none">{t.profile.avatarFramesTitle}</h2>
            </div>
            <span className="text-[11px] font-medium tabular-nums" style={{ color: 'var(--nashira-text-muted)' }}>
              {t.profile.framesUnlocked(
                AVATAR_FRAME_CATALOG.filter((f) =>
                  evaluateAvatarFrameUnlock(f.id, { verifiedPercent: verification.percent, stats: frameStats }).unlocked
                ).length,
                AVATAR_FRAME_CATALOG.length
              )}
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
                      size={74}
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
                          ? t.profile.frameInUse
                          : t.profile.frameUnlocked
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
              {t.profile.basicDetails}
            </h2>

            <div className="space-y-1.5">
              <label htmlFor="mp-name" className="block text-xs font-semibold pl-1">
                {t.profile.fullNameLabel} <span style={{ color: 'var(--nashira-primary)' }}>*</span>
              </label>
              <input
                id="mp-name"
                type="text"
                value={draft.fullName}
                onChange={(e) => setDraft((prev) => ({ ...prev, fullName: e.target.value }))}
                placeholder={t.profile.fullNamePlaceholder}
                className="nashira-profile-input w-full h-[46px] px-4 text-sm"
              />
            </div>

            {/* Username terkunci permanen setelah disimpan; saran & counter otomatis hilang tanpa simbol gembok */}
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2 pl-1">
                <label htmlFor="mp-username" className="block text-xs font-semibold">
                  {t.profile.usernameLabel} <span style={{ color: 'var(--nashira-primary)' }}>*</span>
                </label>
                {!isUsernameLocked && (
                  <span className="text-[11px] tabular-nums" style={{ color: 'var(--nashira-text-muted)' }}>
                    {usernameNormalized.length}/20
                  </span>
                )}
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
                  readOnly={isUsernameLocked}
                  disabled={isUsernameLocked}
                  value={isUsernameLocked ? savedUsername : (draft.username ?? '')}
                  onChange={
                    isUsernameLocked
                      ? undefined
                      : (e) =>
                          setDraft((prev) => ({
                            ...prev,
                            username: normalizeUsername(e.target.value),
                          }))
                  }
                  placeholder="ferrysurya"
                  className={`nashira-profile-input w-full h-[46px] pl-8 text-sm ${
                    isUsernameLocked ? 'pr-4 font-semibold cursor-default select-all' : 'pr-10'
                  }`}
                  style={{
                    color: isUsernameLocked
                      ? 'color-mix(in srgb, var(--nashira-primary) 88%, var(--nashira-text))'
                      : undefined,
                    borderColor: isUsernameLocked
                      ? 'color-mix(in srgb, var(--nashira-primary) 26%, var(--nashira-outline))'
                      : usernameStatus.status === 'taken' || usernameStatus.status === 'invalid'
                        ? 'var(--nashira-danger)'
                        : usernameStatus.status === 'available'
                          ? 'var(--nashira-primary)'
                          : undefined,
                  }}
                />
                {!isUsernameLocked && (
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 inline-flex items-center justify-center">
                    {usernameStatus.status === 'checking' && (
                      <Loader2 className="w-4 h-4 animate-spin" style={{ color: 'var(--nashira-text-muted)' }} />
                    )}
                    {(usernameStatus.status === 'available' || usernameStatus.status === 'local-fallback') && (
                      <Check className="w-4 h-4" strokeWidth={2.8} style={{ color: 'var(--nashira-primary)' }} />
                    )}
                  </span>
                )}
              </div>

              {!isUsernameLocked && usernameStatus.message && (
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

              {/* Saran Username Acak Islami/NASHIRA — otomatis tersembunyi setelah username diklaim */}
              {!isUsernameLocked && (
                <div className="space-y-1.5 pt-0.5">
                  <div className="flex items-center justify-between gap-2 pl-1">
                    <span className="text-[11px] font-medium" style={{ color: 'var(--nashira-text-muted)' }}>
                      {t.profile.usernameSuggestions}
                    </span>
                    <button
                      type="button"
                      onClick={handleRefreshSuggestions}
                      className="inline-flex items-center gap-1 text-[11px] font-semibold cursor-pointer"
                      style={{ color: 'var(--nashira-primary)' }}
                    >
                      <RefreshCw className="w-3 h-3" />
                      <span>{t.profile.shuffle}</span>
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
              )}
            </div>

            <div className="space-y-1.5">
              <label htmlFor="mp-dob" className="block text-xs font-semibold pl-1">
                {t.profile.dobLabel} <span style={{ color: 'var(--nashira-primary)' }}>*</span>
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
                {t.profile.genderLabel} <span style={{ color: 'var(--nashira-primary)' }}>*</span>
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
                      {option === 'Laki-laki' ? t.profile.male : t.profile.female}
                    </button>
                  );
                })}
              </div>
            </div>
          </section>

          {/* Detail Kontak */}
          <section className="nashira-group-card p-4 space-y-3.5">
            <h2 className="text-xs font-bold tracking-wide" style={{ color: 'var(--nashira-primary)' }}>
              {t.profile.contactDetails}
            </h2>

            <div className="space-y-1.5">
              <label htmlFor="mp-phone" className="block text-xs font-semibold pl-1">
                {t.profile.phoneLabel} <span style={{ color: 'var(--nashira-primary)' }}>*</span>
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
                {t.profile.emailLabel}
              </label>
              <div
                className="nashira-profile-input flex items-center gap-2 w-full h-[46px] pl-4 pr-2"
                style={{
                  borderColor:
                    authUser && authUser.provider !== 'local'
                      ? 'color-mix(in srgb, var(--nashira-primary) 26%, var(--nashira-outline))'
                      : undefined,
                }}
              >
                <input
                  id="mp-email"
                  type="email"
                  readOnly
                  disabled
                  value={draft.email || authUser?.email || ''}
                  placeholder={t.profile.emailPlaceholder}
                  className="flex-1 min-w-0 bg-transparent border-0 outline-none text-sm font-medium cursor-default select-all truncate"
                  style={{
                    color: 'color-mix(in srgb, var(--nashira-primary) 72%, var(--nashira-text-muted))',
                  }}
                />
                {authUser && authUser.provider !== 'local' && (
                  <span
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[10.5px] font-semibold whitespace-nowrap shrink-0"
                    style={{
                      backgroundColor:
                        'color-mix(in srgb, var(--nashira-primary-container) 78%, var(--nashira-surface))',
                      borderColor: 'color-mix(in srgb, var(--nashira-primary) 28%, transparent)',
                      color: 'var(--nashira-on-primary-container)',
                    }}
                  >
                    {authUser.provider === 'google' && (
                      <>
                        <svg className="w-3 h-3 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                          <path fill="#EA4335" d="M12 10.2v3.9h5.5c-.24 1.25-.95 2.31-2.02 3.02l3.27 2.54c1.91-1.76 3.01-4.35 3.01-7.43 0-.72-.06-1.41-.18-2.03H12Z" />
                          <path fill="#4285F4" d="M12 22c2.73 0 5.02-.9 6.69-2.44l-3.27-2.54c-.9.61-2.06.97-3.42.97-2.63 0-4.86-1.78-5.65-4.17H2.97v2.62A10 10 0 0 0 12 22Z" />
                          <path fill="#FBBC05" d="M6.35 13.82A5.97 5.97 0 0 1 6.03 12c0-.63.11-1.24.32-1.82V7.56H2.97A10 10 0 0 0 2 12c0 1.61.39 3.14 1.07 4.44l3.28-2.62Z" />
                          <path fill="#34A853" d="M12 6.01c1.48 0 2.81.51 3.86 1.51l2.89-2.89C17.01 3 14.72 2 12 2A10 10 0 0 0 2.97 7.56l3.38 2.62C7.14 7.79 9.37 6.01 12 6.01Z" />
                        </svg>
                        <span>{t.profile.connectedGoogle}</span>
                      </>
                    )}
                    {authUser.provider === 'facebook' && (
                      <>
                        <svg className="w-3 h-3 shrink-0" viewBox="0 0 24 24" fill="#1877F2" aria-hidden="true">
                          <path d="M22 12a10 10 0 1 0-11.56 9.88v-6.99H7.9V12h2.54V9.8c0-2.5 1.49-3.89 3.77-3.89 1.09 0 2.23.2 2.23.2v2.46h-1.26c-1.24 0-1.63.77-1.63 1.56V12h2.78l-.44 2.89h-2.34v6.99A10 10 0 0 0 22 12Z" />
                        </svg>
                        <span>{t.profile.connectedFacebook}</span>
                      </>
                    )}
                    {authUser.provider === 'email' && (
                      <>
                        <Mail className="w-3 h-3 shrink-0" aria-hidden="true" />
                        <span>{t.profile.emailBadge}</span>
                      </>
                    )}
                  </span>
                )}
              </div>
            </div>
          </section>

          {/* Info Jamaah & Lokasi */}
          <section className="nashira-group-card p-4 space-y-3.5">
            <h2 className="text-xs font-bold tracking-wide" style={{ color: 'var(--nashira-primary)' }}>
              {t.profile.communityLocation}
            </h2>

            <div className="space-y-1.5">
              <label htmlFor="mp-city" className="block text-xs font-semibold pl-1">
                {t.profile.cityLabel} <span style={{ color: 'var(--nashira-primary)' }}>*</span>
              </label>
              <input
                id="mp-city"
                type="text"
                value={draft.city}
                onChange={(e) => setDraft((prev) => ({ ...prev, city: e.target.value }))}
                placeholder={t.profile.cityPlaceholder}
                className="nashira-profile-input w-full h-[46px] px-4 text-sm"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="mp-majelis" className="block text-xs font-semibold pl-1">
                {t.profile.majelisLabel}
              </label>
              <input
                id="mp-majelis"
                type="text"
                value={draft.majelisName ?? ''}
                onChange={(e) => setDraft((prev) => ({ ...prev, majelisName: e.target.value }))}
                placeholder={t.profile.majelisPlaceholder}
                className="nashira-profile-input w-full h-[46px] px-4 text-sm"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="mp-role" className="block text-xs font-semibold pl-1">
                {t.profile.roleLabel}
              </label>
              <CleanSelectDropdown
                value={draft.role}
                onChange={(val) =>
                  setDraft((prev) => ({ ...prev, role: val as MajelisRole }))
                }
                ariaLabel={t.profile.roleLabel}
                options={MAJELIS_ROLES.map((r) => ({ value: r, label: r }))}
                triggerClassName="nashira-profile-input !min-h-[46px] !px-4 !text-sm"
              />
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
            {saving ? t.profile.saving : t.profile.saveProfile}
          </button>
        </form>
      </div>
    </div>
  );
}

interface SecuritySubViewProps {
  language?: AppLanguageCode;
  prefs: SecurityPreferences;
  authUser: NashiraAuthUser | null;
  onUpdatePrefs: (next: SecurityPreferences) => void;
  onBack: () => void;
  onToast: (message: string) => void;
}

export function SecuritySubView({
  language = 'ID',
  prefs,
  authUser,
  onUpdatePrefs,
  onBack,
  onToast,
}: SecuritySubViewProps) {
  const t = useAppStrings(language);
  const [pinDraft, setPinDraft] = useState('');
  const [pinEditorOpen, setPinEditorOpen] = useState(false);
  const [biometricBusy, setBiometricBusy] = useState(false);

  const handleToggleBiometric = async (next: boolean) => {
    if (!next) {
      onUpdatePrefs({ ...prefs, biometricLock: false });
      onToast('Biometric Lock nonaktif');
      return;
    }
    if (biometricBusy) return;
    setBiometricBusy(true);
    try {
      const avail = await checkBiometricAvailability();
      if (!avail.available) {
        onUpdatePrefs({ ...prefs, biometricLock: false });
        onToast(avail.message);
        return;
      }
      const verify = await verifyBiometricIdentity({
        title: 'Aktifkan Biometric Lock',
        subtitle: 'Konfirmasi sidik jari atau wajah untuk mengunci NASHIRA',
        cancelLabel: 'Batal',
      });
      if (!verify.ok) {
        onUpdatePrefs({ ...prefs, biometricLock: false });
        onToast(verify.message || 'Biometrik dibatalkan');
        return;
      }
      onUpdatePrefs({ ...prefs, biometricLock: true });
      onToast('Biometrik aktif');
    } finally {
      setBiometricBusy(false);
    }
  };

  const handleSavePin = () => {
    const digits = pinDraft.replace(/\D/g, '');
    if (digits.length < 4 || digits.length > 6) {
      onToast('PIN 4–6 digit angka');
      return;
    }
    onUpdatePrefs({
      ...prefs,
      appPasscodeEnabled: true,
      appPasscodeHash: `${digits.length}:${digits}`,
    });
    setPinDraft('');
    setPinEditorOpen(false);
    onToast('PIN disimpan');
  };

  return (
    <div className="max-w-2xl mx-auto pb-8">
      <ProfileSubHeader title={t.profile.passwordSecurity} onBack={onBack} backLabel={t.profile.backToProfile} />

      <div className="space-y-5 pt-1">
        <section>
          <h2 className="nashira-section-label">{t.profile.appProtection}</h2>
          <div className="nashira-group-card">
            <div className="nashira-row-item">
              <span className="nashira-icon-badge">
                <Fingerprint className="w-[18px] h-[18px]" />
              </span>
              <span className="flex-1 min-w-0">
                <span className="block text-[14px] font-medium">{t.profile.biometricLock}</span>
                <span className="block text-[11px] truncate" style={{ color: 'var(--nashira-text-muted)' }}>
                  {t.profile.biometricSubtitle}
                </span>
              </span>
              <Android17Switch
                checked={prefs.biometricLock}
                ariaLabel={t.profile.biometricLock}
                onChange={(next) => {
                  void handleToggleBiometric(next);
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
                <span className="block text-[14px] font-medium">{t.profile.appPasscode}</span>
                <span className="block text-[11px]" style={{ color: 'var(--nashira-text-muted)' }}>
                  {prefs.appPasscodeEnabled ? t.profile.passcodeActive : t.profile.passcodeUnset}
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
                    {t.profile.savePin}
                  </button>
                </div>
                {prefs.appPasscodeEnabled && (
                  <button
                    type="button"
                    onClick={() => {
                      onUpdatePrefs({ ...prefs, appPasscodeEnabled: false, appPasscodeHash: '' });
                      setPinEditorOpen(false);
                      onToast('PIN nonaktif');
                    }}
                    className="text-xs font-semibold cursor-pointer"
                    style={{ color: 'var(--nashira-danger)' }}
                  >
                    {t.profile.disablePin}
                  </button>
                )}
              </div>
            )}

            <div className="nashira-row-divider" />

            <button
              type="button"
              onClick={() => onToast(`${t.profile.twoStepTitle} — ${t.profile.comingSoon}`)}
              className="nashira-row-item cursor-pointer"
              aria-label={`${t.profile.twoStepTitle}, ${t.profile.comingSoon}`}
            >
              <span className="nashira-icon-badge">
                <ShieldCheck className="w-[18px] h-[18px]" />
              </span>
              <span className="flex-1 min-w-0">
                <span className="block text-[14px] font-medium">{t.profile.twoStepTitle}</span>
                <span className="block text-[11px]" style={{ color: 'var(--nashira-text-muted)' }}>
                  {t.profile.twoStepSubtitle}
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
                {t.profile.comingSoon}
              </span>
            </button>
          </div>
        </section>

        <section>
          <h2 className="nashira-section-label">{t.profile.accountDevices}</h2>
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
                <span className="block text-[14px] font-medium">{t.profile.changePassword}</span>
                <span className="block text-[11px]" style={{ color: 'var(--nashira-text-muted)' }}>
                  {authUser?.provider === 'google'
                    ? t.profile.googleLinked
                    : authUser?.provider === 'facebook'
                      ? t.profile.facebookLinked
                      : authUser
                        ? authUser.email
                        : t.profile.offlineNotSignedIn}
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
                <span className="block text-[14px] font-medium">{t.profile.linkedDevices}</span>
                <span className="block text-[11px]" style={{ color: 'var(--nashira-text-muted)' }}>
                  {t.profile.thisDeviceActive}
                </span>
              </span>
              <span
                className="text-[10.5px] font-bold px-2.5 py-0.5 rounded-full shrink-0"
                style={{
                  backgroundColor: 'var(--nashira-primary-container)',
                  color: 'var(--nashira-on-primary-container)',
                }}
              >
                {t.profile.oneActive}
              </span>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

export function FaqSubView({ language = 'ID', onBack }: { language?: AppLanguageCode; onBack: () => void }) {
  const t = useAppStrings(language);
  const [openId, setOpenId] = useState<string | null>(NASHIRA_FAQ_ITEMS[0]?.id ?? null);

  return (
    <div className="max-w-2xl mx-auto pb-8">
      <ProfileSubHeader title={t.profile.faq} onBack={onBack} backLabel={t.profile.backToProfile} />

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

export function PrivacyPolicySubView({ language = 'ID', onBack }: { language?: AppLanguageCode; onBack: () => void }) {
  const t = useAppStrings(language);
  return (
    <div className="max-w-2xl mx-auto pb-8">
      <ProfileSubHeader title={t.profile.privacyPolicy} onBack={onBack} backLabel={t.profile.backToProfile} />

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
  language = 'ID',
  onBack,
  onToast,
}: {
  language?: AppLanguageCode;
  onBack: () => void;
  onToast: (message: string) => void;
}) {
  const t = useAppStrings(language);
  return (
    <div className="max-w-2xl mx-auto pb-8">
      <ProfileSubHeader title={t.profile.helpSupport} onBack={onBack} backLabel={t.profile.backToProfile} />

      <div className="space-y-5 pt-1">
        <section>
          <h2 className="nashira-section-label">{t.profile.contactChannels}</h2>
          <div className="nashira-group-card">
            <a
              href={`mailto:${DEVELOPER_EMAIL}?subject=Dukungan%20NASHIRA%20(${NASHIRA_APP_ID})`}
              className="nashira-row-item cursor-pointer"
            >
              <span className="nashira-icon-badge">
                <Mail className="w-[18px] h-[18px]" />
              </span>
              <span className="flex-1 min-w-0">
                <span className="block text-[14px] font-medium">{t.profile.developerEmail}</span>
                <span className="block text-[11px] truncate" style={{ color: 'var(--nashira-text-muted)' }}>
                  {DEVELOPER_EMAIL}
                </span>
              </span>
              <ExternalLink className="nashira-profile-chevron" />
            </a>

            <div className="nashira-row-divider" />

            <button
              type="button"
              onClick={() => onToast('WA belum diatur')}
              className="nashira-row-item cursor-pointer"
            >
              <span className="nashira-icon-badge">
                <MessageCircle className="w-[18px] h-[18px]" />
              </span>
              <span className="flex-1 min-w-0">
                <span className="block text-[14px] font-medium">{t.profile.whatsappSupport}</span>
                <span className="block text-[11px]" style={{ color: 'var(--nashira-text-muted)' }}>
                  {t.profile.whatsappSupportSubtitle}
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
          <h2 className="nashira-section-label">{t.profile.quickTroubleshooting}</h2>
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
                Buka tab Profile → Home Screen &amp; Widgets lalu simpan ulang ukuran widget atau segarkan lokasi sholat.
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
  language = 'ID',
  onBack,
  onToast,
}: {
  language?: AppLanguageCode;
  onBack: () => void;
  onToast: (message: string) => void;
}) {
  const t = useAppStrings(language);
  const [rating, setRating] = useState(5);
  const [category, setCategory] = useState<FeedbackEntry['category']>('Saran Fitur');
  const [message, setMessage] = useState('');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const cleaned = message.trim();
    if (!cleaned) {
      onToast('Tulis pesan dulu');
      return;
    }
    appendFeedbackEntry({ rating, category, message: cleaned });
    setMessage('');
    onToast('Masukan terkirim');
  };

  return (
    <div className="max-w-2xl mx-auto pb-8">
      <ProfileSubHeader title={t.profile.feedback} onBack={onBack} backLabel={t.profile.backToProfile} />

      <div className="pt-1">
        <form onSubmit={handleSubmit} className="nashira-group-card p-5 space-y-4">
          <div className="space-y-2">
            <span className="block text-xs font-bold">{t.profile.feedbackRating}</span>
            <div className="flex items-center gap-2">
              {[1, 2, 3, 4, 5].map((value) => {
                const active = value <= rating;
                return (
                  <button
                    key={value}
                    type="button"
                    aria-label={`${t.profile.feedbackRating} ${value}/5`}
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
            <span className="block text-xs font-bold">{t.profile.feedbackCategory}</span>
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
              {t.profile.feedbackMessageLabel}
            </label>
            <textarea
              id="nashira-feedback-msg"
              rows={4}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder={t.profile.feedbackPlaceholder}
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
            {t.profile.sendFeedback}
          </button>

          <p className="text-[11px] text-center" style={{ color: 'var(--nashira-text-muted)' }}>
            {t.profile.feedbackNeedReply}{' '}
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
