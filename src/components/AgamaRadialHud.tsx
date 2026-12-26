import React from 'react';
import {
  Bluetooth,
  ChevronLeft,
  ChevronRight,
  CloudSun,
  Compass,
  Gauge,
  Globe,
  Grid,
  Minus,
  Music,
  Navigation,
  Pause,
  Phone,
  Play,
  Plus,
  Radio,
  Satellite,
  Settings,
  Smartphone,
  Sun,
  Wifi,
} from 'lucide-react';
import {
  ActiveModal,
  AudioTrack,
  DialMode,
  LauncherSettings,
  ThemePreset,
  VehicleTelemetry,
  WingId,
  WingSlotConfig,
} from '../types/launcher';

interface AgamaRadialHudProps {
  now: Date;
  theme: ThemePreset;
  settings: LauncherSettings;
  dialMode: DialMode;
  onCycleDialMode: (dir: -1 | 1) => void;
  wings: WingSlotConfig[];
  activeWing: WingId | null;
  onOpenModal: (modal: ActiveModal) => void;
  volume: number;
  onAdjustVolume: (delta: number) => void;
  showVolumeHud: boolean;
  isPlaying: boolean;
  onTogglePlay: () => void;
  currentTrack: AudioTrack;
  radioActive: boolean;
  radioStationName: string;
  radioFreq: number;
  telemetry: VehicleTelemetry;
  gpsSatellites: number;
  wifiOn: boolean;
  onToggleWifi: () => void;
  btOn: boolean;
  onToggleBt: () => void;
  weatherTempC: number;
  onCycleDimmer: () => void;
  simDriving: boolean;
  onToggleSimDriving: () => void;
}

const CX = 560;
const CY = 300;
const R_DIAL = 176;
const R_MID = 264;
const RX_OUTER = 472;
const RY_OUTER = 292;

function wingClipPath(side: 'left' | 'right', row: 0 | 1 | 2): string {
  // Horizontal band Y bounds
  const bands: [number, number][] = [
    [130, 242],
    [244, 356],
    [358, 470],
  ];
  const [yTop, yBot] = bands[row];

  const ellipseX = (y: number) => {
    const dy = (y - CY) / RY_OUTER;
    const clamped = Math.max(-0.99, Math.min(0.99, dy));
    return RX_OUTER * Math.sqrt(1 - clamped * clamped);
  };
  const circleX = (y: number) => {
    const dy = y - CY;
    const val = R_MID * R_MID - dy * dy;
    return val > 0 ? Math.sqrt(val) : 0;
  };

  if (side === 'left') {
    const ox1 = CX - ellipseX(yTop);
    const ix1 = CX - circleX(yTop);
    const ix2 = CX - circleX(yBot);
    const ox2 = CX - ellipseX(yBot);
    return `M ${ox1.toFixed(1)} ${yTop} L ${ix1.toFixed(1)} ${yTop} A ${R_MID} ${R_MID} 0 0 0 ${ix2.toFixed(1)} ${yBot} L ${ox2.toFixed(1)} ${yBot} A ${RX_OUTER} ${RY_OUTER} 0 0 1 ${ox1.toFixed(1)} ${yTop} Z`;
  } else {
    const ix1 = CX + circleX(yTop);
    const ox1 = CX + ellipseX(yTop);
    const ox2 = CX + ellipseX(yBot);
    const ix2 = CX + circleX(yBot);
    return `M ${ix1.toFixed(1)} ${yTop} L ${ox1.toFixed(1)} ${yTop} A ${RX_OUTER} ${RY_OUTER} 0 0 1 ${ox2.toFixed(1)} ${yBot} L ${ix2.toFixed(1)} ${yBot} A ${R_MID} ${R_MID} 0 0 0 ${ix1.toFixed(1)} ${yTop} Z`;
  }
}

export const AgamaRadialHud: React.FC<AgamaRadialHudProps> = ({
  now,
  theme,
  settings,
  dialMode,
  onCycleDialMode,
  wings,
  activeWing,
  onOpenModal,
  volume,
  onAdjustVolume,
  showVolumeHud,
  isPlaying,
  onTogglePlay,
  currentTrack,
  radioActive,
  radioStationName,
  radioFreq,
  telemetry,
  gpsSatellites,
  wifiOn,
  onToggleWifi,
  btOn,
  onToggleBt,
  weatherTempC,
  onCycleDimmer,
  simDriving,
  onToggleSimDriving,
}) => {
  const isEs = settings.language === 'es';

  // Time & Date formatting
  const hours = now.getHours();
  const minutes = now.getMinutes();
  const seconds = now.getSeconds();
  const displayHour = settings.use24h ? hours : hours % 12 || 12;
  const timeStr = `${displayHour}:${minutes.toString().padStart(2, '0')}`;
  const ampm = settings.use24h ? '' : hours >= 12 ? 'PM' : 'AM';

  const dateStr = now.toLocaleDateString(isEs ? 'es-ES' : 'en-US', {
    weekday: 'long',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

  // Analog hand angles
  const secAngle = seconds * 6;
  const minAngle = minutes * 6 + seconds * 0.1;
  const hourAngle = (hours % 12) * 30 + minutes * 0.5;

  // Speed display
  const speedDisplay =
    settings.unit === 'mph'
      ? Math.round(telemetry.speedKmh * 0.621371)
      : Math.round(telemetry.speedKmh);
  const maxSpeedGauge = settings.unit === 'mph' ? 140 : 220;
  const speedRatio = Math.min(1, speedDisplay / maxSpeedGauge);

  // Cardinal direction
  const cardinals = isEs
    ? ['N', 'NE', 'E', 'SE', 'S', 'SO', 'O', 'NO']
    : ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  const cardinal = cardinals[Math.round(telemetry.headingDeg / 45) % 8];

  const getWingConfig = (id: WingId) => wings.find((w) => w.id === id)!;
  const getWingLabel = (id: WingId) => {
    const cfg = getWingConfig(id);
    return isEs ? cfg.labelEs : cfg.labelEn;
  };

  // Coordinates for the 6 wing labels and inner icons
  const wingMeta: {
    id: WingId;
    side: 'left' | 'right';
    row: 0 | 1 | 2;
    labelX: number;
    labelY: number;
    iconX: number;
    iconY: number;
  }[] = [
    { id: 'radio', side: 'left', row: 0, labelX: 214, labelY: 186, iconX: 360, iconY: 204 },
    { id: 'navi', side: 'left', row: 1, labelX: 190, labelY: 300, iconX: 342, iconY: 300 },
    { id: 'music', side: 'left', row: 2, labelX: 214, labelY: 414, iconX: 360, iconY: 396 },
    { id: 'phone', side: 'right', row: 0, labelX: 906, labelY: 186, iconX: 760, iconY: 204 },
    { id: 'internet', side: 'right', row: 1, labelX: 930, labelY: 300, iconX: 778, iconY: 300 },
    { id: 'apps', side: 'right', row: 2, labelX: 906, labelY: 414, iconX: 760, iconY: 396 },
  ];

  const renderWingIcon = (id: WingId, active: boolean) => {
    const props = {
      size: 28,
      strokeWidth: 2,
      className: 'transition-colors duration-150',
      style: { color: active ? theme.accent : '#f4f4f5' },
    };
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

  // Speedometer arc math (240 deg sweep from -210 deg to +30 deg)
  const arcRadius = 152;
  const arcCircumference = 2 * Math.PI * arcRadius;
  const sweepFraction = 240 / 360;
  const totalSweepLength = arcCircumference * sweepFraction;
  const activeSpeedLength = totalSweepLength * speedRatio;

  // Analog seconds arc
  const analogActiveLength = (seconds / 60) * arcCircumference;

  return (
    <div className="relative w-full h-full flex items-center justify-center select-none overflow-hidden">
      {/* Corner Cluster: Top-Left (Connectivity & GPS Satellites) */}
      <div className="absolute top-3 left-3 sm:top-5 sm:left-6 z-20 flex items-center gap-2 sm:gap-3">
        <button
          onClick={onToggleWifi}
          title={wifiOn ? 'Wi-Fi Conectado' : 'Wi-Fi Desactivado'}
          className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl transition-transform active:scale-95 hover:bg-white/5"
        >
          <Wifi
            size={24}
            style={{ color: wifiOn ? theme.accent : '#52525b' }}
          />
        </button>

        <button
          onClick={() => onOpenModal('navi')}
          title="Estado GPS"
          className="min-w-[44px] min-h-[44px] px-2 flex items-center gap-1 rounded-xl transition-transform active:scale-95 hover:bg-white/5"
        >
          <Satellite size={22} style={{ color: theme.accent }} />
          <span
            className="font-display font-bold text-sm tabular-nums"
            style={{ color: theme.accent }}
          >
            {gpsSatellites}
          </span>
        </button>

        <button
          onClick={onToggleBt}
          title={btOn ? 'Bluetooth Activo' : 'Bluetooth Apagado'}
          className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl transition-transform active:scale-95 hover:bg-white/5"
        >
          <Bluetooth
            size={22}
            style={{ color: btOn ? theme.accent : '#52525b' }}
          />
        </button>
      </div>

      {/* Corner Cluster: Top-Right (Weather + Demo Drive + Android APK Export) */}
      <div className="absolute top-3 right-3 sm:top-5 sm:right-6 z-20 flex items-center gap-2 sm:gap-3">
        <button
          onClick={onToggleSimDriving}
          title={isEs ? 'Simular conducción' : 'Simulate driving'}
          className="min-h-[44px] px-3 flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.04] hover:bg-white/[0.08] text-xs font-medium tracking-wide transition-colors cursor-pointer"
          style={simDriving ? { borderColor: theme.accent, color: theme.accent } : { color: '#d4d4d8' }}
        >
          <Gauge size={16} />
          <span className="hidden sm:inline whitespace-nowrap">
            {simDriving
              ? isEs
                ? 'En Ruta'
                : 'Driving'
              : isEs
                ? 'Simular Ruta'
                : 'Drive Sim'}
          </span>
        </button>

        <button
          onClick={() => onOpenModal('apk')}
          title={isEs ? 'Generar Proyecto APK Android' : 'Build Android APK Project'}
          className="min-h-[44px] px-3.5 flex items-center gap-2 rounded-xl font-semibold text-xs sm:text-sm text-zinc-950 shadow-lg transition-transform active:scale-95 cursor-pointer whitespace-nowrap"
          style={{
            backgroundColor: theme.accent,
            boxShadow: `0 4px 20px ${theme.accentGlow}`,
          }}
        >
          <Smartphone size={17} />
          <span>{isEs ? 'Generar APK' : 'Export APK'}</span>
        </button>

        <div className="hidden md:flex items-center gap-1.5 pl-2 min-h-[44px]">
          <CloudSun size={24} style={{ color: theme.accent }} />
          <span className="font-display font-bold text-xl tabular-nums text-zinc-100">
            +{weatherTempC}°
          </span>
        </div>
      </div>

      {/* Corner Cluster: Bottom-Left (OBD-II Engine & TPMS Diagnostics) */}
      <div className="absolute bottom-3 left-3 sm:bottom-5 sm:left-6 z-20 flex items-center gap-2">
        <button
          onClick={() => onOpenModal('obd')}
          title={isEs ? 'Diagnóstico Motor OBD-II' : 'Engine OBD-II Diagnostics'}
          className="min-w-[48px] min-h-[44px] px-2.5 flex items-center gap-1.5 rounded-xl hover:bg-white/5 transition-transform active:scale-95 cursor-pointer"
        >
          <svg width="30" height="22" viewBox="0 0 36 26" fill="none">
            <path
              d="M6 10H10L12 7H22L24 10H28V14L31 15V21H27V19H23L20 22H10L8 19H5V12L6 10Z"
              stroke={telemetry.engineOk ? theme.accent : '#ef4444'}
              strokeWidth="2.2"
              strokeLinejoin="round"
            />
            <text
              x="16.5"
              y="17"
              textAnchor="middle"
              fill={telemetry.engineOk ? theme.accent : '#ef4444'}
              fontSize="8.5"
              fontWeight="700"
              fontFamily="sans-serif"
            >
              OK
            </text>
          </svg>
        </button>

        <button
          onClick={() => onOpenModal('obd')}
          title={isEs ? 'Presión de Neumáticos (TPMS)' : 'Tire Pressure (TPMS)'}
          className="min-w-[48px] min-h-[44px] px-2 flex items-center justify-center rounded-xl hover:bg-white/5 transition-transform active:scale-95 cursor-pointer"
        >
          <svg width="28" height="26" viewBox="0 0 30 28" fill="none">
            <path
              d="M7 6C4.2 9.5 4.2 17.5 7 21M23 6C25.8 9.5 25.8 17.5 23 21M10 23H20"
              stroke={telemetry.tpmsOk ? theme.accent : '#ef4444'}
              strokeWidth="2.2"
              strokeLinecap="round"
            />
            <text
              x="15"
              y="17"
              textAnchor="middle"
              fill={telemetry.tpmsOk ? theme.accent : '#ef4444'}
              fontSize="8.5"
              fontWeight="700"
              fontFamily="sans-serif"
            >
              OK
            </text>
          </svg>
        </button>
      </div>

      {/* Corner Cluster: Bottom-Right (Brightness Dimmer + Settings) */}
      <div className="absolute bottom-3 right-3 sm:bottom-5 sm:right-6 z-20 flex items-center gap-2">
        <button
          onClick={onCycleDimmer}
          title={isEs ? 'Brillo Nocturno / Diurno' : 'Day / Night Brightness'}
          className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl hover:bg-white/5 transition-transform active:scale-95 cursor-pointer"
        >
          <Sun
            size={24}
            style={{ color: settings.dimmerLevel > 0 ? '#71717a' : theme.accent }}
          />
        </button>

        <button
          onClick={() => onOpenModal('settings')}
          title={isEs ? 'Configuración del Launcher' : 'Launcher Settings'}
          className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl hover:bg-white/5 transition-transform active:scale-95 cursor-pointer"
        >
          <Settings size={24} style={{ color: theme.accent }} />
        </button>
      </div>

      {/* Live Volume Overlay Toast when +/- is pressed */}
      {showVolumeHud && (
        <div className="absolute top-16 left-1/2 -translate-x-1/2 z-30 px-4 py-2 rounded-xl bg-zinc-900/95 border border-white/15 flex items-center gap-3 shadow-2xl">
          <span className="text-xs font-medium text-zinc-300">VOL</span>
          <div className="w-32 h-2 rounded-full bg-zinc-800 overflow-hidden">
            <div
              className="h-full transition-all duration-100"
              style={{ width: `${volume}%`, backgroundColor: theme.accent }}
            />
          </div>
          <span className="font-mono-tabular text-xs font-semibold text-zinc-100 w-8 text-right">
            {volume}%
          </span>
        </div>
      )}

      {/* Main Concentric AGAMA SVG + Interactive Layer */}
      <div className="relative w-full max-w-[1140px] aspect-[1120/600] max-h-[88vh] flex items-center justify-center px-2">
        <svg
          viewBox="0 0 1120 600"
          className="w-full h-full drop-shadow-[0_24px_60px_rgba(0,0,0,0.85)]"
          role="img"
          aria-label="AGAMA Car Launcher Dashboard"
        >
          <defs>
            <radialGradient id="agamaOuterSurface" cx="50%" cy="50%" r="55%">
              <stop offset="0%" stopColor="#2c2f37" />
              <stop offset="65%" stopColor="#1b1d23" />
              <stop offset="100%" stopColor="#111216" />
            </radialGradient>

            <radialGradient id="agamaMidRing" cx="50%" cy="50%" r="52%">
              <stop offset="55%" stopColor="#24272f" />
              <stop offset="88%" stopColor="#353944" />
              <stop offset="100%" stopColor="#1c1e24" />
            </radialGradient>

            <radialGradient id="agamaDialCore" cx="50%" cy="46%" r="54%">
              <stop offset="0%" stopColor="#1e2027" />
              <stop offset="78%" stopColor="#121318" />
              <stop offset="100%" stopColor="#0a0b0e" />
            </radialGradient>

            <linearGradient id="accentGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={theme.accent} />
              <stop offset="100%" stopColor={theme.ringStroke} />
            </linearGradient>

            <pattern id="carbonMesh" width="6" height="6" patternUnits="userSpaceOnUse">
              <circle cx="1.5" cy="1.5" r="0.85" fill="rgba(255,255,255,0.055)" />
              <circle cx="4.5" cy="4.5" r="0.85" fill="rgba(0,0,0,0.45)" />
            </pattern>
          </defs>

          {/* Outer Wing Background Silhouette */}
          <ellipse
            cx={CX}
            cy={CY}
            rx={RX_OUTER}
            ry={RY_OUTER}
            fill="url(#agamaOuterSurface)"
            stroke="rgba(255,255,255,0.12)"
            strokeWidth="2"
          />
          <ellipse
            cx={CX}
            cy={CY}
            rx={RX_OUTER - 4}
            ry={RY_OUTER - 4}
            fill="url(#carbonMesh)"
            pointerEvents="none"
          />

          {/* 6 Wing Sectors (Left 3 + Right 3) */}
          {wingMeta.map((w) => {
            const d = wingClipPath(w.side, w.row);
            const isSelected = activeWing === w.id;
            return (
              <g
                key={w.id}
                onClick={() => onOpenModal(w.id)}
                className="cursor-pointer group"
              >
                <path
                  d={d}
                  fill={isSelected ? theme.accentSoft : 'rgba(18, 20, 26, 0.72)'}
                  stroke={isSelected ? theme.accent : 'rgba(255,255,255,0.1)'}
                  strokeWidth={isSelected ? 2 : 1.2}
                  className="transition-all duration-150 group-hover:fill-white/[0.08]"
                />
                {/* Subtle inner accent bar along bottom of each wing row matching screenshot */}
                <line
                  x1={w.side === 'left' ? w.labelX - 72 : w.labelX - 72}
                  y1={w.row === 0 ? 241 : w.row === 1 ? 355 : 469}
                  x2={w.side === 'left' ? w.labelX + 68 : w.labelX + 72}
                  y2={w.row === 0 ? 241 : w.row === 1 ? 355 : 469}
                  stroke={theme.accent}
                  strokeOpacity={w.row === 2 ? 0.55 : 0.42}
                  strokeWidth="2"
                  pointerEvents="none"
                />
              </g>
            );
          })}

          {/* Middle Concentric Control Ring */}
          <circle
            cx={CX}
            cy={CY}
            r={R_MID}
            fill="url(#agamaMidRing)"
            stroke="rgba(255,255,255,0.18)"
            strokeWidth="2.5"
          />
          <circle
            cx={CX}
            cy={CY}
            r={R_MID - 3}
            fill="url(#carbonMesh)"
            pointerEvents="none"
          />

          {/* Subtle radial divider lines on middle ring */}
          {[-130, -50, 50, 130].map((deg) => {
            const rad = (deg * Math.PI) / 180;
            const x1 = CX + R_DIAL * Math.cos(rad);
            const y1 = CY + R_DIAL * Math.sin(rad);
            const x2 = CX + R_MID * Math.cos(rad);
            const y2 = CY + R_MID * Math.sin(rad);
            return (
              <line
                key={deg}
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                stroke="rgba(255,255,255,0.14)"
                strokeWidth="1.5"
                pointerEvents="none"
              />
            );
          })}

          {/* Wing Labels & Inner Ring Icons */}
          {wingMeta.map((w) => {
            const isSelected = activeWing === w.id;
            return (
              <g
                key={`label-${w.id}`}
                onClick={() => onOpenModal(w.id)}
                className="cursor-pointer"
              >
                <text
                  x={w.labelX}
                  y={w.labelY + 8}
                  textAnchor="middle"
                  fill={isSelected ? theme.accent : '#f4f4f5'}
                  fontFamily="var(--font-display)"
                  fontWeight="600"
                  fontSize="26"
                  letterSpacing="1.6"
                  className="transition-colors duration-150"
                >
                  {getWingLabel(w.id)}
                </text>
                <foreignObject
                  x={w.iconX - 22}
                  y={w.iconY - 22}
                  width="44"
                  height="44"
                >
                  <div className="w-full h-full flex items-center justify-center">
                    {renderWingIcon(w.id, isSelected)}
                  </div>
                </foreignObject>
              </g>
            );
          })}

          {/* Top Arc Controls: Volume (-), Digital Time, Volume (+) */}
          <g
            onClick={() => onAdjustVolume(-5)}
            className="cursor-pointer group"
          >
            <circle cx={CX - 110} cy={CY - 208} r="24" fill="transparent" />
            <foreignObject x={CX - 124} y={CY - 222} width="28" height="28">
              <div className="w-full h-full flex items-center justify-center text-zinc-400 group-hover:text-white transition-colors">
                <Minus size={22} strokeWidth={2.5} />
              </div>
            </foreignObject>
          </g>

          <text
            x={CX}
            y={CY - 200}
            textAnchor="middle"
            fill="#f4f4f5"
            fontFamily="var(--font-display)"
            fontWeight="700"
            fontSize="44"
            letterSpacing="1"
            className="tabular-nums"
          >
            {timeStr}
          </text>
          {ampm && (
            <text
              x={CX + 52}
              y={CY - 204}
              fill={theme.accent}
              fontFamily="var(--font-display)"
              fontWeight="600"
              fontSize="14"
            >
              {ampm}
            </text>
          )}

          <g
            onClick={() => onAdjustVolume(5)}
            className="cursor-pointer group"
          >
            <circle cx={CX + 110} cy={CY - 208} r="24" fill="transparent" />
            <foreignObject x={CX + 96} y={CY - 222} width="28" height="28">
              <div className="w-full h-full flex items-center justify-center text-zinc-400 group-hover:text-white transition-colors">
                <Plus size={22} strokeWidth={2.5} />
              </div>
            </foreignObject>
          </g>

          {/* Bottom Arc Controls: (<) Dial Mode, Active Media Readout, (>) Dial Mode */}
          <g
            onClick={() => onCycleDialMode(-1)}
            className="cursor-pointer group"
          >
            <circle cx={CX - 122} cy={CY + 206} r="24" fill="transparent" />
            <foreignObject x={CX - 136} y={CY + 192} width="28" height="28">
              <div className="w-full h-full flex items-center justify-center text-zinc-400 group-hover:text-white transition-colors">
                <ChevronLeft size={24} strokeWidth={2.5} />
              </div>
            </foreignObject>
          </g>

          <g onClick={onTogglePlay} className="cursor-pointer">
            <rect
              x={CX - 98}
              y={CY + 186}
              width="196"
              height="48"
              rx="10"
              fill="transparent"
            />
            <text
              x={CX}
              y={CY + 208}
              textAnchor="middle"
              fill="#f4f4f5"
              fontFamily="var(--font-sans)"
              fontWeight="600"
              fontSize="15"
            >
              {radioActive
                ? `${radioFreq.toFixed(1)} FM`
                : currentTrack.title.length > 20
                  ? `${currentTrack.title.slice(0, 19)}…`
                  : currentTrack.title}
            </text>
            <text
              x={CX}
              y={CY + 227}
              textAnchor="middle"
              fill={theme.accent}
              fontFamily="var(--font-sans)"
              fontWeight="500"
              fontSize="13"
            >
              {radioActive
                ? radioStationName
                : isPlaying
                  ? `${currentTrack.source} · ▶`
                  : `${currentTrack.source} · ❚❚`}
            </text>
          </g>

          <g
            onClick={() => onCycleDialMode(1)}
            className="cursor-pointer group"
          >
            <circle cx={CX + 122} cy={CY + 206} r="24" fill="transparent" />
            <foreignObject x={CX + 108} y={CY + 192} width="28" height="28">
              <div className="w-full h-full flex items-center justify-center text-zinc-400 group-hover:text-white transition-colors">
                <ChevronRight size={24} strokeWidth={2.5} />
              </div>
            </foreignObject>
          </g>

          {/* Center Dial Core */}
          <circle
            cx={CX}
            cy={CY}
            r={R_DIAL}
            fill="url(#agamaDialCore)"
            stroke="rgba(255,255,255,0.2)"
            strokeWidth="3"
          />
          <circle
            cx={CX}
            cy={CY}
            r={R_DIAL - 4}
            fill="url(#carbonMesh)"
            pointerEvents="none"
          />
          <circle
            cx={CX}
            cy={CY}
            r={136}
            fill="none"
            stroke="rgba(255,255,255,0.08)"
            strokeWidth="1.5"
          />

          {/* Mode-Specific Center Dial Rendering */}
          {dialMode === 'analog' && (
            <g>
              {/* 60-Second Accent Progress Ring */}
              <circle
                cx={CX}
                cy={CY}
                r={arcRadius}
                fill="none"
                stroke="rgba(255,255,255,0.06)"
                strokeWidth="14"
              />
              <circle
                cx={CX}
                cy={CY}
                r={arcRadius}
                fill="none"
                stroke={theme.accent}
                strokeOpacity="0.65"
                strokeWidth="14"
                strokeDasharray={`${analogActiveLength} ${arcCircumference}`}
                transform={`rotate(-90 ${CX} ${CY})`}
              />

              {/* 60 Precision Bezel Ticks */}
              {Array.from({ length: 60 }).map((_, i) => {
                const isMajor = i % 5 === 0;
                const angle = (i * 6 - 90) * (Math.PI / 180);
                const r1 = isMajor ? 140 : 147;
                const r2 = 162;
                return (
                  <line
                    key={i}
                    x1={CX + r1 * Math.cos(angle)}
                    y1={CY + r1 * Math.sin(angle)}
                    x2={CX + r2 * Math.cos(angle)}
                    y2={CY + r2 * Math.sin(angle)}
                    stroke={isMajor ? '#e4e4e7' : 'rgba(255,255,255,0.28)'}
                    strokeWidth={isMajor ? 2.5 : 1.2}
                  />
                );
              })}

              {/* Date */}
              <text
                x={CX}
                y={CY + 66}
                textAnchor="middle"
                fill="#a1a1aa"
                fontFamily="var(--font-sans)"
                fontWeight="500"
                fontSize="12"
              >
                {dateStr}
              </text>

              {/* Hour Hand */}
              <line
                x1={CX}
                y1={CY}
                x2={CX}
                y2={CY - 78}
                stroke={theme.accent}
                strokeWidth="6"
                strokeLinecap="round"
                transform={`rotate(${hourAngle} ${CX} ${CY})`}
              />
              {/* Minute Hand */}
              <line
                x1={CX}
                y1={CY}
                x2={CX}
                y2={CY - 112}
                stroke={theme.accent}
                strokeWidth="4"
                strokeLinecap="round"
                transform={`rotate(${minAngle} ${CX} ${CY})`}
              />
              {/* Second Hand */}
              <line
                x1={CX}
                y1={CY + 20}
                x2={CX}
                y2={CY - 122}
                stroke="#f4f4f5"
                strokeWidth="1.6"
                strokeLinecap="round"
                transform={`rotate(${secAngle} ${CX} ${CY})`}
              />
              {/* Center Cap */}
              <circle cx={CX} cy={CY} r="12" fill="#3f3f46" stroke="#18181b" strokeWidth="3" />
            </g>
          )}

          {dialMode === 'speed' && (
            <g>
              {/* Background 240-deg track */}
              <circle
                cx={CX}
                cy={CY}
                r={arcRadius}
                fill="none"
                stroke="rgba(255,255,255,0.08)"
                strokeWidth="16"
                strokeDasharray={`${totalSweepLength} ${arcCircumference}`}
                transform={`rotate(150 ${CX} ${CY})`}
                strokeLinecap="round"
              />
              {/* Active Speed Fill */}
              <circle
                cx={CX}
                cy={CY}
                r={arcRadius}
                fill="none"
                stroke={
                  speedRatio > 0.78
                    ? '#ef4444'
                    : speedRatio > 0.45
                      ? theme.accent
                      : '#22c55e'
                }
                strokeWidth="16"
                strokeDasharray={`${activeSpeedLength} ${arcCircumference}`}
                transform={`rotate(150 ${CX} ${CY})`}
                strokeLinecap="round"
                className="transition-all duration-150"
              />

              {/* Speedometer Tick Marks (0..220) */}
              {Array.from({ length: 25 }).map((_, i) => {
                const angle = (150 + i * 10) * (Math.PI / 180);
                const isMajor = i % 2 === 0;
                const r1 = isMajor ? 136 : 144;
                const r2 = 160;
                return (
                  <line
                    key={i}
                    x1={CX + r1 * Math.cos(angle)}
                    y1={CY + r1 * Math.sin(angle)}
                    x2={CX + r2 * Math.cos(angle)}
                    y2={CY + r2 * Math.sin(angle)}
                    stroke={i >= 20 ? '#ef4444' : isMajor ? '#e4e4e7' : 'rgba(255,255,255,0.3)'}
                    strokeWidth={isMajor ? 2.4 : 1.2}
                  />
                );
              })}

              {/* Compass Heading */}
              <g transform={`translate(${CX - 28}, ${CY - 82})`}>
                <foreignObject x="0" y="0" width="56" height="24">
                  <div className="flex items-center justify-center gap-1 text-xs font-mono-tabular text-zinc-400">
                    <Compass size={13} style={{ color: theme.accent }} />
                    <span>{cardinal}</span>
                  </div>
                </foreignObject>
              </g>

              {/* Big Speed Readout */}
              <text
                x={CX}
                y={CY + 24}
                textAnchor="middle"
                fill={theme.accent}
                fontFamily="var(--font-display)"
                fontWeight="700"
                fontSize="88"
                className="tabular-nums"
              >
                {speedDisplay}
              </text>
              <text
                x={CX}
                y={CY - 40}
                textAnchor="middle"
                fill="#a1a1aa"
                fontFamily="var(--font-sans)"
                fontWeight="600"
                fontSize="13"
              >
                {settings.unit}
              </text>

              {/* Fuel / RPM micro bar */}
              <rect x={CX - 54} y={CY + 58} width="108" height="8" rx="4" fill="#27272a" />
              <rect
                x={CX - 54}
                y={CY + 58}
                width={Math.round((telemetry.fuelPercent / 100) * 108)}
                height="8"
                rx="4"
                fill={theme.accent}
              />
              <text
                x={CX}
                y={CY + 84}
                textAnchor="middle"
                fill="#a1a1aa"
                fontFamily="var(--font-mono)"
                fontSize="11"
              >
                {Math.round(telemetry.rpm)} RPM · {Math.round(telemetry.fuelPercent)}% FUEL
              </text>
            </g>
          )}

          {dialMode === 'media' && (
            <g onClick={onTogglePlay} className="cursor-pointer">
              <circle
                cx={CX}
                cy={CY}
                r={arcRadius}
                fill="none"
                stroke={theme.accent}
                strokeOpacity={isPlaying ? 0.75 : 0.25}
                strokeWidth="12"
                strokeDasharray="18 8"
              />
              <text
                x={CX}
                y={CY - 58}
                textAnchor="middle"
                fill={theme.accent}
                fontFamily="var(--font-display)"
                fontWeight="600"
                fontSize="16"
                letterSpacing="2"
              >
                {radioActive ? 'FM RADIO' : currentTrack.source.toUpperCase()}
              </text>
              <text
                x={CX}
                y={CY - 28}
                textAnchor="middle"
                fill="#f4f4f5"
                fontFamily="var(--font-sans)"
                fontWeight="700"
                fontSize="17"
              >
                {radioActive ? radioStationName : currentTrack.title}
              </text>
              <circle
                cx={CX}
                cy={CY + 24}
                r="34"
                fill={theme.accentSoft}
                stroke={theme.accent}
                strokeWidth="2"
              />
              <foreignObject x={CX - 18} y={CY + 6} width="36" height="36">
                <div className="w-full h-full flex items-center justify-center" style={{ color: theme.accent }}>
                  {isPlaying || radioActive ? <Pause size={30} /> : <Play size={30} className="ml-0.5" />}
                </div>
              </foreignObject>
              <text
                x={CX}
                y={CY + 84}
                textAnchor="middle"
                fill="#a1a1aa"
                fontFamily="var(--font-sans)"
                fontSize="12"
              >
                {radioActive
                  ? `${radioFreq.toFixed(1)} MHz`
                  : currentTrack.artist}
              </text>
            </g>
          )}

          {dialMode === 'trip' && (
            <g onClick={() => onOpenModal('obd')} className="cursor-pointer">
              <text
                x={CX}
                y={CY - 62}
                textAnchor="middle"
                fill={theme.accent}
                fontFamily="var(--font-display)"
                fontWeight="700"
                fontSize="18"
                letterSpacing="2"
              >
                {isEs ? 'VIAJE Y TELEMETRÍA' : 'TRIP COMPUTER'}
              </text>
              <text
                x={CX}
                y={CY - 8}
                textAnchor="middle"
                fill="#f4f4f5"
                fontFamily="var(--font-display)"
                fontWeight="700"
                fontSize="54"
                className="tabular-nums"
              >
                {telemetry.tripKm.toFixed(1)}
              </text>
              <text
                x={CX}
                y={CY + 16}
                textAnchor="middle"
                fill="#a1a1aa"
                fontFamily="var(--font-sans)"
                fontSize="13"
              >
                {isEs ? 'km recorridos' : 'km distance'}
              </text>
              <line
                x1={CX - 76}
                y1={CY + 34}
                x2={CX + 76}
                y2={CY + 34}
                stroke="rgba(255,255,255,0.12)"
              />
              <text
                x={CX - 46}
                y={CY + 62}
                textAnchor="middle"
                fill="#e4e4e7"
                fontFamily="var(--font-mono)"
                fontSize="14"
              >
                {telemetry.batteryVolts.toFixed(1)}V
              </text>
              <text
                x={CX + 46}
                y={CY + 62}
                textAnchor="middle"
                fill="#e4e4e7"
                fontFamily="var(--font-mono)"
                fontSize="14"
              >
                {telemetry.coolantTempC}°C
              </text>
              <text
                x={CX - 46}
                y={CY + 78}
                textAnchor="middle"
                fill="#71717a"
                fontFamily="var(--font-sans)"
                fontSize="11"
              >
                {isEs ? 'Batería' : 'Battery'}
              </text>
              <text
                x={CX + 46}
                y={CY + 78}
                textAnchor="middle"
                fill="#71717a"
                fontFamily="var(--font-sans)"
                fontSize="11"
              >
                {isEs ? 'Motor' : 'Coolant'}
              </text>
            </g>
          )}
        </svg>
      </div>
    </div>
  );
};
