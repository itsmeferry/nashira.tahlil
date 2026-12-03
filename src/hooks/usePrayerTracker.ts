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
  reverseGeocodeIndonesianLocation,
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

  const detectGpsLocation = useCallback(async () => {
    setGpsStatus({ state: 'locating' });

    const applyDetectedCoordinates = async (latitude: number, longitude: number) => {
      const matched = findNearestIndonesianRegion(latitude, longitude);
      const exactCoords = {
        latitude: Number(latitude.toFixed(5)),
        longitude: Number(longitude.toFixed(5)),
      };

      const initialRegion: IndonesiaRegion = {
        ...matched.region,
        latitude: exactCoords.latitude,
        longitude: exactCoords.longitude,
      };

      const next: RegionSelection = {
        mode: 'gps',
        region: initialRegion,
        coordinates: exactCoords,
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
          ? `Lokasi GPS akurat: ${matched.region.name} (${matched.region.timezone} · ${exactCoords.latitude}, ${exactCoords.longitude}).`
          : `Koordinat di luar Indonesia (${exactCoords.latitude}, ${exactCoords.longitude}). Diselaraskan ke ${matched.region.timezone}.`,
      });

      // Refine exact district/city name in background when online
      const geocoded = await reverseGeocodeIndonesianLocation(latitude, longitude);
      if (geocoded) {
        const refined: RegionSelection = {
          ...next,
          region: {
            ...initialRegion,
            id: `gps-${exactCoords.latitude}-${exactCoords.longitude}`,
            name: geocoded.cityName,
            province: geocoded.provinceName,
          },
          updatedAt: new Date().toISOString(),
        };
        setRegionSelection(refined);
        saveRegionSelection(refined);
        setGpsStatus({
          state: 'success',
          message: `Lokasi GPS akurat: ${geocoded.cityName} (${initialRegion.timezone} · ${exactCoords.latitude}, ${exactCoords.longitude}).`,
        });
      }
    };

    const handleGpsError = (code?: number, rawMsg?: string) => {
      const offlineNow = typeof navigator !== 'undefined' && !navigator.onLine;
      if (code === 1 || /denied|permission/i.test(rawMsg ?? '')) {
        setGpsStatus({
          state: 'error',
          reason: 'denied',
          message:
            'Izin lokasi GPS ditolak. Aktifkan izin Lokasi di pengaturan HP atau pilih kota secara manual di bawah.',
        });
      } else if (offlineNow) {
        setGpsStatus({
          state: 'error',
          reason: 'offline',
          message:
            'Perangkat sedang luring. Pilih kota/kabupaten secara manual — jadwal tetap dihitung akurat secara luring.',
        });
      } else if (code === 3 || /timeout/i.test(rawMsg ?? '')) {
        setGpsStatus({
          state: 'error',
          reason: 'timeout',
          message:
            'Waktu tunggu sinyal GPS habis. Pastikan GPS HP aktif di ruang terbuka atau pilih kota secara manual.',
        });
      } else {
        setGpsStatus({
          state: 'error',
          reason: 'unavailable',
          message:
            'Lokasi GPS belum tersedia saat ini. Pastikan GPS perangkat menyala atau pilih kota manual di bawah.',
        });
      }
    };

    // 1. Prefer native Capacitor Geolocation inside Android APK
    const capGeo =
      typeof window !== 'undefined'
        ? (window as unknown as {
            Capacitor?: {
              Plugins?: {
                Geolocation?: {
                  requestPermissions?: () => Promise<{ location?: string; coarseLocation?: string }>;
                  getCurrentPosition: (opts?: {
                    enableHighAccuracy?: boolean;
                    timeout?: number;
                    maximumAge?: number;
                  }) => Promise<{ coords: { latitude: number; longitude: number } }>;
                };
              };
            };
          }).Capacitor?.Plugins?.Geolocation
        : undefined;

    if (capGeo?.getCurrentPosition) {
      try {
        if (capGeo.requestPermissions) {
          await capGeo.requestPermissions();
        }
        const pos = await capGeo.getCurrentPosition({
          enableHighAccuracy: true,
          timeout: 15000,
          maximumAge: 30000,
        });
        await applyDetectedCoordinates(pos.coords.latitude, pos.coords.longitude);
        return;
      } catch (err) {
        // Fall through to browser geolocation if webview supports it, else show clear error
        if (typeof navigator === 'undefined' || !('geolocation' in navigator)) {
          handleGpsError(undefined, err instanceof Error ? err.message : undefined);
          return;
        }
      }
    }

    if (typeof navigator === 'undefined' || !('geolocation' in navigator)) {
      setGpsStatus({
        state: 'error',
        reason: 'unsupported',
        message: 'Perangkat/browser tidak mendukung Geolocation. Silakan pilih kota secara manual di bawah.',
      });
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        void applyDetectedCoordinates(position.coords.latitude, position.coords.longitude);
      },
      (error) => {
        handleGpsError(error.code, error.message);
      },
      {
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 30000,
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
