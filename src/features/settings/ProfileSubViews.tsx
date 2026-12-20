import { useEffect, useMemo, useRef, useState } from 'react';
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
  FramedAvatar,
  NASHIRA_FAQ_ITEMS,
  NASHIRA_PRIVACY_SECTIONS,
  VerifiedSealBadge,
  getProfileVerificationStatus,
  type GenderOption,
  type MajelisRole,
  type NashiraUserProfile,
} from '../../components/profile';
import type { NashiraAuthUser } from '../../services/authService';
import {
  AVATAR_FRAMES_CATALOG,
  collectAvatarFrameMetrics,
  evaluateAvatarFrameUnlocks,
  type AvatarFrameId,
} from '../../services/avatarFrameService';
import {
  appendFeedbackEntry,
  getInitials,
  type FeedbackEntry,
  type SecurityPreferences,
} from '../../services/profileService';
import {
  checkUsernameAvailability,
  generateUsernameSuggestions,
  normalizeUsername,
  reserveUsernameInFirestore,
  validateUsername,
  type UsernameAvailabilityResult,
} from '../../services/usernameService';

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
  onSaveProfile: (next: NashiraUserProfile) => void;
  onOpenSecurity?: () => void;
  onOpenAuth?: () => void;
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
  onSaveProfile,
  onOpenSecurity,
  onOpenAuth,
  onBack,
  onToast,
}: MyProfileSubViewProps) {
  const [draft, setDraft] = useState<NashiraUserProfile>(profile);
  const [suggestionSeed, setSuggestionSeed] = useState(0);
  const [saving, setSaving] = useState(false);
  const [metricsTick, setMetricsTick] = useState(0);
  const [availability, setAvailability] = useState<UsernameAvailabilityResult>(() => {
    const initialNorm = normalizeUsername(profile.username ?? '');
    if (!initialNorm) {
      return { status: 'idle', normalized: '', message: '' };
    }
    const check = validateUsername(initialNorm);
    if (!check.valid) {
      return { status: 'invalid', normalized: initialNorm, message: check.error };
    }
    return {
      status: 'owned',
      normalized: check.normalized,
      message: `@${check.normalized} adalah username Anda saat ini.`,
    };
  });

  const avatarInputRef = useRef<HTMLInputElement | null>(null);
  const currentUid = authUser?.uid || 'local-device-user';
  const normalizedDraftUsername = normalizeUsername(draft.username ?? '');

  // Refresh frame unlock progress when reading/dzikir/khatam events happen
  useEffect(() => {
    const refresh = () => setMetricsTick((t) => t + 1);
    window.addEventListener('nashira-frame-progress-updated', refresh);
    window.addEventListener('nashira-khatam-fasting-updated', refresh);
    return () => {
      window.removeEventListener('nashira-frame-progress-updated', refresh);
      window.removeEventListener('nashira-khatam-fasting-updated', refresh);
    };
  }, []);

  // Debounced real-time availability check against Firestore /usernames/{username}
  useEffect(() => {
    if (!normalizedDraftUsername) {
      setAvailability({ status: 'idle', normalized: '', message: '' });
      return;
    }

    const validation = validateUsername(normalizedDraftUsername);
    if (!validation.valid) {
      setAvailability({
        status: 'invalid',
        normalized: normalizedDraftUsername,
        message: validation.error,
      });
      return;
    }

    const savedNorm = normalizeUsername(profile.username ?? '');
    if (savedNorm && validation.normalized === savedNorm) {
      setAvailability({
        status: 'owned',
        normalized: validation.normalized,
        message: `@${validation.normalized} adalah username Anda saat ini.`,
      });
      return;
    }

    let cancelled = false;
    setAvailability({
      status: 'checking',
      normalized: validation.normalized,
      message: 'Memeriksa ketersediaan username…',
    });

    const timer = window.setTimeout(() => {
      void checkUsernameAvailability(validation.normalized, currentUid).then((res) => {
        if (!cancelled) setAvailability(res);
      });
    }, 360);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [normalizedDraftUsername, currentUid, profile.username]);

  const usernameAvailableForCheck =
    availability.status !== 'taken' &&
    availability.status !== 'invalid' &&
    availability.status !== 'checking';

  const status = getProfileVerificationStatus(
    { ...draft, username: normalizedDraftUsername },
    {
      googleConnected: authUser?.provider === 'google',
      pinEnabled: Boolean(securityPrefs.appPasscodeEnabled && securityPrefs.appPasscodeHash),
      authPhotoUrl: authUser?.photoURL,
      usernameAvailable: usernameAvailableForCheck,
    }
  );

  const frameMetrics = useMemo(
    () => collectAvatarFrameMetrics(status.isVerified, draft.majelisName),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [status.isVerified, draft.majelisName, metricsTick]
  );

  const frameUnlocks = useMemo(
    () => evaluateAvatarFrameUnlocks(frameMetrics),
    [frameMetrics]
  );

  const selectedFrameId: AvatarFrameId =
    draft.avatarFrameId && frameUnlocks[draft.avatarFrameId]?.unlocked
      ? draft.avatarFrameId
      : 'none';

  const suggestions = useMemo(
    () =>
      generateUsernameSuggestions(
        draft.fullName.trim() || authUser?.displayName || 'jamaah',
        suggestionSeed,
        4
      ),
    [draft.fullName, authUser?.displayName, suggestionSeed]
  );

  const initials = getInitials(draft.fullName, draft.email || authUser?.email);
  const previewAvatarSrc = draft.avatarUrl || authUser?.photoURL;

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

  const handleUsernameInput = (raw: string) => {
    const cleaned = normalizeUsername(raw);
    setDraft((prev) => ({ ...prev, username: cleaned }));
  };

  const handleSelectFrame = (frameId: AvatarFrameId) => {
    const state = frameUnlocks[frameId];
    if (!state?.unlocked) {
      const def = AVATAR_FRAMES_CATALOG.find((item) => item.id === frameId);
      onToast(def ? `Terkunci · ${def.unlockRequirement}` : 'Bingkai masih terkunci');
      return;
    }
    setDraft((prev) => ({ ...prev, avatarFrameId: frameId }));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const cleanedHandle = normalizeUsername(draft.username ?? '');

    if (cleanedHandle) {
      const val = validateUsername(cleanedHandle);
      if (!val.valid) {
        setAvailability({ status: 'invalid', normalized: cleanedHandle, message: val.error });
        onToast(val.error);
        return;
      }
      if (availability.status === 'taken') {
        onToast(`@${cleanedHandle} sudah dipakai. Silakan ganti username.`);
        return;
      }
    }

    setSaving(true);
    try {
      let finalUsername = cleanedHandle;
      if (cleanedHandle && cleanedHandle !== normalizeUsername(profile.username ?? '')) {
        const res = await reserveUsernameInFirestore(
          cleanedHandle,
          currentUid,
          profile.username
        );
        if (!res.ok) {
          setAvailability({
            status: 'taken',
            normalized: cleanedHandle,
            message: res.error || `@${cleanedHandle} sudah digunakan.`,
          });
          onToast(res.error || 'Username sudah digunakan.');
          return;
        }
        finalUsername = res.normalized;
      }

      const cleaned: NashiraUserProfile = {
        ...draft,
        fullName: draft.fullName.trim(),
        username: finalUsername,
        phone: draft.phone.trim(),
        email: draft.email.trim(),
        city: draft.city.trim(),
        majelisName: draft.majelisName?.trim() ?? '',
        avatarFrameId: selectedFrameId,
      };
      onSaveProfile(cleaned);
      const nextStatus = getProfileVerificationStatus(cleaned, {
        googleConnected: authUser?.provider === 'google',
        pinEnabled: Boolean(securityPrefs.appPasscodeEnabled && securityPrefs.appPasscodeHash),
        authPhotoUrl: authUser?.photoURL,
        usernameAvailable: true,
      });
      onToast(
        nextStatus.isVerified
          ? 'Profil disimpan · Verified 100% aktif!'
          : `Profil disimpan · Progress Verified ${nextStatus.percentage}%`
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto pb-8">
      <ProfileSubHeader title="My Profile" onBack={onBack} backLabel="Kembali ke Profile" />

      <div className="space-y-5 pt-2">
        {/* Live Framed Avatar Preview + Name/Handle Summary */}
        <div className="flex flex-col items-center text-center space-y-2.5">
          <div className="relative inline-flex items-center justify-center">
            <FramedAvatar
              src={previewAvatarSrc}
              alt={draft.fullName || 'Foto Profil'}
              initials={initials}
              frameId={selectedFrameId}
              size={78}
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
              className="nashira-tap absolute bottom-0 right-0 z-[3] w-8 h-8 rounded-full inline-flex items-center justify-center cursor-pointer border-2"
              style={{
                backgroundColor: 'var(--nashira-primary)',
                color: 'var(--nashira-on-primary)',
                borderColor: 'var(--nashira-bg)',
              }}
            >
              <Camera className="w-4 h-4" />
            </button>
          </div>

          <div className="space-y-0.5">
            <div className="inline-flex items-center justify-center gap-1.5">
              <span className="text-[16px] font-bold">
                {draft.fullName.trim() || authUser?.displayName || 'Jamaah NASHIRA'}
              </span>
              {status.isVerified && <VerifiedSealBadge size={18} />}
            </div>
            <div className="text-xs font-medium" style={{ color: 'var(--nashira-text-muted)' }}>
              {normalizedDraftUsername ? `@${normalizedDraftUsername}` : '@username-belum-diatur'}
            </div>
          </div>
        </div>

        {/* Material You Verified Progress Bar (0%–100%) + 4-Criteria Checklist */}
        <section className="nashira-group-card p-4 space-y-3.5">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 min-w-0">
              {status.isVerified ? (
                <VerifiedSealBadge size={20} />
              ) : (
                <ShieldCheck
                  className="w-5 h-5 shrink-0"
                  style={{ color: 'var(--nashira-primary)' }}
                />
              )}
              <div className="min-w-0">
                <h2 className="text-[13.5px] font-bold leading-tight">
                  {status.isVerified ? 'Akun Verified 100%' : 'Progress Badge Verified'}
                </h2>
                <p className="text-[11px] truncate" style={{ color: 'var(--nashira-text-muted)' }}>
                  {status.isVerified
                    ? 'Seluruh syarat terpenuhi · Bingkai Verified terbuka'
                    : `${status.completedCount} dari ${status.totalCount} syarat wajib selesai`}
                </p>
              </div>
            </div>
            <span
              className="text-sm font-extrabold tabular-nums px-2.5 py-1 rounded-full shrink-0"
              style={{
                backgroundColor: status.isVerified
                  ? 'var(--nashira-primary)'
                  : 'var(--nashira-primary-container)',
                color: status.isVerified
                  ? 'var(--nashira-on-primary)'
                  : 'var(--nashira-on-primary-container)',
              }}
            >
              {status.percentage}%
            </span>
          </div>

          {/* Rounded Pill Progress Track (Android 17 Material You) */}
          <div
            role="progressbar"
            aria-valuenow={status.percentage}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Persentase kelengkapan badge Verified"
            className="w-full h-3 rounded-full overflow-hidden"
            style={{
              backgroundColor: 'var(--nashira-surface-container)',
              border: '1px solid color-mix(in srgb, var(--nashira-outline) 42%, transparent)',
            }}
          >
            <div
              className="h-full rounded-full transition-all duration-300 ease-out"
              style={{
                width: `${status.percentage}%`,
                background:
                  'linear-gradient(90deg, var(--nashira-primary), color-mix(in srgb, #34D399 62%, var(--nashira-primary)))',
              }}
            />
          </div>

          {/* Compact 4-item checklist */}
          <ul className="space-y-2 pt-0.5">
            {status.criteria.map((item) => {
              const actionHandler =
                !item.completed && item.id === 'google'
                  ? onOpenAuth
                  : !item.completed && item.id === 'pin'
                    ? onOpenSecurity
                    : !item.completed && item.id === 'photo'
                      ? () => avatarInputRef.current?.click()
                      : undefined;

              return (
                <li
                  key={item.id}
                  className="flex items-center gap-2.5 text-xs"
                >
                  <span
                    className="w-5 h-5 rounded-full inline-flex items-center justify-center shrink-0"
                    style={{
                      backgroundColor: item.completed
                        ? 'var(--nashira-primary)'
                        : 'var(--nashira-surface-container)',
                      color: item.completed
                        ? 'var(--nashira-on-primary)'
                        : 'var(--nashira-text-muted)',
                      border: item.completed
                        ? 'none'
                        : '1px solid color-mix(in srgb, var(--nashira-outline) 70%, transparent)',
                    }}
                  >
                    {item.completed ? (
                      <Check className="w-3 h-3" strokeWidth={3.2} />
                    ) : (
                      <span className="w-1.5 h-1.5 rounded-full bg-current opacity-55" />
                    )}
                  </span>
                  <div className="flex-1 min-w-0">
                    <span
                      className={`font-semibold block leading-tight ${
                        item.completed ? '' : 'opacity-90'
                      }`}
                    >
                      {item.label}
                    </span>
                    <span
                      className="text-[10.5px] block truncate"
                      style={{ color: 'var(--nashira-text-muted)' }}
                    >
                      {item.detail}
                    </span>
                  </div>
                  {actionHandler && (
                    <button
                      type="button"
                      onClick={actionHandler}
                      className="text-[11px] font-bold px-2.5 py-1 rounded-full shrink-0 cursor-pointer nashira-tap"
                      style={{
                        backgroundColor: 'var(--nashira-surface-container)',
                        color: 'var(--nashira-primary)',
                        border: '1px solid color-mix(in srgb, var(--nashira-primary) 35%, transparent)',
                      }}
                    >
                      Atur
                    </button>
                  )}
                </li>
              );
            })}
          </ul>
        </section>

        <form onSubmit={handleSubmit} className="space-y-5" noValidate>
          {/* Bingkai Foto Profil Islami (6 Frames) */}
          <section className="nashira-group-card p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" style={{ color: 'var(--nashira-primary)' }} />
                <h2
                  className="text-xs font-bold uppercase tracking-wider"
                  style={{ color: 'var(--nashira-primary)' }}
                >
                  Bingkai Foto Profil
                </h2>
              </div>
              <span className="text-[11px] font-medium" style={{ color: 'var(--nashira-text-muted)' }}>
                {Object.values(frameUnlocks).filter((u) => u.unlocked).length}/{AVATAR_FRAMES_CATALOG.length} terbuka
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {AVATAR_FRAMES_CATALOG.map((frame) => {
                const unlock = frameUnlocks[frame.id];
                const isSelected = selectedFrameId === frame.id;
                const isLocked = !unlock.unlocked;

                return (
                  <button
                    key={frame.id}
                    type="button"
                    onClick={() => handleSelectFrame(frame.id)}
                    aria-pressed={isSelected}
                    className={`nashira-tap relative rounded-2xl p-3 border text-center flex flex-col items-center gap-2 transition-colors cursor-pointer ${
                      isLocked ? 'opacity-75' : ''
                    }`}
                    style={{
                      backgroundColor: isSelected
                        ? 'color-mix(in srgb, var(--nashira-primary-container) 55%, var(--nashira-surface))'
                        : 'var(--nashira-surface-container)',
                      borderColor: isSelected
                        ? 'var(--nashira-primary)'
                        : 'color-mix(in srgb, var(--nashira-outline) 50%, transparent)',
                    }}
                  >
                    {isLocked && (
                      <span
                        className="absolute top-2 right-2 w-5 h-5 rounded-full inline-flex items-center justify-center"
                        style={{
                          backgroundColor: 'var(--nashira-surface)',
                          color: 'var(--nashira-text-muted)',
                          border: '1px solid color-mix(in srgb, var(--nashira-outline) 65%, transparent)',
                        }}
                        aria-label="Bingkai terkunci"
                      >
                        <Lock className="w-2.5 h-2.5" />
                      </span>
                    )}
                    {isSelected && !isLocked && (
                      <span
                        className="absolute top-2 right-2 w-5 h-5 rounded-full inline-flex items-center justify-center"
                        style={{
                          backgroundColor: 'var(--nashira-primary)',
                          color: 'var(--nashira-on-primary)',
                        }}
                        aria-label="Bingkai aktif"
                      >
                        <Check className="w-3 h-3" strokeWidth={3} />
                      </span>
                    )}

                    <div className="h-[58px] flex items-center justify-center">
                      <FramedAvatar
                        src={previewAvatarSrc}
                        alt={frame.name}
                        initials={initials}
                        frameId={frame.id}
                        size={40}
                      />
                    </div>

                    <div className="space-y-0.5 w-full min-w-0">
                      <div className="text-[11.5px] font-bold leading-tight truncate">
                        {frame.name}
                      </div>
                      <div
                        className="text-[10px] leading-snug line-clamp-2"
                        style={{
                          color: isLocked ? 'var(--nashira-text-muted)' : 'var(--nashira-primary)',
                        }}
                      >
                        {isLocked ? frame.unlockRequirement : unlock.progressLabel}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Detail Dasar + @username */}
          <section className="nashira-group-card p-4 space-y-3.5">
            <h2
              className="text-xs font-bold uppercase tracking-wider"
              style={{ color: 'var(--nashira-primary)' }}
            >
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

            {/* Username Input + Real-time Availability + Random Suggestion Chips */}
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2 pl-1">
                <label htmlFor="mp-username" className="block text-xs font-semibold">
                  Username <span style={{ color: 'var(--nashira-primary)' }}>*</span>
                </label>
                <span className="text-[10.5px] tabular-nums" style={{ color: 'var(--nashira-text-muted)' }}>
                  {normalizedDraftUsername.length}/20
                </span>
              </div>

              <div className="relative">
                <span
                  aria-hidden="true"
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-bold pointer-events-none"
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
                  maxLength={21}
                  value={normalizedDraftUsername}
                  onChange={(e) => handleUsernameInput(e.target.value)}
                  placeholder="ferrysurya"
                  aria-invalid={availability.status === 'taken' || availability.status === 'invalid'}
                  className="nashira-profile-input w-full h-[46px] pl-8 pr-10 text-sm font-medium"
                  style={{
                    borderColor:
                      availability.status === 'taken' || availability.status === 'invalid'
                        ? 'var(--nashira-danger)'
                        : availability.status === 'available' || availability.status === 'owned'
                          ? 'var(--nashira-primary)'
                          : undefined,
                  }}
                />
                {availability.status === 'checking' && (
                  <Loader2
                    className="w-4 h-4 animate-spin absolute right-3.5 top-1/2 -translate-y-1/2"
                    style={{ color: 'var(--nashira-text-muted)' }}
                  />
                )}
                {(availability.status === 'available' ||
                  availability.status === 'owned' ||
                  availability.status === 'offline-available') && (
                  <Check
                    className="w-4 h-4 absolute right-3.5 top-1/2 -translate-y-1/2"
                    style={{ color: 'var(--nashira-primary)' }}
                    strokeWidth={3}
                  />
                )}
              </div>

              {availability.message && (
                <p
                  role={availability.status === 'taken' || availability.status === 'invalid' ? 'alert' : 'status'}
                  className="text-[11px] font-medium pl-1 leading-snug"
                  style={{
                    color:
                      availability.status === 'taken' || availability.status === 'invalid'
                        ? 'var(--nashira-danger)'
                        : availability.status === 'checking'
                          ? 'var(--nashira-text-muted)'
                          : 'var(--nashira-primary)',
                  }}
                >
                  {availability.message}
                </p>
              )}

              {/* Saran Username Acak */}
              <div className="space-y-1.5 pt-0.5">
                <div className="flex items-center justify-between gap-2 pl-1">
                  <span className="text-[10.5px] font-semibold" style={{ color: 'var(--nashira-text-muted)' }}>
                    Saran username
                  </span>
                  <button
                    type="button"
                    onClick={() => setSuggestionSeed((s) => s + 1)}
                    className="inline-flex items-center gap-1 text-[10.5px] font-bold cursor-pointer nashira-tap"
                    style={{ color: 'var(--nashira-primary)' }}
                  >
                    <RefreshCw className="w-3 h-3" />
                    <span>Acak ulang</span>
                  </button>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {suggestions.map((sug) => {
                    const active = normalizedDraftUsername === sug;
                    return (
                      <button
                        key={sug}
                        type="button"
                        onClick={() => setDraft((prev) => ({ ...prev, username: sug }))}
                        className={`nashira-chip-option nashira-tap px-2.5 py-1 text-[11px] cursor-pointer ${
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
            <h2
              className="text-xs font-bold uppercase tracking-wider"
              style={{ color: 'var(--nashira-primary)' }}
            >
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
            <h2
              className="text-xs font-bold uppercase tracking-wider"
              style={{ color: 'var(--nashira-primary)' }}
            >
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
            disabled={saving || availability.status === 'taken'}
            className="nashira-tap w-full min-h-[50px] rounded-full text-sm font-semibold cursor-pointer disabled:opacity-60 inline-flex items-center justify-center gap-2"
            style={{
              backgroundColor: 'var(--nashira-primary)',
              color: 'var(--nashira-on-primary)',
              boxShadow: '0 8px 20px color-mix(in srgb, var(--nashira-primary) 26%, transparent)',
            }}
          >
            {saving && <Loader2 className="w-4 h-4 animate-spin" />}
            <span>{saving ? 'Menyimpan Profil…' : 'Simpan Profil'}</span>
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

            <div className="nashira-row-item">
              <span className="nashira-icon-badge">
                <ShieldCheck className="w-[18px] h-[18px]" />
              </span>
              <span className="flex-1 min-w-0">
                <span className="block text-[14px] font-medium">2-Step Verification</span>
                <span className="block text-[11px]" style={{ color: 'var(--nashira-text-muted)' }}>
                  Lindungi akun majelis dengan OTP
                </span>
              </span>
              <Android17Switch
                checked={prefs.twoFactorEnabled}
                ariaLabel="2-Step Verification"
                onChange={(next) => {
                  onUpdatePrefs({ ...prefs, twoFactorEnabled: next });
                  onToast(next ? '2-Step Verification aktif' : '2-Step Verification nonaktif');
                }}
              />
            </div>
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
