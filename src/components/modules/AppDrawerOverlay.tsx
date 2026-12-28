import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Camera,
  Compass,
  Gauge,
  Globe,
  Grid,
  MapPin,
  Music,
  Phone,
  Radio,
  RefreshCw,
  Search,
  Settings,
  Smartphone,
  Video,
  X,
} from 'lucide-react';
import { CarAppItem, LanguageCode } from '../../types/launcher';
import {
  getInstalledAppsFromNative,
  guessAppAccentColor,
  guessAppIconKey,
  NativeAppInfo,
} from '../../utils/androidLauncher';

interface AppDrawerOverlayProps {
  lang: LanguageCode;
  fallbackApps: CarAppItem[];
  onLaunchPackage: (pkg: string, name: string) => void;
  onClose: () => void;
}

function renderFallbackIcon(iconKey: CarAppItem['iconKey'], color: string) {
  const props = { size: 32, strokeWidth: 2.2, style: { color } };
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

export const AppDrawerOverlay: React.FC<AppDrawerOverlayProps> = ({
  lang,
  fallbackApps,
  onLaunchPackage,
  onClose,
}) => {
  const isEs = lang === 'es';
  const [query, setQuery] = useState('');
  const [nativeApps, setNativeApps] = useState<NativeAppInfo[]>([]);
  const [isNative, setIsNative] = useState(false);

  const loadApps = () => {
    const res = getInstalledAppsFromNative();
    setIsNative(res.isNative);
    setNativeApps(res.apps);
  };

  useEffect(() => {
    loadApps();
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const drawerItems = useMemo(() => {
    if (isNative && nativeApps.length > 0) {
      return nativeApps.map((app) => ({
        name: app.name,
        packageName: app.packageName,
        iconBase64: app.iconBase64,
        color: guessAppAccentColor(app.name, app.packageName),
        iconKey: guessAppIconKey(app.name, app.packageName),
      }));
    }
    return fallbackApps.map((app) => ({
      name: app.name,
      packageName: app.packageName,
      iconBase64: undefined as string | undefined,
      color: app.color || '#FF9F1C',
      iconKey: app.iconKey,
    }));
  }, [isNative, nativeApps, fallbackApps]);

  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return drawerItems;
    return drawerItems.filter(
      (item) =>
        item.name.toLowerCase().includes(q) ||
        item.packageName.toLowerCase().includes(q)
    );
  }, [drawerItems, query]);

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col overflow-hidden"
      style={{
        background:
          'radial-gradient(circle at 50% 0%, rgba(28, 52, 92, 0.96) 0%, rgba(8, 15, 30, 0.98) 55%, rgba(4, 8, 18, 0.99) 100%)',
        backdropFilter: 'blur(12px)',
        WebkitBackdropFilter: 'blur(12px)',
      }}
      role="dialog"
      aria-modal="true"
      aria-label={isEs ? 'Cajón de aplicaciones' : 'App Drawer'}
    >
      {/* Top Full-Width Header Bar: Large Back button + Title + Search + Refresh */}
      <header className="px-4 sm:px-6 py-3.5 border-b border-sky-300/20 bg-slate-950/55 flex flex-wrap items-center gap-3 shrink-0">
        <button
          type="button"
          onClick={onClose}
          className="min-h-[52px] px-5 rounded-2xl border-2 border-[#FF9F1C]/65 bg-slate-900/90 hover:bg-slate-800 text-white flex items-center gap-2.5 text-base font-bold cursor-pointer transition-all active:scale-95 shrink-0 shadow-lg"
        >
          <ArrowLeft size={22} className="text-[#FF9F1C]" strokeWidth={2.6} />
          <span>{isEs ? 'Volver' : 'Back'}</span>
        </button>

        <div className="flex items-center gap-2.5 shrink-0 mr-auto">
          <div className="w-10 h-10 rounded-xl bg-sky-500/15 border border-sky-300/35 flex items-center justify-center">
            <Grid size={21} className="text-[#FF9F1C]" strokeWidth={2.3} />
          </div>
          <div className="leading-tight">
            <h2 className="font-display font-bold text-2xl tracking-wide text-white">
              {isEs ? 'Aplicaciones' : 'Applications'}
            </h2>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-sky-200/80">
              {filteredItems.length}{' '}
              {isNative && nativeApps.length > 0
                ? isEs
                  ? 'apps Android instaladas'
                  : 'installed Android apps'
                : isEs
                  ? 'apps (respaldo vista previa PC)'
                  : 'apps (PC preview fallback)'}
            </p>
          </div>
        </div>

        {/* Search Input */}
        <div className="relative flex-1 min-w-[220px] max-w-[420px]">
          <Search
            size={19}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sky-200/60"
          />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={
              isEs ? 'Buscar aplicación...' : 'Search app...'
            }
            className="w-full h-[52px] pl-11 pr-10 rounded-2xl bg-slate-900/90 border border-sky-300/30 text-white placeholder:text-slate-400 text-base focus:outline-none focus:border-[#FF9F1C]"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label={isEs ? 'Limpiar búsqueda' : 'Clear search'}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full flex items-center justify-center text-slate-300 hover:bg-white/10 cursor-pointer"
            >
              <X size={17} />
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={loadApps}
          title={isEs ? 'Recargar apps instaladas' : 'Refresh installed apps'}
          aria-label={isEs ? 'Recargar apps instaladas' : 'Refresh installed apps'}
          className="h-[52px] w-[52px] rounded-2xl bg-slate-900/90 border border-sky-300/30 hover:border-[#FF9F1C]/65 flex items-center justify-center text-[#FF9F1C] cursor-pointer transition-all active:scale-95 shrink-0"
        >
          <RefreshCw size={20} strokeWidth={2.4} />
        </button>
      </header>

      {/* Full-Screen 5 / 6 Column Touch App Grid */}
      <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-5">
        {filteredItems.length === 0 ? (
          <div className="h-full min-h-[260px] flex flex-col items-center justify-center text-center gap-3 text-slate-300">
            <Search size={42} className="text-sky-300/40" />
            <p className="text-lg font-semibold">
              {isEs
                ? 'No se encontraron aplicaciones con ese nombre.'
                : 'No applications matched your search.'}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-3 sm:grid-cols-5 lg:grid-cols-6 gap-3.5 sm:gap-4 max-w-[1240px] mx-auto">
            {filteredItems.map((item) => (
              <button
                key={item.packageName}
                type="button"
                onClick={() => onLaunchPackage(item.packageName, item.name)}
                title={`${item.name} (${item.packageName})`}
                className="group min-h-[126px] sm:min-h-[138px] p-3.5 rounded-2xl border-2 border-sky-200/20 hover:border-[#FF9F1C] bg-slate-900/75 hover:bg-slate-800/85 active:scale-[0.95] flex flex-col items-center justify-center gap-2.5 cursor-pointer transition-all shadow-[0_8px_22px_rgba(0,0,0,0.45)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF9F1C]"
              >
                <div
                  className="w-16 h-16 rounded-2xl overflow-hidden flex items-center justify-center shrink-0 border border-white/15 shadow-md"
                  style={{
                    backgroundColor: item.iconBase64
                      ? 'rgba(255, 255, 255, 0.08)'
                      : `${item.color}24`,
                  }}
                >
                  {item.iconBase64 ? (
                    <img
                      src={item.iconBase64}
                      alt={item.name}
                      className="w-full h-full object-contain p-1"
                      draggable={false}
                    />
                  ) : (
                    renderFallbackIcon(item.iconKey, item.color)
                  )}
                </div>

                <span className="font-display font-bold text-[15px] sm:text-[16px] leading-tight text-white text-center line-clamp-2 w-full drop-shadow-[0_1px_3px_rgba(0,0,0,0.85)]">
                  {item.name}
                </span>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
