import React, { useEffect, useMemo, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { TwinSphereCockpit } from './components/TwinSphereCockpit';
import {
  AppsModule,
  InternetModule,
  PhoneModule,
} from './components/modules/CommAndAppsModules';
import {
  MusicModule as CarMusicModule,
  RadioModule,
} from './components/modules/MediaAndRadioModules';
import { NaviModule, ObdModule } from './components/modules/NaviAndObdModules';
import { SettingsAndApkModal } from './components/modules/SettingsAndApkModal';
import { WingAppPickerModal } from './components/modules/WingAppPickerModal';
import { AppDrawerOverlay } from './components/modules/AppDrawerOverlay';
import {
  AUDIO_TRACKS,
  DEFAULT_APPS,
  DEFAULT_SETTINGS,
  DEFAULT_WINGS,
  RADIO_STATIONS,
  THEME_PRESETS,
} from './data/presets';
import { usePWAInstall } from './hooks/usePWAInstall';
import {
  ActiveModal,
  CarAppItem,
  LauncherSettings,
  LiveMediaState,
  LiveWeatherInfo,
  NavAlertState,
  NavAlertType,
  RadioStation,
  RightDialMode,
  VehicleTelemetry,
  WingId,
  WingSlotConfig,
} from './types/launcher';
import { carAudio } from './utils/audioEngine';
import {
  fetchOpenMeteoWeather,
  getFallbackWeather,
  resolveWeatherScene,
  WEATHER_SCENE_ORDER,
} from './utils/weatherEngine';
import {
  getInstalledAppsFromNative,
  isPackageInstalled,
  launchNativeApp,
} from './utils/androidLauncher';

const STORAGE_SETTINGS_KEY = 'agama_launcher_settings_v1';
const STORAGE_APPS_KEY = 'agama_launcher_apps_v1';
const STORAGE_WINGS_KEY = 'agama_launcher_wings_v1';

const NAV_ALERT_SEQUENCE: NavAlertType[] = [
  'none',
  'right',
  'traffic_light',
  'stop',
  'left',
];

export default function App() {
  const [settings, setSettings] = useState<LauncherSettings>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_SETTINGS_KEY);
      if (!saved) return DEFAULT_SETTINGS;
      const merged = { ...DEFAULT_SETTINGS, ...JSON.parse(saved) };
      if (merged.apkAppName === 'Agama Car Launcher') merged.apkAppName = 'Car Launcher';
      if (merged.apkPackageId === 'com.agama.carlauncher.custom') {
        merged.apkPackageId = 'com.carlauncher.custom';
      }
      if (merged.brandName === 'AGAMA') merged.brandName = 'CAR LAUNCHER';
      return merged;
    } catch {
      return DEFAULT_SETTINGS;
    }
  });

  const [apps, setApps] = useState<CarAppItem[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_APPS_KEY);
      return saved ? JSON.parse(saved) : DEFAULT_APPS;
    } catch {
      return DEFAULT_APPS;
    }
  });

  const [wings, setWings] = useState<WingSlotConfig[]>(() => {
    try {
      const bridge = (
        window as unknown as {
          AndroidBridge?: { getWingBindingsJson?: () => string };
        }
      ).AndroidBridge;
      const saved =
        localStorage.getItem(STORAGE_WINGS_KEY) ||
        (bridge?.getWingBindingsJson ? bridge.getWingBindingsJson() : null);
      if (!saved) return DEFAULT_WINGS;
      const parsed = JSON.parse(saved) as WingSlotConfig[];
      if (!Array.isArray(parsed)) return DEFAULT_WINGS;
      return DEFAULT_WINGS.map((def) => {
        const match = parsed.find((item) => item.id === def.id);
        return match ? { ...def, ...match } : def;
      });
    } catch {
      return DEFAULT_WINGS;
    }
  });

  const [now, setNow] = useState<Date>(() => new Date());
  const [activeModal, setActiveModal] = useState<ActiveModal>(null);
  const [showAppDrawer, setShowAppDrawer] = useState(false);
  const [pickingWingId, setPickingWingId] = useState<WingId | null>(null);
  const [pickingNotice, setPickingNotice] = useState<string | null>(null);
  const [launcherToast, setLauncherToast] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const [rightDialMode, setRightDialMode] = useState<RightDialMode>('radio');

  // Audio & Radio State
  const [volume, setVolume] = useState(65);
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [trackProgressSec, setTrackProgressSec] = useState(0);

  const [radioActive, setRadioActive] = useState(false);
  const [radioFreq, setRadioFreq] = useState(98.5);

  // Connectivity & Telemetry
  const [wifiOn, setWifiOn] = useState(true);
  const [btOn, setBtOn] = useState(true);
  const [gpsSatellites, setGpsSatellites] = useState(12);
  const [gpsCoords, setGpsCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [simDriving, setSimDriving] = useState(false);
  const [navAppActive, setNavAppActive] = useState(false);
  const [liveMedia, setLiveMedia] = useState<LiveMediaState | null>(null);
  const [notificationAccessGranted, setNotificationAccessGranted] = useState(false);
  const [weatherInfo, setWeatherInfo] = useState<LiveWeatherInfo>(() =>
    getFallbackWeather(new Date())
  );

  const [navAlert, setNavAlert] = useState<NavAlertState>({
    type: 'none',
    distanceM: 120,
    sourceApp: 'Google Maps',
    active: false,
  });

  const [telemetry, setTelemetry] = useState<VehicleTelemetry>({
    speedKmh: 0,
    rpm: 780,
    coolantTempC: 88,
    batteryVolts: 13.7,
    fuelPercent: 74,
    tireFlPsi: 33.2,
    tireFrPsi: 33.0,
    tireRlPsi: 32.1,
    tireRrPsi: 32.4,
    headingDeg: 45,
    tripKm: 18.4,
    engineOk: true,
    tpmsOk: true,
  });

  const { isInstallable, install } = usePWAInstall();

  const theme = useMemo(
    () => THEME_PRESETS.find((t) => t.id === settings.themeId) || THEME_PRESETS[0],
    [settings.themeId]
  );

  const activeWeatherScene = useMemo(
    () => resolveWeatherScene(settings.weatherScene, weatherInfo, now),
    [settings.weatherScene, weatherInfo, now]
  );

  // Sync live weather from free Open-Meteo API when coordinates are known (refresh every 10 min)
  useEffect(() => {
    if (!gpsCoords) return;
    let cancelled = false;
    const syncWeather = async () => {
      const live = await fetchOpenMeteoWeather(gpsCoords.lat, gpsCoords.lng);
      if (!cancelled && live) {
        setWeatherInfo(live);
      }
    };
    syncWeather();
    const timer = window.setInterval(syncWeather, 10 * 60 * 1000);
    return () => {
      cancelled = true;
      window.clearInterval(timer);
    };
  }, [gpsCoords?.lat, gpsCoords?.lng]);

  // Softly refresh fallback weather label when hour changes and no live weather yet
  useEffect(() => {
    if (weatherInfo.source === 'live') return;
    const fallback = getFallbackWeather(now);
    if (fallback.labelEs !== weatherInfo.labelEs || fallback.isDay !== weatherInfo.isDay) {
      setWeatherInfo(fallback);
    }
  }, [now.getHours(), weatherInfo.source, weatherInfo.labelEs, weatherInfo.isDay]);

  // Persist settings and custom apps
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_SETTINGS_KEY, JSON.stringify(settings));
    } catch {
      // Ignore storage quota errors
    }
  }, [settings]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_APPS_KEY, JSON.stringify(apps));
    } catch {
      // Ignore storage quota errors
    }
  }, [apps]);

  useEffect(() => {
    try {
      const serialized = JSON.stringify(wings);
      localStorage.setItem(STORAGE_WINGS_KEY, serialized);
      const bridge = (
        window as unknown as {
          AndroidBridge?: { saveWingBindingsJson?: (json: string) => void };
        }
      ).AndroidBridge;
      bridge?.saveWingBindingsJson?.(serialized);
    } catch {
      // Ignore storage quota errors
    }
  }, [wings]);

  // Live clock tick
  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);

  // Poll native background navigation alerts if running inside compiled Android APK
  useEffect(() => {
    const id = window.setInterval(() => {
      const bridge = (
        window as unknown as {
          AndroidBridge?: { getNavigationAlertJson?: () => string };
        }
      ).AndroidBridge;
      if (!bridge?.getNavigationAlertJson) return;
      try {
        const raw = bridge.getNavigationAlertJson();
        if (!raw) return;
        const parsed = JSON.parse(raw) as Partial<NavAlertState>;
        const isNavOpen = Boolean(
          parsed.active ||
            (parsed.type && parsed.type !== 'none') ||
            (parsed.sourceApp && parsed.sourceApp.trim().length > 0)
        );
        setNavAppActive(isNavOpen);
        if (parsed.type && NAV_ALERT_SEQUENCE.includes(parsed.type)) {
          setNavAlert({
            type: parsed.type,
            distanceM: typeof parsed.distanceM === 'number' ? parsed.distanceM : 100,
            sourceApp: parsed.sourceApp || 'Google Maps',
            active: parsed.type !== 'none',
          });
        }
      } catch {
        // Ignore malformed bridge payloads
      }
    }, 1500);
    return () => window.clearInterval(id);
  }, []);

  // Poll native active radio/media session (Spotify, Deezer, Audible, USB, MI-RADIO, FM) inside Android APK
  useEffect(() => {
    const syncMediaState = () => {
      const bridge = (
        window as unknown as {
          AndroidBridge?: {
            getMediaStateJson?: () => string;
            isNotificationAccessGranted?: () => boolean;
          };
        }
      ).AndroidBridge;
      if (typeof bridge?.isNotificationAccessGranted === 'function') {
        try {
          setNotificationAccessGranted(Boolean(bridge.isNotificationAccessGranted()));
        } catch {
          // Ignore bridge permission read failure
        }
      }
      if (!bridge?.getMediaStateJson) return;
      try {
        const raw = bridge.getMediaStateJson();
        if (!raw) return;
        const parsed = JSON.parse(raw) as Partial<LiveMediaState>;
        if (typeof parsed.permissionGranted === 'boolean') {
          setNotificationAccessGranted(parsed.permissionGranted);
        }
        if (parsed.title || parsed.sourceName) {
          const nextMedia: LiveMediaState = {
            playing: Boolean(parsed.playing),
            title: String(parsed.title || ''),
            artist: String(parsed.artist || ''),
            album: parsed.album ? String(parsed.album) : '',
            sourceName: String(parsed.sourceName || ''),
            packageName: parsed.packageName ? String(parsed.packageName) : '',
            isRadio: Boolean(parsed.isRadio),
            durationText: parsed.durationText ? String(parsed.durationText) : '',
            positionMs: typeof parsed.positionMs === 'number' ? parsed.positionMs : 0,
            durationMs: typeof parsed.durationMs === 'number' ? parsed.durationMs : 0,
            artBase64:
              parsed.artBase64 && String(parsed.artBase64).startsWith('data:image/')
                ? String(parsed.artBase64)
                : '',
            permissionGranted: Boolean(parsed.permissionGranted),
          };
          setLiveMedia(nextMedia);
          if (nextMedia.playing) {
            setRightDialMode(nextMedia.isRadio ? 'radio' : 'media');
          }
        } else {
          setLiveMedia(null);
        }
      } catch {
        // Ignore malformed bridge payloads
      }
    };

    syncMediaState();
    const id = window.setInterval(syncMediaState, 1000);
    window.addEventListener('focus', syncMediaState);
    document.addEventListener('visibilitychange', syncMediaState);
    return () => {
      window.clearInterval(id);
      window.removeEventListener('focus', syncMediaState);
      document.removeEventListener('visibilitychange', syncMediaState);
    };
  }, []);

  // Track progress tick
  useEffect(() => {
    if (!isPlaying || radioActive) return;
    const track = AUDIO_TRACKS[currentTrackIndex];
    const id = window.setInterval(() => {
      setTrackProgressSec((prev) => {
        if (prev + 1 >= track.durationSec) {
          const nextIdx = (currentTrackIndex + 1) % AUDIO_TRACKS.length;
          setCurrentTrackIndex(nextIdx);
          const nextTrack = AUDIO_TRACKS[nextIdx];
          carAudio.startMusic(nextTrack.rootHz, nextTrack.bpm, volume);
          return 0;
        }
        return prev + 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [isPlaying, radioActive, currentTrackIndex, volume]);

  // Drive simulation loop + automatic navigation symbol previews
  useEffect(() => {
    if (!simDriving) {
      setTelemetry((prev) => ({
        ...prev,
        speedKmh: gpsCoords ? prev.speedKmh : 0,
        rpm: 780,
      }));
      return;
    }

    let phase = 0;
    let tick = 0;
    const demoRoute: { type: NavAlertType; dist: number }[] = [
      { type: 'right', dist: 180 },
      { type: 'traffic_light', dist: 90 },
      { type: 'left', dist: 240 },
      { type: 'stop', dist: 50 },
      { type: 'none', dist: 0 },
    ];

    setNavAlert({
      type: demoRoute[0].type,
      distanceM: demoRoute[0].dist,
      sourceApp: 'Google Maps · Ruta simulada',
      active: true,
    });

    const id = window.setInterval(() => {
      phase += 0.14;
      tick += 1;
      const targetSpeed = Math.max(0, 56 + Math.sin(phase) * 28 + Math.cos(phase * 0.4) * 14);
      const rpm = 950 + targetSpeed * 32;
      setTelemetry((prev) => ({
        ...prev,
        speedKmh: targetSpeed,
        rpm,
        headingDeg: (prev.headingDeg + 1.5) % 360,
        tripKm: prev.tripKm + targetSpeed / 3600 / 2,
      }));

      // Rotate simulated navigation sign every ~5 seconds
      if (tick % 10 === 0) {
        const nextStep = demoRoute[Math.floor(tick / 10) % demoRoute.length];
        setNavAlert({
          type: nextStep.type,
          distanceM: nextStep.dist,
          sourceApp: 'Google Maps · Ruta simulada',
          active: nextStep.type !== 'none',
        });
      }
    }, 500);

    return () => window.clearInterval(id);
  }, [simDriving, gpsCoords]);

  // When a navigation app is open (without full simulation), keep subtle motion and cycle turn signs
  useEffect(() => {
    if (!navAppActive || simDriving) return;
    const bridge = (
      window as unknown as {
        AndroidBridge?: { getNavigationAlertJson?: () => string };
      }
    ).AndroidBridge;
    if (bridge?.getNavigationAlertJson) return;

    const demoSteps: { type: NavAlertType; dist: number }[] = [
      { type: 'right', dist: 160 },
      { type: 'traffic_light', dist: 85 },
      { type: 'left', dist: 210 },
      { type: 'stop', dist: 45 },
      { type: 'none', dist: 0 },
    ];
    let stepIdx = 0;
    const id = window.setInterval(() => {
      stepIdx = (stepIdx + 1) % demoSteps.length;
      const next = demoSteps[stepIdx];
      setNavAlert((prev) => ({
        type: next.type,
        distanceM: next.dist,
        sourceApp: prev.sourceApp || 'Google Maps',
        active: next.type !== 'none',
      }));
    }, 4500);
    return () => window.clearInterval(id);
  }, [navAppActive, simDriving]);

  // Close modals on Escape
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setActiveModal(null);
        setShowAppDrawer(false);
        setPickingWingId(null);
        setPickingNotice(null);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  // Cleanup toast timer on unmount
  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const showLauncherToast = (message: string) => {
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    setLauncherToast(message);
    toastTimerRef.current = window.setTimeout(() => {
      setLauncherToast(null);
      toastTimerRef.current = null;
    }, 3200);
  };

  const updateSettings = (patch: Partial<LauncherSettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  };

  const handleAdjustVolume = (delta: number) => {
    setVolume((prev) => {
      const next = Math.max(0, Math.min(100, prev + delta));
      carAudio.setVolume(next);
      return next;
    });
    const bridge = (window as unknown as { AndroidBridge?: { adjustVolume?: (d: number) => void } })
      .AndroidBridge;
    bridge?.adjustVolume?.(delta);
  };

  const handleTogglePlay = () => {
    const bridge = (
      window as unknown as { AndroidBridge?: { mediaPlayPause?: () => void } }
    ).AndroidBridge;
    if (bridge?.mediaPlayPause && (liveMedia?.title || notificationAccessGranted)) {
      bridge.mediaPlayPause();
      return;
    }
    if (radioActive) {
      setRadioActive(false);
      carAudio.stop();
    }
    const track = AUDIO_TRACKS[currentTrackIndex];
    if (isPlaying) {
      setIsPlaying(false);
      carAudio.stop();
    } else {
      setRightDialMode('media');
      setIsPlaying(true);
      carAudio.startMusic(track.rootHz, track.bpm, volume);
    }
  };

  const handleSelectTrack = (idx: number) => {
    setRadioActive(false);
    setRightDialMode('media');
    setCurrentTrackIndex(idx);
    setTrackProgressSec(0);
    setIsPlaying(true);
    const t = AUDIO_TRACKS[idx];
    carAudio.startMusic(t.rootHz, t.bpm, volume);
  };

  const handleSelectStation = (station: RadioStation) => {
    setIsPlaying(false);
    setRightDialMode('radio');
    setRadioFreq(station.freq);
    setRadioActive(true);
    carAudio.startRadio(station.baseHz, volume);
  };

  const handleTuneStep = (delta: number) => {
    const nextFreq = Math.max(87.5, Math.min(108.0, Number((radioFreq + delta).toFixed(1))));
    setRadioFreq(nextFreq);
    const matched = RADIO_STATIONS.find((s) => Math.abs(s.freq - nextFreq) < 0.15);
    if (radioActive) {
      carAudio.startRadio(matched ? matched.baseHz : 180 + (nextFreq - 87.5) * 4, volume);
    }
  };

  const handleToggleRadio = () => {
    const bridge = (
      window as unknown as { AndroidBridge?: { mediaPlayPause?: () => void } }
    ).AndroidBridge;
    if (liveMedia?.isRadio && liveMedia.title && bridge?.mediaPlayPause) {
      bridge.mediaPlayPause();
      return;
    }
    if (radioActive) {
      setRadioActive(false);
      carAudio.stop();
    } else {
      setIsPlaying(false);
      setRightDialMode('radio');
      setRadioActive(true);
      const matched = RADIO_STATIONS.find((s) => Math.abs(s.freq - radioFreq) < 0.15);
      carAudio.startRadio(matched ? matched.baseHz : 196, volume);
    }
  };

  const handlePrevMedia = () => {
    carAudio.playClickBeep(520);
    const bridge = (
      window as unknown as { AndroidBridge?: { mediaPrev?: () => void } }
    ).AndroidBridge;
    if (bridge?.mediaPrev && (liveMedia?.title || notificationAccessGranted)) {
      bridge.mediaPrev();
      return;
    }
    if (rightDialMode === 'radio') {
      const idx = RADIO_STATIONS.findIndex((s) => Math.abs(s.freq - radioFreq) < 0.15);
      const prevIdx =
        idx === -1 ? 0 : (idx - 1 + RADIO_STATIONS.length) % RADIO_STATIONS.length;
      handleSelectStation(RADIO_STATIONS[prevIdx]);
    } else {
      handleSelectTrack(
        (currentTrackIndex - 1 + AUDIO_TRACKS.length) % AUDIO_TRACKS.length
      );
    }
  };

  const handleNextMedia = () => {
    carAudio.playClickBeep(560);
    const bridge = (
      window as unknown as { AndroidBridge?: { mediaNext?: () => void } }
    ).AndroidBridge;
    if (bridge?.mediaNext && (liveMedia?.title || notificationAccessGranted)) {
      bridge.mediaNext();
      return;
    }
    if (rightDialMode === 'radio') {
      const idx = RADIO_STATIONS.findIndex((s) => Math.abs(s.freq - radioFreq) < 0.15);
      const nextIdx = idx === -1 ? 0 : (idx + 1) % RADIO_STATIONS.length;
      handleSelectStation(RADIO_STATIONS[nextIdx]);
    } else {
      handleSelectTrack((currentTrackIndex + 1) % AUDIO_TRACKS.length);
    }
  };

  const handleToggleRightDialMode = () => {
    carAudio.playClickBeep(600);
    setRightDialMode((prev) => (prev === 'radio' ? 'media' : 'radio'));
  };

  const handleCycleNavAlert = () => {
    carAudio.playClickBeep(620);
    setNavAlert((prev) => {
      const idx = NAV_ALERT_SEQUENCE.indexOf(prev.type);
      const nextType = NAV_ALERT_SEQUENCE[(idx + 1) % NAV_ALERT_SEQUENCE.length];
      return {
        type: nextType,
        distanceM: nextType === 'stop' ? 45 : nextType === 'traffic_light' ? 95 : 150,
        sourceApp: 'Google Maps',
        active: nextType !== 'none',
      };
    });
  };

  const handleSetNavAlert = (type: NavAlertType, sourceApp = 'Google Maps') => {
    if (type !== 'none') setNavAppActive(true);
    setNavAlert({
      type,
      distanceM: type === 'stop' ? 45 : type === 'traffic_light' ? 95 : 150,
      sourceApp,
      active: type !== 'none',
    });
  };

  const handleToggleSimDriving = () => {
    carAudio.playClickBeep(640);
    setSimDriving((prev) => !prev);
  };

  const handleUpdateWing = (wingId: WingId, patch: Partial<WingSlotConfig>) => {
    setWings((prev) =>
      prev.map((w) => (w.id === wingId ? { ...w, ...patch } : w))
    );
  };

  const handleCycleWeatherScene = () => {
    carAudio.playClickBeep(680);
    const current = settings.weatherScene || 'auto';
    const idx = WEATHER_SCENE_ORDER.indexOf(current);
    const next = WEATHER_SCENE_ORDER[(idx + 1) % WEATHER_SCENE_ORDER.length];
    updateSettings({ weatherScene: next });
  };

  const handleRequestGps = () => {
    if (!('geolocation' in navigator)) return;
    navigator.geolocation.watchPosition(
      (pos) => {
        setGpsCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setGpsSatellites(14);
        if (typeof pos.coords.speed === 'number' && !Number.isNaN(pos.coords.speed)) {
          const kmh = Math.max(0, pos.coords.speed * 3.6);
          setTelemetry((prev) => ({
            ...prev,
            speedKmh: kmh,
            headingDeg:
              typeof pos.coords.heading === 'number' && !Number.isNaN(pos.coords.heading)
                ? pos.coords.heading
                : prev.headingDeg,
          }));
        }
      },
      () => {
        setSimDriving(true);
      },
      { enableHighAccuracy: true, maximumAge: 1000 }
    );
  };

  const handleLaunchPackage = (packageName: string, appName?: string) => {
    carAudio.playClickBeep(700);
    const label = appName || packageName;
    const isEsLocal = settings.language === 'es';
    const result = launchNativeApp(packageName);
    if (result === 'launched') {
      setShowAppDrawer(false);
      setActiveModal(null);
      return;
    }
    if (result === 'not_found') {
      showLauncherToast(
        isEsLocal
          ? `${label} (${packageName}) no está instalada en este dispositivo.`
          : `${label} (${packageName}) is not installed on this device.`
      );
      return;
    }
    showLauncherToast(
      isEsLocal
        ? `Vista previa PC: en Android abriría ${label} (${packageName})`
        : `PC preview: on Android this opens ${label} (${packageName})`
    );
  };

  const handleLaunchApp = (app: CarAppItem) => {
    carAudio.playClickBeep(700);
    const isEsLocal = settings.language === 'es';
    if (app.category === 'navi') {
      setNavAppActive(true);
      setNavAlert({
        type: 'right',
        distanceM: 180,
        sourceApp: app.name,
        active: true,
      });
    }
    const result = launchNativeApp(app.packageName);
    if (result === 'launched') {
      setShowAppDrawer(false);
      setActiveModal(null);
      return;
    }
    if (result === 'not_found') {
      showLauncherToast(
        isEsLocal
          ? `${app.name} (${app.packageName}) no está instalada en este dispositivo.`
          : `${app.name} (${app.packageName}) is not installed on this device.`
      );
      return;
    }
    if (app.deepLink === '#radio') {
      setRightDialMode('radio');
      setActiveModal('radio');
      return;
    }
    if (app.deepLink === '#obd') {
      setActiveModal('obd');
      return;
    }
    if (app.deepLink === '#settings') {
      setActiveModal('settings');
      return;
    }
    showLauncherToast(
      isEsLocal
        ? `Vista previa PC: en Android abriría ${app.name} (${app.packageName})`
        : `PC preview: on Android this opens ${app.name} (${app.packageName})`
    );
  };

  const handleWingClick = (wingId: WingId) => {
    carAudio.playClickBeep(580);
    if (wingId === 'apps') {
      setShowAppDrawer(true);
      return;
    }

    const isEsLocal = settings.language === 'es';
    const slot = wings.find((w) => w.id === wingId);
    const matchedApp = slot?.assignedAppId
      ? apps.find((a) => a.id === slot.assignedAppId)
      : slot?.assignedPackageName
        ? apps.find((a) => a.packageName.toLowerCase() === slot.assignedPackageName?.toLowerCase())
        : undefined;
    const assignedPkg = slot?.assignedPackageName || matchedApp?.packageName;
    const displayLabel =
      slot?.assignedAppName || matchedApp?.name || (isEsLocal ? slot?.labelEs : slot?.labelEn) || wingId;

    if (!assignedPkg) {
      setPickingNotice(null);
      setPickingWingId(wingId);
      return;
    }

    const { apps: installed, isNative } = getInstalledAppsFromNative();
    if (!isPackageInstalled(assignedPkg, installed, isNative)) {
      setPickingNotice(
        isEsLocal
          ? `La app vinculada (${assignedPkg}) no está instalada en este dispositivo. Elige una app instalada.`
          : `Linked app (${assignedPkg}) is not installed on this device. Pick an installed app.`
      );
      setPickingWingId(wingId);
      return;
    }

    const result = launchNativeApp(assignedPkg);
    if (result === 'launched') {
      if (wingId === 'navi') setNavAppActive(true);
      return;
    }
    if (result === 'not_found') {
      setPickingNotice(
        isEsLocal
          ? `La app vinculada (${assignedPkg}) no está instalada en este dispositivo. Elige una app instalada.`
          : `Linked app (${assignedPkg}) is not installed on this device. Pick an installed app.`
      );
      setPickingWingId(wingId);
      return;
    }

    showLauncherToast(
      isEsLocal
        ? `Vista previa PC: en Android abriría ${displayLabel} (${assignedPkg})`
        : `PC preview: on Android this opens ${displayLabel} (${assignedPkg})`
    );
  };

  const handleWingBindClick = (wingId: WingId) => {
    carAudio.playClickBeep(620);
    if (wingId === 'apps') {
      setShowAppDrawer(true);
      return;
    }
    setPickingNotice(null);
    setPickingWingId(wingId);
  };

  const handleOpenNowPlayingApp = () => {
    carAudio.playClickBeep(600);
    const isEsLocal = settings.language === 'es';
    if (liveMedia?.packageName) {
      const res = launchNativeApp(liveMedia.packageName);
      if (res === 'launched') return;
      if (res === 'not_found') {
        setPickingNotice(
          isEsLocal
            ? `La app multimedia (${liveMedia.packageName}) no está instalada. Elige una app.`
            : `Media app (${liveMedia.packageName}) is not installed. Pick an app.`
        );
        setPickingWingId('music');
        return;
      }
    }
    const musicSlot = wings.find((w) => w.id === 'music');
    const matchedMusicApp = musicSlot?.assignedAppId
      ? apps.find((a) => a.id === musicSlot.assignedAppId)
      : musicSlot?.assignedPackageName
        ? apps.find((a) => a.packageName.toLowerCase() === musicSlot.assignedPackageName?.toLowerCase())
        : undefined;
    const musicPkg = musicSlot?.assignedPackageName || matchedMusicApp?.packageName;
    if (musicPkg) {
      const res = launchNativeApp(musicPkg);
      if (res === 'launched') return;
      if (res === 'not_found') {
        setPickingNotice(
          isEsLocal
            ? `La app vinculada (${musicPkg}) no está instalada. Elige una app instalada.`
            : `Linked app (${musicPkg}) is not installed. Pick an installed app.`
        );
        setPickingWingId('music');
        return;
      }
    }
    setActiveModal(rightDialMode === 'radio' && radioActive ? 'radio' : 'music');
  };

  const handleOpenNotificationSettings = (): boolean => {
    carAudio.playClickBeep(620);
    const bridge = (
      window as unknown as {
        AndroidBridge?: { openNotificationListenerSettings?: () => void };
      }
    ).AndroidBridge;
    if (bridge?.openNotificationListenerSettings) {
      bridge.openNotificationListenerSettings();
      return true;
    }
    return false;
  };

  const handleAssignWingApp = (
    wingId: WingId,
    selected: { id?: string; name: string; packageName: string; color?: string }
  ) => {
    carAudio.playClickBeep(660);
    handleUpdateWing(wingId, {
      assignedAppId: selected.id,
      assignedAppName: selected.name,
      assignedPackageName: selected.packageName,
    });
    setPickingNotice(null);
    setPickingWingId(null);
  };

  const handleResetWingApp = (wingId: WingId) => {
    carAudio.playClickBeep(500);
    handleUpdateWing(wingId, {
      assignedAppId: undefined,
      assignedAppName: undefined,
      assignedPackageName: undefined,
    });
    setPickingNotice(null);
  };

  const handleAddApp = (name: string, packageName: string) => {
    const item: CarAppItem = {
      id: `custom-${Date.now()}`,
      name,
      category: 'utility',
      packageName,
      deepLink: `https://play.google.com/store/apps/details?id=${encodeURIComponent(packageName)}`,
      color: theme.accent,
      iconKey: 'globe',
    };
    setApps((prev) => [...prev, item]);
  };

  const activeStation = RADIO_STATIONS.find((s) => Math.abs(s.freq - radioFreq) < 0.15);
  const currentTrack = AUDIO_TRACKS[currentTrackIndex];
  const isEs = settings.language === 'es';

  const modalTitle = (() => {
    switch (activeModal) {
      case 'radio':
        return isEs ? 'Sintonizador FM' : 'FM Radio Tuner';
      case 'navi':
        return isEs ? 'Navegación GPS' : 'GPS Navigation';
      case 'music':
        return isEs ? 'Reproductor Multimedia' : 'Media Player';
      case 'phone':
        return isEs ? 'Teléfono Bluetooth' : 'Bluetooth Phone';
      case 'internet':
        return isEs ? 'Navegador y Accesos Web' : 'Car Web & Links';
      case 'apps':
        return isEs ? 'Cajón de Aplicaciones Android' : 'Android App Drawer';
      case 'obd':
        return isEs ? 'Diagnóstico OBD-II y TPMS' : 'OBD-II & TPMS Diagnostics';
      case 'settings':
        return isEs ? 'Configuración del Launcher' : 'Launcher Settings';
      case 'apk':
        return isEs ? 'Generador de APK para Android' : 'Android APK Project Builder';
      default:
        return '';
    }
  })();

  return (
    <main className="relative w-screen h-screen min-h-0 cockpit-bg overflow-hidden flex flex-col">
      {/* Night Dimmer Overlay */}
      {settings.dimmerLevel > 0 && (
        <div
          className="pointer-events-none fixed inset-0 z-40 transition-opacity duration-200"
          style={{
            backgroundColor: `rgba(0, 0, 0, ${settings.dimmerLevel === 1 ? 0.32 : 0.58})`,
          }}
        />
      )}

      {/* New Twin-Sphere Cockpit Interface */}
      <TwinSphereCockpit
        now={now}
        theme={theme}
        settings={settings}
        wings={wings}
        apps={apps}
        onWingClick={handleWingClick}
        onWingBindClick={handleWingBindClick}
        onOpenModal={(m) => {
          carAudio.playClickBeep(580);
          setActiveModal(m);
        }}
        rightDialMode={rightDialMode}
        onToggleRightDialMode={handleToggleRightDialMode}
        isPlaying={isPlaying}
        onTogglePlay={handleTogglePlay}
        onPrevMedia={handlePrevMedia}
        onNextMedia={handleNextMedia}
        currentTrack={currentTrack}
        trackProgressSec={trackProgressSec}
        radioActive={radioActive}
        onToggleRadio={handleToggleRadio}
        radioStationName={activeStation ? activeStation.name : 'FM Estéreo'}
        radioFreq={radioFreq}
        liveMedia={liveMedia}
        telemetry={telemetry}
        gpsSatellites={gpsSatellites}
        wifiOn={wifiOn}
        onToggleWifi={() => setWifiOn((w) => !w)}
        btOn={btOn}
        onToggleBt={() => setBtOn((b) => !b)}
        weatherTempC={weatherInfo.tempC}
        weatherScene={activeWeatherScene}
        weatherMode={settings.weatherScene || 'auto'}
        weatherInfo={weatherInfo}
        onCycleWeatherScene={handleCycleWeatherScene}
        simDriving={simDriving}
        onToggleSimDriving={handleToggleSimDriving}
        navAppActive={navAppActive}
        navAlert={navAlert}
        onCycleNavAlert={handleCycleNavAlert}
        onAdjustVolume={handleAdjustVolume}
        onCycleDimmer={() =>
          updateSettings({ dimmerLevel: (settings.dimmerLevel + 1) % 3 })
        }
        onOpenNowPlayingApp={handleOpenNowPlayingApp}
      />

      {/* Interactive Head-Unit Sub-Screen Modal */}
      {activeModal && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-md flex items-center justify-center p-3 sm:p-6"
          onClick={() => setActiveModal(null)}
        >
          <div
            className="w-full max-w-3xl max-h-[90vh] rounded-3xl bg-[#111318] border border-white/15 shadow-2xl flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="px-5 py-4 border-b border-white/10 flex items-center justify-between bg-zinc-950/70">
              <div className="flex items-center gap-3">
                <span
                  className="w-2.5 h-6 rounded-full"
                  style={{ backgroundColor: theme.accent }}
                />
                <h2 className="font-display font-bold text-2xl tracking-wide text-zinc-100">
                  {modalTitle}
                </h2>
              </div>

              <button
                onClick={() => setActiveModal(null)}
                className="min-w-[44px] min-h-[44px] px-3 rounded-xl bg-zinc-900 border border-white/10 hover:bg-zinc-800 text-zinc-200 flex items-center gap-1.5 text-xs font-medium cursor-pointer"
              >
                <X size={18} />
                <span className="hidden sm:inline">{isEs ? 'Volver' : 'Back'}</span>
              </button>
            </div>

            {/* Modal Content */}
            <div className="p-5 overflow-y-auto flex-1">
              {activeModal === 'radio' && (
                <RadioModule
                  theme={theme}
                  lang={settings.language}
                  stations={RADIO_STATIONS}
                  currentFreq={radioFreq}
                  radioActive={radioActive}
                  onSelectStation={handleSelectStation}
                  onTuneStep={handleTuneStep}
                  onToggleRadio={handleToggleRadio}
                />
              )}

              {activeModal === 'music' && (
                <CarMusicModule
                  theme={theme}
                  lang={settings.language}
                  tracks={AUDIO_TRACKS}
                  currentTrackIndex={currentTrackIndex}
                  isPlaying={isPlaying}
                  progressSec={trackProgressSec}
                  volume={volume}
                  onSelectTrack={handleSelectTrack}
                  onTogglePlay={handleTogglePlay}
                  onPrevTrack={() =>
                    handleSelectTrack(
                      (currentTrackIndex - 1 + AUDIO_TRACKS.length) % AUDIO_TRACKS.length
                    )
                  }
                  onNextTrack={() =>
                    handleSelectTrack((currentTrackIndex + 1) % AUDIO_TRACKS.length)
                  }
                  onAdjustVolume={handleAdjustVolume}
                />
              )}

              {activeModal === 'navi' && (
                <NaviModule
                  theme={theme}
                  lang={settings.language}
                  telemetry={telemetry}
                  gpsCoords={gpsCoords}
                  gpsSatellites={gpsSatellites}
                  simDriving={simDriving}
                  onToggleSimDriving={handleToggleSimDriving}
                  onRequestGps={handleRequestGps}
                  unit={settings.unit}
                  navAlert={navAlert}
                  onSetNavAlert={handleSetNavAlert}
                />
              )}

              {activeModal === 'phone' && (
                <PhoneModule theme={theme} lang={settings.language} />
              )}

              {activeModal === 'internet' && (
                <InternetModule theme={theme} lang={settings.language} />
              )}

              {activeModal === 'apps' && (
                <AppsModule
                  theme={theme}
                  lang={settings.language}
                  apps={apps}
                  onLaunchApp={handleLaunchApp}
                  onAddApp={handleAddApp}
                />
              )}

              {activeModal === 'obd' && (
                <ObdModule
                  theme={theme}
                  lang={settings.language}
                  telemetry={telemetry}
                  onResetTrip={() =>
                    setTelemetry((prev) => ({ ...prev, tripKm: 0 }))
                  }
                />
              )}

              {(activeModal === 'settings' || activeModal === 'apk') && (
                <SettingsAndApkModal
                  initialTab={activeModal === 'apk' ? 'apk' : 'settings'}
                  theme={theme}
                  settings={settings}
                  wings={wings}
                  apps={apps}
                  onUpdateWing={handleUpdateWing}
                  onUpdateSettings={updateSettings}
                  isInstallablePwa={isInstallable}
                  onInstallPwa={install}
                  notificationAccessGranted={notificationAccessGranted}
                  onOpenNotificationSettings={handleOpenNotificationSettings}
                  simDriving={simDriving}
                  onToggleSimDriving={handleToggleSimDriving}
                  onOpenWingPicker={(wingId) => {
                    setActiveModal(null);
                    setPickingNotice(null);
                    setPickingWingId(wingId);
                  }}
                />
              )}
            </div>
          </div>
        </div>
      )}

      {/* Full-screen Blue HUD App Drawer Overlay (APPS button) */}
      {showAppDrawer && (
        <AppDrawerOverlay
          fallbackApps={apps}
          lang={settings.language}
          onLaunchPackage={handleLaunchPackage}
          onClose={() => setShowAppDrawer(false)}
        />
      )}

      {/* Default App Binding Picker Modal (triggered by secondary inner icon buttons, long-press, Settings, or missing linked app) */}
      {pickingWingId && (() => {
        const targetWing = wings.find((w) => w.id === pickingWingId);
        if (!targetWing) return null;
        return (
          <WingAppPickerModal
            wing={targetWing}
            apps={apps}
            theme={theme}
            lang={settings.language}
            noticeMessage={pickingNotice}
            onSelectApp={(app) => handleAssignWingApp(pickingWingId, app)}
            onResetDefault={() => handleResetWingApp(pickingWingId)}
            onClose={() => {
              setPickingNotice(null);
              setPickingWingId(null);
            }}
          />
        );
      })()}

      {/* Non-blocking launcher notification toast */}
      {launcherToast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed top-4 left-1/2 -translate-x-1/2 z-[90] max-w-[90vw] px-5 py-3 rounded-2xl border border-amber-400/50 bg-[#0b1529]/95 text-amber-200 text-sm font-semibold shadow-[0_12px_32px_rgba(0,0,0,0.7)] backdrop-blur-md pointer-events-none text-center"
        >
          {launcherToast}
        </div>
      )}
    </main>
  );
}
