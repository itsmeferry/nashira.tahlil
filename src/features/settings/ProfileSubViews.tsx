import { useState } from 'react';
import type { FormEvent } from 'react';
import type { ComponentType } from 'react';
import {
  Award,
  ChevronDown,
  ChevronRight,
  ExternalLink,
  Fingerprint,
  Heart,
  HelpCircle,
  KeyRound,
  Lock,
  Mail,
  MessageCircle,
  MessageSquare,
  Moon,
  Shield,
  ShieldCheck,
  Smartphone,
  UserRound,
} from 'lucide-react';
import { NASHIRA_APP_ID } from '../../../shared/domain/models';
import { Android17Switch } from '../../components/Android17Controls';
import { useAppStrings } from '../../data/i18n';
import type { AppLanguageCode } from '../../data/languages';
import {
  NASHIRA_FAQ_ITEMS,
  NASHIRA_PRIVACY_SECTIONS,
  ProfileHeaderPill,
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
const DEVELOPER_WHATSAPP_LOCAL = '081586632947';
const DEVELOPER_WHATSAPP_DISPLAY = '+62 815-8663-2947';
const DEVELOPER_WHATSAPP_INTL = '6281586632947';
const DEVELOPER_WHATSAPP_URL = `https://wa.me/${DEVELOPER_WHATSAPP_INTL}?text=Assalamu%27alaikum%20Admin%20NASHIRA%2C%20saya%20ingin%20bertanya%20atau%20melaporkan%20kendala%20aplikasi%20NASHIRA.`;
const REPO_FULL_NAME = 'itsmeferry/nashira.tahlil';
const REPO_ISSUES_URL = 'https://github.com/itsmeferry/nashira.tahlil/issues';

export interface ProfileSubHeaderProps {
  title: string;
  icon?: ComponentType<{ className?: string; strokeWidth?: number; 'aria-hidden'?: boolean }>;
  onBack?: () => void;
  backLabel?: string;
  rightSlot?: React.ReactNode;
  inModal?: boolean;
}

export function ProfileSubHeader({
  title,
  icon = UserRound,
  onBack,
  backLabel = 'Kembali',
  rightSlot,
  inModal = false,
}: ProfileSubHeaderProps) {
  return (
    <ProfileHeaderPill
      title={title}
      icon={icon}
      onBack={onBack}
      backLabel={backLabel}
      rightSlot={rightSlot}
      inModal={inModal}
    />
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
      <ProfileSubHeader title={t.profile.passwordSecurity} icon={Shield} onBack={onBack} backLabel={t.profile.backToProfile} />

      <div className="space-y-5 pt-1">
        <section>
          <h2 className="nashira-section-label">{t.profile.appProtection}</h2>
          <div className="nashira-group-card nashira-menu-group">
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
                className="px-4 pb-4 pt-2 space-y-2.5"
                style={{
                  backgroundColor: 'var(--nashira-surface-2)',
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
              <span className="nashira-status-pill nashira-status-pill--active">
                {t.profile.comingSoon}
              </span>
            </button>
          </div>
        </section>

        <section>
          <h2 className="nashira-section-label">{t.profile.accountDevices}</h2>
          <div className="nashira-group-card nashira-menu-group">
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
              <span className="nashira-status-pill nashira-status-pill--active">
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
      <ProfileSubHeader title={t.profile.faq} icon={HelpCircle} onBack={onBack} backLabel={t.profile.backToProfile} />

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
                  className="px-4 pb-4 pt-2 text-xs leading-relaxed"
                  style={{
                    backgroundColor: 'rgba(var(--nashira-surface-2-r), var(--nashira-surface-2-g), var(--nashira-surface-2-b), 0.55)',
                    color: 'var(--nashira-text-muted)',
                  }}
                >
                  <p className="pt-1">{item.answer}</p>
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
      <ProfileSubHeader title={t.profile.privacyPolicy} icon={ShieldCheck} onBack={onBack} backLabel={t.profile.backToProfile} />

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
          <div className="flex items-center justify-between gap-3 pt-1">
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

const DONATION_NOMINALS = ['Rp10rb', 'Rp25rb', 'Rp50rb'] as const;

export function HelpSupportSubView({
  language = 'ID',
  onBack,
  onToast,
}: {
  language?: AppLanguageCode;
  onBack: () => void;
  onToast?: (message: string) => void;
}) {
  const t = useAppStrings(language);
  const [selectedNominal, setSelectedNominal] = useState<string>('Rp25rb');
  const [donationFrequency, setDonationFrequency] = useState<'once' | 'monthly'>('once');
  const [paymentInactiveShown, setPaymentInactiveShown] = useState(false);
  const handleDonationClick = () => {
    // Penyedia pembayaran resmi belum terhubung: jangan pura-pura berhasil.
    setPaymentInactiveShown(true);
    onToast?.(t.profile.supportPaymentInactive);
  };
  const openExternalSupportLink = (event: React.MouseEvent<HTMLAnchorElement>, url: string) => {
    event.preventDefault();
    const nativeBack = (window as unknown as {
      NashiraAndroidBack?: { openExternalUrl?: (target: string) => boolean };
    }).NashiraAndroidBack;
    if (nativeBack?.openExternalUrl) {
      try {
        if (nativeBack.openExternalUrl(url)) {
          return;
        }
      } catch {
        // Fallback to window.open below
      }
    }
    const opened = window.open(url, '_blank', 'noopener,noreferrer');
    if (!opened) {
      window.location.href = url;
    }
  };
  return (
    <div className="max-w-2xl mx-auto">
      <ProfileSubHeader title={t.profile.helpSupport} icon={ExternalLink} onBack={onBack} backLabel={t.profile.backToProfile} />

      <div className="space-y-5 pt-1">
        <section>
          <h2 className="nashira-section-label">{t.profile.supportNashira}</h2>
          <div className="nashira-group-card p-4">
            <div className="text-[20px] font-extrabold">{t.profile.supportNashira}</div>
            <p className="text-xs leading-relaxed mt-1" style={{ color: 'var(--nashira-text-muted)' }}>
              {t.profile.supportNashiraSubtitle}
            </p>
            <div className="text-[12px] font-semibold mt-4 mb-2">{t.profile.supportNominalLabel}</div>
            <div className="flex gap-2" role="radiogroup" aria-label={t.profile.supportNominalLabel}>
              {[...DONATION_NOMINALS, t.profile.supportCustomNominal].map((nominal) => (
                <button
                  key={nominal}
                  type="button"
                  role="radio"
                  aria-checked={selectedNominal === nominal}
                  onClick={() => setSelectedNominal(nominal)}
                  className="flex-1 rounded-full py-2.5 text-[13px] cursor-pointer"
                  style={
                    selectedNominal === nominal
                      ? { background: 'var(--nashira-primary)', color: 'var(--nashira-on-primary)', fontWeight: 800 }
                      : { background: 'var(--nashira-surface-2)', color: 'var(--nashira-text)' }
                  }
                >
                  {nominal}
                </button>
              ))}
            </div>
            <div className="flex gap-2 mt-2" role="radiogroup" aria-label={t.profile.supportOnce}>
              {(
                [
                  { value: 'once', label: t.profile.supportOnce },
                  { value: 'monthly', label: t.profile.supportMonthly },
                ] as const
              ).map((option) => (
                <button
                  key={option.value}
                  type="button"
                  role="radio"
                  aria-checked={donationFrequency === option.value}
                  onClick={() => setDonationFrequency(option.value)}
                  className="flex-1 rounded-full py-2.5 text-[13px] cursor-pointer"
                  style={
                    donationFrequency === option.value
                      ? { background: 'var(--nashira-primary)', color: 'var(--nashira-on-primary)', fontWeight: 800 }
                      : { background: 'var(--nashira-surface-2)', color: 'var(--nashira-text)' }
                  }
                >
                  {option.label}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={handleDonationClick}
              className="w-full rounded-full py-3.5 mt-4 text-[14px] font-extrabold cursor-pointer"
              style={{ background: 'var(--nashira-primary)', color: 'var(--nashira-on-primary)' }}
            >
              {t.profile.supportViaQris}
            </button>
            <button
              type="button"
              onClick={handleDonationClick}
              className="w-full rounded-full py-3.5 mt-2 text-[14px] font-bold cursor-pointer"
              style={{ background: 'var(--nashira-surface-2)', color: 'var(--nashira-text)' }}
            >
              {t.profile.supportViaEwallet}
            </button>
            {paymentInactiveShown && (
              <p className="text-xs leading-relaxed mt-3" role="status" style={{ color: 'var(--nashira-primary)' }}>
                {t.profile.supportPaymentInactive}
              </p>
            )}
            <p className="text-[11px] leading-relaxed mt-3 text-center" style={{ color: 'var(--nashira-text-muted)' }}>
              {t.profile.supportPaymentNote}
            </p>
          </div>
        </section>

        <section>
          <h2 className="nashira-section-label">{t.profile.supportBenefits}</h2>
          <div className="nashira-group-card nashira-menu-group">
            <div className="nashira-row-item">
              <span className="nashira-icon-badge">
                <Award className="w-[18px] h-[18px]" />
              </span>
              <span className="flex-1 min-w-0">
                <span className="block text-[14px] font-medium">{t.profile.supportBadge}</span>
                <span className="block text-[11px] truncate" style={{ color: 'var(--nashira-text-muted)' }}>
                  {t.profile.supportBadgeSubtitle}
                </span>
              </span>
            </div>
            <div className="nashira-row-item">
              <span className="nashira-icon-badge">
                <Heart className="w-[18px] h-[18px]" />
              </span>
              <span className="flex-1 min-w-0">
                <span className="block text-[14px] font-medium">{t.profile.supportThanksPage}</span>
                <span className="block text-[11px] truncate" style={{ color: 'var(--nashira-text-muted)' }}>
                  {t.profile.supportThanksPageSubtitle}
                </span>
              </span>
            </div>
            <div className="nashira-row-item">
              <span className="nashira-icon-badge">
                <Moon className="w-[18px] h-[18px]" />
              </span>
              <span className="flex-1 min-w-0">
                <span className="block text-[14px] font-medium">{t.profile.supportFreeFeatures}</span>
                <span className="block text-[11px] truncate" style={{ color: 'var(--nashira-text-muted)' }}>
                  {t.profile.supportFreeFeaturesSubtitle}
                </span>
              </span>
            </div>
          </div>
        </section>

        <section>
          <h2 className="nashira-section-label">{t.profile.contactChannels}</h2>
          <div className="nashira-group-card nashira-menu-group">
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

            <a
              href={DEVELOPER_WHATSAPP_URL}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(event) => openExternalSupportLink(event, DEVELOPER_WHATSAPP_URL)}
              data-whatsapp-number={DEVELOPER_WHATSAPP_LOCAL}
              className="nashira-row-item cursor-pointer"
            >
              <span className="nashira-icon-badge">
                <MessageCircle className="w-[18px] h-[18px]" />
              </span>
              <span className="flex-1 min-w-0">
                <span className="block text-[14px] font-medium">{t.profile.whatsappSupport}</span>
                <span className="block text-[11px] truncate" style={{ color: 'var(--nashira-text-muted)' }}>
                  {t.profile.whatsappSupportSubtitle} · {DEVELOPER_WHATSAPP_DISPLAY}
                </span>
              </span>
              <ExternalLink className="nashira-profile-chevron" />
            </a>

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
            <div>
              <div className="font-bold mb-0.5">Kompas kiblat kurang akurat</div>
              <p style={{ color: 'var(--nashira-text-muted)' }}>
                Jauhkan perangkat dari casing magnetik, lalu gerakkan ponsel membentuk angka 8 untuk mengkalibrasi ulang sensor magnetometer.
              </p>
            </div>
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
      <ProfileSubHeader title={t.profile.feedback} icon={MessageSquare} onBack={onBack} backLabel={t.profile.backToProfile} />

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
