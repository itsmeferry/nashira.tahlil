import { useEffect, useMemo, useRef, useState } from 'react';
import type { ChangeEvent, FormEvent } from 'react';
import {
  Check,
  ImagePlus,
  Loader2,
  Lock,
  Mail,
  MapPin,
  RefreshCw,
  ShieldCheck,
  UserRound,
} from 'lucide-react';
import { CleanSelectDropdown } from '../../components/ui/CleanSelectDropdown';
import { SlidingSegmentedPill } from '../../components/ui/SlidingSegmentedPill';
import { useAppStrings } from '../../data/i18n';
import type { AppLanguageCode } from '../../data/languages';
import {
  AVATAR_FRAME_CATALOG,
  BIO_MAX_LENGTH,
  DynamicProfileHeroBackdrop,
  FramedAvatar,
  ISLAMIC_BIO_PRESETS,
  MAJELIS_ROLE_OPTIONS,
  PHONE_COUNTRY_CODES,
  SANTRI_AVATAR_PRESETS,
  UsernamePill,
  VerifiedSealIcon,
  evaluateAvatarFrameUnlock,
  formatNationalPhoneInput,
  generateUsernameSuggestions,
  getAvatarFrameBadgeMeta,
  getProfileVerificationStatus,
  getSantriAvatarPreset,
  isDeveloperFrameAccount,
  normalizeMajelisRole,
  normalizeUsername,
  resolveEffectiveAvatarSrc,
  splitStoredPhone,
  validateUsername,
  type AvatarCategory,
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
import { markBiometricGracePeriod } from '../../services/biometricService';
import type { AvatarFrameStats } from '../../services/frameProgressService';
import {
  getInitials,
  type SecurityPreferences,
} from '../../services/profileService';
import { ProfileSubHeader } from './ProfileSubViews';

export type ManageProfileTab = 'avatar' | 'frame' | 'identity';
type AvatarFilter = 'all' | AvatarCategory;

export interface ManageProfileViewProps {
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

const TAB_ITEMS: ReadonlyArray<{ id: ManageProfileTab; label: string }> = [
  { id: 'avatar', label: 'Avatar Santri' },
  { id: 'frame', label: 'Bingkai' },
  { id: 'identity', label: 'Identitas' },
] as const;

const FILTER_ITEMS: ReadonlyArray<{ id: AvatarFilter; label: string }> = [
  { id: 'all', label: 'Semua' },
  { id: 'santri', label: 'Santri' },
  { id: 'santriwati', label: 'Santriwati' },
] as const;

function buildProfileSnapshot(p: NashiraUserProfile): string {
  return JSON.stringify({
    fullName: p.fullName.trim(),
    username: normalizeUsername(p.username ?? ''),
    bio: (p.bio ?? '').trim(),
    dateOfBirth: p.dateOfBirth,
    gender: p.gender,
    phoneCountryCode: p.phoneCountryCode || '+62',
    phone: p.phone,
    city: p.city.trim(),
    majelisName: (p.majelisName ?? '').trim(),
    role: normalizeMajelisRole(p.role),
    avatarUrl: p.avatarUrl ?? '',
    avatarPresetId: p.avatarPresetId ?? '',
    avatarFrameId: p.avatarFrameId ?? 'none',
  });
}

function GenderMaleIcon() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="10" cy="14" r="5" />
      <path d="M19 5l-5.4 5.4" />
      <path d="M15 5h4v4" />
    </svg>
  );
}

function GenderFemaleIcon() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="12" cy="9" r="5" />
      <path d="M12 14v7" />
      <path d="M9 18h6" />
    </svg>
  );
}

export function ManageProfileView({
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
}: ManageProfileViewProps) {
  const t = useAppStrings(language);

  const initialPhone = useMemo(
    () => splitStoredPhone(profile.phone, profile.phoneCountryCode),
    [profile.phone, profile.phoneCountryCode]
  );

  const [draft, setDraft] = useState<NashiraUserProfile>(() => ({
    ...profile,
    role: normalizeMajelisRole(profile.role),
    bio: (profile.bio ?? '').slice(0, BIO_MAX_LENGTH),
    phoneCountryCode: initialPhone.countryCode,
    phone: initialPhone.nationalFormatted,
  }));
  const [savedSnapshot, setSavedSnapshot] = useState<string>(() =>
    buildProfileSnapshot({
      ...profile,
      role: normalizeMajelisRole(profile.role),
      bio: (profile.bio ?? '').slice(0, BIO_MAX_LENGTH),
      phoneCountryCode: initialPhone.countryCode,
      phone: initialPhone.nationalFormatted,
    })
  );
  const [activeTab, setActiveTab] = useState<ManageProfileTab>('avatar');
  const [avatarFilter, setAvatarFilter] = useState<AvatarFilter>('all');
  const [saving, setSaving] = useState(false);
  const [lastBioIdx, setLastBioIdx] = useState(-1);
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
  const [isDarkTheme, setIsDarkTheme] = useState<boolean>(() =>
    typeof document !== 'undefined' && document.documentElement.classList.contains('dark')
  );
  const avatarInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (typeof document === 'undefined' || typeof MutationObserver === 'undefined') return;
    const root = document.documentElement;
    const sync = () => setIsDarkTheme(root.classList.contains('dark'));
    sync();
    const obs = new MutationObserver(sync);
    obs.observe(root, { attributes: true, attributeFilter: ['class'] });
    return () => obs.disconnect();
  }, []);

  const effectiveAvatar = resolveEffectiveAvatarSrc(draft, authUser?.photoURL);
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
  const displayName = draft.fullName.trim() || authUser?.displayName || 'Jamaah NASHIRA';
  const displayBio = (draft.bio ?? '').trim();
  const displayCity = draft.city.trim();
  const displayMajelis = (draft.majelisName ?? '').trim();
  const heroLocationText = displayMajelis
    ? `${draft.role} · ${displayMajelis}`
    : displayCity
      ? `${draft.role} · ${displayCity}`
      : draft.role;
  const selectedFrameId: AvatarFrameId = draft.avatarFrameId ?? 'none';

  const currentSnapshot = buildProfileSnapshot(draft);
  const isDirty = currentSnapshot !== savedSnapshot;

  const activeTabIndex = Math.max(
    0,
    TAB_ITEMS.findIndex((item) => item.id === activeTab)
  );

  const visiblePresets = useMemo(
    () =>
      avatarFilter === 'all'
        ? SANTRI_AVATAR_PRESETS
        : SANTRI_AVATAR_PRESETS.filter((p) => p.category === avatarFilter),
    [avatarFilter]
  );

  const selectedAvatarLabel = useMemo(() => {
    if (draft.avatarPresetId === 'initials') return 'Inisial Nama';
    const preset = getSantriAvatarPreset(draft.avatarPresetId);
    if (preset) return preset.name;
    if (draft.avatarPresetId === 'custom' || draft.avatarUrl) return 'Foto Sendiri (Galeri)';
    if (authUser?.photoURL) return 'Foto Akun Google';
    return 'Inisial Nama';
  }, [draft.avatarPresetId, draft.avatarUrl, authUser?.photoURL]);

  const isDevAccount = isDeveloperFrameAccount({
    email: authUser?.email || draft.email,
    username: usernameNormalized || savedUsername || profile.username,
  });
  const activeFrameBadge = getAvatarFrameBadgeMeta(selectedFrameId, isDarkTheme);

  const unlockedFramesCount = useMemo(
    () =>
      AVATAR_FRAME_CATALOG.filter(
        (frame) =>
          evaluateAvatarFrameUnlock(frame.id, {
            verifiedPercent: verification.percent,
            stats: frameStats,
            email: authUser?.email || draft.email,
            username: usernameNormalized || savedUsername || profile.username,
            isDeveloper: isDevAccount,
          }).unlocked
      ).length,
    [verification.percent, frameStats, authUser?.email, draft.email, usernameNormalized, savedUsername, profile.username, isDevAccount]
  );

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
  }, [
    draft.username,
    authUser?.uid,
    authUser?.email,
    authUser?.isVerifiedEmail,
    profile.username,
    isUsernameLocked,
    savedUsername,
  ]);

  const handleSelectPreset = (presetId: (typeof SANTRI_AVATAR_PRESETS)[number]['id']) => {
    const preset = getSantriAvatarPreset(presetId);
    if (!preset) return;
    setDraft((prev) => ({
      ...prev,
      avatarPresetId: preset.id,
      avatarUrl: preset.src,
    }));
  };

  const handleSelectInitials = () => {
    setDraft((prev) => ({
      ...prev,
      avatarPresetId: 'initials',
      avatarUrl: '',
    }));
  };

  const handleAvatarFileChange = (e: ChangeEvent<HTMLInputElement>) => {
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
        setDraft((prev) => ({
          ...prev,
          avatarPresetId: 'custom',
          avatarUrl: reader.result as string,
        }));
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleSelectFrame = (frameId: AvatarFrameId) => {
    const unlock = evaluateAvatarFrameUnlock(frameId, {
      verifiedPercent: verification.percent,
      stats: frameStats,
      email: authUser?.email || draft.email,
      username: usernameNormalized || savedUsername || profile.username,
      isDeveloper: isDevAccount,
    });
    if (!unlock.unlocked) {
      onToast('Bingkai terkunci');
      return;
    }
    setDraft((prev) => ({ ...prev, avatarFrameId: frameId }));
  };

  const handleRandomBio = () => {
    let nextIdx = Math.floor(Math.random() * ISLAMIC_BIO_PRESETS.length);
    if (ISLAMIC_BIO_PRESETS.length > 1 && nextIdx === lastBioIdx) {
      nextIdx = (nextIdx + 1) % ISLAMIC_BIO_PRESETS.length;
    }
    setLastBioIdx(nextIdx);
    const chosen = ISLAMIC_BIO_PRESETS[nextIdx];
    setDraft((prev) => ({
      ...prev,
      bio: chosen.slice(0, BIO_MAX_LENGTH),
    }));
  };

  const handleRefreshSuggestions = () => {
    const nextSeed = suggestionSeed + 1;
    setSuggestionSeed(nextSeed);
    setSuggestions(
      generateUsernameSuggestions(draft.fullName || authUser?.displayName || 'jamaah', 4, nextSeed)
    );
  };

  const handleSubmit = async (e?: FormEvent) => {
    if (e) e.preventDefault();
    const cleanUsername = isUsernameLocked
      ? savedUsername
      : normalizeUsername(draft.username ?? '');

    if (!isUsernameLocked && cleanUsername) {
      const check = validateUsername(cleanUsername);
      if (!check.valid) {
        setActiveTab('identity');
        onToast(check.error || 'Username tidak valid');
        return;
      }
      if (usernameStatus.status === 'taken') {
        setActiveTab('identity');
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
          setActiveTab('identity');
          onToast(claim.message || 'Username sudah dipakai');
          return;
        }
      }

      const cc = draft.phoneCountryCode || '+62';
      const formattedNational = formatNationalPhoneInput(draft.phone);
      const cleaned: NashiraUserProfile = {
        ...draft,
        fullName: draft.fullName.trim(),
        username: cleanUsername,
        bio: (draft.bio ?? '').trim().slice(0, BIO_MAX_LENGTH),
        phoneCountryCode: cc,
        phone: formattedNational ? `${cc} ${formattedNational}` : '',
        email: (draft.email || authUser?.email || '').trim(),
        city: draft.city.trim(),
        majelisName: (draft.majelisName ?? '').trim(),
        role: normalizeMajelisRole(draft.role),
        avatarFrameId: draft.avatarFrameId ?? 'none',
      };
      onSaveProfile(cleaned);

      const localDraftAfterSave: NashiraUserProfile = {
        ...cleaned,
        phone: formattedNational,
      };
      setDraft(localDraftAfterSave);
      setSavedSnapshot(buildProfileSnapshot(localDraftAfterSave));

      const nextEffectiveAvatar = resolveEffectiveAvatarSrc(cleaned, authUser?.photoURL);
      const nextStatus = getProfileVerificationStatus(
        { ...cleaned, avatarUrl: nextEffectiveAvatar },
        {
          isGoogleLinked: authUser?.provider === 'google',
          appPasscodeEnabled: Boolean(securityPrefs.appPasscodeEnabled && securityPrefs.appPasscodeHash),
          avatarUrl: nextEffectiveAvatar,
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

  const countryOptions = PHONE_COUNTRY_CODES.map((c) => ({
    value: c.code,
    label: c.label,
    subtitle: c.country,
  }));

  const isCustomSelected =
    draft.avatarPresetId === 'custom' ||
    (!draft.avatarPresetId && Boolean(draft.avatarUrl) && !getSantriAvatarPreset(draft.avatarUrl));
  const isInitialsSelected =
    draft.avatarPresetId === 'initials' ||
    (!draft.avatarPresetId && !effectiveAvatar);

  return (
    <div className="max-w-2xl mx-auto">
      <ProfileSubHeader
        title={t.profile.manageProfile}
        onBack={onBack}
        backLabel={t.profile.backToProfile}
      />

      <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4 pt-1" noValidate>
        {/* CLEAN CENTERED HERO PROFILE CARD — zero duplicate buttons, dynamic frame pill */}
        <section
          data-profile-hero-card="true"
          className="nashira-group-card relative overflow-hidden rounded-[30px] px-5 pt-6 pb-5 flex flex-col items-center text-center"
          style={{
            background:
              'linear-gradient(155deg, color-mix(in srgb, var(--nashira-primary-container) 68%, var(--nashira-surface)) 0%, var(--nashira-surface) 64%, color-mix(in srgb, var(--nashira-surface-container-low) 90%, var(--nashira-surface)) 100%)',
            borderColor: 'color-mix(in srgb, var(--nashira-primary) 26%, var(--nashira-outline))',
            boxShadow:
              '0 14px 36px -18px color-mix(in srgb, var(--nashira-primary) 34%, transparent), var(--nashira-elevation-1)',
          }}
        >
          {/* Dynamic Frame Motif Backdrop */}
          <DynamicProfileHeroBackdrop frameId={selectedFrameId} />

          {/* Soft Ambient Glow behind Avatar */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-3 w-40 h-40 rounded-full blur-3xl opacity-20 dark:opacity-25"
            style={{ backgroundColor: 'var(--nashira-primary)' }}
          />

          {/* Framed Avatar (94px footprint) */}
          <div className="relative z-10 flex items-center justify-center mb-3">
            <FramedAvatar
              frameId={selectedFrameId}
              src={effectiveAvatar}
              alt={displayName}
              initials={initials}
              size={94}
            />
          </div>

          {/* Identity Summary */}
          <div className="relative z-10 flex flex-col items-center w-full">
            <div className="flex items-center justify-center gap-1.5 max-w-full">
              <h2
                className="text-[19px] font-extrabold tracking-tight truncate"
                style={{ color: 'var(--nashira-text)' }}
              >
                {displayName}
              </h2>
              {verification.isVerified && <VerifiedSealIcon size={18} />}
            </div>

            {/* Single solid accent username pill */}
            <div className="mt-1.5 inline-flex items-center justify-center">
              <UsernamePill
                variant="solid"
                label={usernameNormalized ? `@${usernameNormalized}` : t.profile.unsetUsername}
                isPlaceholder={!usernameNormalized}
                size="sm"
              />
            </div>

            {/* Short italic bio directly below username pill */}
            {displayBio && (
              <p
                data-profile-hero-bio="true"
                className="mt-2.5 max-w-[310px] text-[12px] leading-relaxed italic line-clamp-3"
                style={{ color: 'var(--nashira-text-muted)' }}
              >
                “{displayBio}”
              </p>
            )}

            {/* Compact frame pill + location/role badge below bio */}
            <div className="mt-2.5 flex flex-wrap items-center justify-center gap-1.5">
              {activeFrameBadge && (
                <span
                  data-profile-frame-pill={selectedFrameId}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-[11px] font-bold whitespace-nowrap"
                  style={{
                    backgroundColor: activeFrameBadge.bgColor,
                    borderColor: activeFrameBadge.borderColor,
                    color: activeFrameBadge.textColor,
                  }}
                >
                  <span
                    aria-hidden="true"
                    className="w-1.5 h-1.5 rounded-full shrink-0"
                    style={{ backgroundColor: activeFrameBadge.textColor }}
                  />
                  <span>{activeFrameBadge.label}</span>
                </span>
              )}
              <span
                data-profile-hero-location="true"
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-[11px] font-semibold max-w-full"
                style={{
                  backgroundColor: 'color-mix(in srgb, var(--nashira-surface) 88%, transparent)',
                  borderColor: 'color-mix(in srgb, var(--nashira-outline) 72%, transparent)',
                  color: 'var(--nashira-text-muted)',
                }}
              >
                <MapPin className="w-3 h-3 shrink-0" style={{ color: 'var(--nashira-primary)' }} aria-hidden="true" />
                <span className="truncate">{heroLocationText}</span>
              </span>
            </div>
          </div>
        </section>

        {/* 3-TAB UNIFIED SEGMENTED PILL NAVIGATION */}
        <nav
          role="tablist"
          aria-label="Kategori Kelola Profil"
          data-profile-tabs="true"
          className="relative grid grid-cols-3 items-center rounded-full p-1 border select-none"
          style={{
            backgroundColor: 'var(--nashira-surface-container)',
            borderColor: 'color-mix(in srgb, var(--nashira-outline) 80%, transparent)',
          }}
        >
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-1 bottom-1 left-1 rounded-full transition-transform duration-300"
            style={{
              width: 'calc((100% - 8px) / 3)',
              transform: `translateX(${activeTabIndex * 100}%)`,
              transitionTimingFunction: 'cubic-bezier(0.22, 1, 0.36, 1)',
              backgroundColor: 'var(--nashira-primary)',
              boxShadow: '0 4px 14px -4px color-mix(in srgb, var(--nashira-primary) 55%, transparent)',
            }}
          />
          {TAB_ITEMS.map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={active}
                data-profile-tab={item.id}
                onClick={() => setActiveTab(item.id)}
                className="relative z-10 h-9 px-2 rounded-full text-[12px] sm:text-[12.5px] font-bold whitespace-nowrap cursor-pointer transition-colors duration-200 bg-transparent border-0"
                style={{
                  color: active ? 'var(--nashira-on-primary)' : 'var(--nashira-text-muted)',
                }}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Hidden file picker for Foto Sendiri (mounted across tabs so verification checklist can also trigger it) */}
        <input
          ref={avatarInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={handleAvatarFileChange}
        />

        {/* TAB 1: AVATAR SANTRI */}
        {activeTab === 'avatar' && (
          <section
            role="tabpanel"
            data-profile-panel="avatar"
            className="nashira-group-card rounded-[28px] p-4 space-y-4"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <h3 className="text-[15px] font-bold tracking-tight">Pilih Avatar NASHIRA</h3>
                <p
                  className="mt-0.5 text-[12px] leading-relaxed"
                  style={{ color: 'var(--nashira-text-muted)' }}
                >
                  Karakter Santri &amp; Santriwati 3D Clay, inisial nama, atau foto dari galeri.
                </p>
              </div>
              <span
                className="shrink-0 px-2.5 py-1 rounded-full text-[10.5px] font-bold whitespace-nowrap"
                style={{
                  backgroundColor: 'color-mix(in srgb, var(--nashira-primary-container) 78%, var(--nashira-surface))',
                  color: 'var(--nashira-primary)',
                }}
              >
                6 Karakter
              </span>
            </div>

            {/* Category filter pills */}
            <div className="flex items-center gap-2 flex-wrap">
              {FILTER_ITEMS.map((filter) => {
                const active = avatarFilter === filter.id;
                return (
                  <button
                    key={filter.id}
                    type="button"
                    aria-pressed={active}
                    data-avatar-filter={filter.id}
                    onClick={() => setAvatarFilter(filter.id)}
                    className="nashira-tap px-3.5 py-1.5 rounded-full border text-[11.5px] font-bold transition-colors cursor-pointer"
                    style={
                      active
                        ? {
                            backgroundColor: 'var(--nashira-primary)',
                            borderColor: 'var(--nashira-primary)',
                            color: 'var(--nashira-on-primary)',
                          }
                        : {
                            backgroundColor: 'var(--nashira-surface-container-low)',
                            borderColor: 'color-mix(in srgb, var(--nashira-outline) 70%, transparent)',
                            color: 'var(--nashira-text-muted)',
                          }
                    }
                  >
                    {filter.label}
                  </button>
                );
              })}
            </div>

            {/* 3-Column Circular Avatar Grid */}
            <div className="grid grid-cols-3 gap-x-3 gap-y-4 pt-1 justify-items-center">
              {visiblePresets.map((preset) => {
                const selected = draft.avatarPresetId === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    aria-pressed={selected}
                    data-avatar-preset={preset.id}
                    onClick={() => handleSelectPreset(preset.id)}
                    className="nashira-tap group flex flex-col items-center gap-1.5 cursor-pointer w-full max-w-[112px]"
                  >
                    <div
                      className="relative w-[76px] h-[76px] sm:w-[82px] sm:h-[82px] rounded-full p-[3px] transition-all duration-200"
                      style={{
                        backgroundColor: selected
                          ? 'var(--nashira-primary)'
                          : 'color-mix(in srgb, var(--nashira-outline) 55%, transparent)',
                        boxShadow: selected
                          ? '0 8px 20px -8px color-mix(in srgb, var(--nashira-primary) 65%, transparent)'
                          : 'none',
                      }}
                    >
                      <div
                        className="w-full h-full rounded-full overflow-hidden"
                        style={{ backgroundColor: 'var(--nashira-surface-container)' }}
                      >
                        <img
                          src={preset.src}
                          alt={preset.name}
                          loading="lazy"
                          className="w-full h-full object-cover object-center transition-transform duration-200 group-hover:scale-105"
                        />
                      </div>
                      {selected && (
                        <span
                          aria-hidden="true"
                          className="absolute -bottom-0.5 -right-0.5 w-6 h-6 rounded-full inline-flex items-center justify-center border-2"
                          style={{
                            backgroundColor: 'var(--nashira-primary)',
                            borderColor: 'var(--nashira-surface)',
                            color: 'var(--nashira-on-primary)',
                          }}
                        >
                          <Check className="w-3.5 h-3.5" strokeWidth={3.2} />
                        </span>
                      )}
                    </div>
                    <span
                      className="text-[11px] font-semibold leading-tight text-center truncate w-full"
                      style={{
                        color: selected ? 'var(--nashira-primary)' : 'var(--nashira-text)',
                      }}
                    >
                      {preset.shortName}
                    </span>
                  </button>
                );
              })}

              {/* Tile: Inisial Nama */}
              <button
                type="button"
                aria-pressed={isInitialsSelected}
                data-avatar-option="initials"
                onClick={handleSelectInitials}
                className="nashira-tap flex flex-col items-center gap-1.5 cursor-pointer w-full max-w-[112px]"
              >
                <div
                  className="relative w-[76px] h-[76px] sm:w-[82px] sm:h-[82px] rounded-full p-[3px] transition-all duration-200"
                  style={{
                    backgroundColor: isInitialsSelected
                      ? 'var(--nashira-primary)'
                      : 'color-mix(in srgb, var(--nashira-outline) 55%, transparent)',
                    boxShadow: isInitialsSelected
                      ? '0 8px 20px -8px color-mix(in srgb, var(--nashira-primary) 65%, transparent)'
                      : 'none',
                  }}
                >
                  <div
                    className="w-full h-full rounded-full flex items-center justify-center text-xl font-extrabold"
                    style={{
                      background:
                        'linear-gradient(145deg, var(--nashira-primary-container), color-mix(in srgb, var(--nashira-primary) 30%, var(--nashira-primary-container)))',
                      color: 'var(--nashira-on-primary-container)',
                    }}
                  >
                    {initials}
                  </div>
                  {isInitialsSelected && (
                    <span
                      aria-hidden="true"
                      className="absolute -bottom-0.5 -right-0.5 w-6 h-6 rounded-full inline-flex items-center justify-center border-2"
                      style={{
                        backgroundColor: 'var(--nashira-primary)',
                        borderColor: 'var(--nashira-surface)',
                        color: 'var(--nashira-on-primary)',
                      }}
                    >
                      <Check className="w-3.5 h-3.5" strokeWidth={3.2} />
                    </span>
                  )}
                </div>
                <span
                  className="text-[11px] font-semibold leading-tight text-center truncate w-full"
                  style={{
                    color: isInitialsSelected ? 'var(--nashira-primary)' : 'var(--nashira-text)',
                  }}
                >
                  Inisial Nama
                </span>
              </button>

              {/* Tile: Foto Sendiri */}
              <button
                type="button"
                aria-pressed={isCustomSelected}
                data-avatar-option="custom"
                onClick={() => {
                  markBiometricGracePeriod(15_000);
                  avatarInputRef.current?.click();
                }}
                className="nashira-tap flex flex-col items-center gap-1.5 cursor-pointer w-full max-w-[112px]"
              >
                <div
                  className="relative w-[76px] h-[76px] sm:w-[82px] sm:h-[82px] rounded-full p-[3px] transition-all duration-200"
                  style={{
                    backgroundColor: isCustomSelected
                      ? 'var(--nashira-primary)'
                      : 'color-mix(in srgb, var(--nashira-outline) 55%, transparent)',
                    boxShadow: isCustomSelected
                      ? '0 8px 20px -8px color-mix(in srgb, var(--nashira-primary) 65%, transparent)'
                      : 'none',
                  }}
                >
                  {isCustomSelected && draft.avatarUrl ? (
                    <img
                      src={draft.avatarUrl}
                      alt="Foto Sendiri"
                      className="w-full h-full rounded-full object-cover object-center"
                    />
                  ) : (
                    <div
                      className="w-full h-full rounded-full flex flex-col items-center justify-center gap-0.5 border border-dashed"
                      style={{
                        backgroundColor: 'var(--nashira-surface-container-low)',
                        borderColor: 'color-mix(in srgb, var(--nashira-primary) 42%, var(--nashira-outline))',
                        color: 'var(--nashira-primary)',
                      }}
                    >
                      <ImagePlus className="w-5 h-5" aria-hidden="true" />
                      <span className="text-[9px] font-bold">Galeri</span>
                    </div>
                  )}
                  {isCustomSelected && (
                    <span
                      aria-hidden="true"
                      className="absolute -bottom-0.5 -right-0.5 w-6 h-6 rounded-full inline-flex items-center justify-center border-2"
                      style={{
                        backgroundColor: 'var(--nashira-primary)',
                        borderColor: 'var(--nashira-surface)',
                        color: 'var(--nashira-on-primary)',
                      }}
                    >
                      <Check className="w-3.5 h-3.5" strokeWidth={3.2} />
                    </span>
                  )}
                </div>
                <span
                  className="text-[11px] font-semibold leading-tight text-center truncate w-full"
                  style={{
                    color: isCustomSelected ? 'var(--nashira-primary)' : 'var(--nashira-text)',
                  }}
                >
                  Foto Sendiri
                </span>
              </button>
            </div>

            {/* Selected Avatar Readout Card */}
            <div
              className="rounded-2xl border px-3.5 py-2.5 flex items-center justify-between gap-2.5"
              style={{
                backgroundColor: 'var(--nashira-surface-container-low)',
                borderColor: 'color-mix(in srgb, var(--nashira-outline) 64%, transparent)',
              }}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <span
                  className="w-8 h-8 rounded-full inline-flex items-center justify-center shrink-0"
                  style={{
                    backgroundColor: 'color-mix(in srgb, var(--nashira-primary-container) 78%, var(--nashira-surface))',
                    color: 'var(--nashira-primary)',
                  }}
                >
                  <UserRound className="w-4 h-4" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <p className="text-[10.5px] font-medium" style={{ color: 'var(--nashira-text-muted)' }}>
                    Avatar terpilih
                  </p>
                  <p className="text-[13px] font-bold truncate" style={{ color: 'var(--nashira-text)' }}>
                    {selectedAvatarLabel}
                  </p>
                </div>
              </div>
              <span
                className="px-2.5 py-1 rounded-full text-[10.5px] font-bold shrink-0 whitespace-nowrap"
                style={{
                  backgroundColor: 'color-mix(in srgb, var(--nashira-primary-container) 78%, var(--nashira-surface))',
                  color: 'var(--nashira-primary)',
                }}
              >
                Offline-Ready
              </span>
            </div>
          </section>
        )}

        {/* TAB 2: BINGKAI */}
        {activeTab === 'frame' && (
          <section
            id="mp-avatar-frames"
            role="tabpanel"
            data-profile-panel="frame"
            className="nashira-group-card rounded-[28px] p-4 space-y-3.5 scroll-mt-20"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <h3 className="text-[15px] font-bold tracking-tight">{t.profile.avatarFramesTitle}</h3>
                <p className="mt-0.5 text-[12px]" style={{ color: 'var(--nashira-text-muted)' }}>
                  Motif kartu hero berubah mengikuti bingkai yang dipakai.
                </p>
              </div>
              <span
                className="text-[11.5px] font-semibold tabular-nums shrink-0 whitespace-nowrap pt-0.5"
                style={{ color: 'var(--nashira-text-muted)' }}
              >
                {t.profile.framesUnlocked(unlockedFramesCount, AVATAR_FRAME_CATALOG.length)}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3">
              {AVATAR_FRAME_CATALOG.map((frame) => {
                const unlock = evaluateAvatarFrameUnlock(frame.id, {
                  verifiedPercent: verification.percent,
                  stats: frameStats,
                  email: authUser?.email || draft.email,
                  username: usernameNormalized || savedUsername || profile.username,
                  isDeveloper: isDevAccount,
                });
                const selected = selectedFrameId === frame.id;

                return (
                  <button
                    key={frame.id}
                    type="button"
                    onClick={() => handleSelectFrame(frame.id)}
                    aria-pressed={selected}
                    aria-disabled={!unlock.unlocked}
                    className={`nashira-tap relative rounded-2xl border p-3.5 flex flex-col items-center text-center gap-2 transition-colors ${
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
                        size={76}
                      />
                      {!unlock.unlocked && (
                        <span
                          className="absolute -bottom-0.5 -right-0.5 z-20 w-6 h-6 rounded-full inline-flex items-center justify-center border"
                          style={{
                            backgroundColor: 'var(--nashira-surface-high)',
                            borderColor: 'var(--nashira-outline)',
                            color: 'var(--nashira-text-muted)',
                          }}
                        >
                          <Lock className="w-3 h-3" aria-hidden="true" />
                        </span>
                      )}
                      {selected && unlock.unlocked && (
                        <span
                          className="absolute -bottom-0.5 -right-0.5 z-20 w-6 h-6 rounded-full inline-flex items-center justify-center border-2"
                          style={{
                            backgroundColor: 'var(--nashira-primary)',
                            borderColor: 'var(--nashira-surface)',
                            color: 'var(--nashira-on-primary)',
                          }}
                        >
                          <Check className="w-3.5 h-3.5" strokeWidth={3.2} aria-hidden="true" />
                        </span>
                      )}
                    </div>

                    <div className="space-y-0.5 min-w-0 w-full">
                      <div className="text-[12px] font-bold leading-tight truncate">
                        {frame.label}
                      </div>
                      <div
                        className="text-[10.5px] leading-snug"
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
        )}

        {/* TAB 3: IDENTITAS */}
        {activeTab === 'identity' && (
          <div role="tabpanel" data-profile-panel="identity" className="space-y-3.5">
            {/* Card 1: Detail Dasar */}
            <section className="nashira-group-card rounded-[26px] p-4 space-y-3.5">
              <h3 className="text-[12px] font-bold tracking-wide" style={{ color: 'var(--nashira-primary)' }}>
                {t.profile.basicDetails}
              </h3>

              <div className="space-y-1.5">
                <label htmlFor="mp-name" className="block text-[12px] font-semibold pl-0.5">
                  {t.profile.fullNameLabel} <span style={{ color: 'var(--nashira-primary)' }}>*</span>
                </label>
                <input
                  id="mp-name"
                  type="text"
                  value={draft.fullName}
                  onChange={(e) => setDraft((prev) => ({ ...prev, fullName: e.target.value }))}
                  placeholder={t.profile.fullNamePlaceholder}
                  className="nashira-profile-input w-full h-[44px] rounded-2xl px-3.5 text-[13.5px] font-medium"
                />
              </div>

              {/* Nama Pengguna: terkunci dengan badge gembok jika sudah diklaim */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2 pl-0.5">
                  <label htmlFor="mp-username" className="block text-[12px] font-semibold">
                    {t.profile.usernameLabel}{' '}
                    {!isUsernameLocked && <span style={{ color: 'var(--nashira-primary)' }}>*</span>}
                  </label>
                  {!isUsernameLocked && (
                    <span className="text-[11px] tabular-nums" style={{ color: 'var(--nashira-text-muted)' }}>
                      {usernameNormalized.length}/20
                    </span>
                  )}
                </div>

                {isUsernameLocked ? (
                  <div
                    data-username-locked="true"
                    className="h-[44px] rounded-2xl px-3.5 flex items-center justify-between gap-2 cursor-not-allowed select-none border"
                    style={{
                      backgroundColor: 'var(--nashira-surface-container-low)',
                      borderColor: 'color-mix(in srgb, var(--nashira-outline) 70%, transparent)',
                      opacity: 0.9,
                    }}
                  >
                    <span
                      className="text-[13.5px] font-semibold truncate"
                      style={{ color: 'var(--nashira-text-muted)' }}
                    >
                      @{savedUsername}
                    </span>
                    <span
                      className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1 rounded-full border text-[10.5px] font-bold whitespace-nowrap"
                      style={{
                        backgroundColor: 'var(--nashira-surface)',
                        borderColor: 'color-mix(in srgb, var(--nashira-outline) 70%, transparent)',
                        color: 'var(--nashira-text-muted)',
                      }}
                    >
                      <Lock className="w-3 h-3" aria-hidden="true" />
                      <span>Terkunci</span>
                    </span>
                  </div>
                ) : (
                  <div className="space-y-2">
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
                        className="nashira-profile-input w-full h-[44px] rounded-2xl pl-8 pr-10 text-[13.5px] font-medium"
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
                        className="text-[11px] font-medium pl-0.5 leading-snug"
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

                    <div className="space-y-1.5 pt-0.5">
                      <div className="flex items-center justify-between gap-2 pl-0.5">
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
                  </div>
                )}
              </div>

              <div className="space-y-1.5">
                <label htmlFor="mp-dob" className="block text-[12px] font-semibold pl-0.5">
                  {t.profile.dobLabel} <span style={{ color: 'var(--nashira-primary)' }}>*</span>
                </label>
                <input
                  id="mp-dob"
                  type="date"
                  value={draft.dateOfBirth}
                  onChange={(e) => setDraft((prev) => ({ ...prev, dateOfBirth: e.target.value }))}
                  className="nashira-profile-input w-full h-[44px] rounded-2xl px-3.5 text-[13.5px] font-medium"
                />
              </div>

              {/* Single Unified Segmented Pill for Gender */}
              <div className="space-y-1.5">
                <span className="block text-[12px] font-semibold pl-0.5">
                  {t.profile.genderLabel} <span style={{ color: 'var(--nashira-primary)' }}>*</span>
                </span>
                <SlidingSegmentedPill<GenderOption>
                  fullWidth
                  size="md"
                  ariaLabel={t.profile.genderLabel}
                  value={draft.gender === 'Perempuan' ? 'Perempuan' : 'Laki-laki'}
                  onChange={(val) => setDraft((prev) => ({ ...prev, gender: val }))}
                  options={[
                    { value: 'Laki-laki', label: t.profile.male, icon: <GenderMaleIcon /> },
                    { value: 'Perempuan', label: t.profile.female, icon: <GenderFemaleIcon /> },
                  ]}
                />
              </div>

              {/* Bio Singkat + Acak Bio Islami */}
              <div className="space-y-1.5 pt-0.5">
                <div className="flex items-center justify-between gap-2">
                  <label htmlFor="mp-bio" className="text-[12px] font-semibold pl-0.5">
                    Bio Singkat
                  </label>
                  <button
                    type="button"
                    data-random-bio-btn="true"
                    onClick={handleRandomBio}
                    className="nashira-tap h-7 px-3 rounded-full text-[11px] font-bold inline-flex items-center gap-1.5 cursor-pointer"
                    style={{
                      backgroundColor: 'color-mix(in srgb, var(--nashira-primary-container) 78%, var(--nashira-surface))',
                      color: 'var(--nashira-primary)',
                    }}
                  >
                    <RefreshCw className="w-3 h-3" aria-hidden="true" />
                    <span>Acak Bio Islami</span>
                  </button>
                </div>
                <textarea
                  id="mp-bio"
                  maxLength={BIO_MAX_LENGTH}
                  rows={2}
                  value={draft.bio ?? ''}
                  onChange={(e) =>
                    setDraft((prev) => ({
                      ...prev,
                      bio: e.target.value.slice(0, BIO_MAX_LENGTH),
                    }))
                  }
                  placeholder="Tulis doa atau kutipan singkat…"
                  className="nashira-profile-input w-full rounded-2xl px-3.5 py-2.5 text-[13px] font-medium resize-none leading-relaxed"
                />
                <div
                  className="flex items-center justify-between text-[10.5px] px-0.5"
                  style={{ color: 'var(--nashira-text-muted)' }}
                >
                  <span>Tampil di kartu profil &amp; komunitas</span>
                  <span className="tabular-nums font-semibold">
                    {(draft.bio ?? '').length}/{BIO_MAX_LENGTH}
                  </span>
                </div>
              </div>
            </section>

            {/* Card 2: Detail Kontak */}
            <section className="nashira-group-card rounded-[26px] p-4 space-y-3.5">
              <h3 className="text-[12px] font-bold tracking-wide" style={{ color: 'var(--nashira-primary)' }}>
                {t.profile.contactDetails}
              </h3>

              <div className="space-y-1.5">
                <label htmlFor="mp-phone" className="block text-[12px] font-semibold pl-0.5">
                  {t.profile.phoneLabel} <span style={{ color: 'var(--nashira-primary)' }}>*</span>
                </label>
                <div className="flex items-center gap-2">
                  <div className="w-[108px] shrink-0">
                    <CleanSelectDropdown
                      value={draft.phoneCountryCode || '+62'}
                      onChange={(code) =>
                        setDraft((prev) => ({ ...prev, phoneCountryCode: code }))
                      }
                      ariaLabel="Kode Negara"
                      options={countryOptions}
                      size="md"
                      triggerClassName="nashira-profile-input !h-[44px] !min-h-[44px] !rounded-2xl !px-2.5 !text-[12.5px] !font-bold"
                    />
                  </div>
                  <input
                    id="mp-phone"
                    type="tel"
                    inputMode="tel"
                    value={draft.phone}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        phone: formatNationalPhoneInput(e.target.value),
                      }))
                    }
                    placeholder="812-3456-7890"
                    className="nashira-profile-input flex-1 min-w-0 h-[44px] rounded-2xl px-3.5 text-[13.5px] font-semibold tracking-wide"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <span className="block text-[12px] font-semibold pl-0.5">
                  {t.profile.emailLabel}
                </span>
                <div
                  data-email-locked="true"
                  className="h-[44px] rounded-2xl px-3.5 flex items-center justify-between gap-2 cursor-not-allowed select-none border"
                  style={{
                    backgroundColor: 'var(--nashira-surface-container-low)',
                    borderColor: 'color-mix(in srgb, var(--nashira-outline) 70%, transparent)',
                  }}
                >
                  <span
                    className="text-[13px] font-medium truncate"
                    style={{ color: 'var(--nashira-text-muted)' }}
                  >
                    {draft.email || authUser?.email || 'Belum terhubung'}
                  </span>
                  {authUser?.provider === 'google' ? (
                    <span
                      className="shrink-0 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[10.5px] font-bold whitespace-nowrap"
                      style={{
                        backgroundColor: 'var(--nashira-surface)',
                        borderColor: 'color-mix(in srgb, var(--nashira-outline) 70%, transparent)',
                        color: 'var(--nashira-text)',
                      }}
                    >
                      <svg className="w-3 h-3 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                        <path fill="#EA4335" d="M12 10.2v3.9h5.5c-.24 1.25-.95 2.31-2.02 3.02l3.27 2.54c1.91-1.76 3.01-4.35 3.01-7.43 0-.72-.06-1.41-.18-2.03H12Z" />
                        <path fill="#4285F4" d="M12 22c2.73 0 5.02-.9 6.69-2.44l-3.27-2.54c-.9.61-2.06.97-3.42.97-2.63 0-4.86-1.78-5.65-4.17H2.97v2.62A10 10 0 0 0 12 22Z" />
                        <path fill="#FBBC05" d="M6.35 13.82A5.97 5.97 0 0 1 6.03 12c0-.63.11-1.24.32-1.82V7.56H2.97A10 10 0 0 0 2 12c0 1.61.39 3.14 1.07 4.44l3.28-2.62Z" />
                        <path fill="#34A853" d="M12 6.01c1.48 0 2.81.51 3.86 1.51l2.89-2.89C17.01 3 14.72 2 12 2A10 10 0 0 0 2.97 7.56l3.38 2.62C7.14 7.79 9.37 6.01 12 6.01Z" />
                      </svg>
                      <span>Terhubung · Google</span>
                    </span>
                  ) : authUser?.provider === 'facebook' ? (
                    <span
                      className="shrink-0 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[10.5px] font-bold whitespace-nowrap"
                      style={{
                        backgroundColor: 'var(--nashira-surface)',
                        borderColor: 'color-mix(in srgb, var(--nashira-outline) 70%, transparent)',
                        color: 'var(--nashira-text)',
                      }}
                    >
                      <span>{t.profile.connectedFacebook}</span>
                    </span>
                  ) : (
                    <span
                      className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1 rounded-full border text-[10.5px] font-bold whitespace-nowrap"
                      style={{
                        backgroundColor: 'var(--nashira-surface)',
                        borderColor: 'color-mix(in srgb, var(--nashira-outline) 70%, transparent)',
                        color: 'var(--nashira-text-muted)',
                      }}
                    >
                      <Mail className="w-3 h-3" aria-hidden="true" />
                      <span>Terkunci</span>
                    </span>
                  )}
                </div>
              </div>
            </section>

            {/* Card 3: Info Jamaah & Lokasi */}
            <section className="nashira-group-card rounded-[26px] p-4 space-y-3.5">
              <h3 className="text-[12px] font-bold tracking-wide" style={{ color: 'var(--nashira-primary)' }}>
                {t.profile.communityLocation}
              </h3>

              <div className="space-y-1.5">
                <span className="block text-[12px] font-semibold pl-0.5">
                  {t.profile.cityLabel}
                </span>
                <div
                  data-city-locked="true"
                  className="h-[44px] rounded-2xl px-3.5 flex items-center justify-between gap-2 cursor-not-allowed select-none border"
                  style={{
                    backgroundColor: 'var(--nashira-surface-container-low)',
                    borderColor: 'color-mix(in srgb, var(--nashira-outline) 70%, transparent)',
                    opacity: 0.9,
                  }}
                >
                  <span
                    className="text-[13.5px] font-medium truncate"
                    style={{ color: 'var(--nashira-text-muted)' }}
                  >
                    {displayCity || 'Belum terdeteksi'}
                  </span>
                  <span
                    className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1 rounded-full border text-[10.5px] font-bold whitespace-nowrap"
                    style={{
                      backgroundColor: 'var(--nashira-surface)',
                      borderColor: 'color-mix(in srgb, var(--nashira-outline) 70%, transparent)',
                      color: 'var(--nashira-primary)',
                    }}
                  >
                    <MapPin className="w-3 h-3" aria-hidden="true" />
                    <span>Otomatis · GPS</span>
                  </span>
                </div>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="mp-majelis" className="block text-[12px] font-semibold pl-0.5">
                  {t.profile.majelisLabel}
                </label>
                <input
                  id="mp-majelis"
                  type="text"
                  value={draft.majelisName ?? ''}
                  onChange={(e) => setDraft((prev) => ({ ...prev, majelisName: e.target.value }))}
                  placeholder="Opsional — mis. Mushola Al-Ikhlas"
                  className="nashira-profile-input w-full h-[44px] rounded-2xl px-3.5 text-[13.5px] font-medium"
                />
              </div>

              <div className="space-y-1.5">
                <span className="block text-[12px] font-semibold pl-0.5">
                  {t.profile.roleLabel}
                </span>
                <CleanSelectDropdown
                  value={draft.role}
                  onChange={(val) =>
                    setDraft((prev) => ({ ...prev, role: val as MajelisRole }))
                  }
                  ariaLabel={t.profile.roleLabel}
                  options={MAJELIS_ROLE_OPTIONS.map((r) => ({ value: r, label: r }))}
                  triggerClassName="nashira-profile-input !h-[44px] !min-h-[44px] !rounded-2xl !px-3.5 !text-[13.5px]"
                />
              </div>
            </section>
          </div>
        )}

        {/* Verification Progress Card (only shown when < 100% verified) */}
        {!verification.isVerified && (
          <section className="nashira-group-card rounded-[26px] p-4 space-y-3">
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
                  background: 'linear-gradient(90deg, var(--nashira-primary), color-mix(in srgb, var(--nashira-primary) 65%, #34D399))',
                }}
              />
            </div>

            <ul className="space-y-2 pt-0.5">
              {verification.items.map((item) => {
                const actionHandler =
                  !item.done && item.id === 'google' && onOpenAuth
                    ? onOpenAuth
                    : !item.done && item.id === 'pin' && onOpenSecurity
                      ? onOpenSecurity
                      : !item.done && item.id === 'avatar'
                        ? () => setActiveTab('avatar')
                        : !item.done && item.id === 'personal-data'
                          ? () => setActiveTab('identity')
                          : undefined;

                return (
                  <li key={item.id} className="flex items-start justify-between gap-2.5 text-xs">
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
                        <span className={`block font-semibold leading-snug ${item.done ? '' : 'opacity-90'}`}>
                          {item.label}
                        </span>
                        <span className="block text-[11px] leading-snug" style={{ color: 'var(--nashira-text-muted)' }}>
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

        {/* SINGLE BOTTOM SAVE BUTTON */}
        <div className="pt-1">
          <button
            type="submit"
            data-profile-save-btn="true"
            data-profile-dirty={isDirty ? 'true' : 'false'}
            disabled={saving || usernameStatus.status === 'checking'}
            className={`nashira-tap w-full min-h-[50px] rounded-full text-[14px] font-bold inline-flex items-center justify-center gap-2 cursor-pointer transition-all duration-200 disabled:opacity-60 ${
              isDirty ? 'scale-[1.005]' : ''
            }`}
            style={{
              backgroundColor: 'var(--nashira-primary)',
              color: 'var(--nashira-on-primary)',
              boxShadow: isDirty
                ? '0 14px 30px -10px color-mix(in srgb, var(--nashira-primary) 72%, transparent), 0 0 0 2px color-mix(in srgb, var(--nashira-primary) 28%, transparent)'
                : '0 8px 20px -10px color-mix(in srgb, var(--nashira-primary) 42%, transparent)',
            }}
          >
            {saving ? (
              <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
            ) : (
              <Check className="w-4 h-4" strokeWidth={2.6} aria-hidden="true" />
            )}
            <span>
              {saving
                ? t.profile.saving
                : isDirty
                  ? 'Simpan Perubahan Profil'
                  : 'Simpan Profil'}
            </span>
          </button>
        </div>
      </form>
    </div>
  );
}
