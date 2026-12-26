import React, { useMemo } from 'react';
import { ResolvedWeatherScene } from '../types/launcher';
import { WEATHER_PALETTES } from '../utils/weatherEngine';

interface WeatherBackdropProps {
  scene: ResolvedWeatherScene;
  speedKmh: number;
}

function seededRand(seed: number): number {
  const x = Math.sin(seed * 9301 + 49297) * 233280;
  return x - Math.floor(x);
}

export const WeatherBackdrop: React.FC<WeatherBackdropProps> = ({ scene, speedKmh }) => {
  const palette = WEATHER_PALETTES[scene];

  const stars = useMemo(
    () =>
      Array.from({ length: 54 }, (_, i) => ({
        left: `${(seededRand(i + 1) * 98 + 1).toFixed(1)}%`,
        top: `${(seededRand(i + 101) * 52 + 2).toFixed(1)}%`,
        size: seededRand(i + 201) > 0.78 ? 2.8 : seededRand(i + 301) > 0.45 ? 1.8 : 1.2,
        delay: `${(seededRand(i + 401) * 4).toFixed(2)}s`,
        duration: `${(2.2 + seededRand(i + 501) * 2.8).toFixed(2)}s`,
      })),
    []
  );

  const raindrops = useMemo(
    () =>
      Array.from({ length: 42 }, (_, i) => ({
        left: `${(seededRand(i + 601) * 110 - 5).toFixed(1)}%`,
        delay: `${(seededRand(i + 701) * 1.4).toFixed(2)}s`,
        duration: `${(0.55 + seededRand(i + 801) * 0.45).toFixed(2)}s`,
        height: `${Math.round(18 + seededRand(i + 901) * 24)}px`,
        opacity: (0.28 + seededRand(i + 1001) * 0.42).toFixed(2),
      })),
    []
  );

  const snowflakes = useMemo(
    () =>
      Array.from({ length: 38 }, (_, i) => ({
        left: `${(seededRand(i + 1101) * 100).toFixed(1)}%`,
        delay: `${(seededRand(i + 1201) * 6).toFixed(2)}s`,
        duration: `${(4.5 + seededRand(i + 1301) * 4.5).toFixed(2)}s`,
        size: `${(2.5 + seededRand(i + 1401) * 4.2).toFixed(1)}px`,
        opacity: (0.45 + seededRand(i + 1501) * 0.5).toFixed(2),
      })),
    []
  );

  const windStreaks = useMemo(
    () =>
      Array.from({ length: 12 }, (_, i) => ({
        top: `${(10 + seededRand(i + 1601) * 58).toFixed(1)}%`,
        width: `${Math.round(80 + seededRand(i + 1701) * 140)}px`,
        delay: `${(seededRand(i + 1801) * 3.5).toFixed(2)}s`,
        duration: `${(1.1 + seededRand(i + 1901) * 1.3).toFixed(2)}s`,
      })),
    []
  );

  const speedFactor = speedKmh > 1 ? Math.max(0.55, Math.min(1.4, 1 - speedKmh / 260)) : 1;

  return (
    <div
      className="pointer-events-none absolute inset-0 overflow-hidden transition-[background] duration-1000"
      style={{ backgroundImage: palette.skyGradient }}
      aria-hidden="true"
    >
      {/* Twinkling Starfield + Shooting Star (starry night) */}
      {palette.showStars && (
        <div className="absolute inset-0">
          {stars.map((s, idx) => (
            <span
              key={idx}
              className="star-twinkle absolute rounded-full bg-white"
              style={{
                left: s.left,
                top: s.top,
                width: `${s.size}px`,
                height: `${s.size}px`,
                animationDelay: s.delay,
                animationDuration: s.duration,
              }}
            />
          ))}
          <span className="shooting-star absolute top-[14%] left-[22%] w-[110px] h-[1.5px] rounded-full bg-gradient-to-r from-white via-indigo-200 to-transparent" />
        </div>
      )}

      {/* Glowing Sun Disc (sunrise / sunny / sunset) */}
      {palette.showSun && (
        <div
          className="absolute left-[58.6%] -translate-x-1/2 -translate-y-1/2 transition-all duration-1000"
          style={{ top: palette.sunPosY }}
        >
          <div
            className="w-28 h-28 sm:w-36 sm:h-36 rounded-full blur-xl opacity-75"
            style={{
              background:
                scene === 'sunny'
                  ? 'radial-gradient(circle, #fef9c3 0%, #fde047 40%, transparent 72%)'
                  : 'radial-gradient(circle, #ffedd5 0%, #fb923c 44%, transparent 74%)',
            }}
          />
          <div
            className="absolute inset-5 sm:inset-7 rounded-full"
            style={{
              background:
                scene === 'sunny'
                  ? 'radial-gradient(circle, #ffffff 0%, #fef08a 65%, #facc15 100%)'
                  : 'radial-gradient(circle, #fff7ed 0%, #fdba74 58%, #f97316 100%)',
              boxShadow:
                scene === 'sunny'
                  ? '0 0 36px rgba(254, 240, 138, 0.85)'
                  : '0 0 42px rgba(251, 146, 60, 0.85)',
            }}
          />
        </div>
      )}

      {/* Crescent Moon (night / starry) */}
      {palette.showMoon && (
        <div className="absolute top-[13%] left-[64%] sm:left-[63%] opacity-90 drop-shadow-[0_0_20px_rgba(224,231,255,0.65)]">
          <svg width="46" height="46" viewBox="0 0 48 48">
            <path
              d="M32 7 A18 18 0 1 0 41 33 A14 14 0 1 1 32 7 Z"
              fill="#f1f5f9"
            />
          </svg>
        </div>
      )}

      {/* Drifting Volumetric Cloud Layers */}
      {palette.showClouds && (
        <div className="absolute inset-x-0 top-0 h-[56%] overflow-hidden" style={{ opacity: palette.cloudOpacity }}>
          <div
            className="cloud-drift-slow absolute top-[6%] left-[5%] w-[36%] h-20 rounded-full blur-2xl"
            style={{ backgroundColor: palette.cloudTint }}
          />
          <div
            className="cloud-drift-fast absolute top-[18%] left-[44%] w-[42%] h-24 rounded-full blur-3xl"
            style={{ backgroundColor: palette.cloudTint }}
          />
          <div
            className="cloud-drift-slow absolute top-[12%] right-[4%] w-[30%] h-16 rounded-full blur-2xl"
            style={{ backgroundColor: palette.cloudTint }}
          />
          <div
            className="cloud-drift-fast absolute top-[32%] left-[18%] w-[48%] h-20 rounded-full blur-3xl"
            style={{ backgroundColor: palette.cloudTint }}
          />
        </div>
      )}

      {/* Wind Gust Ribbons (wind / storm) */}
      {palette.showWind && (
        <div className="absolute inset-0 overflow-hidden">
          {windStreaks.map((w, idx) => (
            <span
              key={idx}
              className="wind-gust absolute -left-[220px] h-[2px] rounded-full bg-gradient-to-r from-transparent via-teal-100/60 to-transparent"
              style={{
                top: w.top,
                width: w.width,
                animationDelay: w.delay,
                animationDuration: w.duration,
              }}
            />
          ))}
        </div>
      )}

      {/* Falling Rain Streaks (rain / storm) */}
      {palette.showRain && (
        <div className="absolute inset-0 overflow-hidden">
          {raindrops.map((r, idx) => (
            <span
              key={idx}
              className="rain-fall absolute -top-10 w-[1.5px] rounded-full bg-gradient-to-b from-transparent via-sky-200/80 to-white/95"
              style={{
                left: r.left,
                height: r.height,
                opacity: r.opacity,
                animationDelay: r.delay,
                animationDuration: `${(parseFloat(r.duration) * speedFactor).toFixed(2)}s`,
              }}
            />
          ))}
        </div>
      )}

      {/* Gently Drifting Multi-depth Snowflakes */}
      {palette.showSnow && (
        <div className="absolute inset-0 overflow-hidden">
          {snowflakes.map((sf, idx) => (
            <span
              key={idx}
              className="snow-fall absolute -top-4 rounded-full bg-white blur-[0.4px]"
              style={{
                left: sf.left,
                width: sf.size,
                height: sf.size,
                opacity: sf.opacity,
                animationDelay: sf.delay,
                animationDuration: sf.duration,
              }}
            />
          ))}
        </div>
      )}

      {/* Subtle Lightning Flash (storm) */}
      {palette.showLightning && (
        <div className="storm-flash absolute inset-0 bg-indigo-100/70 mix-blend-screen" />
      )}
    </div>
  );
};
