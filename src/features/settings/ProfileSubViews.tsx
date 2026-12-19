import { useRef, useState } from 'react';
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
  Lock,
  Mail,
  MessageCircle,
  ShieldCheck,
  Smartphone,
} from 'lucide-react';
import { NASHIRA_APP_ID } from '../../../shared/domain/models';
import { Android17Switch } from '../../components/Android17Controls';
import {
  NASHIRA_FAQ_ITEMS,
  NASHIRA_PRIVACY_SECTIONS,
  getProfileVerificationStatus,
  type GenderOption,
  type MajelisRole,
  type NashiraUserProfile,
} from '../../components/profile';
import type { NashiraAuthUser } from '../../services/authService';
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
  onSaveProfile: (next: NashiraUserProfile) => void;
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
  onSaveProfile,
  onBack,
  onToast,
}: MyProfileSubViewProps) {
  const [draft, setDraft] = useState<NashiraUserProfile>(profile);
  const avatarInputRef = useRef<HTMLInputElement | null>(null);
  const status = getProfileVerificationStatus(draft);
  const initials = getInitials(draft.fullName, draft.email);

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

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const cleaned: NashiraUserProfile = {
      ...draft,
      fullName: draft.fullName.trim(),
      phone: draft.phone.trim(),
      email: draft.email.trim(),
      city: draft.city.trim(),
      majelisName: draft.majelisName?.trim() ?? '',
    };
    onSaveProfile(cleaned);
    const nextStatus = getProfileVerificationStatus(cleaned);
    onToast(
      nextStatus.isVerified
        ? 'Profil disimpan · Status Verified aktif'
        : `Profil disimpan · Lengkapi ${nextStatus.missingCount} kolom wajib`
    );
  };

  return (
    <div className="max-w-2xl mx-auto pb-8">
      <ProfileSubHeader title="My Profile" onBack={onBack} backLabel="Kembali ke Profile" />

      <div className="space-y-5 pt-2">
        {/* Avatar + Live Verified Status Pill */}
        <div className="flex flex-col items-center text-center space-y-2.5">
          <div className="relative">
            {draft.avatarUrl ? (
              <img
                src={draft.avatarUrl}
                alt={draft.fullName || 'Foto Profil'}
                className="w-20 h-20 rounded-full object-cover border-2"
                style={{
                  borderColor: 'color-mix(in srgb, var(--nashira-primary) 40%, transparent)',
                }}
              />
            ) : (
              <div
                className="w-20 h-20 rounded-full flex items-center justify-center text-2xl font-bold select-none"
                style={{
                  background:
                    'linear-gradient(145deg, var(--nashira-primary-container), color-mix(in srgb, var(--nashira-primary) 28%, var(--nashira-primary-container)))',
                  color: 'var(--nashira-on-primary-container)',
                  border: '2px solid color-mix(in srgb, var(--nashira-primary) 35%, transparent)',
                }}
              >
                {initials}
              </div>
            )}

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
              className="nashira-tap absolute -bottom-0.5 -right-0.5 w-7 h-7 rounded-full inline-flex items-center justify-center cursor-pointer border-2"
              style={{
                backgroundColor: 'var(--nashira-primary)',
                color: 'var(--nashira-on-primary)',
                borderColor: 'var(--nashira-bg)',
              }}
            >
              <Camera className="w-3.5 h-3.5" />
            </button>
          </div>

          <div
            className="text-[11.5px] font-semibold px-3 py-1 rounded-full inline-flex items-center gap-1.5"
            style={{
              backgroundColor: status.isVerified
                ? 'var(--nashira-primary-container)'
                : 'var(--nashira-surface-container)',
              color: status.isVerified
                ? 'var(--nashira-on-primary-container)'
                : 'var(--nashira-text-muted)',
              border: '1px solid color-mix(in srgb, var(--nashira-outline) 55%, transparent)',
            }}
          >
            {status.isVerified && <Check className="w-3.5 h-3.5" strokeWidth={3} />}
            <span>
              {status.isVerified
                ? 'Identitas Lengkap · Akun Verified'
                : `Lengkapi ${status.missingCount} kolom wajib untuk badge Verified`}
            </span>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5" noValidate>
          {/* Detail Dasar */}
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
                Email Akun <span style={{ color: 'var(--nashira-primary)' }}>*</span>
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
            className="nashira-tap w-full min-h-[50px] rounded-full text-sm font-semibold cursor-pointer"
            style={{
              backgroundColor: 'var(--nashira-primary)',
              color: 'var(--nashira-on-primary)',
              boxShadow: '0 8px 20px color-mix(in srgb, var(--nashira-primary) 26%, transparent)',
            }}
          >
            Simpan Profil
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
