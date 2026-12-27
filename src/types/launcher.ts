export type DialMode = 'analog' | 'speed' | 'media' | 'trip';

export type RightDialMode = 'radio' | 'media';

export type NavAlertType = 'none' | 'left' | 'right' | 'stop' | 'traffic_light';

export type WeatherScene =
  | 'auto'
  | 'sunrise'
  | 'sunny'
  | 'sunset'
  | 'night'
  | 'starry'
  | 'cloudy'
  | 'rain'
  | 'wind'
  | 'snow'
  | 'storm';

export type ResolvedWeatherScene = Exclude<WeatherScene, 'auto'>;

export interface LiveWeatherInfo {
  tempC: number;
  windKmh: number;
  weatherCode: number;
  isDay: boolean;
  source: 'live' | 'fallback';
  labelEs: string;
  labelEn: string;
}

export interface NavAlertState {
  type: NavAlertType;
  distanceM: number;
  sourceApp: string;
  active: boolean;
}

export type WingId = 'radio' | 'navi' | 'music' | 'phone' | 'internet' | 'apps';

export type ActiveModal =
  | null
  | 'radio'
  | 'navi'
  | 'music'
  | 'phone'
  | 'internet'
  | 'apps'
  | 'obd'
  | 'settings'
  | 'apk';

export type LanguageCode = 'es' | 'en';

export interface ThemePreset {
  id: string;
  name: string;
  accent: string;
  accentSoft: string;
  accentGlow: string;
  ringStroke: string;
}

export interface WingSlotConfig {
  id: WingId;
  labelEs: string;
  labelEn: string;
  packageName: string;
  assignedAppId?: string;
  assignedAppName?: string;
  assignedPackageName?: string;
}

export interface CarAppItem {
  id: string;
  name: string;
  category: 'navi' | 'media' | 'comm' | 'vehicle' | 'utility';
  packageName: string;
  deepLink: string;
  color: string;
  iconKey: 'map' | 'music' | 'radio' | 'phone' | 'globe' | 'gauge' | 'video' | 'settings' | 'camera' | 'compass';
  pinned?: boolean;
}

export interface RadioStation {
  id: string;
  freq: number;
  name: string;
  genre: string;
  rds: string;
  baseHz: number;
}

export interface AudioTrack {
  id: string;
  title: string;
  artist: string;
  source: string;
  durationSec: number;
  bpm: number;
  rootHz: number;
}

export interface LiveMediaState {
  playing: boolean;
  title: string;
  artist: string;
  album?: string;
  sourceName: string;
  packageName?: string;
  isRadio?: boolean;
  durationText?: string;
  positionMs?: number;
  durationMs?: number;
  artBase64?: string;
  permissionGranted?: boolean;
}

export interface LauncherSettings {
  brandName: string;
  themeId: string;
  unit: 'km/h' | 'mph';
  language: LanguageCode;
  use24h: boolean;
  dimmerLevel: number; // 0 = bright, 1 = night, 2 = deep night
  weatherScene?: WeatherScene;
  apkAppName: string;
  apkPackageId: string;
  apkVersionName: string;
  apkVersionCode: number;
  apkGithubRepoSlug?: string;
}

export interface VehicleTelemetry {
  speedKmh: number;
  rpm: number;
  coolantTempC: number;
  batteryVolts: number;
  fuelPercent: number;
  tireFlPsi: number;
  tireFrPsi: number;
  tireRlPsi: number;
  tireRrPsi: number;
  headingDeg: number;
  tripKm: number;
  engineOk: boolean;
  tpmsOk: boolean;
}
