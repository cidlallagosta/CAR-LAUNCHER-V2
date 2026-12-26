import { LiveWeatherInfo, ResolvedWeatherScene, WeatherScene } from '../types/launcher';

export interface WeatherScenePalette {
  id: ResolvedWeatherScene;
  labelEs: string;
  labelEn: string;
  skyGradient: string;
  horizonGlow: string;
  flareCore: string;
  flareOuter: string;
  roadTop: string;
  roadMid: string;
  roadBottom: string;
  roadLine: string;
  railHighlight: string;
  ambientWave: string;
  isDarkSky: boolean;
  showStars: boolean;
  showMoon: boolean;
  showSun: boolean;
  sunPosY: string; // e.g. '44%'
  showClouds: boolean;
  cloudOpacity: number;
  cloudTint: string;
  showRain: boolean;
  showSnow: boolean;
  showWind: boolean;
  showLightning: boolean;
  showHeadlights: boolean;
  wetRoad: boolean;
  glassCore: string;
  glassEdge: string;
  glassStroke: string;
}

export const WEATHER_SCENE_ORDER: WeatherScene[] = [
  'auto',
  'sunrise',
  'sunny',
  'sunset',
  'night',
  'starry',
  'cloudy',
  'rain',
  'wind',
  'snow',
  'storm',
];

export const WEATHER_SCENE_LABELS: Record<WeatherScene, { es: string; en: string }> = {
  auto: { es: 'Auto', en: 'Auto' },
  sunrise: { es: 'Amanecer', en: 'Sunrise' },
  sunny: { es: 'Soleado', en: 'Sunny' },
  sunset: { es: 'Atardecer', en: 'Sunset' },
  night: { es: 'Noche', en: 'Night' },
  starry: { es: 'Estrellada', en: 'Starry' },
  cloudy: { es: 'Nublado', en: 'Cloudy' },
  rain: { es: 'Lluvia', en: 'Rain' },
  wind: { es: 'Viento', en: 'Wind' },
  snow: { es: 'Nieve', en: 'Snow' },
  storm: { es: 'Tormenta', en: 'Storm' },
};

export const WEATHER_PALETTES: Record<ResolvedWeatherScene, WeatherScenePalette> = {
  sunrise: {
    id: 'sunrise',
    labelEs: 'Amanecer',
    labelEn: 'Sunrise',
    skyGradient:
      'radial-gradient(ellipse 52% 40% at 58.6% 58%, rgba(254, 215, 170, 0.85) 0%, rgba(251, 146, 60, 0.56) 36%, rgba(190, 24, 93, 0.25) 68%, transparent 90%), linear-gradient(180deg, #171e42 0%, #3b2659 32%, #9a345a 54%, #ea8a47 68%, #262338 100%)',
    horizonGlow: 'rgba(251, 146, 60, 0.62)',
    flareCore: '#fff7ed',
    flareOuter: '#fb923c',
    roadTop: '#c27b5c',
    roadMid: '#3b3348',
    roadBottom: '#151420',
    roadLine: '#fed7aa',
    railHighlight: '#fde68a',
    ambientWave: '#fdba74',
    isDarkSky: false,
    showStars: false,
    showMoon: false,
    showSun: true,
    sunPosY: '48%',
    showClouds: true,
    cloudOpacity: 0.35,
    cloudTint: 'rgba(254, 215, 170, 0.45)',
    showRain: false,
    showSnow: false,
    showWind: false,
    showLightning: false,
    showHeadlights: false,
    wetRoad: false,
    glassCore: 'rgba(154, 52, 90, 0.34)',
    glassEdge: 'rgba(38, 35, 56, 0.56)',
    glassStroke: 'rgba(254, 215, 170, 0.58)',
  },
  sunny: {
    id: 'sunny',
    labelEs: 'Mediodía soleado',
    labelEn: 'Sunny Midday',
    skyGradient:
      'radial-gradient(ellipse 46% 36% at 58.6% 54%, rgba(254, 249, 195, 0.72) 0%, rgba(125, 211, 252, 0.58) 38%, rgba(14, 116, 144, 0.24) 70%, transparent 90%), linear-gradient(180deg, #0c4a6e 0%, #0369a1 32%, #0284c7 52%, #38bdf8 66%, #1e293b 86%, #0f172a 100%)',
    horizonGlow: 'rgba(56, 189, 248, 0.68)',
    flareCore: '#fefce8',
    flareOuter: '#7dd3fc',
    roadTop: '#60a5fa',
    roadMid: '#334155',
    roadBottom: '#0f172a',
    roadLine: '#f8fafc',
    railHighlight: '#e0f2fe',
    ambientWave: '#7dd3fc',
    isDarkSky: false,
    showStars: false,
    showMoon: false,
    showSun: true,
    sunPosY: '26%',
    showClouds: true,
    cloudOpacity: 0.28,
    cloudTint: 'rgba(255, 255, 255, 0.6)',
    showRain: false,
    showSnow: false,
    showWind: false,
    showLightning: false,
    showHeadlights: false,
    wetRoad: false,
    glassCore: 'rgba(3, 105, 161, 0.32)',
    glassEdge: 'rgba(12, 74, 110, 0.52)',
    glassStroke: 'rgba(224, 242, 254, 0.62)',
  },
  sunset: {
    id: 'sunset',
    labelEs: 'Atardecer',
    labelEn: 'Sunset',
    skyGradient:
      'radial-gradient(ellipse 56% 42% at 58.6% 58%, rgba(253, 186, 116, 0.88) 0%, rgba(239, 68, 68, 0.5) 38%, rgba(107, 33, 168, 0.34) 68%, transparent 92%), linear-gradient(180deg, #161438 0%, #3b1d5a 28%, #831843 50%, #c2410c 66%, #1f172a 86%, #0d0d1a 100%)',
    horizonGlow: 'rgba(249, 115, 22, 0.62)',
    flareCore: '#ffedd5',
    flareOuter: '#f97316',
    roadTop: '#b45309',
    roadMid: '#3b243f',
    roadBottom: '#130e1c',
    roadLine: '#fed7aa',
    railHighlight: '#fdba74',
    ambientWave: '#fb7185',
    isDarkSky: true,
    showStars: false,
    showMoon: false,
    showSun: true,
    sunPosY: '51%',
    showClouds: true,
    cloudOpacity: 0.4,
    cloudTint: 'rgba(251, 146, 60, 0.36)',
    showRain: false,
    showSnow: false,
    showWind: false,
    showLightning: false,
    showHeadlights: true,
    wetRoad: false,
    glassCore: 'rgba(131, 24, 67, 0.36)',
    glassEdge: 'rgba(31, 23, 42, 0.60)',
    glassStroke: 'rgba(253, 186, 116, 0.56)',
  },
  night: {
    id: 'night',
    labelEs: 'Noche',
    labelEn: 'Night',
    skyGradient:
      'radial-gradient(ellipse 34% 30% at 58.6% 58%, rgba(191, 219, 254, 0.72) 0%, rgba(59, 130, 246, 0.52) 32%, rgba(29, 78, 216, 0.28) 62%, transparent 86%), radial-gradient(ellipse 46% 36% at 72% 10%, rgba(45, 212, 191, 0.22) 0%, transparent 80%), radial-gradient(ellipse 52% 44% at 14% 72%, rgba(129, 140, 248, 0.28) 0%, transparent 82%), linear-gradient(180deg, #0b1426 0%, #101e3b 38%, #1a2d5a 58%, #222940 76%, #131929 100%)',
    horizonGlow: 'rgba(59, 130, 246, 0.55)',
    flareCore: '#ffffff',
    flareOuter: '#3b82f6',
    roadTop: '#60a5fa',
    roadMid: '#1e2b45',
    roadBottom: '#11182b',
    roadLine: '#f0f9ff',
    railHighlight: '#e2e8f0',
    ambientWave: '#93c5fd',
    isDarkSky: true,
    showStars: false,
    showMoon: true,
    showSun: false,
    sunPosY: '20%',
    showClouds: false,
    cloudOpacity: 0,
    cloudTint: 'rgba(148, 163, 184, 0.2)',
    showRain: false,
    showSnow: false,
    showWind: false,
    showLightning: false,
    showHeadlights: true,
    wetRoad: false,
    glassCore: 'rgba(30, 58, 138, 0.34)',
    glassEdge: 'rgba(15, 23, 42, 0.56)',
    glassStroke: 'rgba(191, 219, 254, 0.58)',
  },
  starry: {
    id: 'starry',
    labelEs: 'Noche estrellada',
    labelEn: 'Starry Night',
    skyGradient:
      'radial-gradient(ellipse 42% 32% at 58.6% 58%, rgba(165, 180, 252, 0.52) 0%, rgba(67, 56, 202, 0.34) 40%, rgba(15, 23, 42, 0.2) 72%, transparent 90%), radial-gradient(ellipse 60% 34% at 35% 18%, rgba(56, 189, 248, 0.14) 0%, transparent 72%), linear-gradient(180deg, #020617 0%, #090e26 42%, #131c42 66%, #0f172a 100%)',
    horizonGlow: 'rgba(99, 102, 241, 0.48)',
    flareCore: '#e0e7ff',
    flareOuter: '#6366f1',
    roadTop: '#4f46e5',
    roadMid: '#181e36',
    roadBottom: '#080b18',
    roadLine: '#e0e7ff',
    railHighlight: '#c7d2fe',
    ambientWave: '#818cf8',
    isDarkSky: true,
    showStars: true,
    showMoon: true,
    showSun: false,
    sunPosY: '18%',
    showClouds: false,
    cloudOpacity: 0,
    cloudTint: 'rgba(148, 163, 184, 0.1)',
    showRain: false,
    showSnow: false,
    showWind: false,
    showLightning: false,
    showHeadlights: true,
    wetRoad: false,
    glassCore: 'rgba(49, 46, 129, 0.32)',
    glassEdge: 'rgba(9, 14, 38, 0.58)',
    glassStroke: 'rgba(199, 210, 254, 0.56)',
  },
  cloudy: {
    id: 'cloudy',
    labelEs: 'Nublado',
    labelEn: 'Cloudy',
    skyGradient:
      'radial-gradient(ellipse 48% 36% at 58.6% 58%, rgba(203, 213, 225, 0.48) 0%, rgba(100, 116, 139, 0.38) 44%, transparent 82%), linear-gradient(180deg, #1e293b 0%, #334155 38%, #475569 60%, #1e293b 82%, #0f172a 100%)',
    horizonGlow: 'rgba(148, 163, 184, 0.48)',
    flareCore: '#f1f5f9',
    flareOuter: '#94a3b8',
    roadTop: '#64748b',
    roadMid: '#273244',
    roadBottom: '#0f172a',
    roadLine: '#e2e8f0',
    railHighlight: '#cbd5e1',
    ambientWave: '#cbd5e1',
    isDarkSky: true,
    showStars: false,
    showMoon: false,
    showSun: false,
    sunPosY: '28%',
    showClouds: true,
    cloudOpacity: 0.72,
    cloudTint: 'rgba(148, 163, 184, 0.36)',
    showRain: false,
    showSnow: false,
    showWind: false,
    showLightning: false,
    showHeadlights: false,
    wetRoad: false,
    glassCore: 'rgba(71, 85, 105, 0.36)',
    glassEdge: 'rgba(15, 23, 42, 0.56)',
    glassStroke: 'rgba(226, 232, 240, 0.52)',
  },
  rain: {
    id: 'rain',
    labelEs: 'Lluvia',
    labelEn: 'Rain',
    skyGradient:
      'radial-gradient(ellipse 44% 34% at 58.6% 58%, rgba(125, 211, 252, 0.42) 0%, rgba(30, 64, 175, 0.34) 44%, transparent 82%), linear-gradient(180deg, #0c1628 0%, #17253e 36%, #243854 60%, #162032 82%, #0b111d 100%)',
    horizonGlow: 'rgba(56, 189, 248, 0.44)',
    flareCore: '#e0f2fe',
    flareOuter: '#0284c7',
    roadTop: '#38bdf8',
    roadMid: '#182438',
    roadBottom: '#090e1a',
    roadLine: '#bae6fd',
    railHighlight: '#93c5fd',
    ambientWave: '#38bdf8',
    isDarkSky: true,
    showStars: false,
    showMoon: false,
    showSun: false,
    sunPosY: '30%',
    showClouds: true,
    cloudOpacity: 0.82,
    cloudTint: 'rgba(71, 85, 105, 0.55)',
    showRain: true,
    showSnow: false,
    showWind: false,
    showLightning: false,
    showHeadlights: true,
    wetRoad: true,
    glassCore: 'rgba(30, 64, 175, 0.28)',
    glassEdge: 'rgba(11, 17, 29, 0.56)',
    glassStroke: 'rgba(186, 230, 253, 0.54)',
  },
  wind: {
    id: 'wind',
    labelEs: 'Viento',
    labelEn: 'Windy',
    skyGradient:
      'radial-gradient(ellipse 50% 34% at 58.6% 56%, rgba(167, 243, 208, 0.4) 0%, rgba(20, 184, 166, 0.3) 42%, transparent 82%), linear-gradient(180deg, #0f2930 0%, #134e4a 34%, #1e4b5f 58%, #1e293b 84%, #0d161f 100%)',
    horizonGlow: 'rgba(45, 212, 191, 0.45)',
    flareCore: '#ccfbf1',
    flareOuter: '#14b8a6',
    roadTop: '#2dd4bf',
    roadMid: '#1f3342',
    roadBottom: '#0d151f',
    roadLine: '#ccfbf1',
    railHighlight: '#99f6e4',
    ambientWave: '#5eead4',
    isDarkSky: true,
    showStars: false,
    showMoon: false,
    showSun: false,
    sunPosY: '30%',
    showClouds: true,
    cloudOpacity: 0.48,
    cloudTint: 'rgba(153, 246, 228, 0.25)',
    showRain: false,
    showSnow: false,
    showWind: true,
    showLightning: false,
    showHeadlights: false,
    wetRoad: false,
    glassCore: 'rgba(19, 78, 74, 0.34)',
    glassEdge: 'rgba(13, 22, 31, 0.56)',
    glassStroke: 'rgba(153, 246, 228, 0.56)',
  },
  snow: {
    id: 'snow',
    labelEs: 'Nieve',
    labelEn: 'Snow',
    skyGradient:
      'radial-gradient(ellipse 52% 38% at 58.6% 56%, rgba(241, 245, 249, 0.72) 0%, rgba(186, 230, 253, 0.45) 42%, transparent 84%), linear-gradient(180deg, #1e2f4d 0%, #3b5378 36%, #647f9e 60%, #32435c 84%, #162235 100%)',
    horizonGlow: 'rgba(224, 242, 254, 0.62)',
    flareCore: '#ffffff',
    flareOuter: '#bae6fd',
    roadTop: '#e0f2fe',
    roadMid: '#475569',
    roadBottom: '#1e293b',
    roadLine: '#f8fafc',
    railHighlight: '#f1f5f9',
    ambientWave: '#e0f2fe',
    isDarkSky: true,
    showStars: false,
    showMoon: false,
    showSun: false,
    sunPosY: '28%',
    showClouds: true,
    cloudOpacity: 0.62,
    cloudTint: 'rgba(241, 245, 249, 0.42)',
    showRain: false,
    showSnow: true,
    showWind: false,
    showLightning: false,
    showHeadlights: true,
    wetRoad: true,
    glassCore: 'rgba(100, 127, 158, 0.32)',
    glassEdge: 'rgba(22, 34, 53, 0.54)',
    glassStroke: 'rgba(241, 245, 249, 0.64)',
  },
  storm: {
    id: 'storm',
    labelEs: 'Tormenta',
    labelEn: 'Storm',
    skyGradient:
      'radial-gradient(ellipse 42% 30% at 58.6% 56%, rgba(167, 139, 250, 0.4) 0%, rgba(49, 46, 129, 0.36) 44%, transparent 84%), linear-gradient(180deg, #070914 0%, #11162b 38%, #1e1b4b 62%, #0f172a 86%, #05070f 100%)',
    horizonGlow: 'rgba(139, 92, 246, 0.46)',
    flareCore: '#ede9fe',
    flareOuter: '#7c3aed',
    roadTop: '#6366f1',
    roadMid: '#15192e',
    roadBottom: '#070914',
    roadLine: '#ddd6fe',
    railHighlight: '#a5b4fc',
    ambientWave: '#a78bfa',
    isDarkSky: true,
    showStars: false,
    showMoon: false,
    showSun: false,
    sunPosY: '25%',
    showClouds: true,
    cloudOpacity: 0.92,
    cloudTint: 'rgba(51, 65, 85, 0.72)',
    showRain: true,
    showSnow: false,
    showWind: true,
    showLightning: true,
    showHeadlights: true,
    wetRoad: true,
    glassCore: 'rgba(49, 46, 129, 0.34)',
    glassEdge: 'rgba(7, 9, 20, 0.60)',
    glassStroke: 'rgba(196, 181, 253, 0.54)',
  },
};

export function resolveTimeOfDayScene(now: Date): ResolvedWeatherScene {
  const hour = now.getHours() + now.getMinutes() / 60;
  if (hour >= 6 && hour < 8.5) return 'sunrise';
  if (hour >= 8.5 && hour < 18) return 'sunny';
  if (hour >= 18 && hour < 20.5) return 'sunset';
  if (hour >= 20.5 && hour < 23) return 'night';
  return 'starry';
}

export function resolveWeatherScene(
  selected: WeatherScene | undefined,
  info: LiveWeatherInfo,
  now: Date
): ResolvedWeatherScene {
  if (selected && selected !== 'auto') return selected;

  const code = info.weatherCode;
  if (code >= 95) return 'storm';
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) return 'snow';
  if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82)) return 'rain';
  if (info.windKmh >= 32) return 'wind';
  if (code === 2 || code === 3 || code === 45 || code === 48) return 'cloudy';
  return resolveTimeOfDayScene(now);
}

export function describeWmoCode(code: number): { es: string; en: string } {
  if (code >= 95) return { es: 'Tormenta', en: 'Thunderstorm' };
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) return { es: 'Nieve', en: 'Snow' };
  if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82)) return { es: 'Lluvia', en: 'Rain' };
  if (code === 45 || code === 48) return { es: 'Niebla', en: 'Fog' };
  if (code === 3) return { es: 'Cubierto', en: 'Overcast' };
  if (code === 2) return { es: 'Nuboso', en: 'Partly cloudy' };
  if (code === 1) return { es: 'Poco nuboso', en: 'Mostly clear' };
  return { es: 'Despejado', en: 'Clear' };
}

export async function fetchOpenMeteoWeather(
  lat: number,
  lng: number
): Promise<LiveWeatherInfo | null> {
  try {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${encodeURIComponent(
      lat.toFixed(4)
    )}&longitude=${encodeURIComponent(
      lng.toFixed(4)
    )}&current=temperature_2m,is_day,weather_code,wind_speed_10m&timezone=auto`;
    const res = await fetch(url);
    if (!res.ok) return null;
    const data = await res.json();
    const cur = data?.current;
    if (!cur || typeof cur.temperature_2m !== 'number') return null;
    const code = typeof cur.weather_code === 'number' ? cur.weather_code : 0;
    const desc = describeWmoCode(code);
    return {
      tempC: Math.round(cur.temperature_2m),
      windKmh: typeof cur.wind_speed_10m === 'number' ? Math.round(cur.wind_speed_10m) : 0,
      weatherCode: code,
      isDay: cur.is_day === 1,
      source: 'live',
      labelEs: desc.es,
      labelEn: desc.en,
    };
  } catch {
    return null;
  }
}

export function getFallbackWeather(now: Date): LiveWeatherInfo {
  const tod = resolveTimeOfDayScene(now);
  const label = WEATHER_SCENE_LABELS[tod];
  const isDay = tod === 'sunrise' || tod === 'sunny' || tod === 'sunset';
  return {
    tempC: isDay ? 18 : 11,
    windKmh: 9,
    weatherCode: 0,
    isDay,
    source: 'fallback',
    labelEs: label.es,
    labelEn: label.en,
  };
}
