import React from 'react';
import {
  BatteryCharging,
  Bluetooth,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Cloud,
  CloudLightning,
  CloudRain,
  CloudSnow,
  CloudSun,
  CornerUpLeft,
  CornerUpRight,
  Disc3,
  FastForward,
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
  Rewind,
  Satellite,
  Settings,
  Signal,
  Smartphone,
  Sparkles,
  Square,
  Sun,
  Sunrise,
  Sunset,
  Usb,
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
  wings,
  apps,
  onWingClick,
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

  // Media & Radio Now Playing (Android Auto / CarPlay / TLink style inside RIGHT sphere)
  const hasLiveSession = Boolean(liveMedia && (liveMedia.title || liveMedia.sourceName));
  const isRadioView = hasLiveSession ? Boolean(liveMedia?.isRadio) : rightDialMode === 'radio';
  const nowPlayingSource = hasLiveSession
    ? liveMedia?.sourceName || (isRadioView ? 'Radio FM' : 'Multimedia')
    : isRadioView
      ? 'MI-RADIO · FM'
      : currentTrack.source;
  const nowPlayingTitle = hasLiveSession
    ? liveMedia?.title || (isRadioView ? `${radioFreq.toFixed(1)} MHz` : currentTrack.title)
    : isRadioView
      ? radioStationName
      : currentTrack.title;
  const nowPlayingSubtitle = hasLiveSession
    ? liveMedia?.artist || liveMedia?.album || (isRadioView ? 'En directo' : nowPlayingSource)
    : isRadioView
      ? `${radioFreq.toFixed(1)} MHz · ${isEs ? 'En directo' : 'Live'}`
      : currentTrack.artist;
  const nowPlayingActive = hasLiveSession
    ? Boolean(liveMedia?.playing)
    : isRadioView
      ? radioActive
      : isPlaying;

  const progressRatio = hasLiveSession
    ? liveMedia?.durationMs && liveMedia.durationMs > 0
      ? Math.max(0, Math.min(1, (liveMedia.positionMs || 0) / liveMedia.durationMs))
      : isRadioView
        ? nowPlayingActive
          ? 1
          : 0.25
        : nowPlayingActive
          ? 0.35
          : 0.14
    : isRadioView
      ? radioActive
        ? 1
        : 0.22
      : currentTrack.durationSec > 0
        ? Math.max(0.06, Math.min(1, trackProgressSec / currentTrack.durationSec))
        : 0.14;

  const mdR = 114;
  const mdCirc = 2 * Math.PI * mdR;
  const mediaProgressArc = mdCirc * progressRatio;

  const sourceLow = nowPlayingSource.toLowerCase();
  const sourceStyle = (() => {
    if (isRadioView || sourceLow.includes('radio') || sourceLow.includes('fm')) {
      return {
        dot: '#fbbf24',
        grad: 'from-amber-500/90 via-orange-600/85 to-slate-950',
        kind: 'radio' as const,
      };
    }
    if (sourceLow.includes('spotify')) {
      return {
        dot: '#1db954',
        grad: 'from-amber-400 via-orange-600 to-zinc-950',
        kind: 'spotify' as const,
      };
    }
    if (sourceLow.includes('deezer')) {
      return {
        dot: '#a855f7',
        grad: 'from-fuchsia-500 via-purple-700 to-slate-950',
        kind: 'deezer' as const,
      };
    }
    if (sourceLow.includes('audible')) {
      return {
        dot: '#f97316',
        grad: 'from-orange-400 via-amber-700 to-stone-950',
        kind: 'audible' as const,
      };
    }
    if (sourceLow.includes('usb')) {
      return {
        dot: '#38bdf8',
        grad: 'from-cyan-400 via-sky-700 to-slate-950',
        kind: 'usb' as const,
      };
    }
    return {
      dot: theme.accent,
      grad: 'from-sky-400 via-indigo-700 to-slate-950',
      kind: 'media' as const,
    };
  })();

  // Highway dash speed & car suspension cadence (also animated whenever a navigation app is open)
  const isCarMoving = telemetry.speedKmh > 1 || navAppActive;
  const effectiveSpeedKmh = telemetry.speedKmh > 1 ? telemetry.speedKmh : navAppActive ? 48 : 0;
  const roadDuration = isCarMoving
    ? `${Math.max(0.22, Math.min(1.5, 28 / effectiveSpeedKmh)).toFixed(2)}s`
    : '0s';
  const carMotionDuration = isCarMoving
    ? `${Math.max(0.75, Math.min(2.1, 95 / effectiveSpeedKmh)).toFixed(2)}s`
    : '2.6s';

  const shortTitle =
    nowPlayingTitle.length > 18
      ? `${nowPlayingTitle.slice(0, 17)}…`
      : nowPlayingTitle;
  const shortSubtitle =
    nowPlayingSubtitle.length > 22
      ? `${nowPlayingSubtitle.slice(0, 21)}…`
      : nowPlayingSubtitle;

  const wingSlotCoords: {
    id: WingId;
    defaultLabel: string;
    side: 'left' | 'right';
    row: 0 | 1 | 2;
    labelX: number;
    labelY: number;
    iconX: number;
    iconY: number;
  }[] = [
    { id: 'radio', defaultLabel: 'RADIO', side: 'left', row: 0, labelX: 138, labelY: 152, iconX: 256, iconY: 162 },
    { id: 'navi', defaultLabel: 'NAVI', side: 'left', row: 1, labelX: 122, labelY: 244, iconX: 242, iconY: 240 },
    { id: 'music', defaultLabel: isEs ? 'MÚSICA' : 'MUSIC', side: 'left', row: 2, labelX: 138, labelY: 334, iconX: 256, iconY: 318 },
    { id: 'phone', defaultLabel: isEs ? 'TELÉFONO' : 'PHONE', side: 'right', row: 0, labelX: 682, labelY: 152, iconX: 564, iconY: 162 },
    { id: 'internet', defaultLabel: 'INTERNET', side: 'right', row: 1, labelX: 698, labelY: 244, iconX: 578, iconY: 240 },
    { id: 'apps', defaultLabel: 'APPS', side: 'right', row: 2, labelX: 682, labelY: 334, iconX: 564, iconY: 318 },
  ];

  const wingMeta = wingSlotCoords.map((slot) => {
    const cfg = wings.find((w) => w.id === slot.id);
    const linkedApp = cfg?.assignedAppId
      ? apps.find((a) => a.id === cfg.assignedAppId)
      : undefined;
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
    };
  });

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
        <div className="nav-alert-pulse flex flex-col items-center gap-0.5 drop-shadow-[0_8px_18px_rgba(0,0,0,0.85)]">
          <div
            className="px-2.5 py-2 rounded-2xl flex items-center gap-2 border-2 border-white/90 shadow-xl"
            style={{ backgroundColor: '#0f766e' }}
          >
            <CornerUpLeft size={28} className="text-white shrink-0" strokeWidth={3} />
            <div className="flex flex-col leading-tight text-left">
              <span className="font-mono-tabular text-xs font-extrabold text-white whitespace-nowrap">
                {navAlert.distanceM} m
              </span>
              <span className="text-[10px] font-semibold text-emerald-100 whitespace-nowrap">
                {isEs ? 'Izquierda' : 'Left'}
              </span>
            </div>
          </div>
        </div>
      );
    }

    if (navAlert.type === 'right') {
      return (
        <div className="nav-alert-pulse flex flex-col items-center gap-0.5 drop-shadow-[0_8px_18px_rgba(0,0,0,0.85)]">
          <div
            className="px-2.5 py-2 rounded-2xl flex items-center gap-2 border-2 border-white/90 shadow-xl"
            style={{ backgroundColor: '#0f766e' }}
          >
            <CornerUpRight size={28} className="text-white shrink-0" strokeWidth={3} />
            <div className="flex flex-col leading-tight text-left">
              <span className="font-mono-tabular text-xs font-extrabold text-white whitespace-nowrap">
                {navAlert.distanceM} m
              </span>
              <span className="text-[10px] font-semibold text-emerald-100 whitespace-nowrap">
                {isEs ? 'Derecha' : 'Right'}
              </span>
            </div>
          </div>
        </div>
      );
    }

    if (navAlert.type === 'stop') {
      return (
        <div className="nav-alert-pulse flex flex-col items-center gap-0.5 drop-shadow-[0_8px_18px_rgba(0,0,0,0.85)]">
          <svg width="52" height="52" viewBox="0 0 64 64" aria-label="STOP">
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
          <span className="font-mono-tabular text-[11px] font-bold text-red-100 drop-shadow whitespace-nowrap">
            {navAlert.distanceM} m
          </span>
        </div>
      );
    }

    if (navAlert.type === 'traffic_light') {
      return (
        <div className="nav-alert-pulse flex flex-col items-center gap-0.5 drop-shadow-[0_8px_18px_rgba(0,0,0,0.85)]">
          <svg width="38" height="56" viewBox="0 0 44 68" aria-label="Semáforo">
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
          <span className="font-mono-tabular text-[11px] font-bold text-amber-100 drop-shadow whitespace-nowrap">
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
            className={isCarMoving ? 'road-dash-moving' : ''}
            style={
              isCarMoving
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
            className={isCarMoving ? 'road-dash-moving' : ''}
            style={
              isCarMoving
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
          {/* Perspective moving side asphalt streaks when driving or navigating */}
          {isCarMoving && (
            <g
              stroke={weatherPalette.roadLine}
              strokeOpacity="0.48"
              strokeWidth="2.4"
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
            className={isCarMoving ? 'road-dash-moving' : ''}
            style={
              isCarMoving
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
                  <stop offset="0%" stopColor="#f8fafc" stopOpacity="0.95" />
                  <stop offset="24%" stopColor={weatherPalette.glassStroke} />
                  <stop offset="50%" stopColor="#ffffff" stopOpacity="0.9" />
                  <stop offset="76%" stopColor={weatherPalette.flareOuter} stopOpacity="0.65" />
                  <stop offset="100%" stopColor={weatherPalette.railHighlight} stopOpacity="0.9" />
                </linearGradient>
                <radialGradient id="lwOuter" cx="50%" cy="46%" r="58%">
                  <stop offset="0%" stopColor={weatherPalette.glassCore} />
                  <stop offset="66%" stopColor={weatherPalette.glassEdge} />
                  <stop offset="100%" stopColor={weatherPalette.roadBottom} stopOpacity="0.54" />
                </radialGradient>
                <radialGradient id="lwMid" cx="50%" cy="46%" r="54%">
                  <stop offset="48%" stopColor={weatherPalette.glassCore} />
                  <stop offset="86%" stopColor={weatherPalette.glassEdge} />
                  <stop offset="100%" stopColor={weatherPalette.roadBottom} stopOpacity="0.64" />
                </radialGradient>
                <radialGradient id="lwCore" cx="50%" cy="38%" r="62%">
                  <stop offset="0%" stopColor={weatherPalette.glassCore} />
                  <stop offset="60%" stopColor={weatherPalette.glassEdge} />
                  <stop offset="100%" stopColor={weatherPalette.roadBottom} stopOpacity="0.72" />
                </radialGradient>
                <radialGradient id="lwHalo" cx="50%" cy="50%" r="50%">
                  <stop offset="58%" stopColor={weatherPalette.flareOuter} stopOpacity="0.34" />
                  <stop offset="82%" stopColor={weatherPalette.ambientWave} stopOpacity="0.16" />
                  <stop offset="100%" stopColor={weatherPalette.roadBottom} stopOpacity="0" />
                </radialGradient>
                <radialGradient id="lwOrbHalo" cx="50%" cy="50%" r="50%">
                  <stop offset="42%" stopColor={weatherPalette.flareOuter} stopOpacity="0.28" />
                  <stop offset="100%" stopColor={weatherPalette.roadBottom} stopOpacity="0" />
                </radialGradient>
              </defs>

              {/* Fluid ambient elliptical aura blending directly into sky backdrop (no rectangle!) */}
              <ellipse cx={LCX} cy={LCY} rx="406" ry="238" fill="url(#lwHalo)" pointerEvents="none" />
              <ellipse
                cx={LCX}
                cy={LCY}
                rx="392"
                ry="236"
                fill={weatherPalette.glassCore}
                fillOpacity="0.16"
                stroke={weatherPalette.glassStroke}
                strokeOpacity="0.32"
                strokeWidth="1.2"
                pointerEvents="none"
              />

              {/* Top-left floating indicators hugging the ellipse curve: Wi-Fi + GPS satellites */}
              <g onClick={onToggleWifi} className="cursor-pointer">
                <foreignObject x="46" y="18" width="38" height="38">
                  <div className="w-full h-full flex items-center justify-center rounded-full hover:bg-white/10 transition-colors">
                    <Wifi size={21} style={{ color: wifiOn ? theme.accent : '#64748b' }} />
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

              {/* 6 Interactive Wing Sectors (connectable to any user-chosen app) */}
              {wingMeta.map((w) => {
                const d = leftWingPath(w.side, w.row);
                const dividerY = w.row === 0 ? 193 : w.row === 1 ? 283 : 375;
                const tooltip = w.linkedApp
                  ? `${w.label} → ${w.linkedApp.name}`
                  : w.label;
                return (
                  <g
                    key={w.id}
                    onClick={() => onWingClick(w.id)}
                    className="cursor-pointer group"
                  >
                    <title>{tooltip}</title>
                    <path
                      d={d}
                      fill={weatherPalette.glassCore}
                      fillOpacity="0.24"
                      stroke={weatherPalette.glassStroke}
                      strokeOpacity="0.34"
                      strokeWidth="1.2"
                      className="transition-all duration-150 group-hover:fill-white/[0.16]"
                    />
                    <line
                      x1={w.labelX - 50}
                      y1={dividerY}
                      x2={w.labelX + 50}
                      y2={dividerY}
                      stroke={weatherPalette.glassStroke}
                      strokeOpacity="0.45"
                      strokeWidth="1.3"
                      pointerEvents="none"
                    />
                    <text
                      x={w.labelX}
                      y={w.labelY}
                      textAnchor="middle"
                      fill="#f8fafc"
                      fontFamily="var(--font-display)"
                      fontWeight="600"
                      fontSize="21"
                      letterSpacing="1.4"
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
                stroke={weatherPalette.glassStroke}
                strokeOpacity="0.52"
                strokeWidth="2.1"
                strokeDasharray="2 7"
                pointerEvents="none"
              />
              <circle
                cx={LCX}
                cy={LCY}
                r={LR_MID}
                fill="url(#lwMid)"
                stroke="url(#lwChromeRing)"
                strokeWidth="5.5"
              />
              <circle
                cx={LCX}
                cy={LCY}
                r={LR_MID - 8}
                fill="none"
                stroke="rgba(255,255,255,0.22)"
                strokeWidth="1"
                pointerEvents="none"
              />

              {/* Inner Icons on Middle Ring (launch linked app or module) */}
              {wingMeta.map((w) => (
                <g
                  key={`ico-${w.id}`}
                  onClick={() => onWingClick(w.id)}
                  className="cursor-pointer"
                >
                  <title>{w.linkedApp ? `${w.label} → ${w.linkedApp.name}` : w.label}</title>
                  <foreignObject x={w.iconX - 22} y={w.iconY - 22} width="44" height="44">
                    <div className="w-full h-full rounded-full flex items-center justify-center hover:bg-white/15 hover:scale-110 transition-all">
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
                  {isRadioView && !hasLiveSession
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
                  {isRadioView && !hasLiveSession ? shortTitle : shortSubtitle}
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
                  isCarMoving ? 'car-float' : 'car-idle'
                }`}
                style={{ '--car-motion-speed': carMotionDuration } as React.CSSProperties}
              >
                {/* Flowing motion wind-streaks flanking the moving car */}
                {isCarMoving && (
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

              {(navAlert.active || navAppActive) && (
                <p className="text-[10px] font-medium text-sky-100/90 mt-0.5 whitespace-nowrap drop-shadow">
                  {navAlert.sourceApp || (isEs ? 'Navegación activa' : 'Navigation active')}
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
                    <stop offset="0%" stopColor="#f8fafc" stopOpacity="0.95" />
                    <stop offset="24%" stopColor={weatherPalette.glassStroke} />
                    <stop offset="48%" stopColor="#ffffff" stopOpacity="0.92" />
                    <stop offset="76%" stopColor={weatherPalette.flareOuter} stopOpacity="0.65" />
                    <stop offset="100%" stopColor={weatherPalette.railHighlight} stopOpacity="0.9" />
                  </linearGradient>
                  <radialGradient id="haloR" cx="50%" cy="50%" r="50%">
                    <stop offset="74%" stopColor={weatherPalette.flareOuter} stopOpacity="0.38" />
                    <stop offset="88%" stopColor={weatherPalette.ambientWave} stopOpacity="0.18" />
                    <stop offset="100%" stopColor={weatherPalette.roadBottom} stopOpacity="0" />
                  </radialGradient>
                  <radialGradient id="dialFaceR" cx="50%" cy="46%" r="56%">
                    <stop offset="0%" stopColor={weatherPalette.glassCore} />
                    <stop offset="64%" stopColor={weatherPalette.glassEdge} />
                    <stop offset="100%" stopColor={weatherPalette.roadBottom} stopOpacity="0.68" />
                  </radialGradient>
                  <radialGradient id="coreCapR" cx="50%" cy="38%" r="64%">
                    <stop offset="0%" stopColor={weatherPalette.glassCore} />
                    <stop offset="56%" stopColor={weatherPalette.glassEdge} />
                    <stop offset="100%" stopColor={weatherPalette.roadBottom} stopOpacity="0.72" />
                  </radialGradient>
                </defs>

                {/* Soft weather-blended ambient halo */}
                <circle cx="180" cy="180" r="179" fill="url(#haloR)" />
                <circle cx="180" cy="180" r="164" fill="none" stroke={weatherPalette.glassStroke} strokeOpacity="0.58" strokeWidth="2.2" strokeDasharray="2 6.5" />
                <circle cx="180" cy="180" r="150" fill="url(#dialFaceR)" stroke="url(#metalRingR)" strokeWidth="13" />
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

                {!isRadioView && (
                  <circle
                    cx="180"
                    cy="180"
                    r={mdR}
                    fill="none"
                    stroke={sourceStyle.dot}
                    strokeWidth="4.5"
                    strokeOpacity="0.88"
                    strokeLinecap="round"
                    strokeDasharray={`${mediaProgressArc} ${mdCirc}`}
                    transform="rotate(-90 180 180)"
                    className="transition-all duration-300"
                  />
                )}
                {isRadioView && nowPlayingActive && (
                  <circle
                    cx="180"
                    cy="180"
                    r={mdR}
                    fill="none"
                    stroke={sourceStyle.dot}
                    strokeWidth="4"
                    strokeOpacity="0.82"
                    strokeDasharray="10 6"
                  />
                )}

                <circle cx="180" cy="180" r="108" fill="url(#coreCapR)" stroke="url(#metalRingR)" strokeWidth="4" />
              </svg>

              {/* Android Auto / CarPlay / TLink Now Playing Card inside the fluid glass sphere */}
              <div className="absolute inset-[17%] flex flex-col items-center justify-center text-center">
                {/* Active Source Name (Spotify / Deezer / Audible / USB / MI-RADIO / FM) */}
                <button
                  type="button"
                  onClick={() => onOpenModal(isRadioView ? 'radio' : 'music')}
                  title={isEs ? 'Abrir reproductor / sintonizador' : 'Open player / tuner'}
                  className="flex items-center gap-1.5 text-[10px] sm:text-[10.5px] font-semibold tracking-wider uppercase text-sky-100/90 hover:text-white cursor-pointer mb-1.5 whitespace-nowrap"
                >
                  <span
                    className="w-2 h-2 rounded-full shrink-0"
                    style={{ backgroundColor: sourceStyle.dot }}
                  />
                  <span className="max-w-[120px] truncate">{nowPlayingSource}</span>
                </button>

                {/* Rounded-square Cover Artwork (CarPlay / TLink style) */}
                <button
                  type="button"
                  onClick={() => onOpenModal(isRadioView ? 'radio' : 'music')}
                  className="relative w-[54px] h-[54px] sm:w-[68px] sm:h-[68px] rounded-[14px] overflow-hidden border border-white/25 shadow-[0_10px_22px_rgba(0,0,0,0.65)] shrink-0 cursor-pointer transition-transform hover:scale-105 active:scale-95"
                  aria-label={nowPlayingTitle}
                >
                  {hasLiveSession && liveMedia?.artBase64 ? (
                    <img
                      src={liveMedia.artBase64}
                      alt={nowPlayingTitle}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div
                      className={`w-full h-full bg-gradient-to-br ${sourceStyle.grad} flex flex-col items-center justify-center text-white relative`}
                    >
                      {sourceStyle.kind === 'radio' ? (
                        <>
                          <span className="font-mono-tabular text-[13px] sm:text-[15px] font-extrabold leading-none drop-shadow">
                            {radioFreq.toFixed(1)}
                          </span>
                          <span className="text-[8px] font-bold tracking-widest text-amber-100 mt-0.5">
                            MHz
                          </span>
                        </>
                      ) : sourceStyle.kind === 'spotify' ? (
                        <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-gradient-to-tr from-orange-600 via-amber-400 to-yellow-200 shadow-[0_0_16px_rgba(251,191,36,0.65)] ring-2 ring-black/40" />
                      ) : sourceStyle.kind === 'deezer' ? (
                        <Disc3 size={30} strokeWidth={1.9} className={nowPlayingActive ? 'animate-spin' : ''} style={{ animationDuration: '5s' }} />
                      ) : sourceStyle.kind === 'audible' ? (
                        <BookOpen size={28} strokeWidth={1.9} />
                      ) : sourceStyle.kind === 'usb' ? (
                        <Usb size={28} strokeWidth={1.9} />
                      ) : (
                        <Music size={28} strokeWidth={1.9} />
                      )}
                    </div>
                  )}
                </button>

                {/* Bold Track / Station Title & Artist / Frequency */}
                <span className="font-sans font-bold text-[15px] sm:text-[18px] leading-tight text-white mt-2 max-w-[168px] truncate drop-shadow-[0_2px_8px_rgba(0,0,0,0.65)]">
                  {shortTitle}
                </span>
                <span className="text-[11px] sm:text-[12px] font-medium text-sky-100/80 max-w-[166px] truncate mt-0.5">
                  {shortSubtitle}
                </span>

                {/* Sleek CarPlay / Android Auto Horizontal Progress Bar */}
                <div className="w-[82%] max-w-[164px] mt-2">
                  <div className="w-full h-[5px] rounded-full bg-white/25 overflow-hidden shadow-inner">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${
                        isRadioView && nowPlayingActive ? 'animate-pulse' : ''
                      }`}
                      style={{
                        width: `${Math.round(progressRatio * 100)}%`,
                        backgroundColor: isRadioView ? sourceStyle.dot : '#ffffff',
                      }}
                    />
                  </div>
                </div>

                {/* Bold CarPlay / TLink Transport Controls (◀◀  ▶/❚❚  ▶▶) */}
                <div className="flex items-center justify-center gap-4 sm:gap-5 mt-2">
                  <button
                    type="button"
                    onClick={onPrevMedia}
                    title={
                      isRadioView
                        ? isEs
                          ? 'Emisora anterior'
                          : 'Previous station'
                        : isEs
                          ? 'Pista anterior'
                          : 'Previous track'
                    }
                    className="w-9 h-9 rounded-full flex items-center justify-center text-white hover:bg-white/15 active:scale-90 transition-all cursor-pointer"
                  >
                    <Rewind size={21} fill="currentColor" strokeWidth={1.6} />
                  </button>
                  <button
                    type="button"
                    onClick={isRadioView ? onToggleRadio : onTogglePlay}
                    title={nowPlayingActive ? (isEs ? 'Pausar' : 'Pause') : isEs ? 'Reproducir' : 'Play'}
                    className="w-10 h-10 rounded-full flex items-center justify-center text-white hover:bg-white/15 active:scale-90 transition-all cursor-pointer"
                  >
                    {nowPlayingActive ? (
                      <Pause size={24} fill="currentColor" strokeWidth={1.6} />
                    ) : (
                      <Play size={25} fill="currentColor" strokeWidth={1.6} className="translate-x-[1px]" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={onNextMedia}
                    title={
                      isRadioView
                        ? isEs
                          ? 'Siguiente emisora'
                          : 'Next station'
                        : isEs
                          ? 'Siguiente pista'
                          : 'Next track'
                    }
                    className="w-9 h-9 rounded-full flex items-center justify-center text-white hover:bg-white/15 active:scale-90 transition-all cursor-pointer"
                  >
                    <FastForward size={21} fill="currentColor" strokeWidth={1.6} />
                  </button>
                </div>
              </div>

              {/* External Satellite Sphere: Radio / Multimedia mode toggle matching the fluid ellipse style */}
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
                aria-label={
                  rightDialMode === 'radio'
                    ? isEs
                      ? 'Cambiar a Multimedia'
                      : 'Switch to Multimedia'
                    : isEs
                      ? 'Cambiar a Radio FM'
                      : 'Switch to FM Radio'
                }
                className="group absolute -bottom-3 -right-3 sm:-bottom-4 sm:-right-4 w-[62px] h-[62px] sm:w-[70px] sm:h-[70px] rounded-full flex flex-col items-center justify-center cursor-pointer transition-transform duration-150 hover:scale-105 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300"
              >
                <svg
                  viewBox="0 0 80 80"
                  className="absolute inset-0 w-full h-full drop-shadow-[0_10px_22px_rgba(0,0,0,0.6)]"
                  aria-hidden="true"
                >
                  <defs>
                    <radialGradient id="modeOrbFill" cx="46%" cy="38%" r="60%">
                      <stop offset="0%" stopColor={weatherPalette.glassCore} />
                      <stop offset="68%" stopColor={weatherPalette.glassEdge} />
                      <stop offset="100%" stopColor={weatherPalette.roadBottom} stopOpacity="0.72" />
                    </radialGradient>
                    <linearGradient id="modeOrbRing" x1="12%" y1="8%" x2="88%" y2="92%">
                      <stop offset="0%" stopColor="#f8fafc" stopOpacity="0.95" />
                      <stop offset="45%" stopColor={weatherPalette.glassStroke} />
                      <stop offset="100%" stopColor={weatherPalette.flareOuter} stopOpacity="0.7" />
                    </linearGradient>
                  </defs>
                  <circle
                    cx="40"
                    cy="40"
                    r="37"
                    fill="none"
                    stroke={weatherPalette.glassStroke}
                    strokeOpacity="0.48"
                    strokeWidth="1.6"
                    strokeDasharray="2 5"
                  />
                  <circle
                    cx="40"
                    cy="40"
                    r="32"
                    fill="url(#modeOrbFill)"
                    stroke="url(#modeOrbRing)"
                    strokeWidth="3.2"
                  />
                </svg>
                <span className="relative z-10 text-white group-hover:scale-110 transition-transform">
                  {rightDialMode === 'radio' ? (
                    <Radio size={20} strokeWidth={2.2} />
                  ) : (
                    <Music size={20} strokeWidth={2.2} />
                  )}
                </span>
                <span
                  className="relative z-10 text-[8.5px] font-bold tracking-wider uppercase mt-0.5 leading-none"
                  style={{ color: theme.accent }}
                >
                  {rightDialMode === 'radio' ? 'FM' : 'MEDIA'}
                </span>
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
