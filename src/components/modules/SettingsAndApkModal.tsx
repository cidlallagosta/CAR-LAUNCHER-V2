import React, { useState } from 'react';
import {
  Bug,
  Check,
  Code2,
  Download,
  ExternalLink,
  FileArchive,
  Gauge,
  Music,
  Palette,
  Sliders,
  Smartphone,
} from 'lucide-react';
import { THEME_PRESETS } from '../../data/presets';
import {
  CarAppItem,
  LauncherSettings,
  ThemePreset,
  WingId,
  WingSlotConfig,
} from '../../types/launcher';
import { generateAndroidStudioZip } from '../../utils/androidProjectGenerator';
import { WEATHER_SCENE_LABELS, WEATHER_SCENE_ORDER } from '../../utils/weatherEngine';
import { BugReportDialog } from './BugReportDialog';

interface SettingsAndApkModalProps {
  initialTab: 'settings' | 'apk';
  theme: ThemePreset;
  settings: LauncherSettings;
  wings: WingSlotConfig[];
  apps: CarAppItem[];
  onUpdateWing: (wingId: WingId, patch: Partial<WingSlotConfig>) => void;
  onUpdateSettings: (patch: Partial<LauncherSettings>) => void;
  isInstallablePwa: boolean;
  onInstallPwa: () => void;
  notificationAccessGranted: boolean;
  onOpenNotificationSettings: () => boolean;
  simDriving: boolean;
  onToggleSimDriving: () => void;
  onOpenWingPicker: (wingId: WingId) => void;
}

export const SettingsAndApkModal: React.FC<SettingsAndApkModalProps> = ({
  initialTab,
  theme,
  settings,
  wings,
  apps,
  onUpdateWing,
  onUpdateSettings,
  isInstallablePwa,
  onInstallPwa,
  notificationAccessGranted,
  onOpenNotificationSettings,
  simDriving,
  onToggleSimDriving,
  onOpenWingPicker,
}) => {
  const isEs = settings.language === 'es';
  const [tab, setTab] = useState<'settings' | 'apk'>(initialTab);
  const [downloading, setDownloading] = useState(false);
  const [downloaded, setDownloaded] = useState(false);
  const [showReportDialog, setShowReportDialog] = useState(false);
  const [permHint, setPermHint] = useState(false);

  const handleDownloadZip = async () => {
    setDownloading(true);
    setDownloaded(false);
    try {
      const blob = await generateAndroidStudioZip(settings, theme, wings);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      const slug = (settings.apkAppName || 'car-launcher')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-');
      a.download = `${slug}-android-apk-project.zip`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      setDownloaded(true);
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="flex flex-col gap-5">
      {/* Segmented Switcher */}
      <div className="flex items-center gap-2 p-1 rounded-xl bg-zinc-950 border border-white/10 w-fit">
        <button
          onClick={() => setTab('settings')}
          className="px-4 py-2 rounded-lg text-xs font-semibold flex items-center gap-2 cursor-pointer transition-colors"
          style={{
            backgroundColor: tab === 'settings' ? theme.accent : 'transparent',
            color: tab === 'settings' ? '#090a0d' : '#a1a1aa',
          }}
        >
          <Sliders size={15} />
          <span>{isEs ? 'Apariencia y Launcher' : 'Launcher Appearance'}</span>
        </button>
        <button
          onClick={() => setTab('apk')}
          className="px-4 py-2 rounded-lg text-xs font-semibold flex items-center gap-2 cursor-pointer transition-colors"
          style={{
            backgroundColor: tab === 'apk' ? theme.accent : 'transparent',
            color: tab === 'apk' ? '#090a0d' : '#a1a1aa',
          }}
        >
          <Smartphone size={15} />
          <span>{isEs ? 'Exportar APK Android' : 'Export Android APK'}</span>
        </button>
      </div>

      {tab === 'settings' && (
        <div className="flex flex-col gap-5">
          {/* Direct Android Media Permission Button (Spotify / Deezer / YouTube Music) */}
          <div className="rounded-2xl bg-zinc-950/90 border border-[#FF9F1C]/40 p-4 flex flex-col gap-3">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-3 min-w-0">
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                  style={{ backgroundColor: 'rgba(255, 159, 28, 0.16)', color: '#FF9F1C' }}
                >
                  <Music size={20} strokeWidth={2.4} />
                </div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h4 className="text-sm font-semibold text-zinc-100">
                      {isEs
                        ? 'Lectura multimedia (Spotify / Deezer / Radio)'
                        : 'Media session access (Spotify / Deezer / Radio)'}
                    </h4>
                    <span
                      className="px-2.5 py-0.5 rounded-full text-[11px] font-bold tracking-wide uppercase"
                      style={{
                        backgroundColor: notificationAccessGranted
                          ? 'rgba(16, 185, 129, 0.18)'
                          : 'rgba(255, 159, 28, 0.18)',
                        color: notificationAccessGranted ? '#34d399' : '#FF9F1C',
                        border: notificationAccessGranted
                          ? '1px solid rgba(52, 211, 153, 0.4)'
                          : '1px solid rgba(255, 159, 28, 0.45)',
                      }}
                    >
                      {notificationAccessGranted
                        ? isEs
                          ? 'Activo'
                          : 'Active'
                        : isEs
                          ? 'Pendiente'
                          : 'Pending'}
                    </span>
                  </div>
                  <p className="text-xs text-zinc-400 mt-1 leading-relaxed">
                    {isEs
                      ? 'Permite mostrar en vivo canción, artista y carátula de Spotify, Deezer, YouTube Music o reproductor local en la barra inferior y enviar comandos reales.'
                      : 'Enables live song title, artist, and album art from Spotify, Deezer, YouTube Music, or local players in the bottom bar with real playback controls.'}
                  </p>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                const opened = onOpenNotificationSettings();
                if (!opened) setPermHint(true);
              }}
              className="w-full min-h-[52px] px-4 rounded-xl font-bold text-sm flex items-center justify-center gap-2 cursor-pointer transition-all active:scale-[0.98]"
              style={{
                backgroundColor: notificationAccessGranted ? 'rgba(24, 24, 27, 0.95)' : '#FF9F1C',
                color: notificationAccessGranted ? '#f4f4f5' : '#090a0d',
                border: notificationAccessGranted
                  ? '1px solid rgba(52, 211, 153, 0.45)'
                  : '1px solid rgba(255, 159, 28, 0.8)',
              }}
            >
              <ExternalLink size={17} strokeWidth={2.4} />
              <span>
                {isEs
                  ? 'Activar lectura de música (Spotify / Deezer)'
                  : 'Enable music reading (Spotify / Deezer)'}
              </span>
            </button>

            {permHint && (
              <p className="text-[11px] text-amber-300/90 leading-snug">
                {isEs
                  ? 'En el APK de Android, este botón abre directamente la pantalla de Acceso a notificaciones del sistema para activar CarLauncher con un toque.'
                  : 'Inside the Android APK, this button opens Android Notification Access settings directly so you can enable CarLauncher in one tap.'}
              </p>
            )}
          </div>

          {/* Drive Simulation Mode (moved from top bar) */}
          <div className="rounded-2xl bg-zinc-950/90 border border-white/10 p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div className="flex items-start gap-3">
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                style={{
                  backgroundColor: simDriving ? theme.accentSoft : 'rgba(39, 39, 42, 0.85)',
                  color: simDriving ? theme.accent : '#a1a1aa',
                }}
              >
                <Gauge size={20} strokeWidth={2.3} />
              </div>
              <div>
                <h4 className="text-sm font-semibold text-zinc-100">
                  {isEs ? 'Modo Simulación' : 'Simulation Mode'}
                </h4>
                <p className="text-xs text-zinc-400 mt-0.5">
                  {isEs
                    ? 'Simula velocidad GPS, RPM y ruta en pantalla sin mover el vehículo.'
                    : 'Simulates GPS speed, RPM, and route motion on screen while parked.'}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onToggleSimDriving}
              className="min-h-[46px] px-5 rounded-xl font-bold text-xs sm:text-sm cursor-pointer shrink-0 transition-all active:scale-95 whitespace-nowrap"
              style={{
                backgroundColor: simDriving ? theme.accent : 'rgba(24, 24, 27, 0.95)',
                color: simDriving ? '#090a0d' : '#f4f4f5',
                border: simDriving ? `1px solid ${theme.accent}` : '1px solid rgba(255,255,255,0.18)',
              }}
            >
              {simDriving
                ? isEs
                  ? 'En Ruta (Activo)'
                  : 'Driving (Active)'
                : isEs
                  ? 'Activar Simulación'
                  : 'Start Simulation'}
            </button>
          </div>

          {/* Theme Palette Selector */}
          <div className="rounded-2xl bg-zinc-950/90 border border-white/10 p-4">
            <div className="flex items-center gap-2 mb-3">
              <Palette size={16} style={{ color: theme.accent }} />
              <h4 className="text-sm font-semibold text-zinc-100">
                {isEs ? 'Color de iluminación del tablero' : 'Dashboard Accent Illumination'}
              </h4>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
              {THEME_PRESETS.map((preset) => {
                const active = preset.id === settings.themeId;
                return (
                  <button
                    key={preset.id}
                    onClick={() => onUpdateSettings({ themeId: preset.id })}
                    className="min-h-[54px] px-3 py-2 rounded-xl border flex items-center gap-2.5 cursor-pointer text-left transition-colors"
                    style={{
                      backgroundColor: active ? preset.accentSoft : 'rgba(24,24,27,0.8)',
                      borderColor: active ? preset.accent : 'rgba(255,255,255,0.08)',
                    }}
                  >
                    <span
                      className="w-4 h-4 rounded-full shrink-0"
                      style={{ backgroundColor: preset.accent }}
                    />
                    <span className="text-xs font-medium text-zinc-200 leading-tight">
                      {preset.name}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Brand & Units */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="rounded-2xl bg-zinc-950/90 border border-white/10 p-4 flex flex-col gap-2">
              <label className="text-xs font-medium text-zinc-400">
                {isEs ? 'Logotipo en esfera central' : 'Center Dial Brand Text'}
              </label>
              <input
                type="text"
                maxLength={14}
                value={settings.brandName}
                onChange={(e) => onUpdateSettings({ brandName: e.target.value })}
                className="min-h-[44px] px-3.5 rounded-xl bg-zinc-900 border border-white/15 text-sm font-semibold text-zinc-100 focus:outline-none focus:border-amber-500"
              />
            </div>

            <div className="rounded-2xl bg-zinc-950/90 border border-white/10 p-4 flex flex-col gap-3">
              <span className="text-xs font-medium text-zinc-400">
                {isEs ? 'Unidades de velocidad, reloj e idioma' : 'Speed units, clock & language'}
              </span>
              <div className="flex flex-wrap items-center gap-2">
                <div className="flex items-center p-0.5 rounded-xl bg-zinc-900 border border-white/15">
                  <button
                    type="button"
                    onClick={() => onUpdateSettings({ unit: 'km/h' })}
                    className="min-h-[36px] px-3 rounded-lg text-xs font-semibold cursor-pointer transition-colors"
                    style={{
                      backgroundColor: settings.unit === 'km/h' ? theme.accent : 'transparent',
                      color: settings.unit === 'km/h' ? '#090a0d' : '#a1a1aa',
                    }}
                  >
                    km/h
                  </button>
                  <button
                    type="button"
                    onClick={() => onUpdateSettings({ unit: 'mph' })}
                    className="min-h-[36px] px-3 rounded-lg text-xs font-semibold cursor-pointer transition-colors"
                    style={{
                      backgroundColor: settings.unit === 'mph' ? theme.accent : 'transparent',
                      color: settings.unit === 'mph' ? '#090a0d' : '#a1a1aa',
                    }}
                  >
                    {isEs ? 'millas/h' : 'mph'}
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => onUpdateSettings({ use24h: !settings.use24h })}
                  className="min-h-[40px] px-3.5 rounded-xl bg-zinc-900 border border-white/15 text-xs font-semibold text-zinc-100 cursor-pointer"
                >
                  {settings.use24h ? '24H' : '12H AM/PM'}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onUpdateSettings({ language: settings.language === 'es' ? 'en' : 'es' })
                  }
                  className="min-h-[40px] px-3.5 rounded-xl bg-zinc-900 border border-white/15 text-xs font-semibold text-zinc-100 cursor-pointer"
                >
                  {settings.language === 'es' ? 'Español' : 'English'}
                </button>
              </div>
            </div>

            {/* Dynamic Weather & Time-of-Day Wallpaper */}
            <div className="pt-3 border-t border-white/10">
              <div className="flex items-center justify-between gap-2 mb-2.5">
                <p className="text-xs font-semibold text-zinc-200">
                  {isEs ? 'Fondo meteorológico y cielo dinámico' : 'Dynamic weather & sky wallpaper'}
                </p>
                <span className="text-[11px] text-zinc-400">
                  {settings.weatherScene && settings.weatherScene !== 'auto'
                    ? isEs
                      ? 'Vista previa manual'
                      : 'Manual preview'
                    : isEs
                      ? 'Automático (clima + hora)'
                      : 'Auto (weather + time)'}
                </span>
              </div>
              <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-2">
                {WEATHER_SCENE_ORDER.map((mode) => {
                  const active = (settings.weatherScene || 'auto') === mode;
                  const label = isEs
                    ? WEATHER_SCENE_LABELS[mode].es
                    : WEATHER_SCENE_LABELS[mode].en;
                  return (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => onUpdateSettings({ weatherScene: mode })}
                      className="min-h-[38px] px-2.5 rounded-xl border text-[11px] font-semibold cursor-pointer transition-colors whitespace-nowrap"
                      style={{
                        backgroundColor: active ? theme.accent : 'rgba(24,24,27,0.85)',
                        borderColor: active ? theme.accent : 'rgba(255,255,255,0.12)',
                        color: active ? '#090a0d' : '#e4e4e7',
                      }}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Connected Native Apps for the Sphere Buttons */}
          <div className="rounded-2xl bg-zinc-950/90 border border-white/10 p-4 flex flex-col gap-3">
            <div>
              <h4 className="text-sm font-semibold text-zinc-100">
                {isEs
                  ? 'Botones de la esfera (Apps nativas vinculadas)'
                  : 'Sphere buttons (Linked native apps)'}
              </h4>
              <p className="text-xs text-zinc-400 mt-0.5">
                {isEs
                  ? 'Pulsa «Elegir app» para vincular cualquier app real instalada en Android. También puedes mantener pulsado el botón en la pantalla principal.'
                  : 'Tap "Choose app" to link any real installed Android app. You can also long-press the button on the home cockpit.'}
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {wings.map((w) => {
                const isAppsDrawer = w.id === 'apps';
                const linkedDisplay =
                  w.assignedAppName ||
                  apps.find((a) => a.id === w.assignedAppId)?.name ||
                  (isEs ? 'Sin vincular' : 'Unlinked');
                const linkedPkg =
                  w.assignedPackageName ||
                  apps.find((a) => a.id === w.assignedAppId)?.packageName ||
                  '';

                return (
                  <div
                    key={w.id}
                    className="rounded-xl bg-zinc-900/75 border border-white/10 p-3 flex flex-col gap-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                        {w.id}
                      </span>
                      <input
                        type="text"
                        maxLength={10}
                        value={isEs ? w.labelEs : w.labelEn}
                        onChange={(e) =>
                          onUpdateWing(
                            w.id,
                            isEs ? { labelEs: e.target.value } : { labelEn: e.target.value }
                          )
                        }
                        aria-label={isEs ? `Etiqueta ${w.id}` : `Label ${w.id}`}
                        className="w-28 min-h-[30px] px-2 rounded-lg bg-zinc-950 border border-white/15 text-xs font-semibold text-zinc-100 text-right focus:outline-none focus:border-amber-500"
                      />
                    </div>

                    {isAppsDrawer ? (
                      <div className="min-h-[40px] px-3 rounded-lg bg-zinc-950/70 border border-white/10 flex items-center text-xs text-sky-200/90 font-medium">
                        {isEs
                          ? 'Abre el cajón integrado de apps instaladas'
                          : 'Opens built-in installed apps drawer'}
                      </div>
                    ) : (
                      <>
                        <div className="flex items-center justify-between gap-2 min-h-[40px] px-2.5 py-1.5 rounded-lg bg-zinc-950 border border-white/15">
                          <div className="min-w-0">
                            <p className="text-xs font-semibold text-zinc-100 truncate">
                              {linkedDisplay}
                            </p>
                            {linkedPkg && (
                              <p className="text-[10px] font-mono text-zinc-400 truncate">
                                {linkedPkg}
                              </p>
                            )}
                          </div>
                          <button
                            type="button"
                            onClick={() => onOpenWingPicker(w.id)}
                            className="shrink-0 min-h-[34px] px-3 rounded-lg text-[11px] font-bold cursor-pointer transition-all active:scale-95"
                            style={{
                              backgroundColor: 'rgba(255, 159, 28, 0.18)',
                              color: '#FF9F1C',
                              border: '1px solid rgba(255, 159, 28, 0.45)',
                            }}
                          >
                            {isEs ? 'Elegir app' : 'Choose app'}
                          </button>
                        </div>

                        <select
                          value={w.assignedAppId ?? ''}
                          onChange={(e) => {
                            const selectedId = e.target.value;
                            const found = apps.find((a) => a.id === selectedId);
                            onUpdateWing(w.id, {
                              assignedAppId: selectedId || undefined,
                              assignedAppName: found?.name || undefined,
                              assignedPackageName: found?.packageName || undefined,
                            });
                          }}
                          className="min-h-[36px] px-2.5 rounded-lg bg-zinc-950 border border-white/10 text-[11px] text-zinc-300 focus:outline-none focus:border-amber-500"
                        >
                          <option value="">
                            {isEs ? '— Selección rápida (predefinidas) —' : '— Quick preset select —'}
                          </option>
                          {apps.map((app) => (
                            <option key={app.id} value={app.id}>
                              {app.name} ({app.packageName})
                            </option>
                          ))}
                        </select>
                      </>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {isInstallablePwa && (
            <div className="rounded-2xl bg-zinc-950/90 border border-white/10 p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
              <div>
                <p className="text-sm font-semibold text-zinc-100">
                  {isEs ? 'Instalar Launcher directo en este Android' : 'Install Launcher directly on this device'}
                </p>
                <p className="text-xs text-zinc-400">
                  {isEs
                    ? 'Añádelo a tu pantalla de inicio en modo pantalla completa sin barra de navegador.'
                    : 'Add to your home screen in fullscreen car mode.'}
                </p>
              </div>
              <button
                onClick={onInstallPwa}
                className="min-h-[44px] px-4 rounded-xl text-xs font-semibold text-zinc-950 cursor-pointer shrink-0"
                style={{ backgroundColor: theme.accent }}
              >
                {isEs ? 'Instalar App Web' : 'Install Web App'}
              </button>
            </div>
          )}

          {/* Support / Bug Report */}
          <div className="rounded-2xl bg-zinc-950/90 border border-white/10 p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div>
              <p className="text-sm font-semibold text-zinc-100">
                {isEs ? 'Soporte y diagnóstico' : 'Support & diagnostics'}
              </p>
              <p className="text-xs text-zinc-400">
                {isEs
                  ? 'Envía un informe técnico gratuito con la versión, dispositivo y últimos errores internos.'
                  : 'Generate a free technical report with version, device model, and recent internal logs.'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowReportDialog(true)}
              className="min-h-[44px] px-4 rounded-xl bg-zinc-900 border border-white/15 hover:bg-zinc-800 text-xs font-semibold text-zinc-100 flex items-center gap-2 cursor-pointer shrink-0 whitespace-nowrap transition-colors"
            >
              <Bug size={16} style={{ color: theme.accent }} />
              <span>{isEs ? 'Reportar fallo o mejora' : 'Report bug or improvement'}</span>
            </button>
          </div>
        </div>
      )}

      {tab === 'apk' && (
        <div className="flex flex-col gap-5">
          <div className="rounded-2xl bg-zinc-950/90 border border-white/10 p-5 flex flex-col gap-4">
            <div className="flex items-start gap-3">
              <div
                className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0"
                style={{ backgroundColor: theme.accentSoft, color: theme.accent }}
              >
                <Code2 size={22} />
              </div>
              <div>
                <h4 className="text-base font-semibold text-zinc-100">
                  {isEs
                    ? 'Generador de Proyecto APK Nativo (Kotlin + Android Studio)'
                    : 'Native Android Studio APK Project Generator (Kotlin)'}
                </h4>
                <p className="text-xs text-zinc-400 mt-1 leading-relaxed">
                  {isEs
                    ? 'Descarga un proyecto Gradle nativo optimizado para radios Unisoc SC9863A (ARM64, Android 10–13, XYAuto / Topway / FYT) como Launcher principal (CATEGORY_HOME, singleTask), con accesos directos MCU (MI-RADIO, FM nativa, BT/Tel, GPS, Ajustes Coche), velocímetro GPS 1s + brújula, suspensión ACC OFF/ON, control multimedia universal, autorreparación con Modo Seguro y actualizaciones desde GitHub Releases.'
                    : 'Download a native Gradle project optimized for Unisoc SC9863A (ARM64, Android 10–13, XYAuto / Topway / FYT) head units as a Home Launcher (CATEGORY_HOME, singleTask), with MCU shortcuts (MI-RADIO, native FM, BT/Phone, GPS, Car Settings), 1s GPS speedometer + compass, ACC OFF/ON deep sleep, universal MediaSession controls, Safe Mode auto-fix, and GitHub Releases OTA updates.'}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs text-zinc-400">
                  {isEs ? 'Nombre de la App' : 'App Name'}
                </label>
                <input
                  type="text"
                  value={settings.apkAppName}
                  onChange={(e) => onUpdateSettings({ apkAppName: e.target.value })}
                  className="min-h-[42px] px-3 rounded-xl bg-zinc-900 border border-white/15 text-sm text-zinc-100"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs text-zinc-400">Package ID</label>
                <input
                  type="text"
                  value={settings.apkPackageId}
                  onChange={(e) => onUpdateSettings({ apkPackageId: e.target.value })}
                  className="min-h-[42px] px-3 rounded-xl bg-zinc-900 border border-white/15 text-sm font-mono-tabular text-zinc-100"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs text-zinc-400">
                  {isEs ? 'Versión' : 'Version'}
                </label>
                <input
                  type="text"
                  value={settings.apkVersionName}
                  onChange={(e) => onUpdateSettings({ apkVersionName: e.target.value })}
                  className="min-h-[42px] px-3 rounded-xl bg-zinc-900 border border-white/15 text-sm font-mono-tabular text-zinc-100"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs text-zinc-400">
                  {isEs ? 'Repositorio GitHub' : 'GitHub Repo'}
                </label>
                <input
                  type="text"
                  placeholder="cidlallagosta/Car-Launcher"
                  value={settings.apkGithubRepoSlug ?? 'cidlallagosta/Car-Launcher'}
                  onChange={(e) => onUpdateSettings({ apkGithubRepoSlug: e.target.value })}
                  className="min-h-[42px] px-3 rounded-xl bg-zinc-900 border border-white/15 text-sm font-mono-tabular text-zinc-100"
                />
              </div>
            </div>

            <div className="rounded-xl bg-zinc-900/70 border border-white/10 p-3.5 text-xs text-zinc-300 space-y-1.5">
              <p className="font-semibold text-zinc-100 flex items-center gap-1.5">
                <FileArchive size={14} style={{ color: theme.accent }} />
                <span>{isEs ? 'Contenido del paquete .ZIP:' : 'Included in the .ZIP archive:'}</span>
              </p>
              <p className="font-mono-tabular text-[11px] text-zinc-400 leading-relaxed">
                settings.gradle.kts (foojay 0.8.0) · app/build.gradle.kts (minSdk 26 · arm64-v8a · BuildConfig · WorkManager) · AndroidManifest.xml (HOME · singleTask · sensorLandscape · NotificationListener · FileProvider) · McuShortcutManager.kt · MediaNotificationListenerService.kt · MainActivity.kt (GPS 1s · Brújula · ACC OFF/ON) · CarLauncherApp.kt · CrashReportManager.kt · CrashReportWorker.kt · SafeModeActivity.kt · GitHubUpdateManager.kt · .github/workflows/build-apk.yml
              </p>
              <p className="text-[11px] text-zinc-400 pt-1">
                {isEs
                  ? 'El token GITHUB_AUTO_FIX_TOKEN nunca se guarda en la app: configúralo como variable de entorno, secret de GitHub Actions o en tu local.properties local.'
                  : 'GITHUB_AUTO_FIX_TOKEN is never stored in the UI: provide it via environment variable, GitHub Actions secret, or your local local.properties file.'}
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-1">
              <p className="text-xs text-zinc-400">
                {isEs
                  ? 'Compila el .APK en Android Studio o automáticamente subiendo el ZIP a GitHub Actions.'
                  : 'Compile the .APK in Android Studio or via the included GitHub Actions workflow.'}
              </p>
              <button
                onClick={handleDownloadZip}
                disabled={downloading}
                className="min-h-[48px] px-5 rounded-xl font-semibold text-sm text-zinc-950 flex items-center justify-center gap-2 cursor-pointer shrink-0 transition-transform active:scale-95"
                style={{ backgroundColor: theme.accent }}
              >
                {downloaded ? <Check size={18} /> : <Download size={18} />}
                <span>
                  {downloading
                    ? isEs
                      ? 'Generando...'
                      : 'Building...'
                    : downloaded
                      ? isEs
                        ? 'Proyecto ZIP Descargado'
                        : 'Project ZIP Downloaded'
                      : isEs
                        ? 'Descargar Proyecto Android (.zip)'
                        : 'Download Android Project (.zip)'}
                </span>
              </button>
            </div>
          </div>
        </div>
      )}

      {showReportDialog && (
        <BugReportDialog
          theme={theme}
          settings={settings}
          onClose={() => setShowReportDialog(false)}
        />
      )}
    </div>
  );
};
