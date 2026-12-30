import { useEffect, useState } from 'react';
import {
  BatteryCharging,
  Bell,
  BellRing,
  CheckCircle2,
  Clock,
  MapPin,
  Play,
  Quote,
  ShieldAlert,
  Square,
  SunMoon,
  Vibrate,
  Volume2,
  X,
} from 'lucide-react';
import { useAppStrings } from '../data/i18n';
import type { AppLanguageCode } from '../data/languages';
import {
  getBatteryOptimizationStatus,
  isNativeNotificationCapable,
  openExactAlarmSettings,
  requestIgnoreBatteryOptimization,
  resolveOptimalWiridTimes,
  type BatteryOptimizationStatus,
  type BrowserNotificationPermission,
} from '../services/prayerNotificationService';
import {
  ADZAN_TONE_OPTIONS,
  PRAYER_ORDER,
  SUNNAH_PRAYER_LABELS,
  SUNNAH_PRAYER_ORDER,
  type AdzanToneId,
  type ComputedPrayerSchedule,
  type PrayerKey,
  type PrayerReminderSettings,
  type RegionSelection,
  type SunnahPrayerKey,
} from '../services/prayerTimesService';

interface ReminderCopy {
  changeRegion: string;
  previewSound: string;
  stopPreview: string;
  masterTitle: string;
  masterActiveDesc: string;
  masterPausedDesc: string;
  pushGrantedTitle: string;
  pushDeniedTitle: string;
  pushNeedTitle: string;
  pushGrantedDesc: string;
  pushDeniedDesc: string;
  pushNeedDesc: string;
  pwaBestEffortNote: string;
  allowBtn: string;
  testPushBtn: string;
  testOk: string;
  testDenied: string;
  testInApp: string;
  atPrefix: string;
  leadHeading: string;
  leadOnTime: string;
  lead5m: string;
  lead10m: string;
  adzanTitle: string;
  adzanDesc: string;
  playingPrefix: string;
  stdSoundLabel: string;
  vibrateLabel: string;
  kemenagFootnote: string;
  modalTitle: string;
  modalSubtitle: string;
  closeLabel: string;
}

const REMINDER_COPY_BASE_ID: ReminderCopy = {
  changeRegion: 'Ubah',
  previewSound: 'Pratinjau Suara',
  stopPreview: 'Hentikan',
  masterTitle: 'Pengingat Sholat Utama',
  masterActiveDesc: 'Aktif mengikuti jadwal sholat wilayah setempat',
  masterPausedDesc: 'Seluruh pengingat sholat dijeda sementara',
  pushGrantedTitle: 'Push Notifikasi HP Aktif',
  pushDeniedTitle: 'Izin Notifikasi HP Diblokir',
  pushNeedTitle: 'Izin Notifikasi HP Diperlukan',
  pushGrantedDesc: 'Adzan & pengingat siap muncul di bilah notifikasi HP',
  pushDeniedDesc: 'Buka Pengaturan HP > Aplikasi > NASHIRA > Izinkan Notifikasi',
  pushNeedDesc: 'Ketuk Izinkan agar adzan & jadwal muncul di notifikasi HP',
  pwaBestEffortNote:
    'Di versi web/PWA pengingat adzan bersifat best-effort: browser bisa menghentikan pengingat saat aplikasi ditutup lama. Untuk adzan yang terus berjalan tanpa membuka aplikasi, gunakan APK Android.',
  allowBtn: 'Izinkan',
  testPushBtn: 'Tes Push',
  testOk: 'Notifikasi push & audio adzan terkirim ke perangkat.',
  testDenied: 'Izin notifikasi HP masih diblokir sistem — audio diputar di aplikasi.',
  testInApp: 'Audio & banner pengingat aktif di aplikasi.',
  atPrefix: 'Pukul',
  leadHeading: 'Waktu Pengingat',
  leadOnTime: 'Tepat Waktu',
  lead5m: '5 Mnt Sebelum',
  lead10m: '10 Mnt Sebelum',
  adzanTitle: 'Suara Adzan',
  adzanDesc: 'Kumandang adzan otomatis saat masuk waktu sholat',
  playingPrefix: 'Memutar',
  stdSoundLabel: 'Bunyi Pengingat Standar',
  vibrateLabel: 'Getar Perangkat',
  kemenagFootnote:
    'Perhitungan jadwal luring standar Kementerian Agama RI (Subuh 20°, Isya 18°, Ashar Syafi’i, ihtiyati +2 menit) dengan sinkronisasi otomatis setiap pergantian hari.',
  modalTitle: 'Pengingat & Notifikasi Sholat',
  modalSubtitle: 'Atur waktu pengingat, wirid pagi-sore, suara adzan, dan jadwal 5 waktu.',
  closeLabel: 'Tutup pengaturan pengingat sholat',
};

const REMINDER_COPY_OVERRIDES: Partial<Record<AppLanguageCode, Partial<ReminderCopy>>> = {
  EN: {
    changeRegion: 'Change',
    previewSound: 'Preview Audio',
    stopPreview: 'Stop',
    masterTitle: 'Master Prayer Reminder',
    masterActiveDesc: 'Active following local prayer schedule',
    masterPausedDesc: 'All prayer reminders are temporarily paused',
    pushGrantedTitle: 'Phone Push Notifications Active',
    pushDeniedTitle: 'Phone Notification Permission Blocked',
    pushNeedTitle: 'Notification Permission Required',
    pushGrantedDesc: 'Adzan & reminders are ready on your phone notification bar',
    pushDeniedDesc: 'Open Phone Settings > Apps > NASHIRA > Allow Notifications',
    pushNeedDesc: 'Tap Allow so adzan & prayer times appear in phone notifications',
    pwaBestEffortNote:
      'In the web/PWA version adzan reminders are best-effort: the browser may stop reminders while the app stays closed. For adzan that keeps running without opening the app, use the Android APK.',
    allowBtn: 'Allow',
    testPushBtn: 'Test Push',
    testOk: 'Push notification & adzan audio sent to your device.',
    testDenied: 'System notifications are blocked — audio played inside the app.',
    testInApp: 'In-app reminder alert & audio active.',
    atPrefix: 'At',
    leadHeading: 'Reminder Timing',
    leadOnTime: 'On Time',
    lead5m: '5 Min Before',
    lead10m: '10 Min Before',
    adzanTitle: 'Adzan Audio',
    adzanDesc: 'Automatic adzan call when prayer time arrives',
    playingPrefix: 'Playing',
    stdSoundLabel: 'Standard Alert Chime',
    vibrateLabel: 'Device Vibration',
    kemenagFootnote:
      'Offline Kemenag RI calculation (Fajr 20°, Isha 18°, Shafi’i Asr, +2m caution) synced daily.',
    modalTitle: 'Prayer Reminders & Notifications',
    modalSubtitle: 'Configure reminder timing, wirid alerts, adzan audio, and 5 daily prayers.',
    closeLabel: 'Close prayer reminder settings',
  },
  MS: {
    changeRegion: 'Tukar',
    previewSound: 'Pratonton Bunyi',
    stopPreview: 'Henti',
    masterTitle: 'Peringatan Solat Utama',
    masterActiveDesc: 'Aktif mengikut jadual solat kawasan setempat',
    masterPausedDesc: 'Semua peringatan solat dijeda sementara',
    pushGrantedTitle: 'Notifikasi Push Telefon Aktif',
    pushDeniedTitle: 'Kebenaran Notifikasi Disekat',
    pushNeedTitle: 'Kebenaran Notifikasi Diperlukan',
    allowBtn: 'Benarkan',
    testPushBtn: 'Uji Push',
    atPrefix: 'Pukul',
    leadHeading: 'Masa Peringatan',
    leadOnTime: 'Tepat Waktu',
    lead5m: '5 Mnt Sebelum',
    lead10m: '10 Mnt Sebelum',
    adzanTitle: 'Suara Azan',
    adzanDesc: 'Laungan azan automatik apabila masuk waktu solat',
    playingPrefix: 'Memainkan',
    stdSoundLabel: 'Bunyi Peringatan Biasa',
    vibrateLabel: 'Getar Peranti',
    modalTitle: 'Peringatan & Notifikasi Solat',
    modalSubtitle: 'Tetapkan masa peringatan, wirid pagi-petang, suara azan, dan jadual 5 waktu.',
  },
  JV: {
    changeRegion: 'Ganti',
    previewSound: 'Jajal Swara',
    stopPreview: 'Mandheg',
    masterTitle: 'Pangeling Sholat Utama',
    masterActiveDesc: 'Aktif miturut jadwal sholat dhaerah kene',
    masterPausedDesc: 'Kabeh pangeling sholat dilerenake sawetara',
    allowBtn: 'Idini',
    testPushBtn: 'Tes Push',
    atPrefix: 'Jam',
    leadHeading: 'Wektu Pangeling',
    leadOnTime: 'Pas Wektune',
    lead5m: '5 Mnt Sadurunge',
    lead10m: '10 Mnt Sadurunge',
    adzanTitle: 'Swara Adzan',
    adzanDesc: 'Swara adzan otomatis nalika mlebu wektu sholat',
    playingPrefix: 'Muter',
    stdSoundLabel: 'Swara Pangeling Standar',
    vibrateLabel: 'Geter Piranti',
    modalTitle: 'Pangeling & Notifikasi Sholat',
  },
  SU: {
    changeRegion: 'Robah',
    previewSound: 'Coba Sora',
    stopPreview: 'Eureun',
    masterTitle: 'Pangeling Sholat Utama',
    masterActiveDesc: 'Aktif nuturkeun jadwal sholat wewengkon satempat',
    allowBtn: 'Idinan',
    testPushBtn: 'Tes Push',
    atPrefix: 'Tabuh',
    leadHeading: 'Waktos Pangeling',
    leadOnTime: 'Pas Waktosna',
    lead5m: '5 Mnt Sateuacan',
    lead10m: '10 Mnt Sateuacan',
    adzanTitle: 'Sora Adzan',
    stdSoundLabel: 'Sora Pangeling Standar',
    vibrateLabel: 'Getar Alat',
    modalTitle: 'Pangeling & Notifikasi Sholat',
  },
  MA: {
    changeRegion: 'Oba',
    previewSound: 'Coba Sowara',
    stopPreview: 'Ambu',
    masterTitle: 'Pangèngèt Bhâjâng Otama',
    allowBtn: 'Edhini',
    atPrefix: 'Pokol',
    leadHeading: 'Bâkto Pangèngèt',
    leadOnTime: 'Pas Bâktona',
    lead5m: '5 Mnt Sabellunna',
    lead10m: '10 Mnt Sabellunna',
    adzanTitle: 'Sowara Adzan',
    vibrateLabel: 'Geter HP',
  },
  MI: {
    changeRegion: 'Ganti',
    previewSound: 'Cubo Suaro',
    stopPreview: 'Baranti',
    masterTitle: 'Pangingek Sholat Utamo',
    allowBtn: 'Izinkan',
    atPrefix: 'Pukua',
    leadHeading: 'Wakatu Pangingek',
    leadOnTime: 'Tapek Wakatu',
    lead5m: '5 Mnt Sabalun',
    lead10m: '10 Mnt Sabalun',
    adzanTitle: 'Suaro Adzan',
    vibrateLabel: 'Gata HP',
  },
  BJ: {
    changeRegion: 'Ganti',
    previewSound: 'Cubai Suara',
    stopPreview: 'Ampih',
    masterTitle: 'Pangigat Sambahyang Utama',
    allowBtn: 'Barii Ijin',
    atPrefix: 'Pukul',
    leadHeading: 'Waktu Pangigat',
    leadOnTime: 'Pas Waktunya',
    lead5m: '5 Mnt Sabalum',
    lead10m: '10 Mnt Sabalum',
    adzanTitle: 'Suara Adzan',
    vibrateLabel: 'Gatar HP',
  },
  BA: {
    changeRegion: 'Gentos',
    previewSound: 'Cobi Suara',
    stopPreview: 'Reren',
    masterTitle: 'Pangeling Sholat Utama',
    allowBtn: 'Lugra',
    atPrefix: 'Pukul',
    leadHeading: 'Galah Pangeling',
    leadOnTime: 'Pas Galahne',
    lead5m: '5 Mnt Sadurung',
    lead10m: '10 Mnt Sadurung',
    adzanTitle: 'Suara Adzan',
    vibrateLabel: 'Geter HP',
  },
  BT: {
    changeRegion: 'Ganti',
    previewSound: 'Uji Soara',
    stopPreview: 'So',
    masterTitle: 'Paingot Tangiang Utama',
    allowBtn: 'Loas',
    atPrefix: 'Pukul',
    leadHeading: 'Tikki Paingot',
    leadOnTime: 'Tikkos Tikki',
    lead5m: '5 Mnt Andorang',
    lead10m: '10 Mnt Andorang',
    adzanTitle: 'Soara Adzan',
    vibrateLabel: 'Geter HP',
  },
  SA: {
    changeRegion: 'Ganti',
    previewSound: 'Coba Suare',
    stopPreview: 'Brenti',
    masterTitle: 'Penginget Sholat Utame',
    allowBtn: 'Izinkang',
    atPrefix: 'Pukul',
    leadHeading: 'Waktu Penginget',
    leadOnTime: 'Tepat Waktu',
    lead5m: '5 Mnt Sebelun',
    lead10m: '10 Mnt Sebelun',
    adzanTitle: 'Suare Adzan',
    vibrateLabel: 'Geter HP',
  },
  BU: {
    changeRegion: 'Palle’',
    previewSound: 'Cubai Sadda',
    stopPreview: 'Pappesau',
    masterTitle: 'Pappainge’ Sempajang Utama',
    allowBtn: 'Elori',
    atPrefix: 'Tettem',
    leadHeading: 'Wettu Pappainge’',
    leadOnTime: 'Pas Wettunna',
    lead5m: '5 Mnt Riyolo',
    lead10m: '10 Mnt Riyolo',
    adzanTitle: 'Sadda Azan',
    vibrateLabel: 'Gattara’ HP',
  },
};

function getReminderCopy(language: AppLanguageCode): ReminderCopy {
  const over = REMINDER_COPY_OVERRIDES[language];
  return over ? { ...REMINDER_COPY_BASE_ID, ...over } : REMINDER_COPY_BASE_ID;
}

interface PrayerReminderPanelProps {
  language?: AppLanguageCode;
  regionSelection: RegionSelection;
  schedule: ComputedPrayerSchedule;
  settings: PrayerReminderSettings;
  adzanPreviewing: boolean;
  notificationPermission?: BrowserNotificationPermission;
  onRequestNotificationPermission?: () => Promise<BrowserNotificationPermission>;
  onTestPushNotification?: () => Promise<{ perm: BrowserNotificationPermission; delivered: boolean; channel: string }>;
  onUpdateSettings: (next: PrayerReminderSettings) => void;
  onToggleAdzanPreview: (tone?: AdzanToneId) => void;
  onOpenRegionPicker?: () => void;
}

function MaterialSwitch({ checked }: { checked: boolean }) {
  return (
    <span
      className="relative inline-flex h-7 w-12 shrink-0 items-center rounded-full border transition-colors duration-200"
      style={{
        backgroundColor: checked
          ? 'var(--nashira-primary)'
          : 'var(--nashira-surface-high)',
        borderColor: checked
          ? 'var(--nashira-primary)'
          : 'var(--nashira-outline)',
      }}
    >
      <span
        className="inline-block h-5 w-5 rounded-full transition-transform duration-200"
        style={{
          transform: checked ? 'translateX(22px)' : 'translateX(3px)',
          backgroundColor: checked
            ? 'var(--nashira-on-primary)'
            : 'var(--nashira-text-muted)',
        }}
      />
    </span>
  );
}

export function PrayerReminderPanel({
  language = 'ID',
  regionSelection,
  schedule,
  settings,
  adzanPreviewing,
  notificationPermission = 'default',
  onRequestNotificationPermission,
  onTestPushNotification,
  onUpdateSettings,
  onToggleAdzanPreview,
  onOpenRegionPicker,
}: PrayerReminderPanelProps) {
  const t = useAppStrings(language);
  const copy = getReminderCopy(language);
  const [testFeedback, setTestFeedback] = useState<string | null>(null);

  const prayerLabels: Record<PrayerKey, string> = {
    subuh: t.beranda.prayerSubuh,
    dzuhur: t.beranda.prayerDzuhur,
    ashar: t.beranda.prayerAshar,
    maghrib: t.beranda.prayerMaghrib,
    isya: t.beranda.prayerIsya,
  };

  const togglePrayer = (key: PrayerKey) => {
    onUpdateSettings({
      ...settings,
      enabled: {
        ...settings.enabled,
        [key]: !settings.enabled[key],
      },
    });
  };

  const toggleSunnahPrayer = (key: SunnahPrayerKey) => {
    const prevSunnah = settings.sunnahEnabled ?? { tahajud: true, dhuha: true };
    onUpdateSettings({
      ...settings,
      sunnahEnabled: {
        ...prevSunnah,
        [key]: !prevSunnah[key],
      },
    });
  };

  const isEn = language === 'EN';
  const sunnahMeta: Record<SunnahPrayerKey, { title: string; subtitlePrefix: string }> = {
    tahajud: {
      title: SUNNAH_PRAYER_LABELS.tahajud,
      subtitlePrefix: isEn ? 'Last third of the night' : 'Sepertiga malam akhir',
    },
    dhuha: {
      title: SUNNAH_PRAYER_LABELS.dhuha,
      subtitlePrefix: isEn ? 'Morning until before Dhuhr' : 'Pagi sebelum Dzuhur',
    },
  };

  const leadOptions = [
    { val: 0 as const, label: copy.leadOnTime },
    { val: 5 as const, label: copy.lead5m },
    { val: 10 as const, label: copy.lead10m },
  ];
  const activeLeadIdx = leadOptions.findIndex((o) => o.val === settings.leadMinutes);
  const prePrayer10mEnabled = settings.prePrayer10mEnabled ?? true;
  const wiridReminderEnabled = settings.wiridReminderEnabled ?? true;
  const dailyInsightEnabled = settings.dailyInsightEnabled ?? true;
  const wiridTimes = resolveOptimalWiridTimes(schedule);

  return (
    <div className="space-y-4">
      {/* 1. Compact Functional Header Card */}
      <div
        className="rounded-3xl border p-4 space-y-3"
        style={{
          backgroundColor: 'var(--nashira-surface-container)',
          borderColor: 'var(--nashira-outline)',
        }}
      >
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div
              className="w-10 h-10 rounded-2xl flex items-center justify-center shrink-0"
              style={{
                backgroundColor: 'var(--nashira-primary-container)',
                color: 'var(--nashira-on-primary-container)',
              }}
            >
              <MapPin className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="text-sm font-bold truncate">
                {regionSelection.region.name} · {regionSelection.region.timezone}
              </div>
              <div className="text-xs truncate" style={{ color: 'var(--nashira-text-muted)' }}>
                {regionSelection.region.province}
                {onOpenRegionPicker && (
                  <>
                    {' · '}
                    <button
                      type="button"
                      onClick={onOpenRegionPicker}
                      className="font-semibold underline cursor-pointer"
                      style={{ color: 'var(--nashira-primary)' }}
                    >
                      {copy.changeRegion}
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onToggleAdzanPreview()}
            className="min-h-[36px] px-3 py-1.5 rounded-full border text-xs font-semibold flex items-center gap-1.5 cursor-pointer shrink-0 transition-colors"
            style={{
              backgroundColor: adzanPreviewing
                ? 'var(--nashira-primary)'
                : 'var(--nashira-surface)',
              borderColor: adzanPreviewing
                ? 'var(--nashira-primary)'
                : 'var(--nashira-outline)',
              color: adzanPreviewing
                ? 'var(--nashira-on-primary)'
                : 'var(--nashira-text)',
            }}
          >
            {adzanPreviewing ? (
              <Square className="w-3.5 h-3.5 fill-current" />
            ) : (
              <Play className="w-3.5 h-3.5 fill-current" />
            )}
            <span>{adzanPreviewing ? copy.stopPreview : copy.previewSound}</span>
          </button>
        </div>

        {/* Master Prayer Reminder Switch */}
        <button
          type="button"
          role="switch"
          aria-checked={settings.masterEnabled}
          onClick={() =>
            onUpdateSettings({
              ...settings,
              masterEnabled: !settings.masterEnabled,
            })
          }
          className="w-full rounded-2xl border px-4 py-3 flex items-center justify-between gap-3 text-left cursor-pointer transition-colors"
          style={{
            backgroundColor: 'var(--nashira-surface)',
            borderColor: settings.masterEnabled
              ? 'var(--nashira-primary)'
              : 'var(--nashira-outline)',
          }}
        >
          <div className="min-w-0">
            <div className="text-sm font-semibold">{copy.masterTitle}</div>
            <div className="text-xs" style={{ color: 'var(--nashira-text-muted)' }}>
              {settings.masterEnabled ? copy.masterActiveDesc : copy.masterPausedDesc}
            </div>
          </div>
          <MaterialSwitch checked={settings.masterEnabled} />
        </button>

        {/* Compact Phone Push Notification Access & Live Test Bar */}
        <div
          className="rounded-2xl border px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2"
          style={{
            backgroundColor: 'var(--nashira-surface)',
            borderColor:
              notificationPermission === 'granted'
                ? 'rgba(var(--nashira-primary-r), var(--nashira-primary-g), var(--nashira-primary-b), 0.45)'
                : 'var(--nashira-outline)',
          }}
        >
          <div className="flex items-center gap-2 min-w-0">
            {notificationPermission === 'granted' ? (
              <CheckCircle2 className="w-4 h-4 shrink-0" style={{ color: 'var(--nashira-primary)' }} />
            ) : (
              <ShieldAlert className="w-4 h-4 shrink-0" style={{ color: 'var(--nashira-primary)' }} />
            )}
            <div className="min-w-0">
              <div className="text-xs font-bold truncate">
                {notificationPermission === 'granted'
                  ? copy.pushGrantedTitle
                  : notificationPermission === 'denied'
                    ? copy.pushDeniedTitle
                    : copy.pushNeedTitle}
              </div>
              <div className="text-[11px] truncate" style={{ color: 'var(--nashira-text-muted)' }}>
                {notificationPermission === 'granted'
                  ? copy.pushGrantedDesc
                  : notificationPermission === 'denied'
                    ? copy.pushDeniedDesc
                    : copy.pushNeedDesc}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {notificationPermission !== 'granted' && onRequestNotificationPermission && (
              <button
                type="button"
                onClick={() => {
                  void onRequestNotificationPermission();
                }}
                className="min-h-[34px] px-3 py-1 rounded-full text-xs font-semibold cursor-pointer nashira-tap"
                style={{
                  backgroundColor: 'var(--nashira-primary)',
                  color: 'var(--nashira-on-primary)',
                }}
              >
                {copy.allowBtn}
              </button>
            )}
            {onTestPushNotification && (
              <button
                type="button"
                onClick={async () => {
                  const res = await onTestPushNotification();
                  setTestFeedback(
                    res.delivered
                      ? copy.testOk
                      : res.perm === 'denied'
                        ? copy.testDenied
                        : copy.testInApp
                  );
                }}
                className="min-h-[34px] px-3 py-1 rounded-full border text-xs font-semibold flex items-center gap-1 cursor-pointer nashira-tap"
                style={{
                  backgroundColor: 'var(--nashira-surface-container)',
                  borderColor: 'var(--nashira-outline)',
                  color: 'var(--nashira-text)',
                }}
              >
                <BellRing className="w-3.5 h-3.5" style={{ color: 'var(--nashira-primary)' }} />
                <span>{copy.testPushBtn}</span>
              </button>
            )}
          </div>
          {!isNativeNotificationCapable() && (
            <p className="w-full text-[11px] leading-snug" style={{ color: 'var(--nashira-text-muted)' }}>
              {copy.pwaBestEffortNote}
            </p>
          )}
          {testFeedback && (
            <p className="w-full text-[11px] font-medium pt-0.5" style={{ color: 'var(--nashira-primary)' }}>
              {testFeedback}
            </p>
          )}
        </div>
      </div>

      {/* 2. Per-Prayer Switch List (Sholat Wajib) */}
      <div
        className="rounded-3xl border divide-y overflow-hidden transition-opacity"
        style={{
          backgroundColor: 'var(--nashira-surface)',
          borderColor: 'var(--nashira-outline)',
          opacity: settings.masterEnabled ? 1 : 0.55,
        }}
      >
        <div
          className="px-4 py-2.5 flex items-center justify-between"
          style={{
            backgroundColor: 'var(--nashira-surface-container)',
            borderColor: 'var(--nashira-outline)',
          }}
        >
          <span
            className="text-xs font-bold tracking-wide"
            style={{ color: 'var(--nashira-primary)' }}
          >
            {isEn ? 'Mandatory Prayers' : 'Sholat Wajib'}
          </span>
        </div>
        {PRAYER_ORDER.map((key) => {
          const slot = schedule.slots.find((s) => s.key === key);
          const active = settings.enabled[key];
          return (
            <button
              key={key}
              type="button"
              role="switch"
              aria-checked={active}
              disabled={!settings.masterEnabled}
              onClick={() => togglePrayer(key)}
              className="w-full px-4 py-3 flex items-center justify-between gap-3 text-left cursor-pointer disabled:cursor-not-allowed"
              style={{ borderColor: 'var(--nashira-outline)' }}
            >
              <div>
                <div className="text-sm font-semibold">{prayerLabels[key]}</div>
                <div className="text-xs tabular-nums" style={{ color: 'var(--nashira-text-muted)' }}>
                  {copy.atPrefix} {slot?.timeFormatted ?? '--:--'} {regionSelection.region.timezone}
                </div>
              </div>
              <MaterialSwitch checked={active && settings.masterEnabled} />
            </button>
          );
        })}
      </div>

      {/* 2A. Sholat Sunnah Switch List */}
      <div
        className="rounded-3xl border divide-y overflow-hidden transition-opacity"
        style={{
          backgroundColor: 'var(--nashira-surface)',
          borderColor: 'var(--nashira-outline)',
          opacity: settings.masterEnabled ? 1 : 0.55,
        }}
      >
        <div
          className="px-4 py-2.5 flex items-center justify-between"
          style={{
            backgroundColor: 'var(--nashira-surface-container)',
            borderColor: 'var(--nashira-outline)',
          }}
        >
          <span
            className="text-xs font-bold tracking-wide"
            style={{ color: 'var(--nashira-primary)' }}
          >
            {isEn ? 'Sunnah Prayers' : 'Sholat Sunnah'}
          </span>
        </div>
        {SUNNAH_PRAYER_ORDER.map((key) => {
          const slot = schedule.sunnahSlots.find((s) => s.key === key);
          const active = settings.sunnahEnabled?.[key] ?? true;
          return (
            <button
              key={key}
              type="button"
              role="switch"
              aria-checked={active}
              disabled={!settings.masterEnabled}
              onClick={() => toggleSunnahPrayer(key)}
              className="w-full px-4 py-3 flex items-center justify-between gap-3 text-left cursor-pointer disabled:cursor-not-allowed"
              style={{ borderColor: 'var(--nashira-outline)' }}
            >
              <div className="min-w-0">
                <div className="text-sm font-semibold">{sunnahMeta[key].title}</div>
                <div className="text-xs tabular-nums" style={{ color: 'var(--nashira-text-muted)' }}>
                  {copy.atPrefix} {slot?.timeFormatted ?? '--:--'} – {slot?.endTimeFormatted ?? '--:--'}{' '}
                  {regionSelection.region.timezone} · {sunnahMeta[key].subtitlePrefix}
                </div>
              </div>
              <MaterialSwitch checked={active && settings.masterEnabled} />
            </button>
          );
        })}
      </div>

      {/* 2B. Routine Reminders: 10-Min Pre-Prayer & Daily Wirid Pagi-Sore */}
      <div
        className="rounded-3xl border divide-y overflow-hidden transition-opacity"
        style={{
          backgroundColor: 'var(--nashira-surface)',
          borderColor: 'var(--nashira-outline)',
          opacity: settings.masterEnabled ? 1 : 0.55,
        }}
      >
        <button
          type="button"
          role="switch"
          aria-checked={prePrayer10mEnabled}
          disabled={!settings.masterEnabled}
          onClick={() =>
            onUpdateSettings({
              ...settings,
              prePrayer10mEnabled: !prePrayer10mEnabled,
            })
          }
          className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-left cursor-pointer disabled:cursor-not-allowed"
          style={{ borderColor: 'var(--nashira-outline)' }}
        >
          <div className="flex items-start gap-3 min-w-0">
            <div
              className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0 mt-0.5"
              style={{
                backgroundColor: 'var(--nashira-primary-container)',
                color: 'var(--nashira-on-primary-container)',
              }}
            >
              <Clock className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <div className="text-sm font-semibold leading-snug">{t.settings.prePrayer10mTitle}</div>
              <div className="text-xs leading-snug mt-0.5" style={{ color: 'var(--nashira-text-muted)' }}>
                {t.settings.prePrayer10mDesc}
              </div>
            </div>
          </div>
          <MaterialSwitch checked={prePrayer10mEnabled && settings.masterEnabled} />
        </button>

        <button
          type="button"
          role="switch"
          aria-checked={wiridReminderEnabled}
          disabled={!settings.masterEnabled}
          onClick={() =>
            onUpdateSettings({
              ...settings,
              wiridReminderEnabled: !wiridReminderEnabled,
            })
          }
          className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-left cursor-pointer disabled:cursor-not-allowed"
          style={{ borderColor: 'var(--nashira-outline)' }}
        >
          <div className="flex items-start gap-3 min-w-0">
            <div
              className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0 mt-0.5"
              style={{
                backgroundColor: 'var(--nashira-secondary-container)',
                color: 'var(--nashira-on-secondary-container)',
              }}
            >
              <SunMoon className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <div className="text-sm font-semibold leading-snug">{t.settings.wiridReminderTitle}</div>
              <div className="text-xs leading-snug mt-0.5" style={{ color: 'var(--nashira-text-muted)' }}>
                {t.settings.wiridReminderDesc}
              </div>
              <div className="text-[11px] font-medium mt-1" style={{ color: 'var(--nashira-primary)' }}>
                {isEn
                  ? `Active today: Morning ${wiridTimes.pagiFormatted} · Evening ${wiridTimes.soreFormatted} ${regionSelection.region.timezone}`
                  : `Jadwal aktif hari ini: Pagi ${wiridTimes.pagiFormatted} · Sore ${wiridTimes.soreFormatted} ${regionSelection.region.timezone}`}
              </div>
            </div>
          </div>
          <MaterialSwitch checked={wiridReminderEnabled && settings.masterEnabled} />
        </button>

        <button
          type="button"
          role="switch"
          data-daily-insight-notif-toggle="true"
          aria-checked={dailyInsightEnabled}
          disabled={!settings.masterEnabled}
          onClick={() =>
            onUpdateSettings({
              ...settings,
              dailyInsightEnabled: !dailyInsightEnabled,
            })
          }
          className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-left cursor-pointer disabled:cursor-not-allowed"
          style={{ borderColor: 'var(--nashira-outline)' }}
        >
          <div className="flex items-start gap-3 min-w-0">
            <div
              className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0 mt-0.5"
              style={{
                backgroundColor: 'var(--nashira-primary-container)',
                color: 'var(--nashira-on-primary-container)',
              }}
            >
              <Quote className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <div className="text-sm font-semibold leading-snug">
                {isEn ? 'Nashira Daily · Islamic Insight' : 'Nashira Daily · Insight Islami Harian'}
              </div>
              <div className="text-xs leading-snug mt-0.5" style={{ color: 'var(--nashira-text-muted)' }}>
                {isEn
                  ? 'Receive the day’s full quote pushed to your phone every morning at 07:00 (muted in Quiet Mode).'
                  : 'Terima notifikasi kutipan hari tersebut setiap pagi pukul 07:00 (patuh Mode Tenang).'}
              </div>
              <div className="text-[11px] font-medium mt-1" style={{ color: 'var(--nashira-primary)' }}>
                {isEn
                  ? `Daily schedule: 07:00 ${regionSelection.region.timezone}`
                  : `Jadwal aktif: 07:00 ${regionSelection.region.timezone}`}
              </div>
            </div>
          </div>
          <MaterialSwitch checked={dailyInsightEnabled && settings.masterEnabled} />
        </button>
      </div>

      {/* 3. Horizontal 3-Column Segmented Pill for Reminder Lead Time */}
      <div
        className="rounded-3xl border p-4 space-y-3"
        style={{
          backgroundColor: 'var(--nashira-surface)',
          borderColor: 'var(--nashira-outline)',
        }}
      >
        <div className="text-xs font-semibold tracking-wide" style={{ color: 'var(--nashira-text-muted)' }}>
          {copy.leadHeading}
        </div>
        <div
          className="relative grid grid-cols-3 rounded-full p-1 border overflow-hidden"
          style={{
            backgroundColor: 'var(--nashira-surface-container)',
            borderColor: 'var(--nashira-outline)',
          }}
        >
          <div
            aria-hidden="true"
            className="absolute top-1 bottom-1 rounded-full transition-all duration-200 ease-out"
            style={{
              left: '4px',
              width: 'calc((100% - 8px) / 3)',
              transform: `translateX(${Math.max(0, activeLeadIdx) * 100}%)`,
              backgroundColor: 'var(--nashira-primary)',
            }}
          />
          {leadOptions.map((opt) => {
            const selected = settings.leadMinutes === opt.val;
            return (
              <button
                key={opt.val}
                type="button"
                onClick={() => onUpdateSettings({ ...settings, leadMinutes: opt.val })}
                className="relative z-10 min-h-[38px] px-2 py-1.5 rounded-full text-[11px] sm:text-xs font-semibold cursor-pointer text-center transition-colors duration-200 truncate"
                style={{
                  color: selected ? 'var(--nashira-on-primary)' : 'var(--nashira-text)',
                }}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* 4. Audio Priority */}
      <div
        className="rounded-3xl border p-4 space-y-3.5"
        style={{
          backgroundColor: 'var(--nashira-surface)',
          borderColor: 'var(--nashira-outline)',
        }}
      >
        <div className="space-y-2.5">
          <button
            type="button"
            role="switch"
            aria-checked={settings.adzanEnabled}
            onClick={() =>
              onUpdateSettings({
                ...settings,
                adzanEnabled: !settings.adzanEnabled,
              })
            }
            className="w-full rounded-2xl border px-3.5 py-3 flex items-center justify-between gap-3 text-left cursor-pointer transition-colors"
            style={{
              backgroundColor: settings.adzanEnabled
                ? 'var(--nashira-primary-container)'
                : 'var(--nashira-surface-container)',
              borderColor: settings.adzanEnabled
                ? 'var(--nashira-primary)'
                : 'var(--nashira-outline)',
              color: settings.adzanEnabled
                ? 'var(--nashira-on-primary-container)'
                : 'var(--nashira-text)',
            }}
          >
            <div className="flex items-center gap-3 min-w-0">
              <div
                className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
                style={{
                  backgroundColor: settings.adzanEnabled
                    ? 'var(--nashira-primary)'
                    : 'var(--nashira-surface)',
                  color: settings.adzanEnabled
                    ? 'var(--nashira-on-primary)'
                    : 'var(--nashira-text-muted)',
                }}
              >
                <Volume2 className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <div className="text-sm font-bold">{copy.adzanTitle}</div>
                <div className="text-[11px] opacity-85 truncate">
                  {copy.adzanDesc}
                </div>
              </div>
            </div>
            <MaterialSwitch checked={settings.adzanEnabled} />
          </button>

          {settings.adzanEnabled && (
            <div className="space-y-2">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                {ADZAN_TONE_OPTIONS.map((tone) => {
                  const selected = settings.adzanTone === tone.id;
                  return (
                    <button
                      key={tone.id}
                      type="button"
                      onClick={() => {
                        onUpdateSettings({ ...settings, adzanTone: tone.id });
                        onToggleAdzanPreview(tone.id);
                      }}
                      className="rounded-2xl border px-3 py-2.5 text-left cursor-pointer transition-colors nashira-tap"
                      style={{
                        backgroundColor: selected
                          ? 'var(--nashira-primary-container)'
                          : 'var(--nashira-surface-container)',
                        borderColor: selected
                          ? 'var(--nashira-primary)'
                          : 'var(--nashira-outline)',
                        color: selected
                          ? 'var(--nashira-on-primary-container)'
                          : 'var(--nashira-text)',
                      }}
                    >
                      <div className="text-xs font-bold truncate">{tone.label}</div>
                      <div className="text-[10px] opacity-80 truncate">{tone.muadzin}</div>
                    </button>
                  );
                })}
              </div>
              {adzanPreviewing && (
                <div
                  className="text-[11px] font-semibold px-3 py-1.5 rounded-full inline-flex items-center gap-2"
                  style={{
                    backgroundColor: 'var(--nashira-primary-container)',
                    color: 'var(--nashira-on-primary-container)',
                  }}
                >
                  <span
                    className="w-2 h-2 rounded-full animate-pulse"
                    style={{ backgroundColor: 'var(--nashira-primary)' }}
                  />
                  <span>
                    {copy.playingPrefix}{' '}
                    {ADZAN_TONE_OPTIONS.find((t) => t.id === settings.adzanTone)?.label ?? 'Adzan'} (
                    {ADZAN_TONE_OPTIONS.find((t) => t.id === settings.adzanTone)?.muadzin})
                  </span>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Optional Additional Controls */}
        <div
          className="pt-3 border-t grid grid-cols-1 sm:grid-cols-2 gap-2.5"
          style={{ borderColor: 'var(--nashira-outline)' }}
        >
          <button
            type="button"
            role="switch"
            aria-checked={settings.soundEnabled}
            onClick={() =>
              onUpdateSettings({ ...settings, soundEnabled: !settings.soundEnabled })
            }
            className="min-h-[46px] px-3.5 py-2.5 rounded-2xl border flex items-center justify-between gap-2 text-xs font-semibold cursor-pointer"
            style={{
              backgroundColor: settings.soundEnabled
                ? 'var(--nashira-primary-container)'
                : 'var(--nashira-surface-container)',
              borderColor: settings.soundEnabled
                ? 'var(--nashira-primary)'
                : 'var(--nashira-outline)',
              color: settings.soundEnabled
                ? 'var(--nashira-on-primary-container)'
                : 'var(--nashira-text)',
            }}
          >
            <span className="flex items-center gap-2 min-w-0">
              <Bell className="w-4 h-4 shrink-0" />
              <span className="truncate">{copy.stdSoundLabel}</span>
            </span>
            <MaterialSwitch checked={settings.soundEnabled} />
          </button>

          <button
            type="button"
            role="switch"
            aria-checked={settings.vibrateEnabled}
            onClick={() =>
              onUpdateSettings({ ...settings, vibrateEnabled: !settings.vibrateEnabled })
            }
            className="min-h-[46px] px-3.5 py-2.5 rounded-2xl border flex items-center justify-between gap-2 text-xs font-semibold cursor-pointer"
            style={{
              backgroundColor: settings.vibrateEnabled
                ? 'var(--nashira-primary-container)'
                : 'var(--nashira-surface-container)',
              borderColor: settings.vibrateEnabled
                ? 'var(--nashira-primary)'
                : 'var(--nashira-outline)',
              color: settings.vibrateEnabled
                ? 'var(--nashira-on-primary-container)'
                : 'var(--nashira-text)',
            }}
          >
            <span className="flex items-center gap-2 min-w-0">
              <Vibrate className="w-4 h-4 shrink-0" />
              <span className="truncate">{copy.vibrateLabel}</span>
            </span>
            <MaterialSwitch checked={settings.vibrateEnabled} />
          </button>
        </div>

        <p className="text-[11px] leading-relaxed" style={{ color: 'var(--nashira-text-muted)' }}>
          {copy.kemenagFootnote}
        </p>
      </div>

      {/* 5. Battery Optimization & Exact Alarm Diagnostics (for Android Adzan & Home Widget) */}
      <BatteryOptimizationGuideCard language={language} />
    </div>
  );
}

type OemBrandId = 'samsung' | 'xiaomi' | 'oppo' | 'vivo';

const OEM_BATTERY_GUIDES: Record<
  OemBrandId,
  { label: string; stepsId: string[]; stepsEn: string[] }
> = {
  samsung: {
    label: 'Samsung',
    stepsId: [
      'Buka Pengaturan → Aplikasi → NASHIRA → Baterai.',
      'Pilih "Tidak dibatasi" (Unrestricted) agar alarm adzan & widget tetap berjalan saat layar terkunci.',
      'Di Perawatan Perangkat → Batas Penggunaan Latar Belakang, pastikan NASHIRA tidak masuk "Aplikasi Tidur".',
    ],
    stepsEn: [
      'Open Settings → Apps → NASHIRA → Battery.',
      'Select "Unrestricted" so Adzan alarms & home widget stay active while locked.',
      'Under Device Care → Background usage limits, ensure NASHIRA is not in Sleeping apps.',
    ],
  },
  xiaomi: {
    label: 'Xiaomi',
    stepsId: [
      'Buka Setelan → Aplikasi → Kelola Aplikasi → NASHIRA.',
      'Aktifkan "Mulai Otomatis" (Autostart) dan pilih Penghemat Baterai: "Tidak ada pembatasan".',
      'Kunci aplikasi NASHIRA di layar Recent Apps (tekan lama → ikon Gembok) jika adzan sering tertunda.',
    ],
    stepsEn: [
      'Open Settings → Apps → Manage Apps → NASHIRA.',
      'Enable "Autostart" and set Battery Saver to "No restrictions".',
      'Lock NASHIRA in Recent Apps if Adzan alarms are delayed by HyperOS/MIUI.',
    ],
  },
  oppo: {
    label: 'OPPO / Realme',
    stepsId: [
      'Buka Pengaturan → Aplikasi → Manajemen Aplikasi → NASHIRA → Penggunaan Baterai.',
      'Aktifkan "Izinkan aktivitas latar belakang" dan "Izinkan mulai otomatis" (Auto launch).',
      'Nonaktifkan "Optimalkan penggunaan baterai" khusus untuk NASHIRA.',
    ],
    stepsEn: [
      'Open Settings → Apps → App Management → NASHIRA → Battery Usage.',
      'Enable "Allow background activity" and "Allow auto launch".',
      'Set Battery Optimization to "Don’t optimize" for NASHIRA.',
    ],
  },
  vivo: {
    label: 'Vivo',
    stepsId: [
      'Buka Pengaturan → Aplikasi → NASHIRA → Baterai.',
      'Pilih "Konsumsi daya latar belakang tinggi" (High background power consumption).',
      'Aktifkan juga "Mulai otomatis" di iManager → Pengelola Aplikasi.',
    ],
    stepsEn: [
      'Open Settings → Apps → NASHIRA → Battery.',
      'Select "High background power consumption" so exact prayer alarms fire on time.',
      'Enable Autostart inside iManager → App Manager.',
    ],
  },
};

function BatteryOptimizationGuideCard({ language }: { language: AppLanguageCode }) {
  const isEn = language === 'EN';
  const [status, setStatus] = useState<BatteryOptimizationStatus>(getBatteryOptimizationStatus);
  const [activeOem, setActiveOem] = useState<OemBrandId>('samsung');

  useEffect(() => {
    const refresh = () => setStatus(getBatteryOptimizationStatus());
    window.addEventListener('focus', refresh);
    document.addEventListener('visibilitychange', refresh);
    return () => {
      window.removeEventListener('focus', refresh);
      document.removeEventListener('visibilitychange', refresh);
    };
  }, []);

  const guide = OEM_BATTERY_GUIDES[activeOem];
  const steps = isEn ? guide.stepsEn : guide.stepsId;

  return (
    <div
      className="rounded-3xl border p-4 space-y-3"
      style={{
        backgroundColor: 'var(--nashira-surface)',
        borderColor: 'var(--nashira-outline)',
      }}
    >
      <div className="flex items-start justify-between gap-2.5">
        <div className="flex items-start gap-2.5 min-w-0">
          <div
            className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
            style={{
              backgroundColor: 'var(--nashira-primary-container)',
              color: 'var(--nashira-on-primary-container)',
            }}
          >
            <BatteryCharging className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <h3 className="text-sm font-bold tracking-tight">
              {isEn
                ? 'Battery Optimization & Exact Alarm'
                : 'Optimasi Baterai & Alarm Tepat Waktu'}
            </h3>
            <p className="text-[11px] leading-snug" style={{ color: 'var(--nashira-text-muted)' }}>
              {isEn
                ? 'Prevent Android battery savers from delaying Adzan notifications or home widget updates.'
                : 'Pastikan sistem penghemat baterai Android tidak menunda adzan dan pembaruan widget.'}
            </p>
          </div>
        </div>
      </div>

      {/* Live Status Rows */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
        <div
          className="rounded-2xl border px-3 py-2.5 flex items-center justify-between gap-2"
          style={{
            backgroundColor: 'var(--nashira-surface-container-low)',
            borderColor: 'var(--nashira-outline)',
          }}
        >
          <div className="min-w-0">
            <div className="font-bold truncate">
              {isEn ? 'Battery Restriction' : 'Bebas Optimasi Baterai'}
            </div>
            <div className="text-[11px]" style={{ color: 'var(--nashira-text-muted)' }}>
              {!status.isNativeAndroid
                ? isEn
                  ? 'Available inside Android APK'
                  : 'Aktif penuh di APK Android'
                : status.ignoringBatteryOptimization
                  ? isEn
                    ? 'Unrestricted (Optimal)'
                    : 'Tidak dibatasi (Optimal)'
                  : isEn
                    ? 'Restricted by system'
                    : 'Dibatasi penghemat daya'}
            </div>
          </div>
          {status.isNativeAndroid && !status.ignoringBatteryOptimization && (
            <button
              type="button"
              onClick={() => {
                requestIgnoreBatteryOptimization();
                window.setTimeout(() => setStatus(getBatteryOptimizationStatus()), 800);
              }}
              className="nashira-tap min-h-[34px] px-2.5 rounded-xl text-[11px] font-bold shrink-0 cursor-pointer"
              style={{
                backgroundColor: 'var(--nashira-primary)',
                color: 'var(--nashira-on-primary)',
              }}
            >
              {isEn ? 'Allow' : 'Bebaskan'}
            </button>
          )}
        </div>

        <div
          className="rounded-2xl border px-3 py-2.5 flex items-center justify-between gap-2"
          style={{
            backgroundColor: 'var(--nashira-surface-container-low)',
            borderColor: 'var(--nashira-outline)',
          }}
        >
          <div className="min-w-0">
            <div className="font-bold truncate">
              {isEn ? 'Exact Alarm Schedule' : 'Izin Alarm Tepat Waktu'}
            </div>
            <div className="text-[11px]" style={{ color: 'var(--nashira-text-muted)' }}>
              {!status.isNativeAndroid
                ? isEn
                  ? 'Available inside Android APK'
                  : 'Aktif penuh di APK Android'
                : status.canScheduleExactAlarms
                  ? isEn
                    ? 'Exact timing allowed'
                    : 'Diizinkan tepat waktu'
                  : isEn
                    ? 'Needs exact alarm permission'
                    : 'Perlu izin di Setelan'}
            </div>
          </div>
          {status.isNativeAndroid && !status.canScheduleExactAlarms && (
            <button
              type="button"
              onClick={() => {
                openExactAlarmSettings();
                window.setTimeout(() => setStatus(getBatteryOptimizationStatus()), 800);
              }}
              className="nashira-tap min-h-[34px] px-2.5 rounded-xl text-[11px] font-bold shrink-0 cursor-pointer"
              style={{
                backgroundColor: 'var(--nashira-primary)',
                color: 'var(--nashira-on-primary)',
              }}
            >
              {isEn ? 'Open' : 'Atur'}
            </button>
          )}
        </div>
      </div>

      {/* OEM Brand Guide Tabs */}
      <div className="space-y-2 pt-1 border-t" style={{ borderColor: 'var(--nashira-outline)' }}>
        <div className="text-[11px] font-bold" style={{ color: 'var(--nashira-primary)' }}>
          {isEn ? 'Device-Specific Steps:' : 'Panduan Tambahan Per Merek HP:'}
        </div>
        <div className="grid grid-cols-4 gap-1.5">
          {(['samsung', 'xiaomi', 'oppo', 'vivo'] as const).map((brand) => {
            const active = activeOem === brand;
            return (
              <button
                key={brand}
                type="button"
                onClick={() => setActiveOem(brand)}
                className="nashira-tap min-h-[34px] px-2 rounded-xl border text-[11px] font-semibold truncate cursor-pointer transition-colors"
                style={{
                  backgroundColor: active
                    ? 'var(--nashira-primary)'
                    : 'var(--nashira-surface-container)',
                  borderColor: active ? 'var(--nashira-primary)' : 'var(--nashira-outline)',
                  color: active ? 'var(--nashira-on-primary)' : 'var(--nashira-text)',
                }}
              >
                {OEM_BATTERY_GUIDES[brand].label}
              </button>
            );
          })}
        </div>
        <ol
          className="rounded-2xl border p-3 space-y-1 text-[11px] leading-relaxed list-decimal pl-7"
          style={{
            backgroundColor: 'var(--nashira-surface-container-low)',
            borderColor: 'var(--nashira-outline)',
            color: 'var(--nashira-text-muted)',
          }}
        >
          {steps.map((s, idx) => (
            <li key={idx}>{s}</li>
          ))}
        </ol>
      </div>
    </div>
  );
}

interface PrayerReminderModalProps extends PrayerReminderPanelProps {
  open: boolean;
  onClose: () => void;
}

export function PrayerReminderModal({
  open,
  onClose,
  ...panelProps
}: PrayerReminderModalProps) {
  const copy = getReminderCopy(panelProps.language ?? 'ID');

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (ev: KeyboardEvent) => {
      if (ev.key === 'Escape') {
        ev.preventDefault();
        onClose();
      }
    };
    const onHandleBack = (ev: Event) => {
      ev.preventDefault();
      onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('nashira-handle-back', onHandleBack);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('nashira-handle-back', onHandleBack);
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={copy.modalTitle}
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4"
      style={{ backgroundColor: 'rgba(0,0,0,0.52)' }}
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-lg max-h-[90vh] rounded-t-[28px] sm:rounded-[28px] border flex flex-col overflow-hidden"
        style={{
          backgroundColor: 'var(--nashira-bg)',
          borderColor: 'var(--nashira-outline)',
          boxShadow: 'var(--nashira-elevation-3)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className="px-5 py-4 border-b flex items-center justify-between gap-3 shrink-0"
          style={{
            backgroundColor: 'var(--nashira-surface)',
            borderColor: 'var(--nashira-outline)',
          }}
        >
          <div>
            <h2 className="text-base sm:text-lg font-bold">{copy.modalTitle}</h2>
            <p className="text-xs" style={{ color: 'var(--nashira-text-muted)' }}>
              {copy.modalSubtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={copy.closeLabel}
            className="min-h-[40px] min-w-[40px] rounded-2xl flex items-center justify-center cursor-pointer"
            style={{
              backgroundColor: 'var(--nashira-surface-container)',
              color: 'var(--nashira-text)',
            }}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4 overflow-y-auto">
          <PrayerReminderPanel {...panelProps} />
        </div>
      </div>
    </div>
  );
}
