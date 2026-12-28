import React, { useEffect, useMemo, useState } from 'react';
import {
  Camera,
  Check,
  Compass,
  Gauge,
  Globe,
  Link2,
  MapPin,
  Music,
  Phone,
  Radio,
  RefreshCw,
  RotateCcw,
  Search,
  Settings,
  Smartphone,
  Video,
  X,
} from 'lucide-react';
import { CarAppItem, LanguageCode, ThemePreset, WingSlotConfig } from '../../types/launcher';
import {
  getInstalledAppsFromNative,
  guessAppAccentColor,
  guessAppIconKey,
  NativeAppInfo,
} from '../../utils/androidLauncher';

interface WingAppPickerModalProps {
  wing: WingSlotConfig;
  apps: CarAppItem[];
  theme: ThemePreset;
  lang: LanguageCode;
  noticeMessage?: string | null;
  onSelectApp: (app: { id?: string; name: string; packageName: string; color?: string }) => void;
  onResetDefault: () => void;
  onClose: () => void;
}

function renderAppIcon(iconKey: CarAppItem['iconKey'], color: string) {
  const props = { size: 22, strokeWidth: 2.2, style: { color } };
  switch (iconKey) {
    case 'map':
      return <MapPin {...props} />;
    case 'compass':
      return <Compass {...props} />;
    case 'music':
      return <Music {...props} />;
    case 'radio':
      return <Radio {...props} />;
    case 'phone':
      return <Phone {...props} />;
    case 'globe':
      return <Globe {...props} />;
    case 'gauge':
      return <Gauge {...props} />;
    case 'video':
      return <Video {...props} />;
    case 'camera':
      return <Camera {...props} />;
    case 'settings':
      return <Settings {...props} />;
    default:
      return <Smartphone {...props} />;
  }
}

export const WingAppPickerModal: React.FC<WingAppPickerModalProps> = ({
  wing,
  apps,
  lang,
  noticeMessage,
  onSelectApp,
  onResetDefault,
  onClose,
}) => {
  const isEs = lang === 'es';
  const [query, setQuery] = useState('');
  const [nativeApps, setNativeApps] = useState<NativeAppInfo[]>([]);
  const [hasNativeBridge, setHasNativeBridge] = useState(false);

  const loadNativeApps = () => {
    const res = getInstalledAppsFromNative();
    setHasNativeBridge(res.isNative);
    setNativeApps(res.apps);
  };

  useEffect(() => {
    loadNativeApps();
  }, []);

  const combinedApps = useMemo(() => {
    const seen = new Set<string>();
    const list: {
      id?: string;
      name: string;
      packageName: string;
      color: string;
      iconKey: CarAppItem['iconKey'];
      iconBase64?: string;
      source: 'preset' | 'android';
    }[] = [];

    // On real Android device with installed apps, show real installed apps FIRST with their real icons!
    for (const nat of nativeApps) {
      const key = nat.packageName.toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);
      const matchedPreset = apps.find((a) => a.packageName.toLowerCase() === key);
      list.push({
        id: matchedPreset?.id,
        name: nat.name || matchedPreset?.name || nat.packageName,
        packageName: nat.packageName,
        color: matchedPreset?.color || guessAppAccentColor(nat.name, nat.packageName),
        iconKey: matchedPreset?.iconKey || guessAppIconKey(nat.name, nat.packageName),
        iconBase64: nat.iconBase64,
        source: 'android',
      });
    }

    // Add preset automotive shortcuts only when previewing on PC (or if native returned empty)
    if (!hasNativeBridge || nativeApps.length === 0) {
      for (const app of apps) {
        if (!app.packageName) continue;
        const key = app.packageName.toLowerCase();
        if (seen.has(key)) continue;
        seen.add(key);
        list.push({
          id: app.id,
          name: app.name,
          packageName: app.packageName,
          color: app.color || '#FF9F1C',
          iconKey: app.iconKey,
          source: 'preset',
        });
      }
    }

    return list;
  }, [apps, nativeApps, hasNativeBridge]);

  const filteredApps = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return combinedApps;
    return combinedApps.filter(
      (item) =>
        item.name.toLowerCase().includes(q) ||
        item.packageName.toLowerCase().includes(q)
    );
  }, [combinedApps, query]);

  const wingTitle = isEs ? wing.labelEs : wing.labelEn;
  const currentLinkedName =
    wing.assignedAppName ||
    (wing.assignedAppId ? apps.find((a) => a.id === wing.assignedAppId)?.name : undefined) ||
    wing.assignedPackageName;
  const currentLinkedPkg =
    wing.assignedPackageName ||
    (wing.assignedAppId ? apps.find((a) => a.id === wing.assignedAppId)?.packageName : undefined);

  return (
    <div
      className="fixed inset-0 z-50 bg-black/78 backdrop-blur-md flex items-center justify-center p-3 sm:p-5"
      onClick={onClose}
    >
      <div
        className="w-full max-w-4xl max-h-[88vh] rounded-3xl bg-[#0b101b] border-2 border-[#FF9F1C]/45 shadow-[0_24px_64px_rgba(0,0,0,0.85)] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-white/12 bg-slate-950/75 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-11 h-11 rounded-2xl bg-[#FF9F1C]/15 border border-[#FF9F1C]/50 flex items-center justify-center shrink-0">
              <Link2 size={22} className="text-[#FF9F1C]" />
            </div>
            <div className="min-w-0">
              <h2 className="font-display font-bold text-2xl leading-tight tracking-wide text-white truncate">
                {isEs ? 'Vincular Aplicación Predeterminada' : 'Link Default App'}
              </h2>
              <p className="text-sm font-semibold text-[#FF9F1C] truncate">
                {wingTitle} → {currentLinkedName || (isEs ? 'Sin vincular (predeterminado)' : 'Not linked (default)')}
                {currentLinkedPkg ? ` · ${currentLinkedPkg}` : ''}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="min-w-[48px] min-h-[48px] px-3 rounded-2xl bg-slate-900 border border-white/15 hover:bg-slate-800 text-zinc-100 flex items-center justify-center gap-1.5 text-sm font-bold cursor-pointer shrink-0"
          >
            <X size={20} />
            <span className="hidden sm:inline">{isEs ? 'Cerrar' : 'Close'}</span>
          </button>
        </div>

        {/* Search & Refresh Bar */}
        <div className="px-5 py-3 border-b border-white/10 bg-slate-950/45 flex items-center gap-2.5 shrink-0">
          <div className="relative flex-1">
            <Search size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={
                isEs
                  ? 'Buscar app o paquete (ej. MI-RADIO-V2, Maps, Spotify, Llamada)...'
                  : 'Search app or package (e.g. Maps, Spotify, Radio)...'
              }
              className="w-full h-12 pl-11 pr-10 rounded-2xl bg-slate-900 border border-white/18 text-white placeholder:text-slate-400 text-base focus:outline-none focus:border-[#FF9F1C]"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Limpiar búsqueda"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full flex items-center justify-center text-slate-300 hover:bg-white/10 cursor-pointer"
              >
                <X size={16} />
              </button>
            )}
          </div>

          {hasNativeBridge && (
            <button
              type="button"
              onClick={loadNativeApps}
              title={isEs ? 'Actualizar apps instaladas' : 'Refresh installed apps'}
              className="h-12 px-4 rounded-2xl bg-slate-900 border border-white/18 hover:border-[#FF9F1C]/60 text-zinc-100 flex items-center gap-2 text-sm font-bold cursor-pointer whitespace-nowrap shrink-0"
            >
              <RefreshCw size={17} className="text-[#FF9F1C]" />
              <span className="hidden sm:inline">{isEs ? 'Actualizar' : 'Refresh'}</span>
            </button>
          )}
        </div>

        {/* Optional Notice when previously saved package is not installed */}
        {noticeMessage && (
          <div className="px-5 py-2.5 bg-amber-500/15 border-b border-amber-400/35 text-amber-200 text-sm font-semibold shrink-0">
            {noticeMessage}
          </div>
        )}

        {/* Scrollable Touch App Grid */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5">
          <div className="flex items-center justify-between mb-3 px-1">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              {isEs
                ? `${filteredApps.length} aplicaciones disponibles`
                : `${filteredApps.length} apps available`}
              {hasNativeBridge
                ? isEs
                  ? ' · incluye apps Android instaladas'
                  : ' · includes installed Android apps'
                : isEs
                  ? ' · accesos automotrices preconfigurados'
                  : ' · preconfigured car shortcuts'}
            </span>
          </div>

          {filteredApps.length === 0 ? (
            <div className="py-12 text-center text-slate-400 text-base">
              {isEs
                ? 'No se encontraron aplicaciones con ese nombre.'
                : 'No matching applications found.'}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {filteredApps.map((item) => {
                const isSelected = Boolean(
                  (wing.assignedPackageName &&
                    wing.assignedPackageName.toLowerCase() === item.packageName.toLowerCase()) ||
                    (wing.assignedAppId && item.id && wing.assignedAppId === item.id)
                );
                return (
                  <button
                    key={`${item.source}-${item.packageName}`}
                    type="button"
                    onClick={() =>
                      onSelectApp({
                        id: item.id,
                        name: item.name,
                        packageName: item.packageName,
                        color: item.color,
                      })
                    }
                    className="min-h-[68px] px-4 py-3 rounded-2xl border-2 flex items-center gap-3 text-left cursor-pointer transition-all active:scale-[0.97] hover:brightness-115"
                    style={{
                      backgroundColor: isSelected
                        ? 'rgba(255, 159, 28, 0.16)'
                        : 'rgba(18, 28, 48, 0.88)',
                      borderColor: isSelected ? '#FF9F1C' : 'rgba(255, 255, 255, 0.14)',
                    }}
                  >
                    <div
                      className="w-11 h-11 rounded-xl overflow-hidden flex items-center justify-center shrink-0 border border-white/15"
                      style={{
                        backgroundColor: item.iconBase64
                          ? 'rgba(255,255,255,0.08)'
                          : `${item.color}22`,
                      }}
                    >
                      {item.iconBase64 ? (
                        <img
                          src={item.iconBase64}
                          alt={item.name}
                          className="w-full h-full object-contain p-0.5"
                          draggable={false}
                        />
                      ) : (
                        renderAppIcon(item.iconKey, item.color)
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="font-display font-bold text-lg leading-tight text-white truncate">
                        {item.name}
                      </div>
                      <div className="text-[11px] font-mono text-slate-400 truncate mt-0.5">
                        {item.packageName}
                      </div>
                    </div>
                    {isSelected && (
                      <div
                        className="w-8 h-8 rounded-full flex items-center justify-center shrink-0 text-slate-950"
                        style={{ backgroundColor: '#FF9F1C' }}
                      >
                        <Check size={18} strokeWidth={3} />
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="px-5 py-3.5 border-t border-white/12 bg-slate-950/75 flex flex-wrap items-center justify-between gap-3 shrink-0">
          <button
            type="button"
            onClick={onResetDefault}
            className="min-h-[48px] px-4 rounded-2xl bg-slate-900 border border-red-400/40 hover:bg-red-950/50 text-red-200 flex items-center gap-2 text-sm font-bold cursor-pointer transition-colors"
          >
            <RotateCcw size={17} />
            <span>{isEs ? 'Restaurar predeterminado' : 'Restore default'}</span>
          </button>

          <button
            type="button"
            onClick={onClose}
            className="min-h-[48px] px-6 rounded-2xl font-bold text-sm text-slate-950 cursor-pointer transition-transform active:scale-95"
            style={{ backgroundColor: '#FF9F1C' }}
          >
            {isEs ? 'Listo' : 'Done'}
          </button>
        </div>
      </div>
    </div>
  );
};
