import React, { useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  Radio,
  SkipBack,
  SkipForward,
  Sliders,
  Volume2,
} from 'lucide-react';
import { AudioTrack, LanguageCode, RadioStation, ThemePreset } from '../../types/launcher';

interface RadioModuleProps {
  theme: ThemePreset;
  lang: LanguageCode;
  stations: RadioStation[];
  currentFreq: number;
  radioActive: boolean;
  onSelectStation: (station: RadioStation) => void;
  onTuneStep: (delta: number) => void;
  onToggleRadio: () => void;
}

export const RadioModule: React.FC<RadioModuleProps> = ({
  theme,
  lang,
  stations,
  currentFreq,
  radioActive,
  onSelectStation,
  onTuneStep,
  onToggleRadio,
}) => {
  const isEs = lang === 'es';
  const activeStation =
    stations.find((s) => Math.abs(s.freq - currentFreq) < 0.15) || {
      id: 'manual',
      freq: currentFreq,
      name: isEs ? 'Sintonía Manual' : 'Manual Tune',
      genre: 'FM Estéreo',
      rds: `FM ${currentFreq.toFixed(1)} MHz`,
      baseHz: 185,
    };

  return (
    <div className="flex flex-col gap-5">
      {/* Main Frequency Display */}
      <div className="rounded-2xl bg-zinc-950/90 border border-white/10 p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div
            className="w-14 h-14 rounded-xl flex items-center justify-center border border-white/10"
            style={{ backgroundColor: theme.accentSoft, color: theme.accent }}
          >
            <Radio size={28} />
          </div>
          <div>
            <div className="flex items-baseline gap-2">
              <span
                className="font-display font-bold text-5xl tabular-nums"
                style={{ color: theme.accent }}
              >
                {currentFreq.toFixed(1)}
              </span>
              <span className="text-sm font-medium text-zinc-400">MHz FM</span>
            </div>
            <p className="text-sm font-medium text-zinc-200 mt-1">{activeStation.name}</p>
            <p className="text-xs text-zinc-400 font-mono-tabular">{activeStation.rds}</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => onTuneStep(-0.2)}
            className="min-w-[48px] min-h-[48px] rounded-xl bg-zinc-900 border border-white/10 hover:bg-zinc-800 flex items-center justify-center text-zinc-200 cursor-pointer"
            aria-label="Sintonizar abajo"
          >
            <ChevronLeft size={22} />
          </button>

          <button
            onClick={onToggleRadio}
            className="min-h-[48px] px-5 rounded-xl font-semibold text-sm flex items-center gap-2 text-zinc-950 cursor-pointer transition-transform active:scale-95"
            style={{ backgroundColor: radioActive ? theme.accent : '#e4e4e7' }}
          >
            {radioActive ? <Pause size={18} /> : <Play size={18} />}
            <span>{radioActive ? (isEs ? 'Silenciar' : 'Mute') : (isEs ? 'Escuchar FM' : 'Play FM')}</span>
          </button>

          <button
            onClick={() => onTuneStep(0.2)}
            className="min-w-[48px] min-h-[48px] rounded-xl bg-zinc-900 border border-white/10 hover:bg-zinc-800 flex items-center justify-center text-zinc-200 cursor-pointer"
            aria-label="Sintonizar arriba"
          >
            <ChevronRight size={22} />
          </button>
        </div>
      </div>

      {/* Analog Dial Scale */}
      <div className="rounded-xl bg-zinc-900/60 border border-white/10 px-4 py-3">
        <input
          type="range"
          min={87.5}
          max={108.0}
          step={0.1}
          value={currentFreq}
          onChange={(e) => {
            const next = parseFloat(e.target.value);
            onTuneStep(next - currentFreq);
          }}
          className="w-full accent-amber-500 cursor-pointer h-2"
          style={{ accentColor: theme.accent }}
        />
        <div className="flex justify-between text-[11px] font-mono-tabular text-zinc-500 mt-1.5">
          <span>87.5</span>
          <span>92.0</span>
          <span>96.5</span>
          <span>101.0</span>
          <span>105.5</span>
          <span>108.0 MHz</span>
        </div>
      </div>

      {/* 6 Presets */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        {stations.map((st) => {
          const isCurrent = Math.abs(st.freq - currentFreq) < 0.15;
          return (
            <button
              key={st.id}
              onClick={() => onSelectStation(st)}
              className="min-h-[64px] p-3.5 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between"
              style={{
                backgroundColor: isCurrent ? theme.accentSoft : 'rgba(24,24,27,0.75)',
                borderColor: isCurrent ? theme.accent : 'rgba(255,255,255,0.08)',
              }}
            >
              <div className="flex items-center justify-between w-full">
                <span
                  className="font-display font-bold text-xl tabular-nums"
                  style={{ color: isCurrent ? theme.accent : '#f4f4f5' }}
                >
                  {st.freq.toFixed(1)}
                </span>
                <span className="text-[11px] text-zinc-400">{st.genre}</span>
              </div>
              <span className="text-xs font-medium text-zinc-200 truncate mt-1">{st.name}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};

interface MusicModuleProps {
  theme: ThemePreset;
  lang: LanguageCode;
  tracks: AudioTrack[];
  currentTrackIndex: number;
  isPlaying: boolean;
  progressSec: number;
  volume: number;
  onSelectTrack: (index: number) => void;
  onTogglePlay: () => void;
  onPrevTrack: () => void;
  onNextTrack: () => void;
  onAdjustVolume: (delta: number) => void;
}

export const MusicModule: React.FC<MusicModuleProps> = ({
  theme,
  lang,
  tracks,
  currentTrackIndex,
  isPlaying,
  progressSec,
  volume,
  onSelectTrack,
  onTogglePlay,
  onPrevTrack,
  onNextTrack,
  onAdjustVolume,
}) => {
  const isEs = lang === 'es';
  const [eqPreset, setEqPreset] = useState<'Flat' | 'Bass' | 'Rock' | 'Vocal'>('Bass');
  const track = tracks[currentTrackIndex];

  const formatTime = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  return (
    <div className="flex flex-col gap-5">
      <div className="rounded-2xl bg-zinc-950/90 border border-white/10 p-5 flex flex-col gap-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-xs font-medium uppercase tracking-wider" style={{ color: theme.accent }}>
              {track.source}
            </p>
            <h3 className="font-display font-bold text-3xl text-zinc-100 mt-0.5">{track.title}</h3>
            <p className="text-sm text-zinc-400">{track.artist}</p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={onPrevTrack}
              className="min-w-[48px] min-h-[48px] rounded-xl bg-zinc-900 border border-white/10 hover:bg-zinc-800 flex items-center justify-center text-zinc-200 cursor-pointer"
              aria-label="Pista anterior"
            >
              <SkipBack size={20} />
            </button>
            <button
              onClick={onTogglePlay}
              className="min-w-[56px] min-h-[56px] rounded-2xl flex items-center justify-center text-zinc-950 shadow-lg cursor-pointer transition-transform active:scale-95"
              style={{ backgroundColor: theme.accent }}
              aria-label={isPlaying ? 'Pausar' : 'Reproducir'}
            >
              {isPlaying ? <Pause size={24} /> : <Play size={24} className="ml-0.5" />}
            </button>
            <button
              onClick={onNextTrack}
              className="min-w-[48px] min-h-[48px] rounded-xl bg-zinc-900 border border-white/10 hover:bg-zinc-800 flex items-center justify-center text-zinc-200 cursor-pointer"
              aria-label="Siguiente pista"
            >
              <SkipForward size={20} />
            </button>
          </div>
        </div>

        {/* Progress Bar */}
        <div>
          <div className="w-full h-2 rounded-full bg-zinc-800 overflow-hidden">
            <div
              className="h-full transition-all duration-300"
              style={{
                width: `${Math.min(100, (progressSec / track.durationSec) * 100)}%`,
                backgroundColor: theme.accent,
              }}
            />
          </div>
          <div className="flex justify-between text-xs font-mono-tabular text-zinc-400 mt-1.5">
            <span>{formatTime(progressSec)}</span>
            <span>{formatTime(track.durationSec)}</span>
          </div>
        </div>

        {/* Volume & EQ Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-white/10">
          <div className="flex items-center gap-2">
            <Volume2 size={18} style={{ color: theme.accent }} />
            <button
              onClick={() => onAdjustVolume(-10)}
              className="min-w-[36px] min-h-[36px] rounded-lg bg-zinc-900 border border-white/10 text-sm font-bold cursor-pointer"
            >
              -
            </button>
            <span className="font-mono-tabular text-xs w-10 text-center">{volume}%</span>
            <button
              onClick={() => onAdjustVolume(10)}
              className="min-w-[36px] min-h-[36px] rounded-lg bg-zinc-900 border border-white/10 text-sm font-bold cursor-pointer"
            >
              +
            </button>
          </div>

          <div className="flex items-center gap-1.5">
            <Sliders size={15} className="text-zinc-400 mr-1" />
            {(['Flat', 'Bass', 'Rock', 'Vocal'] as const).map((preset) => (
              <button
                key={preset}
                onClick={() => setEqPreset(preset)}
                className="px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer"
                style={{
                  backgroundColor: eqPreset === preset ? theme.accent : 'rgba(255,255,255,0.06)',
                  color: eqPreset === preset ? '#090a0d' : '#d4d4d8',
                }}
              >
                {preset}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Playlist */}
      <div className="flex flex-col gap-2">
        <p className="text-xs font-medium text-zinc-400 px-1">
          {isEs ? 'Lista de reproducción del vehículo' : 'Vehicle Playlist'}
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {tracks.map((t, idx) => {
            const active = idx === currentTrackIndex;
            return (
              <button
                key={t.id}
                onClick={() => onSelectTrack(idx)}
                className="min-h-[56px] px-4 py-3 rounded-xl border text-left flex items-center justify-between transition-colors cursor-pointer"
                style={{
                  backgroundColor: active ? theme.accentSoft : 'rgba(24,24,27,0.75)',
                  borderColor: active ? theme.accent : 'rgba(255,255,255,0.08)',
                }}
              >
                <div className="min-w-0 pr-3">
                  <p className="text-sm font-semibold text-zinc-100 truncate">{t.title}</p>
                  <p className="text-xs text-zinc-400 truncate">
                    {t.artist} · {t.source}
                  </p>
                </div>
                <span className="font-mono-tabular text-xs text-zinc-400 shrink-0">
                  {formatTime(t.durationSec)}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
