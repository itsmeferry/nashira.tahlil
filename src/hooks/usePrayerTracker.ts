import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  findNearestIndonesianRegion,
  type IndonesiaRegion,
} from '../data/indonesiaRegions';
import {
  buildUpcomingReminderItems,
  checkAndFireDuePrayerReminders,
  checkUnifiedNotificationPermission,
  dispatchPrayerNotification,
  getNotificationPermissionState,
  playAdzanSound,
  requestPrayerNotificationPermission,
  stopAdzanAudioPreview,
  syncRemindersToNativeAndroid,
  syncRemindersToServiceWorker,
  unlockAudioPlaybackOnGesture,
  type BrowserNotificationPermission,
} from '../services/prayerNotificationService';
import {
  REGION_RESET_KEY,
  REGION_STORAGE_KEY,
  calculateKemenagPrayerSchedule,
  clearSavedRegionSelection,
  createDefaultRegionSelection,
  getZoneCalendarParts,
  loadSavedReminderSettings,
  parseExplicitSavedRegionSelection,
  reverseGeocodeIndonesianLocation,
  saveRegionSelection,
  saveReminderSettings,
  type AdzanToneId,
  type PrayerReminderSettings,
  type RegionSelection,
} from '../services/prayerTimesService';

export type LocationPermissionState = 'granted' | 'prompt' | 'denied' | 'unknown';

export type GpsDetectionStatus =
  | { state: 'idle' }
  | { state: 'locating' }
  | { state: 'success'; message: string }
  | { state: 'error'; reason: 'denied' | 'offline' | 'unsupported' | 'timeout' | 'unavailable'; message: string };

function readInitialExplicitRegion(): {
  configured: boolean;
  selection: RegionSelection;
  malformed: boolean;
} {
  if (typeof window === 'undefined') {
    return { configured: true, selection: createDefaultRegionSelection(), malformed: false };
  }
  try {
    const raw = window.localStorage.getItem(REGION_STORAGE_KEY);
    const parsed = parseExplicitSavedRegionSelection(raw);
    if (parsed.selection) {
      return {
        configured: true,
        selection: parsed.selection,
        malformed: false,
      };
    }
    const explicitlyReset = window.localStorage.getItem(REGION_RESET_KEY) === '1';
    return {
      configured: !explicitlyReset,
      selection: createDefaultRegionSelection(),
      malformed: parsed.malformed,
    };
  } catch {
    return { configured: true, selection: createDefaultRegionSelection(), malformed: true };
  }
}

export function usePrayerTracker(options?: { enableScheduler?: boolean }) {
  const enableScheduler = options?.enableScheduler ?? true;
  const [initialRegion] = useState(readInitialExplicitRegion);
  const [hasConfiguredLocation, setHasConfiguredLocation] = useState<boolean>(
    initialRegion.configured
  );
  const [regionStorageError, setRegionStorageError] = useState<boolean>(
    initialRegion.malformed
  );
  const [regionSelection, setRegionSelection] = useState<RegionSelection>(
    initialRegion.selection
  );
  const [reminderSettings, setReminderSettings] = useState<PrayerReminderSettings>(() =>
    loadSavedReminderSettings()
  );
  // Boundary anchor ONLY updates on actual prayer transition, midnight rollover, or visibility resume
  // — NEVER every second, eliminating per-second full-app re-renders & flicker.
  const [scheduleAnchor, setScheduleAnchor] = useState<Date>(() => new Date());
  const [gpsStatus, setGpsStatus] = useState<GpsDetectionStatus>({ state: 'idle' });
  const [locationPermission, setLocationPermission] =
    useState<LocationPermissionState>('unknown');
  const [isOnline, setIsOnline] = useState<boolean>(() =>
    typeof navigator !== 'undefined' ? navigator.onLine !== false : true
  );
  const [notificationPermission, setNotificationPermission] =
    useState<BrowserNotificationPermission>(() => getNotificationPermissionState());
  const [adzanPreviewing, setAdzanPreviewing] = useState(false);

  useEffect(() => () => stopAdzanAudioPreview(), []);

  // Unlock browser/WebView audio playback on first user touch/click + sync real notification permission
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const onGesture = () => {
      unlockAudioPlaybackOnGesture();
    };
    window.addEventListener('pointerdown', onGesture, { passive: true, once: true });
    window.addEventListener('touchstart', onGesture, { passive: true, once: true });

    const refreshPerm = () => {
      void checkUnifiedNotificationPermission().then((perm) => {
        setNotificationPermission(perm);
      });
    };
    refreshPerm();
    document.addEventListener('visibilitychange', refreshPerm);

    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);

    let geoPermissionStatus: PermissionStatus | null = null;
    const syncGeoPermission = async () => {
      try {
        const capGeo = (window as unknown as {
          Capacitor?: {
            Plugins?: {
              Geolocation?: {
                checkPermissions?: () => Promise<{ location?: string; coarseLocation?: string }>;
              };
            };
          };
        }).Capacitor?.Plugins?.Geolocation;

        if (capGeo?.checkPermissions) {
          const capPerm = await capGeo.checkPermissions();
          const state = capPerm.location ?? capPerm.coarseLocation;
          if (state === 'granted') {
            setLocationPermission('granted');
            return;
          }
          if (state === 'denied') {
            setLocationPermission('denied');
            return;
          }
          if (state === 'prompt' || state === 'prompt-with-rationale') {
            setLocationPermission('prompt');
            return;
          }
        }

        if (navigator.permissions?.query) {
          geoPermissionStatus = await navigator.permissions.query({
            name: 'geolocation' as PermissionName,
          });
          setLocationPermission(geoPermissionStatus.state as LocationPermissionState);
          geoPermissionStatus.onchange = () => {
            if (geoPermissionStatus) {
              setLocationPermission(geoPermissionStatus.state as LocationPermissionState);
            }
          };
        }
      } catch {
        setLocationPermission('unknown');
      }
    };
    void syncGeoPermission();

    const onNativePermsUpdated = () => {
      refreshPerm();
      void syncGeoPermission();
    };
    window.addEventListener('nashira-native-permissions-updated', onNativePermsUpdated);

    const handleSyncBroadcast = () => {
      const next = readInitialExplicitRegion();
      setHasConfiguredLocation(next.configured);
      setRegionStorageError(next.malformed);
      setRegionSelection(next.selection);
      setReminderSettings(loadSavedReminderSettings());
      setScheduleAnchor(new Date());
    };
    window.addEventListener('nashira-prayer-state-sync', handleSyncBroadcast);

    return () => {
      window.removeEventListener('pointerdown', onGesture);
      window.removeEventListener('touchstart', onGesture);
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
      window.removeEventListener('nashira-native-permissions-updated', onNativePermsUpdated);
      window.removeEventListener('nashira-prayer-state-sync', handleSyncBroadcast);
      document.removeEventListener('visibilitychange', refreshPerm);
      if (geoPermissionStatus) {
        geoPermissionStatus.onchange = null;
      }
    };
  }, []);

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
    if (!hasConfiguredLocation || !enableScheduler) return;
    void syncRemindersToServiceWorker(upcomingItems);
    void syncRemindersToNativeAndroid(upcomingItems, reminderSettings);
  }, [hasConfiguredLocation, enableScheduler, upcomingItems, reminderSettings, notificationPermission, zoneDateStamp]);

  const upcomingItemsRef = useRef(upcomingItems);
  upcomingItemsRef.current = upcomingItems;
  const reminderSettingsRef = useRef(reminderSettings);
  reminderSettingsRef.current = reminderSettings;

  // Exact-millisecond chained trigger timer + 15s background check so Adzan & push notification
  // fire simultaneously at the exact second prayer time begins (even if >1h away at mount).
  useEffect(() => {
    if (!hasConfiguredLocation || !enableScheduler) return;
    let exactTimer: number | null = null;
    let disposed = false;

    const armNextExactTimer = () => {
      if (exactTimer !== null) {
        window.clearTimeout(exactTimer);
        exactTimer = null;
      }
      if (disposed) return;
      const nowMs = Date.now();
      const nextItem = upcomingItemsRef.current
        .filter((item) => item.triggerAtMs >= nowMs)
        .sort((a, b) => a.triggerAtMs - b.triggerAtMs)[0];

      if (!nextItem) return;
      const remaining = nextItem.triggerAtMs - nowMs;
      const waitMs = remaining > 60 * 60 * 1000 ? 55 * 60 * 1000 : Math.max(40, remaining + 60);
      exactTimer = window.setTimeout(() => {
        if (disposed) return;
        runCheck();
        armNextExactTimer();
      }, waitMs);
    };

    const runCheck = () => {
      void checkAndFireDuePrayerReminders(
        upcomingItemsRef.current,
        reminderSettingsRef.current,
        Date.now()
      );
    };

    runCheck();
    armNextExactTimer();

    const checker = window.setInterval(() => {
      runCheck();
      armNextExactTimer();
    }, 15000);

    const onVisibility = () => {
      runCheck();
      armNextExactTimer();
    };
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      disposed = true;
      if (exactTimer !== null) window.clearTimeout(exactTimer);
      window.clearInterval(checker);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [hasConfiguredLocation, enableScheduler, upcomingItems, zoneDateStamp]);

  const reloadRegionFromStorage = useCallback(() => {
    const next = readInitialExplicitRegion();
    setHasConfiguredLocation(next.configured);
    setRegionStorageError(next.malformed);
    setRegionSelection(next.selection);
    setScheduleAnchor(new Date());
  }, []);

  const resetConfiguredLocation = useCallback(() => {
    clearSavedRegionSelection();
    setHasConfiguredLocation(false);
    setRegionStorageError(false);
    setRegionSelection(createDefaultRegionSelection());
    setGpsStatus({ state: 'idle' });
    setScheduleAnchor(new Date());
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('nashira-prayer-state-sync'));
    }
  }, []);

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
    setHasConfiguredLocation(true);
    setRegionStorageError(false);
    saveRegionSelection(next);
    setScheduleAnchor(new Date());
    setGpsStatus({ state: 'idle' });
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('nashira-prayer-state-sync'));
    }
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
      setHasConfiguredLocation(true);
      setRegionStorageError(false);
      setLocationPermission('granted');
      saveRegionSelection(next);
      setScheduleAnchor(new Date());
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('nashira-prayer-state-sync'));
      }
      setGpsStatus({
        state: 'success',
        message: matched.isWithinIndonesia
          ? `Lokasi GPS akurat: ${matched.region.name} (${matched.region.timezone} · ${exactCoords.latitude}, ${exactCoords.longitude}).`
          : `Koordinat di luar Indonesia (${exactCoords.latitude}, ${exactCoords.longitude}). Diselaraskan ke ${matched.region.timezone}.`,
      });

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
        setLocationPermission('denied');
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
          maximumAge: 0,
        });
        await applyDetectedCoordinates(pos.coords.latitude, pos.coords.longitude);
        return;
      } catch {
        // Fall through to native Android location bridge / browser geolocation
      }
    }

    const nativeLocationBridge =
      typeof window !== 'undefined'
        ? (
            window as unknown as {
              NashiraAndroidLocation?: { getCurrentPositionJson?: () => string };
            }
          ).NashiraAndroidLocation
        : undefined;

    if (nativeLocationBridge?.getCurrentPositionJson) {
      try {
        const rawJson = nativeLocationBridge.getCurrentPositionJson();
        if (rawJson) {
          const parsed = JSON.parse(rawJson) as {
            latitude?: number;
            longitude?: number;
          };
          if (
            typeof parsed.latitude === 'number' &&
            typeof parsed.longitude === 'number' &&
            Number.isFinite(parsed.latitude) &&
            Number.isFinite(parsed.longitude)
          ) {
            await applyDetectedCoordinates(parsed.latitude, parsed.longitude);
            return;
          }
        }
      } catch {
        // Fall through to browser geolocation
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
        maximumAge: 0,
      }
    );
  }, []);

  const requestNotificationPermission = useCallback(async () => {
    const perm = await requestPrayerNotificationPermission();
    setNotificationPermission(perm);
    if (perm === 'granted') {
      void syncRemindersToNativeAndroid(upcomingItemsRef.current, reminderSettingsRef.current);
    }
    return perm;
  }, []);

  const updateReminderSettings = useCallback(
    (next: PrayerReminderSettings) => {
      setReminderSettings(next);
      saveReminderSettings(next);
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('nashira-prayer-state-sync'));
      }
      if (next.masterEnabled && notificationPermission !== 'granted') {
        void requestNotificationPermission();
      }
    },
    [notificationPermission, requestNotificationPermission]
  );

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

  const sendTestPushAndAdzan = useCallback(async () => {
    let perm = notificationPermission;
    if (perm !== 'granted') {
      perm = await requestNotificationPermission();
    }
    const res = await dispatchPrayerNotification({
      title: `Pengingat ${schedule.nextPrayerLabel} · ${schedule.nextPrayerTimeFormatted} ${regionSelection.region.timezone}`,
      body: `Simulasi notifikasi push & suara adzan untuk wilayah ${regionSelection.region.name}.`,
      tag: `nashira-test-${Date.now()}`,
      prayerKey: schedule.nextPrayerKey,
      adzanEnabled: reminderSettings.adzanEnabled,
      adzanTone: reminderSettings.adzanTone,
      sound: reminderSettings.soundEnabled || true,
      vibrate: reminderSettings.vibrateEnabled,
      emitInAppBanner: true,
    });
    return { perm, ...res };
  }, [
    notificationPermission,
    regionSelection.region.name,
    regionSelection.region.timezone,
    reminderSettings.adzanEnabled,
    reminderSettings.adzanTone,
    reminderSettings.soundEnabled,
    reminderSettings.vibrateEnabled,
    requestNotificationPermission,
    schedule.nextPrayerKey,
    schedule.nextPrayerLabel,
    schedule.nextPrayerTimeFormatted,
  ]);

  return {
    hasConfiguredLocation,
    regionStorageError,
    locationPermission,
    isOnline,
    regionSelection,
    reminderSettings,
    schedule,
    gpsStatus,
    notificationPermission,
    adzanPreviewing,
    selectManualRegion,
    resetConfiguredLocation,
    reloadRegionFromStorage,
    detectGpsLocation,
    updateReminderSettings,
    requestNotificationPermission,
    toggleAdzanPreview,
    sendTestPushAndAdzan,
  };
}
