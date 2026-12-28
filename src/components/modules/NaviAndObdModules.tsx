import React, { useState } from 'react';
import {
  Activity,
  BatteryCharging,
  Compass,
  ExternalLink,
  Gauge,
  MapPin,
  Navigation,
  Thermometer,
} from 'lucide-react';
import {
  LanguageCode,
  NavAlertState,
  NavAlertType,
  ThemePreset,
  VehicleTelemetry,
} from '../../types/launcher';
import { launchNativeApp } from '../../utils/androidLauncher';

interface NaviModuleProps {
  theme: ThemePreset;
  lang: LanguageCode;
  telemetry: VehicleTelemetry;
  gpsCoords: { lat: number; lng: number } | null;
  gpsSatellites: number;
  simDriving: boolean;
  onToggleSimDriving: () => void;
  onRequestGps: () => void;
  unit: 'km/h' | 'mph';
  navAlert: NavAlertState;
  onSetNavAlert: (type: NavAlertType, sourceApp?: string) => void;
}

export const NaviModule: React.FC<NaviModuleProps> = ({
  theme,
  lang,
  telemetry,
  gpsCoords,
  gpsSatellites,
  simDriving,
  onToggleSimDriving,
  onRequestGps,
  unit,
  navAlert,
  onSetNavAlert,
}) => {
  const isEs = lang === 'es';
  const [launchNotice, setLaunchNotice] = useState<string | null>(null);
  const speedDisplay =
    unit === 'mph' ? Math.round(telemetry.speedKmh * 0.621371) : Math.round(telemetry.speedKmh);

  const openExternalMaps = (provider: 'google' | 'waze') => {
    const pkg = provider === 'google' ? 'com.google.android.apps.maps' : 'com.waze';
    const label = provider === 'google' ? 'Google Maps' : 'Waze';
    const result = launchNativeApp(pkg);
    if (result === 'launched') {
      setLaunchNotice(null);
      onSetNavAlert('right', label);
      return;
    }
    if (result === 'not_found') {
      setLaunchNotice(
        isEs
          ? `${label} (${pkg}) no está instalada en este dispositivo.`
          : `${label} (${pkg}) is not installed on this device.`
      );
      return;
    }
    setLaunchNotice(
      isEs
        ? `Vista previa PC: en Android abriría directamente ${label} (${pkg}).`
        : `PC preview: on Android this would launch ${label} (${pkg}) directly.`
    );
  };

  return (
    <div className="flex flex-col gap-5">
      {/* Navigation HUD Canvas */}
      <div className="relative rounded-2xl bg-zinc-950 border border-white/10 overflow-hidden p-5 min-h-[240px] flex flex-col justify-between">
        {/* Vector Highway Perspective Grid */}
        <svg
          viewBox="0 0 640 220"
          className="absolute inset-0 w-full h-full opacity-35 pointer-events-none"
          preserveAspectRatio="none"
        >
          <defs>
            <linearGradient id="roadGlow" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor={theme.accent} stopOpacity="0.05" />
              <stop offset="100%" stopColor={theme.accent} stopOpacity="0.45" />
            </linearGradient>
          </defs>
          {/* Horizon Grid */}
          {[40, 75, 115, 160, 205].map((y) => (
            <line key={y} x1="0" y1={y} x2="640" y2={y} stroke="rgba(255,255,255,0.08)" strokeWidth="1" />
          ))}
          {/* Perspective Highway */}
          <polygon points="290,30 350,30 470,220 170,220" fill="url(#roadGlow)" />
          <line x1="320" y1="30" x2="320" y2="220" stroke={theme.accent} strokeWidth="3" strokeDasharray="14 10" />
        </svg>

        <div className="relative z-10 flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-center gap-3 bg-zinc-900/90 border border-white/10 rounded-xl px-4 py-3">
            <Navigation size={26} style={{ color: theme.accent }} />
            <div>
              <p className="text-xs text-zinc-400">
                {isEs ? 'Próxima maniobra · 450 m' : 'Next turn · 450 m'}
              </p>
              <p className="text-base font-semibold text-zinc-100">
                {isEs ? 'Av. Circunvalación Norte' : 'North Ring Parkway'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 bg-zinc-900/90 border border-white/10 rounded-xl px-4 py-3">
            <div className="text-right">
              <p className="font-display font-bold text-3xl tabular-nums leading-none" style={{ color: theme.accent }}>
                {speedDisplay}
              </p>
              <p className="text-[11px] text-zinc-400">{unit}</p>
            </div>
            <div className="w-px h-8 bg-white/10" />
            <div className="text-right">
              <p className="font-mono-tabular text-sm font-semibold text-zinc-200">
                {Math.round(telemetry.headingDeg)}°
              </p>
              <p className="text-[11px] text-zinc-400 flex items-center gap-1 justify-end">
                <Compass size={11} />
                {gpsSatellites} SAT
              </p>
            </div>
          </div>
        </div>

        <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 mt-14">
          <div className="flex items-center gap-2 text-xs font-mono-tabular text-zinc-300 bg-zinc-900/85 px-3 py-2 rounded-lg border border-white/10">
            <MapPin size={14} style={{ color: theme.accent }} />
            <span>
              {gpsCoords
                ? `${gpsCoords.lat.toFixed(5)}, ${gpsCoords.lng.toFixed(5)}`
                : isEs
                  ? 'GPS Simulado · Activa ubicación real'
                  : 'Simulated GPS · Tap to enable real GPS'}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={onRequestGps}
              className="min-h-[42px] px-3.5 rounded-xl bg-zinc-900 border border-white/15 hover:bg-zinc-800 text-xs font-medium text-zinc-100 cursor-pointer"
            >
              {isEs ? 'Activar GPS Real' : 'Enable Real GPS'}
            </button>
            <button
              onClick={onToggleSimDriving}
              className="min-h-[42px] px-3.5 rounded-xl text-xs font-semibold text-zinc-950 cursor-pointer"
              style={{ backgroundColor: simDriving ? theme.accent : '#e4e4e7' }}
            >
              {simDriving ? (isEs ? 'Pausar Ruta' : 'Pause Sim') : (isEs ? 'Simular Ruta' : 'Start Sim')}
            </button>
          </div>
        </div>
      </div>

      {/* Background Navigation Alert Symbols for Center Car */}
      <div className="rounded-2xl bg-zinc-950/90 border border-white/10 p-4 flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs font-semibold text-zinc-200">
            {isEs
              ? 'Alertas en segundo plano sobre la animación del coche'
              : 'Background navigation alerts above car animation'}
          </p>
          <span className="text-[11px] text-zinc-400">
            {navAlert.active ? navAlert.sourceApp : isEs ? 'En espera' : 'Standby'}
          </span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
          {(
            [
              ['none', isEs ? 'Desactivada' : 'None'],
              ['left', isEs ? 'Girar Izq.' : 'Turn Left'],
              ['right', isEs ? 'Girar Der.' : 'Turn Right'],
              ['stop', 'STOP'],
              ['traffic_light', isEs ? 'Semáforo' : 'Traffic Light'],
            ] as const
          ).map(([id, label]) => {
            const active = navAlert.type === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => onSetNavAlert(id, 'Google Maps')}
                className="min-h-[40px] px-3 rounded-xl border text-xs font-semibold cursor-pointer transition-colors"
                style={{
                  backgroundColor: active ? theme.accentSoft : 'rgba(24,24,27,0.8)',
                  borderColor: active ? theme.accent : 'rgba(255,255,255,0.1)',
                  color: active ? theme.accent : '#d4d4d8',
                }}
              >
                {label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Launch External Android Navigation Apps */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <button
          onClick={() => openExternalMaps('google')}
          className="min-h-[56px] px-4 rounded-xl bg-zinc-900/80 border border-white/10 hover:border-white/25 flex items-center justify-between cursor-pointer"
        >
          <div className="flex items-center gap-3">
            <MapPin size={22} className="text-emerald-400" />
            <div className="text-left">
              <p className="text-sm font-semibold text-zinc-100">Google Maps</p>
              <p className="text-xs text-zinc-400">com.google.android.apps.maps</p>
            </div>
          </div>
          <ExternalLink size={16} className="text-zinc-400" />
        </button>

        <button
          onClick={() => openExternalMaps('waze')}
          className="min-h-[56px] px-4 rounded-xl bg-zinc-900/80 border border-white/10 hover:border-white/25 flex items-center justify-between cursor-pointer"
        >
          <div className="flex items-center gap-3">
            <Compass size={22} className="text-sky-400" />
            <div className="text-left">
              <p className="text-sm font-semibold text-zinc-100">Waze Navigation</p>
              <p className="text-xs text-zinc-400">com.waze</p>
            </div>
          </div>
          <ExternalLink size={16} className="text-zinc-400" />
        </button>
      </div>

      {launchNotice && (
        <p className="text-xs font-medium text-amber-300 bg-amber-500/10 border border-amber-400/35 rounded-xl px-3.5 py-2.5">
          {launchNotice}
        </p>
      )}
    </div>
  );
};

interface ObdModuleProps {
  theme: ThemePreset;
  lang: LanguageCode;
  telemetry: VehicleTelemetry;
  onResetTrip: () => void;
}

export const ObdModule: React.FC<ObdModuleProps> = ({
  theme,
  lang,
  telemetry,
  onResetTrip,
}) => {
  const isEs = lang === 'es';
  const metrics = [
    {
      label: isEs ? 'Régimen Motor' : 'Engine RPM',
      value: `${Math.round(telemetry.rpm)}`,
      unit: 'RPM',
      icon: Gauge,
    },
    {
      label: isEs ? 'Temperatura Refrigerante' : 'Coolant Temp',
      value: `${telemetry.coolantTempC}`,
      unit: '°C',
      icon: Thermometer,
    },
    {
      label: isEs ? 'Voltaje Batería' : 'Battery Voltage',
      value: telemetry.batteryVolts.toFixed(1),
      unit: 'V',
      icon: BatteryCharging,
    },
    {
      label: isEs ? 'Nivel Combustible' : 'Fuel Level',
      value: `${Math.round(telemetry.fuelPercent)}`,
      unit: '%',
      icon: Activity,
    },
  ];

  const tires = [
    { pos: isEs ? 'Del. Izq.' : 'Front L', psi: telemetry.tireFlPsi },
    { pos: isEs ? 'Del. Der.' : 'Front R', psi: telemetry.tireFrPsi },
    { pos: isEs ? 'Tras. Izq.' : 'Rear L', psi: telemetry.tireRlPsi },
    { pos: isEs ? 'Tras. Der.' : 'Rear R', psi: telemetry.tireRrPsi },
  ];

  return (
    <div className="flex flex-col gap-5">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {metrics.map((m) => {
          const Icon = m.icon;
          return (
            <div
              key={m.label}
              className="rounded-xl bg-zinc-950/90 border border-white/10 p-4 flex flex-col gap-2"
            >
              <div className="flex items-center justify-between text-zinc-400">
                <span className="text-xs">{m.label}</span>
                <Icon size={16} style={{ color: theme.accent }} />
              </div>
              <div className="flex items-baseline gap-1.5">
                <span className="font-display font-bold text-3xl tabular-nums text-zinc-100">
                  {m.value}
                </span>
                <span className="text-xs text-zinc-400">{m.unit}</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* TPMS Tire Grid */}
      <div className="rounded-2xl bg-zinc-950/90 border border-white/10 p-5">
        <div className="flex items-center justify-between mb-4">
          <h4 className="text-sm font-semibold text-zinc-100">
            {isEs ? 'Monitor de Presión TPMS' : 'TPMS Tire Pressure Monitor'}
          </h4>
          <span className="text-xs font-medium text-emerald-400">
            {telemetry.tpmsOk ? (isEs ? 'Presión Óptima' : 'All Normal') : 'Revisar'}
          </span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {tires.map((t) => (
            <div
              key={t.pos}
              className="rounded-xl bg-zinc-900/70 border border-white/10 p-3 flex flex-col items-center"
            >
              <span className="text-xs text-zinc-400">{t.pos}</span>
              <span className="font-display font-bold text-2xl tabular-nums mt-1" style={{ color: theme.accent }}>
                {t.psi.toFixed(1)}
              </span>
              <span className="text-[11px] text-zinc-500">PSI</span>
            </div>
          ))}
        </div>
      </div>

      <div className="flex items-center justify-between rounded-xl bg-zinc-900/60 border border-white/10 px-4 py-3">
        <div>
          <p className="text-xs text-zinc-400">{isEs ? 'Distancia parcial' : 'Trip Odometer'}</p>
          <p className="font-display font-bold text-2xl tabular-nums text-zinc-100">
            {telemetry.tripKm.toFixed(2)} km
          </p>
        </div>
        <button
          onClick={onResetTrip}
          className="min-h-[42px] px-4 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-xs font-medium text-zinc-100 cursor-pointer"
        >
          {isEs ? 'Reiniciar Viaje' : 'Reset Trip'}
        </button>
      </div>
    </div>
  );
};
