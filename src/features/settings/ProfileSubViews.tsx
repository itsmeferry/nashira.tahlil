import { useState } from 'react';
import type { FormEvent } from 'react';
import {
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
import { useAppStrings } from '../../data/i18n';
import type { AppLanguageCode } from '../../data/languages';
import {
  NASHIRA_FAQ_ITEMS,
  NASHIRA_PRIVACY_SECTIONS,
} from '../../components/profile';
import type { NashiraAuthUser } from '../../services/authService';
import {
  checkBiometricAvailability,
  verifyBiometricIdentity,
} from '../../services/biometricService';
import {
  appendFeedbackEntry,
  type FeedbackEntry,
  type SecurityPreferences,
} from '../../services/profileService';
export { ManageProfileView as MyProfileSubView } from './ManageProfileView';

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

  const pinActive = Boolean(prefs.appPasscodeEnabled && prefs.appPasscodeHash);

  const handleDisablePin = () => {
    const nextPrefs: SecurityPreferences = {
      ...prefs,
      appPasscodeEnabled: false,
      appPasscodeHash: '',
    };
    onUpdatePrefs(nextPrefs);
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.removeItem('pinEnabled');
        window.localStorage.removeItem('pinHash');
      } catch {
        // Ignore storage errors
      }
    }
    setPinDraft('');
    setPinEditorOpen(false);
    onToast('PIN dinonaktifkan');
  };

  return (
    <div className="max-w-2xl mx-auto">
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
                  {pinActive ? t.profile.passcodeActive : t.profile.passcodeUnset}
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
                {pinActive && (
                  <button
                    type="button"
                    data-disable-pin-button="true"
                    onClick={handleDisablePin}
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
    <div className="max-w-2xl mx-auto">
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
    <div className="max-w-2xl mx-auto">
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
    <div className="max-w-2xl mx-auto">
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
    <div className="max-w-2xl mx-auto">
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
