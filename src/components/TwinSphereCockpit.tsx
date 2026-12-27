import React from 'react';
import {
  BatteryCharging,
  Bluetooth,
  ChevronLeft,
  ChevronRight,
  Cloud,
  CloudLightning,
  CloudRain,
  CloudSnow,
  CloudSun,
  CornerUpLeft,
  CornerUpRight,
  Gauge,
  Globe,
  Grid,
  MapPin,
  Menu,
  Minus,
  Moon,
  Music,
  Navigation,
  Pause,
  Phone,
  Play,
  Plus,
  Radio,
  Satellite,
  Settings,
  Signal,
  Smartphone,
  Sparkles,
  Square,
  Sun,
  Sunrise,
  Sunset,
  Wifi,
  Wind,
} from 'lucide-react';
import {
  ActiveModal,
  AudioTrack,
  CarAppItem,
  LauncherSettings,
  LiveMediaState,
  LiveWeatherInfo,
  NavAlertState,
  ResolvedWeatherScene,
  RightDialMode,
  ThemePreset,
  VehicleTelemetry,
  WeatherScene,
  WingId,
  WingSlotConfig,
} from '../types/launcher';
import { WEATHER_PALETTES, WEATHER_SCENE_LABELS } from '../utils/weatherEngine';
import { WeatherBackdrop } from './WeatherBackdrop';

interface TwinSphereCockpitProps {
  now: Date;
  theme: ThemePreset;
  settings: LauncherSettings;
  wings: WingSlotConfig[];
  apps: CarAppItem[];
  onWingClick: (wingId: WingId) => void;
  onWingBindClick: (wingId: WingId) => void;
  onOpenModal: (modal: ActiveModal) => void;
  rightDialMode: RightDialMode;
  onToggleRightDialMode: () => void;
  isPlaying: boolean;
  onTogglePlay: () => void;
  onPrevMedia: () => void;
  onNextMedia: () => void;
  currentTrack: AudioTrack;
  trackProgressSec: number;
  radioActive: boolean;
  onToggleRadio: () => void;
  radioStationName: string;
  radioFreq: number;
  liveMedia?: LiveMediaState | null;
  telemetry: VehicleTelemetry;
  gpsSatellites: number;
  wifiOn: boolean;
  onToggleWifi: () => void;
  btOn: boolean;
  onToggleBt: () => void;
  weatherTempC: number;
  weatherScene: ResolvedWeatherScene;
  weatherMode: WeatherScene;
  weatherInfo: LiveWeatherInfo;
  onCycleWeatherScene: () => void;
  simDriving: boolean;
  onToggleSimDriving: () => void;
  navAppActive: boolean;
  navAlert: NavAlertState;
  onCycleNavAlert: () => void;
  onAdjustVolume: (delta: number) => void;
  onCycleDimmer: () => void;
  onOpenNowPlayingApp: () => void;
}

export const TwinSphereCockpit: React.FC<TwinSphereCockpitProps> = ({
  now,
  theme,
  settings,
  wings,
  apps,
  onWingClick,
  onWingBindClick,
  onOpenModal,
  rightDialMode,
  onToggleRightDialMode,
  isPlaying,
  onTogglePlay,
  onPrevMedia,
  onNextMedia,
  currentTrack,
  radioActive,
  onToggleRadio,
  radioStationName,
  radioFreq,
  liveMedia,
  telemetry,
  gpsSatellites,
  wifiOn,
  onToggleWifi,
  btOn,
  onToggleBt,
  weatherTempC,
  weatherScene,
  weatherMode,
  weatherInfo,
  onCycleWeatherScene,
  simDriving,
  onToggleSimDriving,
  navAppActive,
  navAlert,
  onCycleNavAlert,
  onAdjustVolume,
  onCycleDimmer,
  onOpenNowPlayingApp,
}) => {
  const isEs = settings.language === 'es';
  const weatherPalette = WEATHER_PALETTES[weatherScene];
  const weatherLabel = isEs
    ? weatherMode === 'auto'
      ? weatherInfo.source === 'live'
        ? weatherInfo.labelEs
        : weatherPalette.labelEs
      : WEATHER_SCENE_LABELS[weatherMode].es
    : weatherMode === 'auto'
      ? weatherInfo.source === 'live'
        ? weatherInfo.labelEn
        : weatherPalette.labelEn
      : WEATHER_SCENE_LABELS[weatherMode].en;

  const renderWeatherIcon = (size = 18, forceColor?: string) => {
    const cls = forceColor ? 'shrink-0 drop-shadow-[0_1px_2px_rgba(0,0,0,0.85)]' : 'shrink-0';
    const iconProps = forceColor ? { size, className: cls, color: forceColor, strokeWidth: 2.35 } : null;
    switch (weatherScene) {
      case 'sunrise':
        return iconProps ? <Sunrise {...iconProps} /> : <Sunrise size={size} className={`${cls} text-amber-300`} />;
      case 'sunny':
        return iconProps ? <Sun {...iconProps} /> : <Sun size={size} className={`${cls} text-yellow-300`} />;
      case 'sunset':
        return iconProps ? <Sunset {...iconProps} /> : <Sunset size={size} className={`${cls} text-orange-300`} />;
      case 'night':
        return iconProps ? <Moon {...iconProps} /> : <Moon size={size} className={`${cls} text-sky-200`} />;
      case 'starry':
        return iconProps ? <Sparkles {...iconProps} /> : <Sparkles size={size} className={`${cls} text-indigo-200`} />;
      case 'cloudy':
        return iconProps ? <Cloud {...iconProps} /> : <Cloud size={size} className={`${cls} text-slate-200`} />;
      case 'rain':
        return iconProps ? <CloudRain {...iconProps} /> : <CloudRain size={size} className={`${cls} text-sky-300`} />;
      case 'wind':
        return iconProps ? <Wind {...iconProps} /> : <Wind size={size} className={`${cls} text-teal-200`} />;
      case 'snow':
        return iconProps ? <CloudSnow {...iconProps} /> : <CloudSnow size={size} className={`${cls} text-sky-100`} />;
      case 'storm':
        return iconProps ? <CloudLightning {...iconProps} /> : <CloudLightning size={size} className={`${cls} text-violet-300`} />;
      default:
        return iconProps ? <CloudSun {...iconProps} /> : <CloudSun size={size} className={`${cls} text-amber-200`} />;
    }
  };

  // Clock & Date formatting
  const hours = now.getHours();
  const minutes = now.getMinutes();
  const displayHour = settings.use24h ? hours : hours % 12 || 12;
  const timeStr = `${displayHour.toString().padStart(2, '0')}:${minutes
    .toString()
    .padStart(2, '0')}`;
  const day = now.getDate().toString().padStart(2, '0');
  const month = (now.getMonth() + 1).toString().padStart(2, '0');
  const year = now.getFullYear();
  const dateNumeric = isEs ? `${day}-${month}-${year}` : `${month}-${day}-${year}`;
  const weekday = now.toLocaleDateString(isEs ? 'es-ES' : 'en-US', {
    weekday: 'long',
  });

  // Speedometer geometry inside central dial (viewBox 360x360)
  const isMph = settings.unit === 'mph';
  const speedValue = isMph
    ? Math.round(telemetry.speedKmh * 0.621371)
    : Math.round(telemetry.speedKmh);
  const maxSpeed = isMph ? 140 : 220;
  const speedRatio = Math.max(0, Math.min(1, speedValue / maxSpeed));
  const unitShortText = isMph ? 'MPH' : 'KM/H';

  const spR = 112;
  const spCirc = 2 * Math.PI * spR;
  const spTotalArc = spCirc * (240 / 360);
  const spActiveArc = spTotalArc * speedRatio;
  const needleAngleDeg = -120 + speedRatio * 240;

  // Integrated Radio / Media summary inside the main center dial
  const hasLiveSession = Boolean(liveMedia && (liveMedia.title || liveMedia.sourceName));
  const isRadioView = hasLiveSession ? Boolean(liveMedia?.isRadio) : rightDialMode === 'radio';
  const nowPlayingTitle = hasLiveSession
    ? liveMedia?.title || (isRadioView ? `${radioFreq.toFixed(1)} MHz` : currentTrack.title)
    : isRadioView
      ? radioStationName
      : currentTrack.title;
  const nowPlayingSubtitle = hasLiveSession
    ? liveMedia?.artist || liveMedia?.sourceName || (isRadioView ? 'En directo' : '')
    : isRadioView
      ? `${radioFreq.toFixed(1)} FM`
      : currentTrack.artist;
  const nowPlayingActive = hasLiveSession
    ? Boolean(liveMedia?.playing)
    : isRadioView
      ? radioActive
      : isPlaying;

  const shortTitle =
    nowPlayingTitle.length > 16
      ? `${nowPlayingTitle.slice(0, 15)}…`
      : nowPlayingTitle;
  const shortSubtitle =
    nowPlayingSubtitle.length > 18
      ? `${nowPlayingSubtitle.slice(0, 17)}…`
      : nowPlayingSubtitle;

  // Highway dash speed & car suspension cadence (animated when moving OR nav app active)
  const isCarMoving = telemetry.speedKmh > 1 || navAppActive;
  const effectiveSpeedKmh = telemetry.speedKmh > 1 ? telemetry.speedKmh : navAppActive ? 48 : 0;
  const roadDuration = isCarMoving
    ? `${Math.max(0.22, Math.min(1.5, 28 / effectiveSpeedKmh)).toFixed(2)}s`
    : '0s';
  const carMotionDuration = isCarMoving
    ? `${Math.max(0.75, Math.min(2.1, 95 / effectiveSpeedKmh)).toFixed(2)}s`
    : '2.6s';

  const wingSlotDefs: { id: WingId; defaultLabel: string; side: 'left' | 'right' }[] = [
    { id: 'radio', defaultLabel: 'RADIO', side: 'left' },
    { id: 'navi', defaultLabel: 'NAVI', side: 'left' },
    { id: 'music', defaultLabel: isEs ? 'MÚSICA' : 'MUSIC', side: 'left' },
    { id: 'phone', defaultLabel: isEs ? 'TELÉFONO' : 'PHONE', side: 'right' },
    { id: 'internet', defaultLabel: 'INTERNET', side: 'right' },
    { id: 'apps', defaultLabel: 'APPS', side: 'right' },
  ];

  const wingMeta = wingSlotDefs.map((slot) => {
    const cfg = wings.find((w) => w.id === slot.id);
    const linkedApp = cfg?.assignedAppId
      ? apps.find((a) => a.id === cfg.assignedAppId)
      : cfg?.assignedPackageName
        ? apps.find((a) => a.packageName.toLowerCase() === cfg.assignedPackageName?.toLowerCase())
        : undefined;
    const linkedName = cfg?.assignedAppName || linkedApp?.name || cfg?.assignedPackageName;
    const rawLabel = cfg
      ? isEs
        ? cfg.labelEs
        : cfg.labelEn
      : slot.defaultLabel;
    const label = rawLabel.trim().toUpperCase().slice(0, 10) || slot.defaultLabel;
    return {
      ...slot,
      label,
      linkedApp,
      linkedName,
      isLinked: Boolean(cfg?.assignedPackageName || cfg?.assignedAppId),
    };
  });

  const leftWings = wingMeta.filter((w) => w.side === 'left');
  const rightWings = wingMeta.filter((w) => w.side === 'right');

  // 7th Longitudinal "Now Playing" module metadata (live Android session or linked MÚSICA fallback)
  const musicWingMeta = wingMeta.find((w) => w.id === 'music');
  const linkedMusicName = musicWingMeta?.linkedName;
  const mediaSourceKey = `${liveMedia?.packageName || ''} ${liveMedia?.sourceName || ''} ${linkedMusicName || ''}`.toLowerCase();
  const isSpotifySource = mediaSourceKey.includes('spotify');
  const isDeezerSource = mediaSourceKey.includes('deezer');
  const isYtMusicSource = mediaSourceKey.includes('youtube') || mediaSourceKey.includes('ytmusic');
  const isAudibleSource = mediaSourceKey.includes('audible');
  const mediaBadgeColor = isSpotifySource
    ? '#1DB954'
    : isDeezerSource
      ? '#A238FF'
      : isYtMusicSource
        ? '#FF0033'
        : isAudibleSource
          ? '#F8991D'
          : '#FF9F1C';

  const bottomPlayerTitle = hasLiveSession
    ? liveMedia?.title || liveMedia?.sourceName || (isRadioView ? radioStationName : 'Music Player')
    : isPlaying
      ? currentTrack.title
      : radioActive
        ? radioStationName
        : linkedMusicName || 'Music Player';

  const bottomPlayerSubtitle = hasLiveSession
    ? liveMedia?.artist ||
      liveMedia?.sourceName ||
      (isRadioView ? (isEs ? 'En directo' : 'Live') : isEs ? 'Reproduciendo' : 'Playing')
    : isPlaying
      ? currentTrack.artist
      : radioActive
        ? `${radioFreq.toFixed(1)} FM`
        : linkedMusicName
          ? isEs
            ? 'Toca para abrir'
            : 'Tap to open'
          : isEs
            ? 'En espera'
            : 'Standby';

  const renderWingIcon = (id: WingId, size = 26) => {
    const props = { size, strokeWidth: 2.35, className: 'shrink-0' };
    switch (id) {
      case 'radio':
        return <Radio {...props} />;
      case 'navi':
        return <Navigation {...props} />;
      case 'music':
        return <Music {...props} />;
      case 'phone':
        return <Phone {...props} />;
      case 'internet':
        return <Globe {...props} />;
      case 'apps':
        return <Grid {...props} />;
    }
  };

  const renderNavAlertSymbol = () => {
    if (navAlert.type === 'none') return null;

    if (navAlert.type === 'left') {
      return (
        <div className="nav-alert-pulse flex items-center gap-2 drop-shadow-[0_8px_18px_rgba(0,0,0,0.85)]">
          <div
            className="px-3 py-1.5 rounded-2xl flex items-center gap-2 border-2 border-white/95 shadow-xl"
            style={{ backgroundColor: '#0f766e' }}
          >
            <CornerUpLeft size={26} className="text-white shrink-0" strokeWidth={3} />
            <div className="flex flex-col leading-tight text-left">
              <span className="font-mono-tabular text-xs font-extrabold text-white whitespace-nowrap">
                {navAlert.distanceM} m
              </span>
              <span className="text-[10px] font-bold text-emerald-100 whitespace-nowrap">
                {isEs ? 'Izquierda' : 'Left'}
              </span>
            </div>
          </div>
        </div>
      );
    }

    if (navAlert.type === 'right') {
      return (
        <div className="nav-alert-pulse flex items-center gap-2 drop-shadow-[0_8px_18px_rgba(0,0,0,0.85)]">
          <div
            className="px-3 py-1.5 rounded-2xl flex items-center gap-2 border-2 border-white/95 shadow-xl"
            style={{ backgroundColor: '#0f766e' }}
          >
            <CornerUpRight size={26} className="text-white shrink-0" strokeWidth={3} />
            <div className="flex flex-col leading-tight text-left">
              <span className="font-mono-tabular text-xs font-extrabold text-white whitespace-nowrap">
                {navAlert.distanceM} m
              </span>
              <span className="text-[10px] font-bold text-emerald-100 whitespace-nowrap">
                {isEs ? 'Derecha' : 'Right'}
              </span>
            </div>
          </div>
        </div>
      );
    }

    if (navAlert.type === 'stop') {
      return (
        <div className="nav-alert-pulse flex items-center gap-2 drop-shadow-[0_8px_18px_rgba(0,0,0,0.85)]">
          <svg width="46" height="46" viewBox="0 0 64 64" aria-label="STOP">
            <polygon
              points="20,4 44,4 60,20 60,44 44,60 20,60 4,44 4,20"
              fill="#dc2626"
              stroke="#ffffff"
              strokeWidth="4.2"
              strokeLinejoin="round"
            />
            <text
              x="32"
              y="39"
              textAnchor="middle"
              fill="#ffffff"
              fontFamily="var(--font-display)"
              fontWeight="700"
              fontSize="19"
              letterSpacing="1"
            >
              STOP
            </text>
          </svg>
          <span className="font-mono-tabular text-xs font-extrabold text-red-100 bg-slate-950/75 px-2 py-0.5 rounded-lg border border-red-300/40 whitespace-nowrap">
            {navAlert.distanceM} m
          </span>
        </div>
      );
    }

    if (navAlert.type === 'traffic_light') {
      return (
        <div className="nav-alert-pulse flex items-center gap-2 drop-shadow-[0_8px_18px_rgba(0,0,0,0.85)]">
          <svg width="34" height="50" viewBox="0 0 44 68" aria-label="Semáforo">
            <rect
              x="6"
              y="4"
              width="32"
              height="60"
              rx="10"
              fill="#0f172a"
              stroke="#f1f5f9"
              strokeWidth="2.8"
            />
            <circle cx="22" cy="18" r="7.5" fill="#ef4444" />
            <circle cx="22" cy="34" r="7.5" fill="#f59e0b" />
            <circle cx="22" cy="50" r="7.5" fill="#22c55e" fillOpacity="0.45" />
          </svg>
          <span className="font-mono-tabular text-xs font-extrabold text-amber-100 bg-slate-950/75 px-2 py-0.5 rounded-lg border border-amber-300/40 whitespace-nowrap">
            {navAlert.distanceM} m
          </span>
        </div>
      );
    }

    return null;
  };

  return (
    <div
      className="relative w-full h-full flex flex-col justify-between select-none overflow-hidden"
      style={
        {
          '--horizon-glow': weatherPalette.horizonGlow,
        } as React.CSSProperties
      }
    >
      {/* Dynamic Live Weather & Time-of-Day Animated Sky Backdrop */}
      <WeatherBackdrop scene={weatherScene} speedKmh={telemetry.speedKmh} />

      {/* Top Status Bar — compact high-contrast bar for 7" 1280x720 */}
      <header className="relative z-30 w-full h-[46px] px-3 flex items-center justify-between gap-2 text-white shrink-0 bg-slate-950/45 backdrop-blur-sm border-b border-white/15 drop-shadow-[0_2px_8px_rgba(0,0,0,0.45)]">
        <div className="flex items-center gap-1 sm:gap-1.5">
          <button
            type="button"
            onClick={onCycleNavAlert}
            title={isEs ? 'Probar alerta de navegación' : 'Cycle navigation alert'}
            className="min-w-[40px] min-h-[38px] flex items-center justify-center rounded-xl hover:bg-white/15 transition-colors cursor-pointer"
          >
            <ChevronLeft size={22} strokeWidth={2.4} />
          </button>
          <button
            type="button"
            onClick={() => onOpenModal('apps')}
            title={isEs ? 'Aplicaciones' : 'Apps'}
            className="min-w-[40px] min-h-[38px] flex items-center justify-center rounded-xl hover:bg-white/15 transition-colors cursor-pointer"
          >
            <Square size={16} strokeWidth={2.4} />
          </button>
          <button
            type="button"
            onClick={() => onOpenModal('settings')}
            title={isEs ? 'Ajustes' : 'Settings'}
            className="min-w-[40px] min-h-[38px] flex items-center justify-center rounded-xl hover:bg-white/15 transition-colors cursor-pointer"
          >
            <Menu size={21} strokeWidth={2.4} />
          </button>
          <button
            type="button"
            onClick={onCycleWeatherScene}
            title={
              isEs
                ? `Clima/cielo: ${weatherLabel} (pulsa para cambiar escena)`
                : `Weather/sky: ${weatherLabel} (tap to cycle scene)`
            }
            className="min-h-[38px] px-2.5 rounded-xl hover:bg-white/15 flex items-center gap-2 cursor-pointer transition-colors"
          >
            {renderWeatherIcon(18)}
            <span className="font-display font-bold text-lg sm:text-xl tracking-wide tabular-nums text-white">
              {weatherTempC}°C
            </span>
            <span className="hidden sm:inline text-xs font-semibold text-sky-100 whitespace-nowrap">
              {weatherLabel}
            </span>
          </button>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={onToggleSimDriving}
            title={isEs ? 'Simular conducción' : 'Simulate driving'}
            className="min-h-[38px] px-3 rounded-xl border text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap"
            style={{
              backgroundColor: simDriving ? theme.accentSoft : 'rgba(15,23,42,0.58)',
              borderColor: simDriving ? theme.accent : 'rgba(255,255,255,0.25)',
              color: simDriving ? theme.accent : '#f8fafc',
            }}
          >
            <Gauge size={16} />
            <span className="hidden sm:inline">
              {simDriving ? (isEs ? 'En Ruta' : 'Driving') : isEs ? 'Simular' : 'Sim'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => onOpenModal('obd')}
            title={isEs ? 'Diagnóstico OBD-II y Batería' : 'OBD-II & Battery'}
            className="min-h-[38px] px-2 rounded-xl hover:bg-white/15 flex items-center gap-1 text-xs sm:text-sm font-mono-tabular font-bold cursor-pointer"
          >
            <BatteryCharging size={17} className="text-zinc-100" />
            <span>{telemetry.batteryVolts.toFixed(1)}V</span>
          </button>

          <button
            type="button"
            onClick={onToggleBt}
            title={btOn ? 'Bluetooth Activo' : 'Bluetooth Apagado'}
            className="hidden sm:flex min-w-[36px] min-h-[36px] items-center justify-center rounded-xl hover:bg-white/15 cursor-pointer"
          >
            <Bluetooth size={18} style={{ color: btOn ? '#f8fafc' : '#64748b' }} />
          </button>

          <button
            type="button"
            onClick={() => onOpenModal('navi')}
            title={`GPS ${gpsSatellites} sat`}
            className="hidden sm:flex min-w-[36px] min-h-[36px] items-center justify-center rounded-xl hover:bg-white/15 cursor-pointer"
          >
            <MapPin size={18} className="text-zinc-100" />
          </button>

          <button
            type="button"
            onClick={onToggleWifi}
            title={wifiOn ? 'Wi-Fi Activo' : 'Wi-Fi Apagado'}
            className="hidden sm:flex min-w-[36px] min-h-[36px] items-center justify-center rounded-xl hover:bg-white/15 cursor-pointer"
          >
            <Wifi size={18} style={{ color: wifiOn ? '#f8fafc' : '#64748b' }} />
          </button>

          <Signal size={16} className="hidden md:block text-zinc-200" />

          <button
            type="button"
            onClick={() => onOpenModal('apk')}
            title={isEs ? 'Exportar proyecto APK' : 'Export APK project'}
            className="min-h-[38px] px-3 rounded-xl font-bold text-xs sm:text-sm text-zinc-950 flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 transition-transform active:scale-95"
            style={{ backgroundColor: theme.accent }}
          >
            <Smartphone size={16} />
            <span>APK</span>
          </button>
        </div>
      </header>

      {/* Main Centered Full-Viewport Stage (1280x720 optimized, NO right radio sphere) */}
      <div className="relative flex-1 w-full flex flex-col items-center justify-between overflow-hidden min-h-0">
        {/* Horizon subtle digital scanlines */}
        <div
          className="absolute inset-x-0 bottom-[26%] h-[22%] pointer-events-none horizon-scanlines opacity-65"
          aria-hidden="true"
        />

        {/* Perspective Weather-Aware Highway Backdrop — DEAD CENTER at x=600 (50%) */}
        <svg
          viewBox="0 0 1200 420"
          className="absolute inset-x-0 bottom-0 w-full h-[58%] pointer-events-none"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="horizonBeam" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor={weatherPalette.flareOuter} stopOpacity="0" />
              <stop offset="40%" stopColor={weatherPalette.flareOuter} stopOpacity="0.24" />
              <stop offset="49%" stopColor={weatherPalette.roadLine} stopOpacity="0.52" />
              <stop offset="53%" stopColor={weatherPalette.flareCore} stopOpacity="0.58" />
              <stop offset="68%" stopColor={weatherPalette.roadMid} stopOpacity="0.46" />
              <stop offset="100%" stopColor={weatherPalette.roadBottom} stopOpacity="0.92" />
            </linearGradient>
            <radialGradient id="vanishFlare" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor={weatherPalette.flareCore} stopOpacity="0.9" />
              <stop offset="28%" stopColor={weatherPalette.roadLine} stopOpacity="0.58" />
              <stop offset="62%" stopColor={weatherPalette.flareOuter} stopOpacity="0.24" />
              <stop offset="100%" stopColor={weatherPalette.roadBottom} stopOpacity="0" />
            </radialGradient>
            <linearGradient id="roadSurface" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor={weatherPalette.roadTop} stopOpacity={weatherPalette.wetRoad ? '0.92' : '0.82'} />
              <stop offset="28%" stopColor={weatherPalette.roadMid} stopOpacity="0.94" />
              <stop offset="100%" stopColor={weatherPalette.roadBottom} stopOpacity="1" />
            </linearGradient>
            <linearGradient id="railGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor={weatherPalette.railHighlight} stopOpacity="0.55" />
              <stop offset="45%" stopColor="#f1f5f9" stopOpacity="0.92" />
              <stop offset="100%" stopColor="#94a3b8" stopOpacity="0.95" />
            </linearGradient>
            <linearGradient id="railInner" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor={weatherPalette.roadLine} stopOpacity="0.38" />
              <stop offset="100%" stopColor={weatherPalette.roadBottom} stopOpacity="0.92" />
            </linearGradient>
            <linearGradient id="horizonFloorWave" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor={weatherPalette.ambientWave} stopOpacity="0.16" />
              <stop offset="50%" stopColor={weatherPalette.roadLine} stopOpacity="0.48" />
              <stop offset="100%" stopColor={weatherPalette.ambientWave} stopOpacity="0.16" />
            </linearGradient>
            <linearGradient id="carHeadBeam" x1="0%" y1="100%" x2="0%" y2="0%">
              <stop offset="0%" stopColor="#fef9c3" stopOpacity="0.55" />
              <stop offset="100%" stopColor="#fef9c3" stopOpacity="0" />
            </linearGradient>
          </defs>

          <rect x="0" y="0" width="1200" height="420" fill="url(#horizonBeam)" />
          <line x1="0" y1="192" x2="1200" y2="192" stroke={weatherPalette.roadLine} strokeOpacity="0.42" strokeWidth="1.4" />
          <ellipse cx="600" cy="192" rx="250" ry="60" fill="url(#vanishFlare)" />

          {/* Road deck centered at x=600 */}
          <polygon points="548,192 652,192 910,420 290,420" fill="url(#roadSurface)" />
          {weatherPalette.showHeadlights && (
            <g opacity="0.55">
              <polygon points="562,318 536,216 594,216" fill="url(#carHeadBeam)" />
              <polygon points="638,318 606,216 664,216" fill="url(#carHeadBeam)" />
            </g>
          )}
          <polygon points="538,192 549,192 300,420 276,420" fill="url(#railInner)" />
          <line x1="541" y1="192" x2="282" y2="420" stroke="url(#railGrad)" strokeWidth="4.2" />
          <line x1="546" y1="192" x2="296" y2="420" stroke="#f8fafc" strokeOpacity="0.72" strokeWidth="2.1" />
          <polygon points="651,192 662,192 924,420 900,420" fill="url(#railInner)" />
          <line x1="659" y1="192" x2="918" y2="420" stroke="url(#railGrad)" strokeWidth="4.2" />
          <line x1="654" y1="192" x2="904" y2="420" stroke="#f8fafc" strokeOpacity="0.72" strokeWidth="2.1" />

          <line
            x1="534"
            y1="194"
            x2="274"
            y2="420"
            stroke="#e2e8f0"
            strokeOpacity="0.62"
            strokeWidth="5"
            strokeDasharray="3 36"
            className={isCarMoving ? 'road-dash-moving' : ''}
            style={
              isCarMoving
                ? ({ '--road-speed': roadDuration } as React.CSSProperties)
                : undefined
            }
          />
          <line
            x1="666"
            y1="194"
            x2="926"
            y2="420"
            stroke="#e2e8f0"
            strokeOpacity="0.62"
            strokeWidth="5"
            strokeDasharray="3 36"
            className={isCarMoving ? 'road-dash-moving' : ''}
            style={
              isCarMoving
                ? ({ '--road-speed': roadDuration } as React.CSSProperties)
                : undefined
            }
          />
          {[0.14, 0.24, 0.35, 0.48, 0.62, 0.77, 0.91].map((t, idx) => {
            const y = 192 + t * 228;
            const halfW = 50 + t * 255;
            return (
              <line
                key={`rl-${idx}`}
                x1={600 - halfW}
                y1={y}
                x2={600 + halfW}
                y2={y}
                stroke={weatherPalette.roadLine}
                strokeOpacity={(weatherPalette.wetRoad ? 0.14 : 0.07) + t * 0.08}
                strokeWidth={weatherPalette.wetRoad ? '1.3' : '1'}
              />
            );
          })}
          {isCarMoving && (
            <g
              stroke={weatherPalette.roadLine}
              strokeOpacity="0.48"
              strokeWidth="2.4"
              strokeDasharray="18 32"
              className="road-dash-moving"
              style={{ '--road-speed': roadDuration } as React.CSSProperties}
            >
              <line x1="574" y1="194" x2="444" y2="420" />
              <line x1="626" y1="194" x2="756" y2="420" />
            </g>
          )}
          <line x1="574" y1="192" x2="452" y2="420" stroke="rgba(224,242,254,0.22)" strokeWidth="1.6" />
          <line x1="626" y1="192" x2="748" y2="420" stroke="rgba(224,242,254,0.22)" strokeWidth="1.6" />
          <line
            x1="600"
            y1="194"
            x2="600"
            y2="420"
            stroke={weatherPalette.roadLine}
            strokeOpacity="0.78"
            strokeWidth="3.8"
            strokeDasharray="24 24"
            className={isCarMoving ? 'road-dash-moving' : ''}
            style={
              isCarMoving
                ? ({ '--road-speed': roadDuration } as React.CSSProperties)
                : undefined
            }
          />
          <path
            d="M 0 388 Q 160 356 260 392 T 360 398"
            fill="none"
            stroke="url(#horizonFloorWave)"
            strokeWidth="2.5"
          />
          <path
            d="M 1200 388 Q 1040 356 940 392 T 840 398"
            fill="none"
            stroke="url(#horizonFloorWave)"
            strokeWidth="2.5"
          />
        </svg>

        {/* GRAND STADIUM / CAPSULE HUD CONTAINER (border-radius: 9999px — 100% WebView safe at 1280x720) */}
        <div className="relative z-10 w-full flex-1 flex items-center justify-center px-3 sm:px-5 pt-2 pb-1 min-h-0">
          <div
            className="relative w-full max-w-[1232px] px-6 sm:px-10 lg:px-12 py-3.5 sm:py-4 flex items-center justify-center transition-all duration-300"
            style={{
              borderRadius: '9999px',
              background: 'rgba(12, 22, 38, 0.32)',
              border: `2px solid ${weatherPalette.isDarkSky ? weatherPalette.glassStroke : 'rgba(224, 242, 254, 0.92)'}`,
              boxShadow: `0 0 0 3px rgba(15, 23, 42, 0.18), 0 0 0 5px rgba(125, 211, 252, 0.28), 0 0 34px ${weatherPalette.flareOuter}4d, 0 18px 46px rgba(0, 0, 0, 0.42), inset 0 0 26px rgba(255, 255, 255, 0.08)`,
              backdropFilter: 'blur(8px)',
              WebkitBackdropFilter: 'blur(8px)',
            }}
          >
            {/* Unified Inner Column matching exact edge-to-edge width from MÚSICA left edge to APPS right edge */}
            <div className="relative z-10 w-full max-w-[888px] flex flex-col items-center gap-2 sm:gap-2.5">
              {/* Top Bar inside capsule: OBD/TPMS (left) | Clock + Status (center) | Dimmer + Settings (right) */}
              <div className="w-full grid grid-cols-[1fr_auto_1fr] items-center gap-2 px-1 sm:px-2">
                {/* Esquina superior izquierda: OBD OK · TPMS OK encima de RADIO */}
                <div className="flex items-center justify-start pl-1 sm:pl-3">
                  <button
                    type="button"
                    onClick={() => onOpenModal('obd')}
                    title="OBD-II y TPMS"
                    className="h-7 px-3 rounded-full bg-slate-950/40 border border-[#FF9F1C]/50 inline-flex items-center gap-1.5 text-[11.5px] font-bold hover:bg-white/15 active:scale-95 transition-all cursor-pointer whitespace-nowrap drop-shadow-[0_1px_2px_rgba(0,0,0,0.85)]"
                    style={{ color: telemetry.engineOk && telemetry.tpmsOk ? '#FF9F1C' : '#ef4444' }}
                  >
                    <span>OBD {telemetry.engineOk ? 'OK' : '!'}</span>
                    <span>·</span>
                    <span>TPMS {telemetry.tpmsOk ? 'OK' : '!'}</span>
                  </button>
                </div>

                {/* Centro superior: Hora (blanco), Wi-Fi, GPS, FM/MEDIA, Clima (naranja #FF9F1C) */}
                <div className="flex items-center justify-center gap-1.5 sm:gap-2.5 drop-shadow-[0_2px_6px_rgba(0,0,0,0.8)]">
                  <span className="font-display font-bold text-lg sm:text-[21px] leading-none tracking-wide tabular-nums text-white pr-1 whitespace-nowrap drop-shadow-[0_1px_3px_rgba(0,0,0,0.9)]">
                    {timeStr}
                  </span>
                  <button
                    type="button"
                    onClick={onToggleWifi}
                    title={wifiOn ? 'Wi-Fi Activo' : 'Wi-Fi Apagado'}
                    className="w-8 h-7 rounded-full flex items-center justify-center hover:bg-white/15 active:scale-95 transition-all cursor-pointer"
                  >
                    <Wifi
                      size={18}
                      strokeWidth={2.4}
                      className="drop-shadow-[0_1px_2px_rgba(0,0,0,0.85)]"
                      style={{ color: wifiOn ? '#FF9F1C' : '#94a3b8' }}
                    />
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenModal('navi')}
                    title={`GPS ${gpsSatellites} sat`}
                    className="h-7 px-1.5 rounded-full flex items-center gap-1 hover:bg-white/15 active:scale-95 transition-all cursor-pointer"
                  >
                    <Satellite
                      size={16}
                      strokeWidth={2.4}
                      className="drop-shadow-[0_1px_2px_rgba(0,0,0,0.85)]"
                      style={{ color: '#FF9F1C' }}
                    />
                    <span
                      className="font-display font-bold text-sm tabular-nums drop-shadow-[0_1px_2px_rgba(0,0,0,0.85)]"
                      style={{ color: '#FF9F1C' }}
                    >
                      {gpsSatellites}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={onToggleRightDialMode}
                    title={
                      isRadioView
                        ? isEs
                          ? 'Modo Radio FM (pulsa para cambiar a Multimedia)'
                          : 'FM Radio mode (tap for Media)'
                        : isEs
                          ? 'Modo Multimedia (pulsa para cambiar a Radio FM)'
                          : 'Media mode (tap for FM Radio)'
                    }
                    className="h-7 px-2.5 rounded-full border border-white/25 bg-slate-950/35 hover:bg-white/15 flex items-center gap-1.5 text-[11px] font-bold tracking-wider uppercase text-sky-100 cursor-pointer transition-colors whitespace-nowrap"
                  >
                    {isRadioView ? (
                      <Radio size={12} style={{ color: '#FF9F1C' }} />
                    ) : (
                      <Music size={12} style={{ color: '#FF9F1C' }} />
                    )}
                    <span>{isRadioView ? `${radioFreq.toFixed(1)} FM` : 'MEDIA'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={onCycleWeatherScene}
                    title={isEs ? `Clima: ${weatherLabel}` : `Weather: ${weatherLabel}`}
                    className="h-7 px-1.5 rounded-full flex items-center gap-1 hover:bg-white/15 active:scale-95 transition-all cursor-pointer whitespace-nowrap"
                  >
                    {renderWeatherIcon(17, '#FF9F1C')}
                    <span className="font-display font-bold text-sm tabular-nums text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.85)]">
                      {weatherTempC >= 0 ? `+${weatherTempC}°` : `${weatherTempC}°`}
                    </span>
                  </button>
                </div>

                {/* Esquina superior derecha: Brillo (Sol) y Ajustes (Engranaje) encima de TELÉFONO */}
                <div className="flex items-center justify-end gap-1.5 sm:gap-2 pr-1 sm:pr-3">
                  <button
                    type="button"
                    onClick={onCycleDimmer}
                    title={isEs ? 'Brillo Día / Noche' : 'Day / Night Dimmer'}
                    aria-label={isEs ? 'Brillo Día / Noche' : 'Day / Night Dimmer'}
                    className="w-9 h-8 rounded-full bg-slate-950/35 border border-[#FF9F1C]/40 flex items-center justify-center hover:bg-white/15 active:scale-95 transition-all cursor-pointer"
                  >
                    <Sun
                      size={18}
                      strokeWidth={2.4}
                      className="drop-shadow-[0_1px_2px_rgba(0,0,0,0.85)]"
                      style={{ color: settings.dimmerLevel > 0 ? '#FF8C00' : '#FF9F1C' }}
                    />
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenModal('settings')}
                    title={isEs ? 'Ajustes' : 'Settings'}
                    aria-label={isEs ? 'Ajustes' : 'Settings'}
                    className="w-9 h-8 rounded-full bg-slate-950/35 border border-[#FF9F1C]/40 flex items-center justify-center hover:bg-white/15 active:scale-95 transition-all cursor-pointer"
                  >
                    <Settings
                      size={18}
                      strokeWidth={2.35}
                      className="drop-shadow-[0_1px_2px_rgba(0,0,0,0.85)]"
                      style={{ color: '#FF9F1C' }}
                    />
                  </button>
                </div>
              </div>

              {/* Main 3-Column Row: Left 3 Unified Modules | Center Speedometer + Quick Controls | Right 3 Unified Modules */}
              <div className="w-full grid grid-cols-[minmax(212px,304px)_auto_minmax(212px,304px)] items-center justify-center gap-3 sm:gap-4 lg:gap-5">
                {/* Columna Izquierda: 3 módulos unificados [Principal ~72% | línea punteada | Icono de vinculación ~28%] */}
                <div className="w-full flex flex-col justify-center gap-2.5">
                  {leftWings.map((w) => {
                    const mainTooltip = w.linkedName
                      ? `${w.label} → ${w.linkedName}`
                      : isEs
                        ? `${w.label} (pulsa para vincular app)`
                        : `${w.label} (tap to link app)`;
                    const secTooltip = isEs
                      ? `Vincular app predeterminada para ${w.label}`
                      : `Link default app for ${w.label}`;
                    return (
                      <div
                        key={w.id}
                        className="w-full h-[68px] sm:h-[70px] rounded-2xl border-2 overflow-hidden flex items-stretch transition-colors"
                        style={{
                          background:
                            'linear-gradient(180deg, rgba(22, 34, 58, 0.94) 0%, rgba(11, 19, 36, 0.97) 100%)',
                          borderColor: w.isLinked ? 'rgba(255, 159, 28, 0.55)' : 'rgba(203, 213, 225, 0.5)',
                          boxShadow: `0 8px 20px rgba(0,0,0,0.52), inset 4px 0 0 ${w.isLinked ? '#FF9F1C' : theme.accent}, inset 0 1px 0 rgba(255,255,255,0.18)`,
                        }}
                      >
                        <button
                          type="button"
                          onClick={() => onWingClick(w.id)}
                          title={mainTooltip}
                          className="flex-[1_1_72%] min-w-0 h-full px-3 sm:px-4 flex flex-col items-center justify-center gap-0.5 cursor-pointer transition-colors duration-100 hover:bg-white/[0.06] active:bg-white/[0.18] focus-visible:outline-none focus-visible:bg-white/[0.12] focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#FF9F1C]"
                          style={{
                            borderRight: '2px dashed rgba(255, 255, 255, 0.25)',
                          }}
                        >
                          <div className="flex items-center justify-center gap-2 text-white w-full">
                            <span className="font-display font-bold text-[18px] lg:text-[20px] leading-none tracking-wider text-white whitespace-nowrap truncate drop-shadow-[0_2px_6px_rgba(0,0,0,0.8)]">
                              {w.label}
                            </span>
                          </div>
                          {w.linkedName && (
                            <span className="text-[10.5px] font-semibold text-[#FF9F1C] max-w-full truncate leading-none">
                              {w.linkedName}
                            </span>
                          )}
                        </button>

                        <button
                          type="button"
                          onClick={() => onWingBindClick(w.id)}
                          title={secTooltip}
                          aria-label={secTooltip}
                          className="relative w-[28%] min-w-[68px] shrink-0 h-full flex items-center justify-center cursor-pointer transition-colors duration-100 bg-slate-950/35 hover:bg-white/[0.08] active:bg-white/[0.20] focus-visible:outline-none focus-visible:bg-white/[0.12] focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#FF9F1C]"
                        >
                          <span
                            className="drop-shadow-[0_1px_2px_rgba(0,0,0,0.85)]"
                            style={{ color: w.isLinked ? '#FF9F1C' : '#f8fafc' }}
                          >
                            {renderWingIcon(w.id, 24)}
                          </span>
                          {w.isLinked && (
                            <span
                              className="absolute top-2 right-2 w-2 h-2 rounded-full bg-[#FF9F1C]"
                              aria-hidden="true"
                            />
                          )}
                        </button>
                      </div>
                    );
                  })}
                </div>

                {/* Columna Central: Velocímetro limpio + Controles compactos de volumen y reproducción */}
                <div className="flex flex-col items-center justify-center gap-1.5">
                  {/* Velocímetro SVG puro (CERO botones position:absolute encima de "98.5 FM") */}
                  <div className="w-[206px] sm:w-[224px] lg:w-[240px] aspect-square shrink-0 flex items-center justify-center">
                  <svg
                    viewBox="0 0 360 360"
                    className="w-full h-full drop-shadow-[0_14px_28px_rgba(0,0,0,0.88)]"
                    role="img"
                    aria-label="Velocímetro y reproductor"
                  >
                    <defs>
                      <linearGradient id="hudChromeRing" x1="12%" y1="6%" x2="88%" y2="94%">
                        <stop offset="0%" stopColor="#f8fafc" stopOpacity="0.98" />
                        <stop offset="28%" stopColor={weatherPalette.glassStroke} />
                        <stop offset="52%" stopColor="#ffffff" stopOpacity="0.95" />
                        <stop offset="78%" stopColor={weatherPalette.flareOuter} stopOpacity="0.72" />
                        <stop offset="100%" stopColor={weatherPalette.railHighlight} stopOpacity="0.92" />
                      </linearGradient>
                      <radialGradient id="hudDialCore" cx="50%" cy="38%" r="64%">
                        <stop offset="0%" stopColor="#17243d" />
                        <stop offset="62%" stopColor="#0c1528" />
                        <stop offset="100%" stopColor="#050914" />
                      </radialGradient>
                    </defs>

                    <circle
                      cx="180"
                      cy="180"
                      r="173"
                      fill="none"
                      stroke={weatherPalette.glassStroke}
                      strokeOpacity="0.58"
                      strokeWidth="2.4"
                      strokeDasharray="2 7"
                    />
                    <circle
                      cx="180"
                      cy="180"
                      r="161"
                      fill="url(#hudDialCore)"
                      stroke="url(#hudChromeRing)"
                      strokeWidth="7.5"
                    />
                    <circle
                      cx="180"
                      cy="180"
                      r="149"
                      fill="none"
                      stroke="rgba(255,255,255,0.12)"
                      strokeWidth="12"
                    />

                    {/* Arco graduado de velocidad */}
                    <circle
                      cx="180"
                      cy="180"
                      r={spR}
                      fill="none"
                      stroke="rgba(148,163,184,0.22)"
                      strokeWidth="9"
                      strokeLinecap="round"
                      strokeDasharray={`${spTotalArc} ${spCirc}`}
                      transform="rotate(150 180 180)"
                    />
                    <circle
                      cx="180"
                      cy="180"
                      r={spR}
                      fill="none"
                      stroke={theme.accent}
                      strokeWidth="9"
                      strokeLinecap="round"
                      strokeDasharray={`${spActiveArc} ${spCirc}`}
                      transform="rotate(150 180 180)"
                      className="transition-all duration-300"
                    />

                    {Array.from({ length: 13 }).map((_, i) => {
                      const deg = 150 + i * 20;
                      const rad = (deg * Math.PI) / 180;
                      const inner = i % 2 === 0 ? 119 : 124;
                      const outer = 131;
                      const isRedline = i >= 10;
                      return (
                        <line
                          key={`tick-${i}`}
                          x1={180 + inner * Math.cos(rad)}
                          y1={180 + inner * Math.sin(rad)}
                          x2={180 + outer * Math.cos(rad)}
                          y2={180 + outer * Math.sin(rad)}
                          stroke={isRedline ? '#ef4444' : 'rgba(241,245,249,0.75)'}
                          strokeWidth={i % 2 === 0 ? '2.6' : '1.6'}
                          strokeLinecap="round"
                        />
                      );
                    })}

                    {/* Aguja del velocímetro */}
                    <g
                      transform={`rotate(${needleAngleDeg} 180 180)`}
                      className="transition-transform duration-300"
                    >
                      <line
                        x1="180"
                        y1="142"
                        x2="180"
                        y2="68"
                        stroke={theme.accent}
                        strokeWidth="4.2"
                        strokeLinecap="round"
                        strokeOpacity="0.92"
                      />
                    </g>

                    {/* Núcleo clickable del velocímetro */}
                    <g onClick={onToggleSimDriving} className="cursor-pointer">
                      <circle cx="180" cy="180" r="96" fill="transparent" />
                      <text
                        x="180"
                        y="124"
                        textAnchor="middle"
                        fill="#e2e8f0"
                        fontFamily="var(--font-sans)"
                        fontWeight="700"
                        fontSize="16"
                        letterSpacing="1.8"
                      >
                        {unitShortText}
                      </text>
                      <text
                        x="180"
                        y="206"
                        textAnchor="middle"
                        fill="#ffffff"
                        fontFamily="var(--font-sans)"
                        fontWeight="700"
                        fontSize="98"
                        className="tabular-nums"
                      >
                        {speedValue}
                      </text>
                      <rect x="122" y="222" width="116" height="7" rx="3.5" fill="#1e293b" />
                      <rect
                        x="122"
                        y="222"
                        width={Math.round((telemetry.fuelPercent / 100) * 116)}
                        height="7"
                        rx="3.5"
                        fill={theme.accent}
                      />
                      <text
                        x="180"
                        y="248"
                        textAnchor="middle"
                        fill="#cbd5e1"
                        fontFamily="var(--font-mono)"
                        fontSize="13.5"
                        fontWeight="600"
                      >
                        {Math.round(telemetry.rpm)} RPM
                      </text>
                    </g>

                    {/* Emisora / Pista activa bien legible, SIN ningún botón superpuesto */}
                    <g
                      onClick={() => onOpenModal(isRadioView ? 'radio' : 'music')}
                      className="cursor-pointer"
                    >
                      <text
                        x="180"
                        y="286"
                        textAnchor="middle"
                        fill="#f8fafc"
                        fontFamily="var(--font-sans)"
                        fontWeight="700"
                        fontSize="15.5"
                      >
                        {shortTitle}
                      </text>
                      <text
                        x="180"
                        y="309"
                        textAnchor="middle"
                        fill={theme.accent}
                        fontFamily="var(--font-sans)"
                        fontWeight="700"
                        fontSize="13.5"
                      >
                        {shortSubtitle}
                      </text>
                    </g>
                  </svg>
                </div>

                {/* Fila compacta de controles multimedia y volumen debajo del velocímetro */}
                <div className="flex items-center justify-center gap-2 pt-0.5">
                  <button
                    type="button"
                    onClick={() => onAdjustVolume(-5)}
                    aria-label="Bajar volumen"
                    className="w-8 h-8 rounded-full bg-white/8 hover:bg-white/18 border border-white/15 flex items-center justify-center text-zinc-100 active:scale-90 transition-all cursor-pointer"
                  >
                    <Minus size={16} strokeWidth={2.6} />
                  </button>
                  <button
                    type="button"
                    onClick={onPrevMedia}
                    aria-label="Anterior"
                    className="w-8 h-8 rounded-full bg-white/8 hover:bg-white/18 border border-white/15 flex items-center justify-center text-zinc-100 active:scale-90 transition-all cursor-pointer"
                  >
                    <ChevronLeft size={18} strokeWidth={2.6} />
                  </button>
                  <button
                    type="button"
                    onClick={isRadioView ? onToggleRadio : onTogglePlay}
                    aria-label={nowPlayingActive ? 'Pausar' : 'Reproducir'}
                    className="w-9 h-9 rounded-full flex items-center justify-center text-zinc-950 hover:brightness-110 active:scale-90 transition-all cursor-pointer shadow-lg"
                    style={{ backgroundColor: theme.accent }}
                  >
                    {nowPlayingActive ? (
                      <Pause size={16} fill="currentColor" strokeWidth={1.8} />
                    ) : (
                      <Play size={16} fill="currentColor" strokeWidth={1.8} className="translate-x-[0.5px]" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={onNextMedia}
                    aria-label="Siguiente"
                    className="w-8 h-8 rounded-full bg-white/8 hover:bg-white/18 border border-white/15 flex items-center justify-center text-zinc-100 active:scale-90 transition-all cursor-pointer"
                  >
                    <ChevronRight size={18} strokeWidth={2.6} />
                  </button>
                  <button
                    type="button"
                    onClick={() => onAdjustVolume(5)}
                    aria-label="Subir volumen"
                    className="w-8 h-8 rounded-full bg-white/8 hover:bg-white/18 border border-white/15 flex items-center justify-center text-zinc-100 active:scale-90 transition-all cursor-pointer"
                  >
                    <Plus size={16} strokeWidth={2.6} />
                  </button>
                </div>
              </div>

              {/* Columna Derecha: 3 módulos unificados [Icono de vinculación ~28% | línea punteada | Principal ~72%] */}
              <div className="w-full flex flex-col justify-center gap-2.5">
                {rightWings.map((w) => {
                  const mainTooltip = w.linkedName
                    ? `${w.label} → ${w.linkedName}`
                    : isEs
                      ? `${w.label} (pulsa para vincular app)`
                      : `${w.label} (tap to link app)`;
                  const secTooltip = isEs
                    ? `Vincular app predeterminada para ${w.label}`
                    : `Link default app for ${w.label}`;
                  return (
                    <div
                      key={w.id}
                      className="w-full h-[68px] sm:h-[70px] rounded-2xl border-2 overflow-hidden flex items-stretch transition-colors"
                      style={{
                        background:
                          'linear-gradient(180deg, rgba(22, 34, 58, 0.94) 0%, rgba(11, 19, 36, 0.97) 100%)',
                        borderColor: w.isLinked ? 'rgba(255, 159, 28, 0.55)' : 'rgba(203, 213, 225, 0.5)',
                        boxShadow: `0 8px 20px rgba(0,0,0,0.52), inset -4px 0 0 ${w.isLinked ? '#FF9F1C' : theme.accent}, inset 0 1px 0 rgba(255,255,255,0.18)`,
                      }}
                    >
                      <button
                        type="button"
                        onClick={() => onWingBindClick(w.id)}
                        title={secTooltip}
                        aria-label={secTooltip}
                        className="relative w-[28%] min-w-[68px] shrink-0 h-full flex items-center justify-center cursor-pointer transition-colors duration-100 bg-slate-950/35 hover:bg-white/[0.08] active:bg-white/[0.20] focus-visible:outline-none focus-visible:bg-white/[0.12] focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#FF9F1C]"
                      >
                        <span
                          className="drop-shadow-[0_1px_2px_rgba(0,0,0,0.85)]"
                          style={{ color: w.isLinked ? '#FF9F1C' : '#f8fafc' }}
                        >
                          {renderWingIcon(w.id, 24)}
                        </span>
                        {w.isLinked && (
                          <span
                            className="absolute top-2 left-2 w-2 h-2 rounded-full bg-[#FF9F1C]"
                            aria-hidden="true"
                          />
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => onWingClick(w.id)}
                        title={mainTooltip}
                        className="flex-[1_1_72%] min-w-0 h-full px-3 sm:px-4 flex flex-col items-center justify-center gap-0.5 cursor-pointer transition-colors duration-100 hover:bg-white/[0.06] active:bg-white/[0.18] focus-visible:outline-none focus-visible:bg-white/[0.12] focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#FF9F1C]"
                        style={{
                          borderLeft: '2px dashed rgba(255, 255, 255, 0.25)',
                        }}
                      >
                        <div className="flex items-center justify-center gap-2 text-white w-full">
                          <span className="font-display font-bold text-[18px] lg:text-[20px] leading-none tracking-wider text-white whitespace-nowrap truncate drop-shadow-[0_2px_6px_rgba(0,0,0,0.8)]">
                            {w.label}
                          </span>
                        </div>
                        {w.linkedName && (
                          <span className="text-[10.5px] font-semibold text-[#FF9F1C] max-w-full truncate leading-none">
                            {w.linkedName}
                          </span>
                        )}
                      </button>
                    </div>
                  );
                })}
              </div>
              </div>

              {/* 7º Módulo Longitudinal Inferior: Reproductor Multimedia en Vivo (MÚSICA → APPS) */}
              <div
                className="w-full h-[68px] sm:h-[72px] rounded-2xl border-2 overflow-hidden flex items-stretch transition-colors"
                style={{
                  background:
                    'linear-gradient(180deg, rgba(16, 26, 46, 0.94) 0%, rgba(9, 16, 30, 0.97) 100%)',
                  borderColor: nowPlayingActive
                    ? 'rgba(255, 159, 28, 0.65)'
                    : 'rgba(203, 213, 225, 0.48)',
                  boxShadow:
                    '0 8px 22px rgba(0,0,0,0.55), inset 0 1px 0 rgba(255,255,255,0.16)',
                }}
              >
                {/* Pista anterior (<) */}
                <button
                  type="button"
                  onClick={onPrevMedia}
                  aria-label={isEs ? 'Pista anterior' : 'Previous track'}
                  title={isEs ? 'Pista anterior' : 'Previous track'}
                  className="w-[74px] sm:w-[88px] shrink-0 h-full flex items-center justify-center bg-slate-950/35 hover:bg-white/[0.08] active:bg-white/[0.20] text-zinc-100 cursor-pointer transition-colors duration-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#FF9F1C]"
                  style={{ borderRight: '2px dashed rgba(255, 255, 255, 0.22)' }}
                >
                  <ChevronLeft size={30} strokeWidth={2.5} />
                </button>

                {/* Centro interactivo: carátula/icono + título + artista/estado */}
                <button
                  type="button"
                  onClick={onOpenNowPlayingApp}
                  title={
                    isEs
                      ? `Abrir ${liveMedia?.sourceName || linkedMusicName || 'reproductor multimedia'}`
                      : `Open ${liveMedia?.sourceName || linkedMusicName || 'media player'}`
                  }
                  className="flex-1 min-w-0 h-full px-3 sm:px-5 flex items-center justify-center gap-3 sm:gap-4 hover:bg-white/[0.06] active:bg-white/[0.16] cursor-pointer transition-colors duration-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#FF9F1C]"
                >
                  {/* Miniatura de carátula o icono de la app activa */}
                  <div
                    className="w-11 h-11 sm:w-12 sm:h-12 rounded-xl overflow-hidden shrink-0 flex items-center justify-center border shadow-md"
                    style={{
                      backgroundColor: 'rgba(6, 12, 24, 0.85)',
                      borderColor: liveMedia?.artBase64
                        ? 'rgba(255, 255, 255, 0.25)'
                        : `${mediaBadgeColor}70`,
                    }}
                  >
                    {liveMedia?.artBase64 ? (
                      <img
                        src={liveMedia.artBase64}
                        alt={bottomPlayerTitle}
                        className="w-full h-full object-cover"
                      />
                    ) : isRadioView && (hasLiveSession || radioActive) ? (
                      <Radio size={23} strokeWidth={2.3} style={{ color: '#FF9F1C' }} />
                    ) : (
                      <Music size={23} strokeWidth={2.3} style={{ color: mediaBadgeColor }} />
                    )}
                  </div>

                  {/* Título y artista/estado */}
                  <div className="min-w-0 flex flex-col items-start justify-center text-left leading-tight">
                    <span className="font-display font-bold text-[17px] sm:text-[19px] text-white tracking-wide truncate max-w-full drop-shadow-[0_1px_3px_rgba(0,0,0,0.85)]">
                      {bottomPlayerTitle}
                    </span>
                    <span className="flex items-center gap-1.5 text-[12.5px] sm:text-[13.5px] font-bold text-[#FF9F1C] truncate max-w-full drop-shadow-[0_1px_2px_rgba(0,0,0,0.85)]">
                      {nowPlayingActive && (
                        <span
                          className="w-2 h-2 rounded-full bg-[#FF9F1C] shrink-0 animate-pulse"
                          aria-hidden="true"
                        />
                      )}
                      <span className="truncate">{bottomPlayerSubtitle}</span>
                    </span>
                  </div>
                </button>

                {/* Pista siguiente (>) */}
                <button
                  type="button"
                  onClick={onNextMedia}
                  aria-label={isEs ? 'Pista siguiente' : 'Next track'}
                  title={isEs ? 'Pista siguiente' : 'Next track'}
                  className="w-[74px] sm:w-[88px] shrink-0 h-full flex items-center justify-center bg-slate-950/35 hover:bg-white/[0.08] active:bg-white/[0.20] text-zinc-100 cursor-pointer transition-colors duration-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#FF9F1C]"
                  style={{ borderLeft: '2px dashed rgba(255, 255, 255, 0.22)' }}
                >
                  <ChevronRight size={30} strokeWidth={2.5} />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Lower Centered Road Corridor: Animated Car + Google Maps Turn / STOP / Traffic Light Alerts */}
        <div className="relative z-20 w-full h-[146px] sm:h-[160px] shrink-0 flex flex-col items-center justify-end pb-2 pointer-events-none">
          {/* Date & Weekday pinned cleanly in bottom-left corner (zero interference with car animation) */}
          <div
            className="absolute bottom-2.5 left-4 sm:left-6 flex items-baseline gap-2.5 text-left pointer-events-auto"
            aria-label="Fecha actual"
          >
            <span className="font-mono-tabular text-sm sm:text-base font-bold text-white tracking-wider drop-shadow-[0_2px_6px_rgba(0,0,0,0.9)]">
              {dateNumeric}
            </span>
            <span className="text-sm sm:text-base font-semibold text-sky-100/90 capitalize drop-shadow-[0_2px_6px_rgba(0,0,0,0.9)]">
              {weekday}
            </span>
          </div>

          {/* Active navigation turn/STOP/traffic-light symbol */}
          <div className="min-h-[48px] flex items-end justify-center mb-1">
            {renderNavAlertSymbol()}
          </div>

          {/* Moving Car */}
          <button
            type="button"
            onClick={onCycleNavAlert}
            title={
              isEs
                ? 'Pulsa para probar alertas de navegación (izq, der, STOP, semáforo)'
                : 'Tap to cycle navigation alert symbol'
            }
            className={`relative pointer-events-auto cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 rounded-2xl ${
              isCarMoving ? 'car-float' : 'car-idle'
            }`}
            style={{ '--car-motion-speed': carMotionDuration } as React.CSSProperties}
          >
            {isCarMoving && (
              <div
                className="pointer-events-none absolute inset-x-[-28px] inset-y-0 overflow-visible"
                aria-hidden="true"
              >
                <span
                  className="road-streak absolute left-1 top-1 w-[2px] h-10 rounded-full bg-gradient-to-b from-transparent via-sky-200/80 to-transparent"
                  style={{ '--road-speed': roadDuration } as React.CSSProperties}
                />
                <span
                  className="road-streak absolute right-1 top-3 w-[2px] h-12 rounded-full bg-gradient-to-b from-transparent via-sky-200/80 to-transparent"
                  style={{ '--road-speed': roadDuration, animationDelay: '0.28s' } as React.CSSProperties}
                />
              </div>
            )}
            <svg
              className="w-[126px] sm:w-[144px] h-auto drop-shadow-[0_14px_24px_rgba(0,0,0,0.9)]"
              viewBox="0 0 180 100"
              aria-label="Vehículo en ruta"
            >
              <defs>
                <linearGradient id="carBody" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#94a3b8" />
                  <stop offset="32%" stopColor="#334155" />
                  <stop offset="78%" stopColor="#172033" />
                  <stop offset="100%" stopColor="#090d16" />
                </linearGradient>
                <linearGradient id="rearGlass" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#0f172a" />
                  <stop offset="55%" stopColor="#1e3a8a" stopOpacity="0.55" />
                  <stop offset="100%" stopColor="#070a12" />
                </linearGradient>
                <radialGradient id="tailGlow" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#ff4d4d" stopOpacity="0.95" />
                  <stop offset="50%" stopColor="#ef4444" stopOpacity="0.45" />
                  <stop offset="100%" stopColor="#ef4444" stopOpacity="0" />
                </radialGradient>
              </defs>
              <ellipse cx="90" cy="86" rx="64" ry="9" fill="#020617" fillOpacity="0.92" />
              <ellipse cx="90" cy="84" rx="58" ry="5.5" fill="#ef4444" fillOpacity="0.22" />
              <ellipse cx="42" cy="84" rx="18" ry="4" fill="#ef4444" fillOpacity="0.34" />
              <ellipse cx="138" cy="84" rx="18" ry="4" fill="#ef4444" fillOpacity="0.34" />
              <rect x="24" y="63" width="18" height="21" rx="5" fill="#090a0e" />
              <rect x="138" y="63" width="18" height="21" rx="5" fill="#090a0e" />
              <path d="M37 36 L24 35 L23 40 L36 41 Z" fill="#1e293b" stroke="#64748b" strokeWidth="1" />
              <path d="M143 36 L156 35 L157 40 L144 41 Z" fill="#1e293b" stroke="#64748b" strokeWidth="1" />
              <path d="M51 15 Q90 9 129 15 L139 27 Q90 23 41 27 Z" fill="url(#carBody)" stroke="#cbd5e1" strokeWidth="1.5" />
              <path d="M43 26 Q90 21 137 26 L146 41 Q90 38 34 41 Z" fill="url(#rearGlass)" stroke="#94a3b8" strokeWidth="1.6" />
              <path d="M54 27 Q90 23 126 27" stroke="#f8fafc" strokeOpacity="0.38" strokeWidth="1.3" fill="none" />
              <rect x="77" y="23" width="26" height="2.4" rx="1.2" fill="#ff3b30" />
              <path d="M30 41 Q90 36.5 150 41 L147 45 Q90 41.5 33 45 Z" fill="#1e293b" stroke="#cbd5e1" strokeWidth="1.2" />
              <path d="M26 44 Q90 39 154 44 L159 68 Q155 78 140 78 L40 78 Q25 78 21 68 Z" fill="url(#carBody)" stroke="#94a3b8" strokeWidth="1.8" />
              <path d="M36 47 Q90 44 144 47" stroke="#e2e8f0" strokeOpacity="0.35" strokeWidth="1.2" fill="none" />
              <line x1="56" y1="54.5" x2="124" y2="54.5" stroke="#ef4444" strokeOpacity="0.65" strokeWidth="2.2" />
              <circle cx="42" cy="54" r="14" fill="url(#tailGlow)" />
              <circle cx="138" cy="54" r="14" fill="url(#tailGlow)" />
              <path d="M28 50 L58 53 L55 59 L27 56.5 Z" fill="#ff2d20" stroke="#fecaca" strokeWidth="0.7" />
              <path d="M152 50 L122 53 L125 59 L153 56.5 Z" fill="#ff2d20" stroke="#fecaca" strokeWidth="0.7" />
              <path d="M32 52.5 L51 54.5" stroke="#fee2e2" strokeWidth="1.5" strokeLinecap="round" />
              <path d="M148 52.5 L129 54.5" stroke="#fee2e2" strokeWidth="1.5" strokeLinecap="round" />
              <rect x="71" y="58.5" width="38" height="10.5" rx="2.2" fill="#0b0f19" stroke="#64748b" strokeWidth="1" />
              <rect x="74" y="60.5" width="32" height="6.5" rx="1" fill="#e2e8f0" fillOpacity="0.88" />
              <rect x="74" y="60.5" width="5" height="6.5" rx="0.8" fill="#1d4ed8" />
              <path d="M40 71 L140 71 L135 78 L45 78 Z" fill="#090c14" stroke="#475569" strokeWidth="1" />
              <line x1="76" y1="71.5" x2="74" y2="77.5" stroke="#475569" strokeWidth="1.2" />
              <line x1="90" y1="71.5" x2="90" y2="77.5" stroke="#475569" strokeWidth="1.2" />
              <line x1="104" y1="71.5" x2="106" y2="77.5" stroke="#475569" strokeWidth="1.2" />
              <ellipse cx="52" cy="74.5" rx="6.5" ry="2.8" fill="#1e293b" stroke="#cbd5e1" strokeWidth="1.2" />
              <ellipse cx="128" cy="74.5" rx="6.5" ry="2.8" fill="#1e293b" stroke="#cbd5e1" strokeWidth="1.2" />
              <rect
                x="31"
                y="88"
                width="24"
                height={weatherPalette.wetRoad ? '7' : '4'}
                rx="2"
                fill="#ef4444"
                fillOpacity={weatherPalette.wetRoad ? '0.68' : '0.5'}
                className={isCarMoving ? 'taillight-pulse' : ''}
              />
              <rect
                x="125"
                y="88"
                width="24"
                height={weatherPalette.wetRoad ? '7' : '4'}
                rx="2"
                fill="#ef4444"
                fillOpacity={weatherPalette.wetRoad ? '0.68' : '0.5'}
                className={isCarMoving ? 'taillight-pulse' : ''}
              />
            </svg>
          </button>

          {/* Subtle active nav source label in bottom-right corner */}
          {(navAlert.active || navAppActive) && (
            <p className="absolute bottom-3 right-4 sm:right-6 text-[11px] font-semibold text-sky-100/90 whitespace-nowrap drop-shadow-[0_2px_6px_rgba(0,0,0,0.9)]">
              {navAlert.sourceApp || (isEs ? 'Navegación activa' : 'Navigation active')}
            </p>
          )}
        </div>
      </div>
    </div>
  );
};
