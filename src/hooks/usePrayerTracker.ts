import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  findNearestIndonesianRegion,
  type IndonesiaRegion,
} from '../data/indonesiaRegions';
import {
  buildMultiDayReminderItems,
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

  const isDetectingGpsRef = useRef(false);
  const suppressSelfSyncRef = useRef(false);
  const lastAppliedCoordsRef = useRef<string>('');

  const emitPrayerStateSync = useCallback(() => {
    if (typeof window === 'undefined') return;
    suppressSelfSyncRef.current = true;
    try {
      window.dispatchEvent(new CustomEvent('nashira-prayer-state-sync'));
    } finally {
      window.setTimeout(() => {
        suppressSelfSyncRef.current = false;
      }, 60);
    }
  }, []);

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
      if (suppressSelfSyncRef.current) return;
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

  // Audit tahap 7: native Android menerima konfigurasi lokasi+metode dan
  // menghitung/memperpanjang jadwal adzan sendiri tanpa batas horizon;
  // item 14 hari ini hanya fallback bridge lama. Audit tahap 11: item
  // multi-hari yang sama juga disinkronkan ke service worker PWA, yang
  // menyimpannya persisten dan memasang ulang timer saat bangun.
  const nativeHorizonItems = useMemo(
    () => buildMultiDayReminderItems(regionSelection, reminderSettings, scheduleAnchor),
    [regionSelection, reminderSettings, scheduleAnchor]
  );

  useEffect(() => {
    if (!hasConfiguredLocation || !enableScheduler) return;
    void syncRemindersToServiceWorker(nativeHorizonItems);
    void syncRemindersToNativeAndroid(nativeHorizonItems, reminderSettings, regionSelection);
  }, [hasConfiguredLocation, enableScheduler, upcomingItems, nativeHorizonItems, reminderSettings, regionSelection, notificationPermission, zoneDateStamp]);

  const nativeHorizonItemsEarlyRef = useRef(nativeHorizonItems);
  nativeHorizonItemsEarlyRef.current = nativeHorizonItems;

  // Audit tahap 11: PWA memasang ulang jadwal SW saat aplikasi kembali
  // terlihat atau koneksi pulih, karena browser bisa mematikan SW dan
  // timernya di latar. Di APK sync ini no-op (guard native di service).
  useEffect(() => {
    if (!hasConfiguredLocation || !enableScheduler) return;
    const reschedule = () => {
      void syncRemindersToServiceWorker(nativeHorizonItemsEarlyRef.current);
    };
    const onVisibility = () => {
      if (document.visibilityState === 'visible') reschedule();
    };
    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('online', reschedule);
    return () => {
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('online', reschedule);
    };
  }, [hasConfiguredLocation, enableScheduler]);

  const upcomingItemsRef = useRef(upcomingItems);
  upcomingItemsRef.current = upcomingItems;
  const nativeHorizonItemsRef = useRef(nativeHorizonItems);
  nativeHorizonItemsRef.current = nativeHorizonItems;
  const reminderSettingsRef = useRef(reminderSettings);
  reminderSettingsRef.current = reminderSettings;
  const regionSelectionRef = useRef(regionSelection);
  regionSelectionRef.current = regionSelection;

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
    setRegionSelection((prev) => {
      if (
        prev.mode === next.selection.mode &&
        prev.region.id === next.selection.region.id &&
        prev.region.name === next.selection.region.name &&
        prev.coordinates.latitude === next.selection.coordinates.latitude &&
        prev.coordinates.longitude === next.selection.coordinates.longitude
      ) {
        return prev;
      }
      return next.selection;
    });
  }, []);

  const resetConfiguredLocation = useCallback(() => {
    clearSavedRegionSelection();
    lastAppliedCoordsRef.current = '';
    setHasConfiguredLocation(false);
    setRegionStorageError(false);
    setRegionSelection(createDefaultRegionSelection());
    setGpsStatus({ state: 'idle' });
    setScheduleAnchor(new Date());
    emitPrayerStateSync();
  }, [emitPrayerStateSync]);

  const selectManualRegion = useCallback(
    (region: IndonesiaRegion) => {
      const next: RegionSelection = {
        mode: 'manual',
        region,
        coordinates: {
          latitude: region.latitude,
          longitude: region.longitude,
        },
        updatedAt: new Date().toISOString(),
      };
      lastAppliedCoordsRef.current = `${region.latitude.toFixed(5)},${region.longitude.toFixed(5)}`;
      setRegionSelection(next);
      setHasConfiguredLocation(true);
      setRegionStorageError(false);
      saveRegionSelection(next);
      setScheduleAnchor(new Date());
      setGpsStatus({ state: 'idle' });
      emitPrayerStateSync();
    },
    [emitPrayerStateSync]
  );

  const detectGpsLocation = useCallback(async () => {
    if (isDetectingGpsRef.current) return;
    isDetectingGpsRef.current = true;
    setGpsStatus({ state: 'locating' });

    const releaseGuard = () => {
      isDetectingGpsRef.current = false;
    };

    const safetyTimeout =
      typeof window !== 'undefined'
        ? window.setTimeout(() => {
            isDetectingGpsRef.current = false;
          }, 20_000)
        : null;

    const clearSafetyTimeout = () => {
      if (safetyTimeout !== null && typeof window !== 'undefined') {
        window.clearTimeout(safetyTimeout);
      }
    };

    const applyDetectedCoordinates = async (latitude: number, longitude: number) => {
      const exactCoords = {
        latitude: Number(latitude.toFixed(5)),
        longitude: Number(longitude.toFixed(5)),
      };
      const coordStamp = `${exactCoords.latitude},${exactCoords.longitude}`;
      lastAppliedCoordsRef.current = coordStamp;

      const matched = findNearestIndonesianRegion(latitude, longitude);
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
      emitPrayerStateSync();
      setGpsStatus({
        state: 'success',
        message: matched.isWithinIndonesia
          ? `Lokasi GPS akurat: ${matched.region.name} (${matched.region.timezone} · ${exactCoords.latitude}, ${exactCoords.longitude}).`
          : `Koordinat di luar Indonesia (${exactCoords.latitude}, ${exactCoords.longitude}). Diselaraskan ke ${matched.region.timezone}.`,
      });

      try {
        const geocoded = await reverseGeocodeIndonesianLocation(latitude, longitude);
        if (geocoded && lastAppliedCoordsRef.current === coordStamp) {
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
      } finally {
        clearSafetyTimeout();
        releaseGuard();
      }
    };

    const handleGpsError = (code?: number, rawMsg?: string) => {
      clearSafetyTimeout();
      releaseGuard();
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

    const readNativeAndroidPosition = (
      maxAgeMs = 300_000
    ): { latitude: number; longitude: number } | null => {
      const nativeLocationBridge =
        typeof window !== 'undefined'
          ? (
              window as unknown as {
                NashiraAndroidLocation?: { getCurrentPositionJson?: () => string };
              }
            ).NashiraAndroidLocation
          : undefined;

      if (!nativeLocationBridge?.getCurrentPositionJson) return null;
      try {
        const rawJson = nativeLocationBridge.getCurrentPositionJson();
        if (!rawJson) return null;
        const parsed = JSON.parse(rawJson) as {
          latitude?: number;
          longitude?: number;
          lat?: number;
          lon?: number;
          timestamp?: number;
        };
        const lat = typeof parsed.latitude === 'number' ? parsed.latitude : parsed.lat;
        const lon = typeof parsed.longitude === 'number' ? parsed.longitude : parsed.lon;
        const ageMs =
          typeof parsed.timestamp === 'number' && parsed.timestamp > 0
            ? Math.max(0, Date.now() - parsed.timestamp)
            : 0;
        if (ageMs > maxAgeMs) return null;
        if (
          typeof lat === 'number' &&
          typeof lon === 'number' &&
          Number.isFinite(lat) &&
          Number.isFinite(lon)
        ) {
          return { latitude: lat, longitude: lon };
        }
      } catch {
        // Ignore bridge parse error
      }
      return null;
    };

    const requestFreshNativePosition = (): Promise<{ latitude: number; longitude: number } | null> => {
      if (typeof window === 'undefined') return Promise.resolve(null);
      const bridge = (
        window as unknown as {
          NashiraAndroidLocation?: {
            requestFreshPosition?: (requestId: string) => boolean;
          };
        }
      ).NashiraAndroidLocation;

      if (!bridge?.requestFreshPosition) return Promise.resolve(null);
      const requestId = `gps-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

      return new Promise((resolve) => {
        let settled = false;
        const finish = (pos: { latitude: number; longitude: number } | null) => {
          if (settled) return;
          settled = true;
          window.removeEventListener('nashira-native-location-result', onResult as EventListener);
          window.clearTimeout(timer);
          resolve(pos);
        };

        const onResult = (evt: Event) => {
          const detail = (evt as CustomEvent<{
            requestId?: string;
            latitude?: number;
            longitude?: number;
          }>).detail;
          if (!detail || (detail.requestId && detail.requestId !== requestId)) return;
          if (
            typeof detail.latitude === 'number' &&
            typeof detail.longitude === 'number' &&
            Number.isFinite(detail.latitude) &&
            Number.isFinite(detail.longitude)
          ) {
            finish({ latitude: detail.latitude, longitude: detail.longitude });
          } else {
            finish(null);
          }
        };

        const timer = window.setTimeout(() => finish(null), 6500);
        window.addEventListener('nashira-native-location-result', onResult as EventListener);
        try {
          const started = bridge.requestFreshPosition?.(requestId);
          if (!started) finish(null);
        } catch {
          finish(null);
        }
      });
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
          timeout: 9000,
          maximumAge: 0,
        });
        await applyDetectedCoordinates(pos.coords.latitude, pos.coords.longitude);
        return;
      } catch {
        const freshNative = await requestFreshNativePosition();
        if (freshNative) {
          await applyDetectedCoordinates(freshNative.latitude, freshNative.longitude);
          return;
        }
        const nativePos = readNativeAndroidPosition(300_000);
        if (nativePos) {
          await applyDetectedCoordinates(nativePos.latitude, nativePos.longitude);
          return;
        }
      }
    } else {
      const freshNative = await requestFreshNativePosition();
      if (freshNative) {
        await applyDetectedCoordinates(freshNative.latitude, freshNative.longitude);
        return;
      }
      const nativePos = readNativeAndroidPosition(300_000);
      if (nativePos) {
        await applyDetectedCoordinates(nativePos.latitude, nativePos.longitude);
        return;
      }
    }

    if (typeof navigator === 'undefined' || !('geolocation' in navigator)) {
      const staleNative = readNativeAndroidPosition(Number.MAX_SAFE_INTEGER);
      if (staleNative) {
        await applyDetectedCoordinates(staleNative.latitude, staleNative.longitude);
        return;
      }
      clearSafetyTimeout();
      releaseGuard();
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
        // Retry once with network/coarse location or cached native fix if high-accuracy GPS timed out indoors
        if (error.code === 3 || error.code === 2) {
          navigator.geolocation.getCurrentPosition(
            (fallbackPos) => {
              void applyDetectedCoordinates(
                fallbackPos.coords.latitude,
                fallbackPos.coords.longitude
              );
            },
            (fallbackErr) => {
              const staleNative = readNativeAndroidPosition(Number.MAX_SAFE_INTEGER);
              if (staleNative) {
                void applyDetectedCoordinates(staleNative.latitude, staleNative.longitude);
                return;
              }
              handleGpsError(fallbackErr.code, fallbackErr.message);
            },
            {
              enableHighAccuracy: false,
              timeout: 7000,
              maximumAge: 120_000,
            }
          );
          return;
        }
        handleGpsError(error.code, error.message);
      },
      {
        enableHighAccuracy: true,
        timeout: 9000,
        maximumAge: 0,
      }
    );
  }, [emitPrayerStateSync]);

  const requestNotificationPermission = useCallback(async () => {
    const perm = await requestPrayerNotificationPermission();
    setNotificationPermission(perm);
    if (perm === 'granted') {
      void syncRemindersToNativeAndroid(
        nativeHorizonItemsRef.current,
        reminderSettingsRef.current,
        regionSelectionRef.current
      );
    }
    return perm;
  }, []);

  const updateReminderSettings = useCallback(
    (next: PrayerReminderSettings) => {
      setReminderSettings(next);
      saveReminderSettings(next);
      emitPrayerStateSync();
      if (next.masterEnabled && notificationPermission !== 'granted') {
        void requestNotificationPermission();
      }
    },
    [emitPrayerStateSync, notificationPermission, requestNotificationPermission]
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

  return useMemo(
    () => ({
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
    }),
    [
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
    ]
  );
}
