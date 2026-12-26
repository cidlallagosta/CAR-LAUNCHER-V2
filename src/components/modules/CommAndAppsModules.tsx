import React, { useState } from 'react';
import {
  Camera,
  Compass,
  Delete,
  ExternalLink,
  Gauge,
  Globe,
  Grid,
  MapPin,
  Music,
  Phone,
  PhoneCall,
  Plus,
  Radio,
  Settings,
  Video,
} from 'lucide-react';
import { CarAppItem, LanguageCode, ThemePreset } from '../../types/launcher';

interface PhoneModuleProps {
  theme: ThemePreset;
  lang: LanguageCode;
}

export const PhoneModule: React.FC<PhoneModuleProps> = ({ theme, lang }) => {
  const isEs = lang === 'es';
  const [dialNumber, setDialNumber] = useState('');
  const [callStatus, setCallStatus] = useState<string | null>(null);

  const contacts = [
    { name: isEs ? 'Casa' : 'Home', phone: '+34600112233' },
    { name: isEs ? 'Emergencias' : 'Emergency', phone: '112' },
    { name: isEs ? 'Asistencia Ruta' : 'Roadside Help', phone: '+34900123456' },
  ];

  const handleCall = (num: string) => {
    const clean = num.trim();
    if (!clean) return;
    setCallStatus(`${isEs ? 'Llamando a' : 'Calling'} ${clean}...`);
    window.location.href = `tel:${clean}`;
  };

  const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '*', '0', '#'];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
      {/* Keypad */}
      <div className="rounded-2xl bg-zinc-950/90 border border-white/10 p-4 flex flex-col gap-3">
        <div className="h-14 rounded-xl bg-zinc-900 border border-white/10 px-4 flex items-center justify-between">
          <span className="font-mono-tabular text-2xl font-semibold text-zinc-100 truncate">
            {dialNumber || (isEs ? 'Marcar número...' : 'Enter number...')}
          </span>
          {dialNumber && (
            <button
              onClick={() => setDialNumber((prev) => prev.slice(0, -1))}
              className="min-w-[40px] min-h-[40px] flex items-center justify-center text-zinc-400 hover:text-white cursor-pointer"
              aria-label="Borrar dígito"
            >
              <Delete size={20} />
            </button>
          )}
        </div>

        <div className="grid grid-cols-3 gap-2">
          {keys.map((k) => (
            <button
              key={k}
              onClick={() => setDialNumber((p) => (p.length < 16 ? p + k : p))}
              className="min-h-[52px] rounded-xl bg-zinc-900/85 border border-white/10 hover:bg-zinc-800 font-display font-bold text-2xl text-zinc-100 cursor-pointer active:scale-95 transition-transform"
            >
              {k}
            </button>
          ))}
        </div>

        <button
          onClick={() => handleCall(dialNumber)}
          disabled={!dialNumber}
          className="min-h-[52px] rounded-xl font-semibold text-sm flex items-center justify-center gap-2 text-zinc-950 disabled:opacity-40 cursor-pointer"
          style={{ backgroundColor: theme.accent }}
        >
          <PhoneCall size={18} />
          <span>{isEs ? 'Llamar por Bluetooth' : 'Call via Bluetooth'}</span>
        </button>

        {callStatus && <p className="text-xs text-center text-emerald-400">{callStatus}</p>}
      </div>

      {/* Speed Dial Contacts */}
      <div className="flex flex-col gap-3">
        <p className="text-xs font-medium text-zinc-400">
          {isEs ? 'Marcación rápida en carretera' : 'Car Speed Dial'}
        </p>
        {contacts.map((c) => (
          <button
            key={c.name}
            onClick={() => handleCall(c.phone)}
            className="min-h-[64px] px-4 rounded-xl bg-zinc-950/90 border border-white/10 hover:border-white/25 flex items-center justify-between cursor-pointer"
          >
            <div className="flex items-center gap-3 text-left">
              <div
                className="w-10 h-10 rounded-full flex items-center justify-center"
                style={{ backgroundColor: theme.accentSoft, color: theme.accent }}
              >
                <Phone size={18} />
              </div>
              <div>
                <p className="text-sm font-semibold text-zinc-100">{c.name}</p>
                <p className="text-xs font-mono-tabular text-zinc-400">{c.phone}</p>
              </div>
            </div>
            <PhoneCall size={18} className="text-emerald-400" />
          </button>
        ))}
      </div>
    </div>
  );
};

interface InternetModuleProps {
  theme: ThemePreset;
  lang: LanguageCode;
}

export const InternetModule: React.FC<InternetModuleProps> = ({ theme, lang }) => {
  const isEs = lang === 'es';
  const [urlInput, setUrlInput] = useState('https://');

  const bookmarks = [
    { name: 'Spotify Web', url: 'https://open.spotify.com', desc: 'Streaming musical' },
    { name: 'YouTube Music', url: 'https://music.youtube.com', desc: 'Listas de reproducción' },
    { name: 'Google Maps', url: 'https://maps.google.com', desc: 'Tráfico en tiempo real' },
    { name: 'Meteo Radar', url: 'https://www.windy.com', desc: 'Clima y viento' },
  ];

  const openUrl = (target: string) => {
    const clean = target.startsWith('http') ? target : `https://${target}`;
    window.location.href = clean;
  };

  return (
    <div className="flex flex-col gap-5">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (urlInput.length > 8) openUrl(urlInput);
        }}
        className="flex gap-2"
      >
        <input
          type="text"
          value={urlInput}
          onChange={(e) => setUrlInput(e.target.value)}
          placeholder="https://..."
          className="flex-1 min-h-[48px] px-4 rounded-xl bg-zinc-950 border border-white/15 text-sm text-zinc-100 focus:outline-none focus:border-amber-500"
        />
        <button
          type="submit"
          className="min-h-[48px] px-5 rounded-xl font-semibold text-sm text-zinc-950 cursor-pointer"
          style={{ backgroundColor: theme.accent }}
        >
          {isEs ? 'Abrir' : 'Go'}
        </button>
      </form>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {bookmarks.map((b) => (
          <button
            key={b.name}
            onClick={() => openUrl(b.url)}
            className="min-h-[68px] p-4 rounded-xl bg-zinc-950/90 border border-white/10 hover:border-white/25 flex items-center justify-between cursor-pointer text-left"
          >
            <div className="flex items-center gap-3">
              <Globe size={22} style={{ color: theme.accent }} />
              <div>
                <p className="text-sm font-semibold text-zinc-100">{b.name}</p>
                <p className="text-xs text-zinc-400">{b.desc}</p>
              </div>
            </div>
            <ExternalLink size={16} className="text-zinc-400" />
          </button>
        ))}
      </div>
    </div>
  );
};

interface AppsModuleProps {
  theme: ThemePreset;
  lang: LanguageCode;
  apps: CarAppItem[];
  onLaunchApp: (app: CarAppItem) => void;
  onAddApp: (name: string, packageName: string) => void;
}

export const AppsModule: React.FC<AppsModuleProps> = ({
  theme,
  lang,
  apps,
  onLaunchApp,
  onAddApp,
}) => {
  const isEs = lang === 'es';
  const [filter, setFilter] = useState<'all' | CarAppItem['category']>('all');
  const [showAdd, setShowAdd] = useState(false);
  const [newName, setNewName] = useState('');
  const [newPkg, setNewPkg] = useState('');

  const filtered = filter === 'all' ? apps : apps.filter((a) => a.category === filter);

  const renderIcon = (key: CarAppItem['iconKey']) => {
    switch (key) {
      case 'map':
        return <MapPin size={24} />;
      case 'compass':
        return <Compass size={24} />;
      case 'music':
        return <Music size={24} />;
      case 'video':
        return <Video size={24} />;
      case 'radio':
        return <Radio size={24} />;
      case 'phone':
        return <Phone size={24} />;
      case 'gauge':
        return <Gauge size={24} />;
      case 'camera':
        return <Camera size={24} />;
      case 'globe':
        return <Globe size={24} />;
      default:
        return <Settings size={24} />;
    }
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 bg-zinc-950 p-1 rounded-xl border border-white/10">
          {(
            [
              ['all', isEs ? 'Todas' : 'All'],
              ['navi', 'Navi'],
              ['media', 'Media'],
              ['vehicle', isEs ? 'Auto' : 'Vehicle'],
              ['utility', 'Tools'],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              onClick={() => setFilter(id)}
              className="px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap"
              style={{
                backgroundColor: filter === id ? theme.accent : 'transparent',
                color: filter === id ? '#090a0d' : '#a1a1aa',
              }}
            >
              {label}
            </button>
          ))}
        </div>

        <button
          onClick={() => setShowAdd(!showAdd)}
          className="min-h-[38px] px-3 rounded-xl bg-zinc-900 border border-white/15 text-xs font-medium text-zinc-200 flex items-center gap-1.5 cursor-pointer"
        >
          <Plus size={15} />
          <span>{isEs ? 'Añadir App Android' : 'Add Android App'}</span>
        </button>
      </div>

      {showAdd && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!newName.trim() || !newPkg.trim()) return;
            onAddApp(newName.trim(), newPkg.trim());
            setNewName('');
            setNewPkg('');
            setShowAdd(false);
          }}
          className="rounded-xl bg-zinc-950 border border-white/15 p-3.5 flex flex-col sm:flex-row gap-2"
        >
          <input
            type="text"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder={isEs ? 'Nombre (ej. Poweramp)' : 'Name (e.g. Poweramp)'}
            className="flex-1 min-h-[42px] px-3 rounded-lg bg-zinc-900 border border-white/10 text-sm text-zinc-100"
          />
          <input
            type="text"
            value={newPkg}
            onChange={(e) => setNewPkg(e.target.value)}
            placeholder="com.maxmpz.audioplayer"
            className="flex-1 min-h-[42px] px-3 rounded-lg bg-zinc-900 border border-white/10 text-sm font-mono-tabular text-zinc-100"
          />
          <button
            type="submit"
            className="min-h-[42px] px-4 rounded-lg text-xs font-semibold text-zinc-950 cursor-pointer"
            style={{ backgroundColor: theme.accent }}
          >
            {isEs ? 'Guardar' : 'Save'}
          </button>
        </form>
      )}

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
        {filtered.map((app) => (
          <button
            key={app.id}
            onClick={() => onLaunchApp(app)}
            className="min-h-[104px] p-3.5 rounded-2xl bg-zinc-950/90 border border-white/10 hover:border-white/25 flex flex-col items-center justify-center gap-2.5 transition-transform active:scale-95 cursor-pointer"
          >
            <div
              className="w-12 h-12 rounded-2xl flex items-center justify-center"
              style={{ backgroundColor: `${app.color}22`, color: app.color }}
            >
              {renderIcon(app.iconKey)}
            </div>
            <div className="text-center w-full">
              <p className="text-xs font-semibold text-zinc-100 truncate">{app.name}</p>
              <p className="text-[10px] font-mono-tabular text-zinc-500 truncate mt-0.5">
                {app.packageName}
              </p>
            </div>
          </button>
        ))}
      </div>

      <div className="flex items-center gap-2 text-xs text-zinc-400 pt-1">
        <Grid size={14} style={{ color: theme.accent }} />
        <span>
          {isEs
            ? 'Al compilar la APK Android, cada app se abre directamente mediante PackageManager.'
            : 'Inside the compiled Android APK, each tile launches its native app via PackageManager.'}
        </span>
      </div>
    </div>
  );
};
