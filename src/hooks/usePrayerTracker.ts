import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  findNearestIndonesianRegion,
  type IndonesiaRegion,
} from '../data/indonesiaRegions';
import {
  buildUpcomingReminderItems,
  checkAndFireDuePrayerReminders,
  getNotificationPermissionState,
  playAdzanSound,
  requestPrayerNotificationPermission,
  stopAdzanAudioPreview,
  syncRemindersToServiceWorker,
  type BrowserNotificationPermission,
} from '../services/prayerNotificationService';
import {
  calculateKemenagPrayerSchedule,
  getZoneCalendarParts,
  loadSavedRegionSelection,
  loadSavedReminderSettings,
  saveRegionSelection,
  saveReminderSettings,
  type AdzanToneId,
  type PrayerReminderSettings,
  type RegionSelection,
} from '../services/prayerTimesService';

export type GpsDetectionStatus =
  | { state: 'idle' }
  | { state: 'locating' }
  | { state: 'success'; message: string }
  | { state: 'error'; reason: 'denied' | 'offline' | 'unsupported' | 'timeout' | 'unavailable'; message: string };

export function usePrayerTracker() {
  const [regionSelection, setRegionSelection] = useState<RegionSelection>(() =>
    loadSavedRegionSelection()
  );
  const [reminderSettings, setReminderSettings] = useState<PrayerReminderSettings>(() =>
    loadSavedReminderSettings()
  );
  // Boundary anchor ONLY updates on actual prayer transition, midnight rollover, or visibility resume
  // — NEVER every second, eliminating per-second full-app re-renders & flicker.
  const [scheduleAnchor, setScheduleAnchor] = useState<Date>(() => new Date());
  const [gpsStatus, setGpsStatus] = useState<GpsDetectionStatus>({ state: 'idle' });
  const [notificationPermission, setNotificationPermission] =
    useState<BrowserNotificationPermission>(() => getNotificationPermissionState());
  const [adzanPreviewing, setAdzanPreviewing] = useState(false);

  useEffect(() => () => stopAdzanAudioPreview(), []);

  const schedule = useMemo(
    () =>
      calculateKemenagPrayerSchedule(
        regionSelection.coordinates,
        regionSelection.region.timezone,
        scheduleAnchor
      ),
    [regionSelection, scheduleAnchor]
  );

  // Schedule a single transition timeout at the next prayer time (or 00:00 zone rollover),
  // rather than pulsing setState every 1000ms at the root App level.
  useEffect(() => {
    const nowMs = Date.now();
    const msToNextPrayer = Math.max(1000, schedule.nextPrayerTimestampMs - nowMs + 300);

    // Approximate ms until midnight in target zone for calendar rollover
    const parts = getZoneCalendarParts(new Date(nowMs), regionSelection.region.timezone);
    const secondsIntoDay = parts.hour * 3600 + parts.minute * 60 + parts.second;
    const msToMidnight = Math.max(1500, (86400 - secondsIntoDay) * 1000 + 400);

    const nextTransitionMs = Math.min(msToNextPrayer, msToMidnight, 60 * 60 * 1000);
    const timeoutId = window.setTimeout(() => {
      setScheduleAnchor(new Date());
    }, nextTransitionMs);

    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        const checkMs = Date.now();
        if (checkMs >= schedule.nextPrayerTimestampMs) {
          setScheduleAnchor(new Date(checkMs));
        }
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      window.clearTimeout(timeoutId);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [schedule.nextPrayerTimestampMs, regionSelection.region.timezone]);

  const zoneParts = getZoneCalendarParts(scheduleAnchor, regionSelection.region.timezone);
  const zoneDateStamp = `${zoneParts.year}-${String(zoneParts.month).padStart(2, '0')}-${String(zoneParts.day).padStart(2, '0')}`;

  const upcomingItems = useMemo(
    () =>
      buildUpcomingReminderItems(
        schedule,
        regionSelection,
        reminderSettings,
        scheduleAnchor
      ),
    [schedule, regionSelection, reminderSettings, scheduleAnchor]
  );

  useEffect(() => {
    void syncRemindersToServiceWorker(upcomingItems);
  }, [upcomingItems, zoneDateStamp]);

  const upcomingItemsRef = useRef(upcomingItems);
  upcomingItemsRef.current = upcomingItems;
  const reminderSettingsRef = useRef(reminderSettings);
  reminderSettingsRef.current = reminderSettings;

  // Background due-notification check (runs silently without causing React state re-renders)
  useEffect(() => {
    const runCheck = () => {
      void checkAndFireDuePrayerReminders(
        upcomingItemsRef.current,
        reminderSettingsRef.current,
        Date.now()
      );
    };
    runCheck();
    const checker = window.setInterval(runCheck, 15000);
    return () => window.clearInterval(checker);
  }, [zoneDateStamp]);

  const selectManualRegion = useCallback((region: IndonesiaRegion) => {
    const next: RegionSelection = {
      mode: 'manual',
      region,
      coordinates: {
        latitude: region.latitude,
        longitude: region.longitude,
      },
      updatedAt: new Date().toISOString(),
    };
    setRegionSelection(next);
    saveRegionSelection(next);
    setScheduleAnchor(new Date());
    setGpsStatus({ state: 'idle' });
  }, []);

  const detectGpsLocation = useCallback(() => {
    if (typeof navigator === 'undefined' || !('geolocation' in navigator)) {
      setGpsStatus({
        state: 'error',
        reason: 'unsupported',
        message: 'Perangkat/browser tidak mendukung Geolocation. Silakan pilih kota secara manual di bawah.',
      });
      return;
    }

    setGpsStatus({ state: 'locating' });
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        const matched = findNearestIndonesianRegion(latitude, longitude);
        const next: RegionSelection = {
          mode: 'gps',
          region: matched.region,
          coordinates: {
            latitude: Number(latitude.toFixed(4)),
            longitude: Number(longitude.toFixed(4)),
          },
          distanceKm: matched.distanceKm,
          gpsMatchedOutsideIndonesia: !matched.isWithinIndonesia,
          updatedAt: new Date().toISOString(),
        };
        setRegionSelection(next);
        saveRegionSelection(next);
        setScheduleAnchor(new Date());
        setGpsStatus({
          state: 'success',
          message: matched.isWithinIndonesia
            ? `Lokasi GPS terdeteksi: ${matched.region.name} (${matched.region.timezone} · ~${matched.distanceKm} km).`
            : `Koordinat berada di luar Indonesia. Diselaraskan ke zona ${matched.region.timezone} (${matched.region.name}).`,
        });
      },
      (error) => {
        const offlineNow = typeof navigator !== 'undefined' && !navigator.onLine;
        if (error.code === error.PERMISSION_DENIED) {
          setGpsStatus({
            state: 'error',
            reason: 'denied',
            message:
              'Izin lokasi GPS belum diberikan. Silakan pilih kota/kabupaten Indonesia secara manual di bawah.',
          });
        } else if (offlineNow) {
          setGpsStatus({
            state: 'error',
            reason: 'offline',
            message:
              'Perangkat sedang luring. Silakan pilih kota/kabupaten secara manual — jadwal tetap dihitung akurat secara luring.',
          });
        } else if (error.code === error.TIMEOUT) {
          setGpsStatus({
            state: 'error',
            reason: 'timeout',
            message:
              'Waktu tunggu sinyal GPS habis. Pilih kota secara manual di bawah.',
          });
        } else {
          setGpsStatus({
            state: 'error',
            reason: 'unavailable',
            message:
              'Lokasi GPS belum tersedia saat ini. Pilih kota/kabupaten Indonesia secara manual.',
          });
        }
      },
      {
        enableHighAccuracy: true,
        timeout: 12000,
        maximumAge: 60000,
      }
    );
  }, []);

  const updateReminderSettings = useCallback((next: PrayerReminderSettings) => {
    setReminderSettings(next);
    saveReminderSettings(next);
    if (next.masterEnabled && getNotificationPermissionState() === 'default') {
      void requestPrayerNotificationPermission().then((perm) => {
        setNotificationPermission(perm);
      });
    }
  }, []);

  const requestNotificationPermission = useCallback(async () => {
    const perm = await requestPrayerNotificationPermission();
    setNotificationPermission(perm);
    return perm;
  }, []);

  const toggleAdzanPreview = useCallback(
    async (toneOverride?: AdzanToneId) => {
      if (adzanPreviewing && !toneOverride) {
        stopAdzanAudioPreview();
        setAdzanPreviewing(false);
        return;
      }
      setAdzanPreviewing(true);
      await playAdzanSound(toneOverride ?? reminderSettings.adzanTone, {
        maxPreviewMs: 9000,
        onEnded: () => setAdzanPreviewing(false),
      });
    },
    [adzanPreviewing, reminderSettings.adzanTone]
  );

  return {
    regionSelection,
    reminderSettings,
    schedule,
    gpsStatus,
    notificationPermission,
    adzanPreviewing,
    selectManualRegion,
    detectGpsLocation,
    updateReminderSettings,
    requestNotificationPermission,
    toggleAdzanPreview,
  };
}
