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
  SkipBack,
  SkipForward,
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
  LauncherSettings,
  LiveWeatherInfo,
  NavAlertState,
  ResolvedWeatherScene,
  RightDialMode,
  ThemePreset,
  VehicleTelemetry,
  WeatherScene,
  WingId,
} from '../types/launcher';
import { WEATHER_PALETTES, WEATHER_SCENE_LABELS } from '../utils/weatherEngine';
import { WeatherBackdrop } from './WeatherBackdrop';

interface TwinSphereCockpitProps {
  now: Date;
  theme: ThemePreset;
  settings: LauncherSettings;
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
  navAlert: NavAlertState;
  onCycleNavAlert: () => void;
  onAdjustVolume: (delta: number) => void;
  onCycleDimmer: () => void;
}

function formatDuration(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${m}:${rem.toString().padStart(2, '0')}`;
}

// Left concentric wing panel geometry (centered at 410, 240 inside 820x480 viewBox)
const LCX = 410;
const LCY = 240;
const LR_DIAL = 136;
const LR_MID = 204;
const LRX_OUTER = 376;
const LRY_OUTER = 230;

function leftWingPath(side: 'left' | 'right', row: 0 | 1 | 2): string {
  const bands: [number, number][] = [
    [104, 194],
    [196, 284],
    [286, 376],
  ];
  const [yTop, yBot] = bands[row];

  const ellipseX = (y: number) => {
    const dy = (y - LCY) / LRY_OUTER;
    const clamped = Math.max(-0.99, Math.min(0.99, dy));
    return LRX_OUTER * Math.sqrt(1 - clamped * clamped);
  };
  const circleX = (y: number) => {
    const dy = y - LCY;
    const val = LR_MID * LR_MID - dy * dy;
    return val > 0 ? Math.sqrt(val) : 0;
  };

  if (side === 'left') {
    const ox1 = LCX - ellipseX(yTop);
    const ix1 = LCX - circleX(yTop);
    const ix2 = LCX - circleX(yBot);
    const ox2 = LCX - ellipseX(yBot);
    return `M ${ox1.toFixed(1)} ${yTop} L ${ix1.toFixed(1)} ${yTop} A ${LR_MID} ${LR_MID} 0 0 0 ${ix2.toFixed(1)} ${yBot} L ${ox2.toFixed(1)} ${yBot} A ${LRX_OUTER} ${LRY_OUTER} 0 0 1 ${ox1.toFixed(1)} ${yTop} Z`;
  }
  const ix1 = LCX + circleX(yTop);
  const ox1 = LCX + ellipseX(yTop);
  const ox2 = LCX + ellipseX(yBot);
  const ix2 = LCX + circleX(yBot);
  return `M ${ix1.toFixed(1)} ${yTop} L ${ox1.toFixed(1)} ${yTop} A ${LRX_OUTER} ${LRY_OUTER} 0 0 1 ${ox2.toFixed(1)} ${yBot} L ${ix2.toFixed(1)} ${yBot} A ${LR_MID} ${LR_MID} 0 0 0 ${ix1.toFixed(1)} ${yTop} Z`;
}

export const TwinSphereCockpit: React.FC<TwinSphereCockpitProps> = ({
  now,
  theme,
  settings,
  onOpenModal,
  rightDialMode,
  onToggleRightDialMode,
  isPlaying,
  onTogglePlay,
  onPrevMedia,
  onNextMedia,
  currentTrack,
  trackProgressSec,
  radioActive,
  onToggleRadio,
  radioStationName,
  radioFreq,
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
  navAlert,
  onCycleNavAlert,
  onAdjustVolume,
  onCycleDimmer,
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

  const renderWeatherIcon = (size = 18) => {
    const cls = 'shrink-0';
    switch (weatherScene) {
      case 'sunrise':
        return <Sunrise size={size} className={`${cls} text-amber-300`} />;
      case 'sunny':
        return <Sun size={size} className={`${cls} text-yellow-300`} />;
      case 'sunset':
        return <Sunset size={size} className={`${cls} text-orange-300`} />;
      case 'night':
        return <Moon size={size} className={`${cls} text-sky-200`} />;
      case 'starry':
        return <Sparkles size={size} className={`${cls} text-indigo-200`} />;
      case 'cloudy':
        return <Cloud size={size} className={`${cls} text-slate-200`} />;
      case 'rain':
        return <CloudRain size={size} className={`${cls} text-sky-300`} />;
      case 'wind':
        return <Wind size={size} className={`${cls} text-teal-200`} />;
      case 'snow':
        return <CloudSnow size={size} className={`${cls} text-sky-100`} />;
      case 'storm':
        return <CloudLightning size={size} className={`${cls} text-violet-300`} />;
      default:
        return <CloudSun size={size} className={`${cls} text-amber-200`} />;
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

  // Speedometer calculations (inside LEFT radial center dial — NO second clock, NO brand name!)
  const isMph = settings.unit === 'mph';
  const speedValue = isMph
    ? Math.round(telemetry.speedKmh * 0.621371)
    : Math.round(telemetry.speedKmh);
  const maxSpeed = isMph ? 140 : 220;
  const speedRatio = Math.max(0, Math.min(1, speedValue / maxSpeed));
  const unitShortText = isMph ? 'MPH' : 'KM/H';
  const unitFullText = isMph
    ? isEs
      ? 'millas/h'
      : 'mph'
    : 'km/h';

  const spR = 114;
  const spCirc = 2 * Math.PI * spR;
  const spTotalArc = spCirc * (240 / 360);
  const spActiveArc = spTotalArc * speedRatio;
  const needleAngleDeg = -120 + speedRatio * 240;

  // Media progress ring (right sphere)
  const mdR = 96;
  const mdCirc = 2 * Math.PI * mdR;
  const trackRatio =
    currentTrack.durationSec > 0
      ? Math.min(1, trackProgressSec / currentTrack.durationSec)
      : 0;
  const mediaProgressArc = mdCirc * trackRatio;

  // Highway dash speed & car suspension cadence
  const roadDuration =
    telemetry.speedKmh > 1
      ? `${Math.max(0.22, Math.min(1.6, 28 / telemetry.speedKmh)).toFixed(2)}s`
      : '0s';
  const carMotionDuration =
    telemetry.speedKmh > 1
      ? `${Math.max(0.75, Math.min(2.2, 95 / telemetry.speedKmh)).toFixed(2)}s`
      : '2.6s';

  const shortTitle =
    currentTrack.title.length > 17
      ? `${currentTrack.title.slice(0, 16)}…`
      : currentTrack.title;
  const shortArtist =
    currentTrack.artist.length > 19
      ? `${currentTrack.artist.slice(0, 18)}…`
      : currentTrack.artist;
  const shortStation =
    radioStationName.length > 17
      ? `${radioStationName.slice(0, 16)}…`
      : radioStationName;

  const wingMeta: {
    id: WingId;
    label: string;
    side: 'left' | 'right';
    row: 0 | 1 | 2;
    labelX: number;
    labelY: number;
    iconX: number;
    iconY: number;
  }[] = [
    { id: 'radio', label: 'RADIO', side: 'left', row: 0, labelX: 138, labelY: 152, iconX: 256, iconY: 162 },
    { id: 'navi', label: 'NAVI', side: 'left', row: 1, labelX: 122, labelY: 244, iconX: 242, iconY: 240 },
    { id: 'music', label: isEs ? 'MÚSICA' : 'MUSIC', side: 'left', row: 2, labelX: 138, labelY: 334, iconX: 256, iconY: 318 },
    { id: 'phone', label: isEs ? 'TELÉFONO' : 'PHONE', side: 'right', row: 0, labelX: 682, labelY: 152, iconX: 564, iconY: 162 },
    { id: 'internet', label: 'INTERNET', side: 'right', row: 1, labelX: 698, labelY: 244, iconX: 578, iconY: 240 },
    { id: 'apps', label: 'APPS', side: 'right', row: 2, labelX: 682, labelY: 334, iconX: 564, iconY: 318 },
  ];

  const renderWingIcon = (id: WingId) => {
    const props = { size: 22, strokeWidth: 2, color: '#f4f4f5' };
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
        <div className="nav-alert-pulse flex flex-col items-center gap-0.5 drop-shadow-[0_6px_16px_rgba(0,0,0,0.85)]">
          <div
            className="w-11 h-11 sm:w-12 sm:h-12 rounded-xl flex items-center justify-center border-2 border-white/85 shadow-lg"
            style={{ backgroundColor: 'rgba(14, 116, 144, 0.94)' }}
          >
            <CornerUpLeft size={26} className="text-white" strokeWidth={2.75} />
          </div>
          <span className="font-mono-tabular text-[10px] font-bold text-white drop-shadow whitespace-nowrap">
            {navAlert.distanceM} m
          </span>
        </div>
      );
    }

    if (navAlert.type === 'right') {
      return (
        <div className="nav-alert-pulse flex flex-col items-center gap-0.5 drop-shadow-[0_6px_16px_rgba(0,0,0,0.85)]">
          <div
            className="w-11 h-11 sm:w-12 sm:h-12 rounded-xl flex items-center justify-center border-2 border-white/85 shadow-lg"
            style={{ backgroundColor: 'rgba(14, 116, 144, 0.94)' }}
          >
            <CornerUpRight size={26} className="text-white" strokeWidth={2.75} />
          </div>
          <span className="font-mono-tabular text-[10px] font-bold text-white drop-shadow whitespace-nowrap">
            {navAlert.distanceM} m
          </span>
        </div>
      );
    }

    if (navAlert.type === 'stop') {
      return (
        <div className="nav-alert-pulse flex flex-col items-center gap-0.5 drop-shadow-[0_6px_16px_rgba(0,0,0,0.85)]">
          <svg width="46" height="46" viewBox="0 0 64 64" aria-label="STOP">
            <polygon
              points="20,4 44,4 60,20 60,44 44,60 20,60 4,44 4,20"
              fill="#dc2626"
              stroke="#ffffff"
              strokeWidth="4"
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
          <span className="font-mono-tabular text-[10px] font-bold text-red-200 drop-shadow whitespace-nowrap">
            {navAlert.distanceM} m
          </span>
        </div>
      );
    }

    if (navAlert.type === 'traffic_light') {
      return (
        <div className="nav-alert-pulse flex flex-col items-center gap-0.5 drop-shadow-[0_6px_16px_rgba(0,0,0,0.85)]">
          <svg width="34" height="50" viewBox="0 0 44 68" aria-label="Semáforo">
            <rect
              x="6"
              y="4"
              width="32"
              height="60"
              rx="10"
              fill="#111827"
              stroke="#e5e7eb"
              strokeWidth="2.5"
            />
            <circle cx="22" cy="18" r="7" fill="#ef4444" />
            <circle cx="22" cy="34" r="7" fill="#f59e0b" />
            <circle cx="22" cy="50" r="7" fill="#166534" fillOpacity="0.4" />
          </svg>
          <span className="font-mono-tabular text-[10px] font-bold text-amber-200 drop-shadow whitespace-nowrap">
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

      {/* Top Status Bar — airy crisp white icons floating over dynamic sky */}
      <header className="relative z-20 w-full px-3 sm:px-5 pt-2 pb-1 flex items-center justify-between gap-2 text-white/95 shrink-0 drop-shadow-[0_2px_8px_rgba(0,0,0,0.45)]">
        <div className="flex items-center gap-1 sm:gap-2">
          <button
            type="button"
            onClick={onCycleNavAlert}
            title={isEs ? 'Probar alerta de navegación' : 'Cycle navigation alert'}
            className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg hover:bg-white/10 transition-colors cursor-pointer"
          >
            <ChevronLeft size={20} strokeWidth={2.2} />
          </button>
          <button
            type="button"
            onClick={() => onOpenModal('apps')}
            title={isEs ? 'Aplicaciones' : 'Apps'}
            className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg hover:bg-white/10 transition-colors cursor-pointer"
          >
            <Square size={15} strokeWidth={2.2} />
          </button>
          <button
            type="button"
            onClick={() => onOpenModal('settings')}
            title={isEs ? 'Ajustes' : 'Settings'}
            className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg hover:bg-white/10 transition-colors cursor-pointer"
          >
            <Menu size={19} strokeWidth={2.2} />
          </button>
          <button
            type="button"
            onClick={onCycleWeatherScene}
            title={
              isEs
                ? `Clima/cielo: ${weatherLabel} (pulsa para cambiar escena)`
                : `Weather/sky: ${weatherLabel} (tap to cycle scene)`
            }
            className="min-h-[34px] px-2 rounded-lg hover:bg-white/10 flex items-center gap-1.5 cursor-pointer transition-colors"
          >
            {renderWeatherIcon(16)}
            <span className="font-display font-semibold text-base sm:text-lg tracking-wide tabular-nums text-white">
              {weatherTempC}°C
            </span>
            <span className="hidden sm:inline text-[11px] font-medium text-sky-100/85 whitespace-nowrap">
              {weatherLabel}
            </span>
          </button>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2.5">
          <button
            type="button"
            onClick={onToggleSimDriving}
            title={isEs ? 'Simular conducción' : 'Simulate driving'}
            className="min-h-[34px] px-2.5 rounded-lg border text-[11px] font-semibold flex items-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap"
            style={{
              backgroundColor: simDriving ? theme.accentSoft : 'rgba(255,255,255,0.05)',
              borderColor: simDriving ? theme.accent : 'rgba(255,255,255,0.14)',
              color: simDriving ? theme.accent : '#e4e4e7',
            }}
          >
            <Gauge size={14} />
            <span className="hidden sm:inline">
              {simDriving ? (isEs ? 'En Ruta' : 'Driving') : isEs ? 'Simular' : 'Sim'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => onOpenModal('obd')}
            title={isEs ? 'Diagnóstico OBD-II y Batería' : 'OBD-II & Battery'}
            className="min-h-[34px] px-1.5 rounded-lg hover:bg-white/10 flex items-center gap-1 text-xs font-mono-tabular font-semibold cursor-pointer"
          >
            <BatteryCharging size={15} className="text-zinc-200" />
            <span>{telemetry.batteryVolts.toFixed(1)}V</span>
          </button>

          <button
            type="button"
            onClick={onToggleBt}
            title={btOn ? 'Bluetooth Activo' : 'Bluetooth Apagado'}
            className="hidden sm:flex min-w-[30px] min-h-[30px] items-center justify-center rounded-lg hover:bg-white/10 cursor-pointer"
          >
            <Bluetooth size={16} style={{ color: btOn ? '#f4f4f5' : '#52525b' }} />
          </button>

          <button
            type="button"
            onClick={() => onOpenModal('navi')}
            title={`GPS ${gpsSatellites} sat`}
            className="hidden sm:flex min-w-[30px] min-h-[30px] items-center justify-center rounded-lg hover:bg-white/10 cursor-pointer"
          >
            <MapPin size={16} className="text-zinc-100" />
          </button>

          <button
            type="button"
            onClick={onToggleWifi}
            title={wifiOn ? 'Wi-Fi Activo' : 'Wi-Fi Apagado'}
            className="hidden sm:flex min-w-[30px] min-h-[30px] items-center justify-center rounded-lg hover:bg-white/10 cursor-pointer"
          >
            <Wifi size={16} style={{ color: wifiOn ? '#f4f4f5' : '#52525b' }} />
          </button>

          <Signal size={15} className="hidden md:block text-zinc-400" />

          <button
            type="button"
            onClick={() => onOpenModal('apk')}
            title={isEs ? 'Exportar proyecto APK' : 'Export APK project'}
            className="min-h-[34px] px-2.5 rounded-lg font-semibold text-xs text-zinc-950 flex items-center gap-1 cursor-pointer whitespace-nowrap shrink-0 transition-transform active:scale-95"
            style={{ backgroundColor: theme.accent }}
          >
            <Smartphone size={14} />
            <span>APK</span>
          </button>
        </div>
      </header>

      {/* Main Landscape 3-Zone Cockpit matching user PDF vision */}
      <div className="relative flex-1 w-full flex flex-col justify-end overflow-hidden">
        {/* Horizon subtle digital scanlines band right above the vanishing point (matching photo) */}
        <div
          className="absolute inset-x-0 bottom-[28%] h-[22%] pointer-events-none horizon-scanlines opacity-70"
          aria-hidden="true"
        />

        {/* Perspective Weather-Aware Horizon Highway Backdrop (anchored across bottom half under center car) */}
        <svg
          viewBox="0 0 1200 420"
          className="absolute inset-x-0 bottom-0 w-full h-[60%] pointer-events-none"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="horizonBeam" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor={weatherPalette.flareOuter} stopOpacity="0" />
              <stop offset="40%" stopColor={weatherPalette.flareOuter} stopOpacity="0.26" />
              <stop offset="49%" stopColor={weatherPalette.roadLine} stopOpacity="0.54" />
              <stop offset="53%" stopColor={weatherPalette.flareCore} stopOpacity="0.62" />
              <stop offset="68%" stopColor={weatherPalette.roadMid} stopOpacity="0.46" />
              <stop offset="100%" stopColor={weatherPalette.roadBottom} stopOpacity="0.9" />
            </linearGradient>
            <radialGradient id="vanishFlare" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor={weatherPalette.flareCore} stopOpacity="0.92" />
              <stop offset="28%" stopColor={weatherPalette.roadLine} stopOpacity="0.62" />
              <stop offset="62%" stopColor={weatherPalette.flareOuter} stopOpacity="0.26" />
              <stop offset="100%" stopColor={weatherPalette.roadBottom} stopOpacity="0" />
            </radialGradient>
            <linearGradient id="roadSurface" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor={weatherPalette.roadTop} stopOpacity={weatherPalette.wetRoad ? '0.9' : '0.8'} />
              <stop offset="28%" stopColor={weatherPalette.roadMid} stopOpacity="0.92" />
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
          <line x1="0" y1="204" x2="1200" y2="204" stroke={weatherPalette.roadLine} strokeOpacity="0.42" strokeWidth="1.4" />
          <ellipse cx="704" cy="204" rx="220" ry="62" fill="url(#vanishFlare)" />

          {/* Road deck positioned precisely behind the Center Column car (~58.7% = x=704) */}
          <polygon points="656,204 752,204 960,420 448,420" fill="url(#roadSurface)" />
          {/* Forward headlight cones illuminating road ahead in dark/night/rain/storm */}
          {weatherPalette.showHeadlights && (
            <g opacity="0.55">
              <polygon points="670,318 648,224 700,224" fill="url(#carHeadBeam)" />
              <polygon points="738,318 708,224 760,224" fill="url(#carHeadBeam)" />
            </g>
          )}
          {/* Left double-rail chrome guardrail */}
          <polygon points="646,204 657,204 456,420 434,420" fill="url(#railInner)" />
          <line x1="649" y1="204" x2="439" y2="420" stroke="url(#railGrad)" strokeWidth="4.2" />
          <line x1="654" y1="204" x2="453" y2="420" stroke="#f8fafc" strokeOpacity="0.72" strokeWidth="2.1" />
          {/* Right double-rail chrome guardrail */}
          <polygon points="751,204 762,204 974,420 952,420" fill="url(#railInner)" />
          <line x1="759" y1="204" x2="969" y2="420" stroke="url(#railGrad)" strokeWidth="4.2" />
          <line x1="754" y1="204" x2="955" y2="420" stroke="#f8fafc" strokeOpacity="0.72" strokeWidth="2.1" />
          {/* Scrolling Guardrail perspective posts giving continuous forward speed sense */}
          <line
            x1="642"
            y1="206"
            x2="432"
            y2="420"
            stroke="#e2e8f0"
            strokeOpacity="0.62"
            strokeWidth="5"
            strokeDasharray="3 36"
            className={telemetry.speedKmh > 1 ? 'road-dash-moving' : ''}
            style={
              telemetry.speedKmh > 1
                ? ({ '--road-speed': roadDuration } as React.CSSProperties)
                : undefined
            }
          />
          <line
            x1="766"
            y1="206"
            x2="976"
            y2="420"
            stroke="#e2e8f0"
            strokeOpacity="0.62"
            strokeWidth="5"
            strokeDasharray="3 36"
            className={telemetry.speedKmh > 1 ? 'road-dash-moving' : ''}
            style={
              telemetry.speedKmh > 1
                ? ({ '--road-speed': roadDuration } as React.CSSProperties)
                : undefined
            }
          />
          {/* Fine glossy horizontal speed/reflection lines across road asphalt */}
          {[0.14, 0.22, 0.31, 0.41, 0.52, 0.64, 0.77, 0.91].map((t, idx) => {
            const y = 204 + t * 216;
            const halfW = 46 + t * 195;
            return (
              <line
                key={`rl-${idx}`}
                x1={704 - halfW}
                y1={y}
                x2={704 + halfW}
                y2={y}
                stroke={weatherPalette.roadLine}
                strokeOpacity={(weatherPalette.wetRoad ? 0.14 : 0.07) + t * 0.08}
                strokeWidth={weatherPalette.wetRoad ? '1.3' : '1'}
              />
            );
          })}
          {/* Perspective moving side asphalt streaks when driving */}
          {telemetry.speedKmh > 1 && (
            <g
              stroke={weatherPalette.roadLine}
              strokeOpacity="0.45"
              strokeWidth="2.2"
              strokeDasharray="18 32"
              className="road-dash-moving"
              style={{ '--road-speed': roadDuration } as React.CSSProperties}
            >
              <line x1="680" y1="206" x2="564" y2="420" />
              <line x1="728" y1="206" x2="844" y2="420" />
            </g>
          )}
          <line x1="680" y1="204" x2="572" y2="420" stroke="rgba(224,242,254,0.22)" strokeWidth="1.6" />
          <line x1="728" y1="204" x2="836" y2="420" stroke="rgba(224,242,254,0.22)" strokeWidth="1.6" />
          <line
            x1="704"
            y1="206"
            x2="704"
            y2="420"
            stroke={weatherPalette.roadLine}
            strokeOpacity="0.72"
            strokeWidth="3.5"
            strokeDasharray="24 24"
            className={telemetry.speedKmh > 1 ? 'road-dash-moving' : ''}
            style={
              telemetry.speedKmh > 1
                ? ({ '--road-speed': roadDuration } as React.CSSProperties)
                : undefined
            }
          />
          {/* Subtle lower ambient wave sheen flanking the highway */}
          <path
            d="M 0 388 Q 160 356 310 392 T 462 398"
            fill="none"
            stroke="url(#horizonFloorWave)"
            strokeWidth="2.5"
          />
          <path
            d="M 1200 388 Q 1040 356 890 392 T 738 398"
            fill="none"
            stroke="url(#horizonFloorWave)"
            strokeWidth="2.5"
          />
        </svg>

        {/* STRICT HORIZONTAL 3-COLUMN GRID (never stacks on landscape car screens!) */}
        <div className="relative z-10 w-full max-w-[1380px] mx-auto flex-1 px-2 sm:px-4 md:px-6 pb-8 sm:pb-9 grid grid-cols-[minmax(0,1.42fr)_minmax(120px,0.68fr)_minmax(0,0.9fr)] items-center gap-1.5 sm:gap-3 lg:gap-4 min-h-0">
          {/* ZONE 1 (LEFT): Full Radial Wing Launcher Panel + Center Speedometer (NO clock/NO brand inside dial) */}
          <div className="w-full h-full flex items-center justify-center min-h-0">
            <svg
              viewBox="0 0 820 480"
              className="w-full h-full max-h-[calc(100vh-96px)] drop-shadow-[0_18px_40px_rgba(0,0,0,0.9)]"
              role="img"
              aria-label="Panel radial con velocímetro"
            >
              <defs>
                <linearGradient id="lwChromeRing" x1="12%" y1="6%" x2="88%" y2="94%">
                  <stop offset="0%" stopColor="#f1f5f9" />
                  <stop offset="20%" stopColor="#8592a6" />
                  <stop offset="48%" stopColor="#f8fafc" />
                  <stop offset="74%" stopColor="#58657a" />
                  <stop offset="100%" stopColor="#dbe4f0" />
                </linearGradient>
                <radialGradient id="lwOuter" cx="50%" cy="46%" r="58%">
                  <stop offset="0%" stopColor="#46536b" stopOpacity="0.88" />
                  <stop offset="62%" stopColor="#242f45" stopOpacity="0.9" />
                  <stop offset="100%" stopColor="#121826" stopOpacity="0.92" />
                </radialGradient>
                <radialGradient id="lwMid" cx="50%" cy="48%" r="52%">
                  <stop offset="52%" stopColor="#2c374f" />
                  <stop offset="84%" stopColor="#4b5973" />
                  <stop offset="100%" stopColor="#1d2638" />
                </radialGradient>
                <radialGradient id="lwCore" cx="50%" cy="38%" r="60%">
                  <stop offset="0%" stopColor="#4b5a78" />
                  <stop offset="58%" stopColor="#232d42" />
                  <stop offset="100%" stopColor="#131926" />
                </radialGradient>
                <radialGradient id="lwHalo" cx="50%" cy="50%" r="50%">
                  <stop offset="60%" stopColor="#60a5fa" stopOpacity="0.34" />
                  <stop offset="84%" stopColor="#818cf8" stopOpacity="0.16" />
                  <stop offset="100%" stopColor="#1e3a8a" stopOpacity="0" />
                </radialGradient>
              </defs>

              {/* Ambient blue-silver glow underneath the left radial assembly */}
              <ellipse cx={LCX} cy={LCY + 8} rx="400" ry="236" fill="url(#lwHalo)" pointerEvents="none" />

              {/* Sleek translucent smoked-glass housing matching photo atmosphere */}
              <rect
                x="14"
                y="6"
                width="792"
                height="468"
                rx="32"
                fill="rgba(18, 28, 48, 0.42)"
                stroke="rgba(226, 232, 240, 0.28)"
                strokeWidth="1.5"
              />

              {/* Top-left mini icons inside left panel: Wi-Fi + GPS satellites */}
              <g onClick={onToggleWifi} className="cursor-pointer">
                <foreignObject x="68" y="22" width="38" height="38">
                  <div className="w-full h-full flex items-center justify-center">
                    <Wifi size={22} style={{ color: wifiOn ? theme.accent : '#52525b' }} />
                  </div>
                </foreignObject>
              </g>
              <g onClick={() => onOpenModal('navi')} className="cursor-pointer">
                <foreignObject x="116" y="22" width="54" height="38">
                  <div className="w-full h-full flex items-center gap-1 justify-center">
                    <Satellite size={20} style={{ color: theme.accent }} />
                    <span className="font-display font-bold text-sm tabular-nums" style={{ color: theme.accent }}>
                      {gpsSatellites}
                    </span>
                  </div>
                </foreignObject>
              </g>

              {/* Top-right mini icon inside left panel: Weather (tap to cycle sky scene) */}
              <g onClick={onCycleWeatherScene} className="cursor-pointer">
                <foreignObject x="668" y="22" width="98" height="38">
                  <div className="w-full h-full flex items-center gap-1.5 justify-end pr-2">
                    {renderWeatherIcon(21)}
                    <span className="font-display font-bold text-lg tabular-nums text-zinc-100">
                      {weatherTempC >= 0 ? `+${weatherTempC}°` : `${weatherTempC}°`}
                    </span>
                  </div>
                </foreignObject>
              </g>

              {/* Bottom-left mini icons: OBD-II Engine OK & TPMS OK */}
              <g onClick={() => onOpenModal('obd')} className="cursor-pointer">
                <rect x="64" y="418" width="46" height="34" rx="6" fill="transparent" />
                <path
                  d="M72 428H76L78 425H88L90 428H94V432L97 433V439H93V437H89L86 440H76L74 437H71V430L72 428Z"
                  stroke={telemetry.engineOk ? theme.accent : '#ef4444'}
                  strokeWidth="2.2"
                  strokeLinejoin="round"
                  fill="none"
                />
                <text
                  x="82.5"
                  y="435"
                  textAnchor="middle"
                  fill={telemetry.engineOk ? theme.accent : '#ef4444'}
                  fontSize="8.5"
                  fontWeight="700"
                >
                  OK
                </text>
              </g>
              <g onClick={() => onOpenModal('obd')} className="cursor-pointer">
                <rect x="116" y="418" width="40" height="34" rx="6" fill="transparent" />
                <path
                  d="M126 425C123 429 123 437 126 441M146 425C149 429 149 437 146 441M129 443H143"
                  stroke={telemetry.tpmsOk ? theme.accent : '#ef4444'}
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  fill="none"
                />
                <text
                  x="136"
                  y="436"
                  textAnchor="middle"
                  fill={telemetry.tpmsOk ? theme.accent : '#ef4444'}
                  fontSize="8.5"
                  fontWeight="700"
                >
                  OK
                </text>
              </g>

              {/* Bottom-right mini icons: Dimmer & Settings */}
              <g onClick={onCycleDimmer} className="cursor-pointer">
                <foreignObject x="680" y="416" width="38" height="38">
                  <div className="w-full h-full flex items-center justify-center">
                    <Sun
                      size={22}
                      style={{ color: settings.dimmerLevel > 0 ? '#71717a' : theme.accent }}
                    />
                  </div>
                </foreignObject>
              </g>
              <g onClick={() => onOpenModal('settings')} className="cursor-pointer">
                <foreignObject x="724" y="416" width="38" height="38">
                  <div className="w-full h-full flex items-center justify-center">
                    <Settings size={22} style={{ color: theme.accent }} />
                  </div>
                </foreignObject>
              </g>

              {/* Outer Elliptical Wing Silhouette with brushed chrome bevel */}
              <ellipse
                cx={LCX}
                cy={LCY}
                rx={LRX_OUTER}
                ry={LRY_OUTER}
                fill="url(#lwOuter)"
                stroke="url(#lwChromeRing)"
                strokeWidth="3.5"
              />
              <ellipse
                cx={LCX}
                cy={LCY}
                rx={LRX_OUTER - 8}
                ry={LRY_OUTER - 8}
                fill="none"
                stroke="rgba(191,219,254,0.18)"
                strokeWidth="1"
                strokeDasharray="2 7"
                pointerEvents="none"
              />

              {/* 6 Interactive Wing Sectors */}
              {wingMeta.map((w) => {
                const d = leftWingPath(w.side, w.row);
                const dividerY = w.row === 0 ? 193 : w.row === 1 ? 283 : 375;
                return (
                  <g
                    key={w.id}
                    onClick={() => onOpenModal(w.id)}
                    className="cursor-pointer group"
                  >
                    <path
                      d={d}
                      fill="rgba(30, 41, 66, 0.56)"
                      stroke="rgba(226,232,240,0.2)"
                      strokeWidth="1.2"
                      className="transition-colors duration-150 group-hover:fill-sky-300/[0.16]"
                    />
                    <line
                      x1={w.labelX - 52}
                      y1={dividerY}
                      x2={w.labelX + 52}
                      y2={dividerY}
                      stroke="#bae6fd"
                      strokeOpacity="0.45"
                      strokeWidth="1.5"
                      pointerEvents="none"
                    />
                    <text
                      x={w.labelX}
                      y={w.labelY}
                      textAnchor="middle"
                      fill="#f8fafc"
                      fontFamily="var(--font-display)"
                      fontWeight="500"
                      fontSize="22"
                      letterSpacing="1.6"
                    >
                      {w.label}
                    </text>
                  </g>
                );
              })}

              {/* Middle Concentric Chrome Ring + dotted halo matching right sphere */}
              <circle
                cx={LCX}
                cy={LCY}
                r={LR_MID + 7}
                fill="none"
                stroke="#bfdbfe"
                strokeOpacity="0.48"
                strokeWidth="2.2"
                strokeDasharray="2 7"
                pointerEvents="none"
              />
              <circle
                cx={LCX}
                cy={LCY}
                r={LR_MID}
                fill="url(#lwMid)"
                stroke="url(#lwChromeRing)"
                strokeWidth="6"
              />
              <circle
                cx={LCX}
                cy={LCY}
                r={LR_MID - 8}
                fill="none"
                stroke="rgba(255,255,255,0.18)"
                strokeWidth="1"
                pointerEvents="none"
              />

              {/* Inner Icons on Middle Ring */}
              {wingMeta.map((w) => (
                <g
                  key={`ico-${w.id}`}
                  onClick={() => onOpenModal(w.id)}
                  className="cursor-pointer"
                >
                  <foreignObject x={w.iconX - 20} y={w.iconY - 20} width="40" height="40">
                    <div className="w-full h-full flex items-center justify-center hover:scale-110 transition-transform">
                      {renderWingIcon(w.id)}
                    </div>
                  </foreignObject>
                </g>
              ))}

              {/* Top Ring Controls: (-) volume, Digital Time, (+) volume */}
              <g onClick={() => onAdjustVolume(-5)} className="cursor-pointer">
                <foreignObject x={LCX - 102} y={LCY - 186} width="32" height="32">
                  <div className="w-full h-full flex items-center justify-center text-zinc-400 hover:text-white">
                    <Minus size={18} strokeWidth={2.5} />
                  </div>
                </foreignObject>
              </g>
              <text
                x={LCX}
                y={LCY - 160}
                textAnchor="middle"
                fill="#f4f4f5"
                fontFamily="var(--font-display)"
                fontWeight="700"
                fontSize="32"
                className="tabular-nums"
              >
                {timeStr}
              </text>
              <g onClick={() => onAdjustVolume(5)} className="cursor-pointer">
                <foreignObject x={LCX + 70} y={LCY - 186} width="32" height="32">
                  <div className="w-full h-full flex items-center justify-center text-zinc-400 hover:text-white">
                    <Plus size={18} strokeWidth={2.5} />
                  </div>
                </foreignObject>
              </g>

              {/* Bottom Ring Controls: (<) active media/radio readout (>) */}
              <g onClick={onPrevMedia} className="cursor-pointer">
                <foreignObject x={LCX - 106} y={LCY + 150} width="30" height="30">
                  <div className="w-full h-full flex items-center justify-center text-zinc-400 hover:text-white">
                    <ChevronLeft size={20} strokeWidth={2.5} />
                  </div>
                </foreignObject>
              </g>
              <g
                onClick={() => onOpenModal(rightDialMode === 'radio' ? 'radio' : 'music')}
                className="cursor-pointer"
              >
                <text
                  x={LCX}
                  y={LCY + 162}
                  textAnchor="middle"
                  fill="#f4f4f5"
                  fontFamily="var(--font-sans)"
                  fontWeight="600"
                  fontSize="12.5"
                >
                  {rightDialMode === 'radio'
                    ? `${radioFreq.toFixed(1)} FM`
                    : shortTitle}
                </text>
                <text
                  x={LCX}
                  y={LCY + 178}
                  textAnchor="middle"
                  fill={theme.accent}
                  fontFamily="var(--font-sans)"
                  fontWeight="500"
                  fontSize="11"
                >
                  {rightDialMode === 'radio' ? shortStation : shortArtist}
                </text>
              </g>
              <g onClick={onNextMedia} className="cursor-pointer">
                <foreignObject x={LCX + 76} y={LCY + 150} width="30" height="30">
                  <div className="w-full h-full flex items-center justify-center text-zinc-400 hover:text-white">
                    <ChevronRight size={20} strokeWidth={2.5} />
                  </div>
                </foreignObject>
              </g>

              {/* CENTER DIAL CORE: FULL SPEEDOMETER (NO second clock, NO brand name!) */}
              <g onClick={onToggleSimDriving} className="cursor-pointer">
                <circle
                  cx={LCX}
                  cy={LCY}
                  r={LR_DIAL}
                  fill="url(#lwCore)"
                  stroke="url(#lwChromeRing)"
                  strokeWidth="6.5"
                />
                {/* Machined concentric brushed groove rings */}
                <circle
                  cx={LCX}
                  cy={LCY}
                  r={LR_DIAL - 8}
                  fill="none"
                  stroke="rgba(255,255,255,0.12)"
                  strokeWidth="12"
                  pointerEvents="none"
                />
                <circle
                  cx={LCX}
                  cy={LCY}
                  r={LR_DIAL - 18}
                  fill="none"
                  stroke="rgba(255,255,255,0.06)"
                  strokeWidth="1"
                  pointerEvents="none"
                />
                <circle
                  cx={LCX}
                  cy={LCY}
                  r={LR_DIAL - 26}
                  fill="none"
                  stroke="rgba(255,255,255,0.05)"
                  strokeWidth="1"
                  pointerEvents="none"
                />

                {/* Background 240° track */}
                <circle
                  cx={LCX}
                  cy={LCY}
                  r={spR}
                  fill="none"
                  stroke="rgba(226,232,240,0.16)"
                  strokeWidth="11"
                  strokeLinecap="round"
                  strokeDasharray={`${spTotalArc} ${spCirc}`}
                  transform={`rotate(150 ${LCX} ${LCY})`}
                />

                {/* Active Glowing Speed Arc */}
                <circle
                  cx={LCX}
                  cy={LCY}
                  r={spR}
                  fill="none"
                  stroke={speedRatio > 0.8 ? '#ef4444' : theme.accent}
                  strokeWidth="12"
                  strokeLinecap="round"
                  strokeDasharray={`${spActiveArc} ${spCirc}`}
                  transform={`rotate(150 ${LCX} ${LCY})`}
                  className="transition-all duration-150"
                />

                {/* Precision Speedometer Ticks */}
                {Array.from({ length: 25 }).map((_, i) => {
                  const angle = ((150 + i * 10) * Math.PI) / 180;
                  const isMajor = i % 2 === 0;
                  const r1 = isMajor ? 99 : 106;
                  const r2 = 122;
                  return (
                    <line
                      key={i}
                      x1={LCX + r1 * Math.cos(angle)}
                      y1={LCY + r1 * Math.sin(angle)}
                      x2={LCX + r2 * Math.cos(angle)}
                      y2={LCY + r2 * Math.sin(angle)}
                      stroke={
                        i >= 20
                          ? '#ef4444'
                          : isMajor
                            ? 'rgba(241,245,249,0.85)'
                            : 'rgba(203,213,225,0.3)'
                      }
                      strokeWidth={isMajor ? 2.2 : 1.1}
                    />
                  );
                })}

                {/* Sweeping Speed Needle */}
                <g
                  transform={`rotate(${needleAngleDeg} ${LCX} ${LCY})`}
                  className="transition-transform duration-150"
                >
                  <polygon
                    points={`${LCX},${LCY - 122} ${LCX + 4.5},${LCY - 72} ${LCX - 4.5},${LCY - 72}`}
                    fill={speedRatio > 0.8 ? '#ef4444' : theme.accent}
                  />
                </g>

                {/* Digital Speed Number (BIG, sleek light-weight chrome-white matching photo) */}
                <text
                  x={LCX}
                  y={LCY + 26}
                  textAnchor="middle"
                  fill="#f8fafc"
                  fontFamily="var(--font-sans)"
                  fontWeight="400"
                  fontSize="74"
                  className="tabular-nums"
                >
                  {speedValue}
                </text>

                {/* Speed Unit Label */}
                <text
                  x={LCX}
                  y={LCY - 38}
                  textAnchor="middle"
                  fill="#e2e8f0"
                  fontFamily="var(--font-sans)"
                  fontWeight="600"
                  fontSize="13"
                  letterSpacing="1"
                >
                  {unitShortText}
                </text>

                {/* RPM / Fuel subtle bar & full unit caption */}
                <rect x={LCX - 48} y={LCY + 46} width="96" height="6" rx="3" fill="#27272a" />
                <rect
                  x={LCX - 48}
                  y={LCY + 46}
                  width={Math.round((telemetry.fuelPercent / 100) * 96)}
                  height="6"
                  rx="3"
                  fill={theme.accent}
                />
                <text
                  x={LCX}
                  y={LCY + 72}
                  textAnchor="middle"
                  fill="#a1a1aa"
                  fontFamily="var(--font-mono)"
                  fontSize="11"
                >
                  {Math.round(telemetry.rpm)} RPM · {unitFullText}
                </text>
              </g>
            </svg>
          </div>

          {/* ZONE 2 (CENTER): Open sky + Highway + Animated Car + Nav Alert Symbols */}
          <div className="flex flex-col items-center justify-end h-full py-2 sm:py-4 min-h-0">
            <div className="flex flex-col items-center justify-end mt-auto pb-1">
              <div className="min-h-[60px] sm:min-h-[72px] flex items-end justify-center mb-1">
                {renderNavAlertSymbol()}
              </div>

              <button
                type="button"
                onClick={onCycleNavAlert}
                title={
                  isEs
                    ? 'Pulsa para probar alertas de navegación (izq, der, STOP, semáforo)'
                    : 'Tap to cycle navigation alert symbol'
                }
                className={`relative cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 rounded-2xl ${
                  telemetry.speedKmh > 1 ? 'car-float' : 'car-idle'
                }`}
                style={{ '--car-motion-speed': carMotionDuration } as React.CSSProperties}
              >
                {/* Flowing motion wind-streaks flanking the moving car */}
                {telemetry.speedKmh > 1 && (
                  <div className="pointer-events-none absolute inset-x-[-24px] inset-y-0 overflow-visible" aria-hidden="true">
                    <span
                      className="road-streak absolute left-1 top-2 w-[2px] h-10 rounded-full bg-gradient-to-b from-transparent via-sky-200/80 to-transparent"
                      style={{ '--road-speed': roadDuration } as React.CSSProperties}
                    />
                    <span
                      className="road-streak absolute right-1 top-4 w-[2px] h-12 rounded-full bg-gradient-to-b from-transparent via-sky-200/80 to-transparent"
                      style={{ '--road-speed': roadDuration, animationDelay: '0.28s' } as React.CSSProperties}
                    />
                  </div>
                )}
                <svg
                  className="w-[104px] sm:w-[132px] lg:w-[152px] h-auto drop-shadow-[0_14px_24px_rgba(0,0,0,0.88)]"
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
                  {/* Asphalt contact shadow & red taillight bounce */}
                  <ellipse cx="90" cy="86" rx="64" ry="9" fill="#020617" fillOpacity="0.92" />
                  <ellipse cx="90" cy="84" rx="58" ry="5.5" fill="#ef4444" fillOpacity="0.22" />
                  <ellipse cx="42" cy="84" rx="18" ry="4" fill="#ef4444" fillOpacity="0.34" />
                  <ellipse cx="138" cy="84" rx="18" ry="4" fill="#ef4444" fillOpacity="0.34" />
                  {/* Rear wide tires */}
                  <rect x="24" y="63" width="18" height="21" rx="5" fill="#090a0e" />
                  <rect x="138" y="63" width="18" height="21" rx="5" fill="#090a0e" />
                  {/* Side mirrors */}
                  <path d="M37 36 L24 35 L23 40 L36 41 Z" fill="#1e293b" stroke="#64748b" strokeWidth="1" />
                  <path d="M143 36 L156 35 L157 40 L144 41 Z" fill="#1e293b" stroke="#64748b" strokeWidth="1" />
                  {/* Roof & rear window */}
                  <path d="M51 15 Q90 9 129 15 L139 27 Q90 23 41 27 Z" fill="url(#carBody)" stroke="#cbd5e1" strokeWidth="1.5" />
                  <path d="M43 26 Q90 21 137 26 L146 41 Q90 38 34 41 Z" fill="url(#rearGlass)" stroke="#94a3b8" strokeWidth="1.6" />
                  <path d="M54 27 Q90 23 126 27" stroke="#f8fafc" strokeOpacity="0.38" strokeWidth="1.3" fill="none" />
                  {/* High-mount third brake light */}
                  <rect x="77" y="23" width="26" height="2.4" rx="1.2" fill="#ff3b30" />
                  {/* Subtle rear trunk spoiler lip */}
                  <path d="M30 41 Q90 36.5 150 41 L147 45 Q90 41.5 33 45 Z" fill="#1e293b" stroke="#cbd5e1" strokeWidth="1.2" />
                  {/* Rear haunches, trunk & bumper */}
                  <path d="M26 44 Q90 39 154 44 L159 68 Q155 78 140 78 L40 78 Q25 78 21 68 Z" fill="url(#carBody)" stroke="#94a3b8" strokeWidth="1.8" />
                  {/* Trunk crease highlight */}
                  <path d="M36 47 Q90 44 144 47" stroke="#e2e8f0" strokeOpacity="0.35" strokeWidth="1.2" fill="none" />
                  {/* Full-width rear LED tailbar + brake lights */}
                  <line x1="56" y1="54.5" x2="124" y2="54.5" stroke="#ef4444" strokeOpacity="0.65" strokeWidth="2.2" />
                  <circle cx="42" cy="54" r="14" fill="url(#tailGlow)" />
                  <circle cx="138" cy="54" r="14" fill="url(#tailGlow)" />
                  <path d="M28 50 L58 53 L55 59 L27 56.5 Z" fill="#ff2d20" stroke="#fecaca" strokeWidth="0.7" />
                  <path d="M152 50 L122 53 L125 59 L153 56.5 Z" fill="#ff2d20" stroke="#fecaca" strokeWidth="0.7" />
                  <path d="M32 52.5 L51 54.5" stroke="#fee2e2" strokeWidth="1.5" strokeLinecap="round" />
                  <path d="M148 52.5 L129 54.5" stroke="#fee2e2" strokeWidth="1.5" strokeLinecap="round" />
                  {/* License plate recess */}
                  <rect x="71" y="58.5" width="38" height="10.5" rx="2.2" fill="#0b0f19" stroke="#64748b" strokeWidth="1" />
                  <rect x="74" y="60.5" width="32" height="6.5" rx="1" fill="#e2e8f0" fillOpacity="0.88" />
                  <rect x="74" y="60.5" width="5" height="6.5" rx="0.8" fill="#1d4ed8" />
                  {/* Lower rear diffuser & twin exhaust tips */}
                  <path d="M40 71 L140 71 L135 78 L45 78 Z" fill="#090c14" stroke="#475569" strokeWidth="1" />
                  <line x1="76" y1="71.5" x2="74" y2="77.5" stroke="#475569" strokeWidth="1.2" />
                  <line x1="90" y1="71.5" x2="90" y2="77.5" stroke="#475569" strokeWidth="1.2" />
                  <line x1="104" y1="71.5" x2="106" y2="77.5" stroke="#475569" strokeWidth="1.2" />
                  <ellipse cx="52" cy="74.5" rx="6.5" ry="2.8" fill="#1e293b" stroke="#cbd5e1" strokeWidth="1.2" />
                  <ellipse cx="128" cy="74.5" rx="6.5" ry="2.8" fill="#1e293b" stroke="#cbd5e1" strokeWidth="1.2" />
                  {/* Wet asphalt reflection streaks under taillights (brighter in rain/snow/storm) */}
                  <rect
                    x="31"
                    y="88"
                    width="24"
                    height={weatherPalette.wetRoad ? '7' : '4'}
                    rx="2"
                    fill="#ef4444"
                    fillOpacity={weatherPalette.wetRoad ? '0.68' : '0.5'}
                    className={telemetry.speedKmh > 1 ? 'taillight-pulse' : ''}
                  />
                  <rect
                    x="125"
                    y="88"
                    width="24"
                    height={weatherPalette.wetRoad ? '7' : '4'}
                    rx="2"
                    fill="#ef4444"
                    fillOpacity={weatherPalette.wetRoad ? '0.68' : '0.5'}
                    className={telemetry.speedKmh > 1 ? 'taillight-pulse' : ''}
                  />
                </svg>
              </button>

              {navAlert.active && (
                <p className="text-[10px] text-zinc-300/90 mt-0.5 whitespace-nowrap">
                  {navAlert.sourceApp}
                </p>
              )}
            </div>
          </div>

          {/* ZONE 3 (RIGHT): Brushed Metallic Radio / Multimedia Sphere matching user photo */}
          <div className="w-full h-full flex items-center justify-center min-h-0">
            <div className="relative w-full max-w-[330px] aspect-square flex items-center justify-center">
              <svg viewBox="0 0 360 360" className="w-full h-full drop-shadow-[0_18px_42px_rgba(0,0,0,0.85)]">
                <defs>
                  <linearGradient id="metalRingR" x1="12%" y1="6%" x2="88%" y2="94%">
                    <stop offset="0%" stopColor="#f8fafc" />
                    <stop offset="22%" stopColor="#7a869a" />
                    <stop offset="48%" stopColor="#ffffff" />
                    <stop offset="76%" stopColor="#525e73" />
                    <stop offset="100%" stopColor="#d8e0ec" />
                  </linearGradient>
                  <radialGradient id="haloR" cx="50%" cy="50%" r="50%">
                    <stop offset="76%" stopColor="#60a5fa" stopOpacity="0.42" />
                    <stop offset="90%" stopColor="#818cf8" stopOpacity="0.2" />
                    <stop offset="100%" stopColor="#1e3a8a" stopOpacity="0" />
                  </radialGradient>
                  <radialGradient id="dialFaceR" cx="50%" cy="46%" r="56%">
                    <stop offset="0%" stopColor="#4f5c73" />
                    <stop offset="62%" stopColor="#2e384d" />
                    <stop offset="100%" stopColor="#181f2e" />
                  </radialGradient>
                  <radialGradient id="coreCapR" cx="50%" cy="38%" r="64%">
                    <stop offset="0%" stopColor="#76859f" />
                    <stop offset="52%" stopColor="#465268" />
                    <stop offset="100%" stopColor="#242d3f" />
                  </radialGradient>
                </defs>

                {/* Soft blue-violet outer ambient halo matching photo */}
                <circle cx="180" cy="180" r="179" fill="url(#haloR)" />
                <circle cx="180" cy="180" r="164" fill="none" stroke="#dbeafe" strokeOpacity="0.62" strokeWidth="2.4" strokeDasharray="2 6.5" />
                <circle cx="180" cy="180" r="150" fill="url(#dialFaceR)" stroke="url(#metalRingR)" strokeWidth="14" />
                {/* Concentric machined metallic grooves */}
                <circle cx="180" cy="180" r="141" fill="none" stroke="rgba(15,23,42,0.5)" strokeWidth="2" />
                <circle cx="180" cy="180" r="127" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="24" />
                <circle cx="180" cy="180" r="118" fill="none" stroke="rgba(255,255,255,0.09)" strokeWidth="1" />
                <circle cx="180" cy="180" r="108" fill="none" stroke="rgba(15,23,42,0.35)" strokeWidth="1.5" />
                {/* Fine radial brushed sheen rays */}
                {Array.from({ length: 60 }).map((_, i) => {
                  const angleRad = ((i * 6) * Math.PI) / 180;
                  return (
                    <line
                      key={`br-${i}`}
                      x1={180 + 96 * Math.cos(angleRad)}
                      y1={180 + 96 * Math.sin(angleRad)}
                      x2={180 + 139 * Math.cos(angleRad)}
                      y2={180 + 139 * Math.sin(angleRad)}
                      stroke="rgba(255,255,255,0.065)"
                      strokeWidth="1"
                    />
                  );
                })}
                {Array.from({ length: 12 }).map((_, i) => {
                  const angleRad = ((i * 30) * Math.PI) / 180;
                  return (
                    <line
                      key={i}
                      x1={180 + 130 * Math.cos(angleRad)}
                      y1={180 + 130 * Math.sin(angleRad)}
                      x2={180 + 141 * Math.cos(angleRad)}
                      y2={180 + 141 * Math.sin(angleRad)}
                      stroke="rgba(241,245,249,0.68)"
                      strokeWidth="2"
                      strokeLinecap="round"
                    />
                  );
                })}

                {rightDialMode === 'media' && (
                  <circle
                    cx="180"
                    cy="180"
                    r={mdR}
                    fill="none"
                    stroke={theme.accent}
                    strokeWidth="6"
                    strokeLinecap="round"
                    strokeDasharray={`${mediaProgressArc} ${mdCirc}`}
                    transform="rotate(-90 180 180)"
                    className="transition-all duration-300"
                  />
                )}
                {rightDialMode === 'radio' && radioActive && (
                  <circle
                    cx="180"
                    cy="180"
                    r={mdR}
                    fill="none"
                    stroke={theme.accent}
                    strokeWidth="5"
                    strokeOpacity="0.8"
                    strokeDasharray="12 6"
                  />
                )}

                <circle cx="180" cy="180" r="88" fill="url(#coreCapR)" stroke="url(#metalRingR)" strokeWidth="5" />
              </svg>

              {/* Previous (|<) */}
              <button
                type="button"
                onClick={onPrevMedia}
                title={rightDialMode === 'radio' ? (isEs ? 'Emisora anterior' : 'Previous station') : isEs ? 'Pista anterior' : 'Previous track'}
                className="absolute left-[8%] top-1/2 -translate-y-1/2 min-w-[38px] min-h-[38px] sm:min-w-[44px] sm:min-h-[44px] rounded-full flex items-center justify-center text-zinc-100 hover:bg-white/15 active:scale-95 transition-all cursor-pointer"
              >
                <SkipBack size={20} fill="currentColor" />
              </button>

              {/* Next (>|) */}
              <button
                type="button"
                onClick={onNextMedia}
                title={rightDialMode === 'radio' ? (isEs ? 'Siguiente emisora' : 'Next station') : isEs ? 'Siguiente pista' : 'Next track'}
                className="absolute right-[8%] top-1/2 -translate-y-1/2 min-w-[38px] min-h-[38px] sm:min-w-[44px] sm:min-h-[44px] rounded-full flex items-center justify-center text-zinc-100 hover:bg-white/15 active:scale-95 transition-all cursor-pointer"
              >
                <SkipForward size={20} fill="currentColor" />
              </button>

              {/* Center Radio / Multimedia Readout */}
              <button
                type="button"
                onClick={rightDialMode === 'radio' ? onToggleRadio : onTogglePlay}
                className="absolute inset-x-[25%] top-[27%] bottom-[29%] flex flex-col items-center justify-center text-center cursor-pointer rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
              >
                {rightDialMode === 'radio' ? (
                  <>
                    <span className="font-sans font-normal text-3xl sm:text-[42px] leading-none text-white tabular-nums drop-shadow-[0_0_12px_rgba(219,234,254,0.4)]">
                      {radioFreq.toFixed(1)}
                    </span>
                    <span className="text-[11px] sm:text-xs font-medium text-sky-100/90 tracking-widest mt-1">
                      MHz
                    </span>
                    <span
                      className="text-[11px] sm:text-xs font-medium mt-1 max-w-[122px] truncate"
                      style={{ color: theme.accent }}
                    >
                      {shortStation}
                    </span>
                    <span className="mt-1 text-white/75">
                      {radioActive ? <Pause size={12} /> : <Play size={12} />}
                    </span>
                  </>
                ) : (
                  <>
                    <span className="text-[11px] sm:text-[13px] font-bold text-zinc-50 leading-tight max-w-[122px] truncate">
                      {shortTitle}
                    </span>
                    <span
                      className="text-[10px] sm:text-[11px] font-medium mt-0.5 max-w-[118px] truncate"
                      style={{ color: theme.accent }}
                    >
                      {shortArtist}
                    </span>
                    <span className="font-mono-tabular text-[10px] sm:text-[11px] text-zinc-300 mt-1">
                      {formatDuration(trackProgressSec)} / {formatDuration(currentTrack.durationSec)}
                    </span>
                    <span className="mt-1 text-zinc-200">
                      {isPlaying ? <Pause size={13} /> : <Play size={13} />}
                    </span>
                  </>
                )}
              </button>

              {/* Mode toggle button (Radio <-> Multimedia) — luminous frosted white-silver badge matching photo */}
              <button
                type="button"
                onClick={onToggleRightDialMode}
                title={
                  rightDialMode === 'radio'
                    ? isEs
                      ? 'Cambiar a Multimedia'
                      : 'Switch to Multimedia'
                    : isEs
                      ? 'Cambiar a Radio FM'
                      : 'Switch to FM Radio'
                }
                className="radio-badge-glow absolute bottom-[12%] left-1/2 -translate-x-1/2 min-w-[42px] min-h-[34px] rounded-xl flex items-center justify-center text-slate-800 cursor-pointer active:scale-95 transition-transform"
              >
                {rightDialMode === 'radio' ? <Radio size={18} strokeWidth={2.3} /> : <Music size={18} strokeWidth={2.3} />}
              </button>
            </div>
          </div>
        </div>

        {/* Bottom-left Date & Weekday (clear of road/car/weather animations) */}
        <div
          className="pointer-events-none absolute bottom-2 left-3 sm:bottom-2.5 sm:left-6 z-20 flex items-baseline gap-2.5 text-left"
          aria-label="Fecha actual"
        >
          <span className="font-mono-tabular text-xs sm:text-sm font-medium text-sky-100/95 tracking-wider drop-shadow-[0_2px_10px_rgba(0,0,0,0.65)]">
            {dateNumeric}
          </span>
          <span className="text-xs sm:text-sm font-normal text-sky-100/75 capitalize drop-shadow-[0_2px_10px_rgba(0,0,0,0.65)]">
            {weekday}
          </span>
        </div>
      </div>
    </div>
  );
};
