import { useState } from 'react';
import { Bell, BellRing, CheckCircle2, MapPin, Play, ShieldAlert, Square, Vibrate, Volume2, X } from 'lucide-react';
import type { BrowserNotificationPermission } from '../services/prayerNotificationService';
import {
  ADZAN_TONE_OPTIONS,
  PRAYER_LABELS,
  PRAYER_ORDER,
  type AdzanToneId,
  type ComputedPrayerSchedule,
  type PrayerKey,
  type PrayerReminderSettings,
  type RegionSelection,
} from '../services/prayerTimesService';

interface PrayerReminderPanelProps {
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
  const [testFeedback, setTestFeedback] = useState<string | null>(null);
  const togglePrayer = (key: PrayerKey) => {
    onUpdateSettings({
      ...settings,
      enabled: {
        ...settings.enabled,
        [key]: !settings.enabled[key],
      },
    });
  };

  const leadOptions = [
    { val: 0 as const, label: 'Tepat Waktu' },
    { val: 5 as const, label: '5 Mnt Sebelum' },
    { val: 10 as const, label: '10 Mnt Sebelum' },
  ];
  const activeLeadIdx = leadOptions.findIndex((o) => o.val === settings.leadMinutes);

  return (
    <div className="space-y-4">
      {/* 1. Compact Functional Header Card (No Browser Permission Box) */}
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
                      Ubah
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
            <span>{adzanPreviewing ? 'Hentikan' : 'Pratinjau Suara'}</span>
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
            <div className="text-sm font-semibold">Pengingat Sholat Utama</div>
            <div className="text-xs" style={{ color: 'var(--nashira-text-muted)' }}>
              {settings.masterEnabled
                ? 'Aktif mengikuti jadwal sholat wilayah setempat'
                : 'Seluruh pengingat sholat dijeda sementara'}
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
                ? 'color-mix(in srgb, var(--nashira-primary) 45%, var(--nashira-outline))'
                : 'var(--nashira-outline)',
          }}
        >
          <div className="flex items-center gap-2 min-w-0">
            {notificationPermission === 'granted' ? (
              <CheckCircle2 className="w-4 h-4 shrink-0" style={{ color: 'var(--nashira-primary)' }} />
            ) : (
              <ShieldAlert className="w-4 h-4 shrink-0" style={{ color: '#F59E0B' }} />
            )}
            <div className="min-w-0">
              <div className="text-xs font-bold truncate">
                {notificationPermission === 'granted'
                  ? 'Push Notifikasi HP Aktif'
                  : notificationPermission === 'denied'
                    ? 'Izin Notifikasi HP Diblokir'
                    : 'Izin Notifikasi HP Diperlukan'}
              </div>
              <div className="text-[11px] truncate" style={{ color: 'var(--nashira-text-muted)' }}>
                {notificationPermission === 'granted'
                  ? 'Adzan & pengingat siap muncul di bilah notifikasi HP'
                  : notificationPermission === 'denied'
                    ? 'Buka Pengaturan HP > Aplikasi > NASHIRA > Izinkan Notifikasi'
                    : 'Ketuk Izinkan agar adzan & jadwal muncul di notifikasi HP'}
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
                Izinkan
              </button>
            )}
            {onTestPushNotification && (
              <button
                type="button"
                onClick={async () => {
                  const res = await onTestPushNotification();
                  setTestFeedback(
                    res.delivered
                      ? 'Notifikasi push & audio adzan terkirim ke perangkat.'
                      : res.perm === 'denied'
                        ? 'Izin notifikasi HP masih diblokir sistem — audio diputar di aplikasi.'
                        : 'Audio & banner pengingat aktif di aplikasi.'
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
                <span>Tes Push</span>
              </button>
            )}
          </div>
          {testFeedback && (
            <p className="w-full text-[11px] font-medium pt-0.5" style={{ color: 'var(--nashira-primary)' }}>
              {testFeedback}
            </p>
          )}
        </div>
      </div>

      {/* 2. Per-Prayer Switch List */}
      <div
        className="rounded-3xl border divide-y overflow-hidden transition-opacity"
        style={{
          backgroundColor: 'var(--nashira-surface)',
          borderColor: 'var(--nashira-outline)',
          opacity: settings.masterEnabled ? 1 : 0.55,
        }}
      >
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
                <div className="text-sm font-semibold">{PRAYER_LABELS[key]}</div>
                <div className="text-xs tabular-nums" style={{ color: 'var(--nashira-text-muted)' }}>
                  Pukul {slot?.timeFormatted ?? '--:--'} {regionSelection.region.timezone}
                </div>
              </div>
              <MaterialSwitch checked={active && settings.masterEnabled} />
            </button>
          );
        })}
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
          Waktu Pengingat
        </div>
        <div
          className="relative grid grid-cols-3 rounded-full p-1 border overflow-hidden"
          style={{
            backgroundColor: 'var(--nashira-surface-container)',
            borderColor: 'var(--nashira-outline)',
          }}
        >
          {/* Smooth sliding pill indicator */}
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

      {/* 4. Audio Priority: Suara Adzan (Default ON) at TOP, Optional Sound & Vibrate (Default OFF) below */}
      <div
        className="rounded-3xl border p-4 space-y-3.5"
        style={{
          backgroundColor: 'var(--nashira-surface)',
          borderColor: 'var(--nashira-outline)',
        }}
      >
        {/* Top Option: Suara Adzan (Default ON) */}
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
                <div className="text-sm font-bold">Suara Adzan</div>
                <div className="text-[11px] opacity-85 truncate">
                  Kumandang adzan otomatis saat masuk waktu sholat
                </div>
              </div>
            </div>
            <MaterialSwitch checked={settings.adzanEnabled} />
          </button>

          {/* Adzan Tone Choices */}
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
                    Memutar{' '}
                    {ADZAN_TONE_OPTIONS.find((t) => t.id === settings.adzanTone)?.label ?? 'Adzan'} (
                    {ADZAN_TONE_OPTIONS.find((t) => t.id === settings.adzanTone)?.muadzin})
                  </span>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Optional Additional Controls (Default OFF) */}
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
              <span className="truncate">Bunyi Pengingat Standar</span>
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
              <span className="truncate">Getar Perangkat</span>
            </span>
            <MaterialSwitch checked={settings.vibrateEnabled} />
          </button>
        </div>

        <p className="text-[11px] leading-relaxed" style={{ color: 'var(--nashira-text-muted)' }}>
          Perhitungan jadwal luring standar Kementerian Agama RI (Subuh 20°, Isya 18°, Ashar Syafi’i, ihtiyati +2 menit) dengan sinkronisasi otomatis setiap pergantian hari.
        </p>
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
  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Pengaturan Pengingat Sholat"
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
            <h2 className="text-base sm:text-lg font-bold">Pengingat &amp; Notifikasi Sholat</h2>
            <p className="text-xs" style={{ color: 'var(--nashira-text-muted)' }}>
              Atur waktu pengingat, suara adzan, dan jadwal 5 waktu.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup pengaturan pengingat sholat"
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
