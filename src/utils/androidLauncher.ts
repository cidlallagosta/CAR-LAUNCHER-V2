import { CarAppItem } from '../types/launcher';

export interface NativeAppInfo {
  name: string;
  packageName: string;
  iconBase64?: string;
}

interface AndroidLauncherInterface {
  getInstalledApps?: () => string;
  launchApp?: (packageName: string) => boolean | void;
}

interface AndroidBridgeInterface {
  getInstalledAppsJson?: () => string;
  getInstalledApps?: () => string;
  launchApp?: (packageName: string) => boolean | void;
  saveWingBindingsJson?: (json: string) => void;
  getWingBindingsJson?: () => string;
}

function getLauncherBridge(): AndroidLauncherInterface | undefined {
  return (window as unknown as { AndroidLauncher?: AndroidLauncherInterface }).AndroidLauncher;
}

function getLegacyBridge(): AndroidBridgeInterface | undefined {
  return (window as unknown as { AndroidBridge?: AndroidBridgeInterface }).AndroidBridge;
}

export function hasNativeLauncherBridge(): boolean {
  const launcher = getLauncherBridge();
  const bridge = getLegacyBridge();
  return Boolean(
    launcher?.launchApp ||
      launcher?.getInstalledApps ||
      bridge?.launchApp ||
      bridge?.getInstalledAppsJson ||
      bridge?.getInstalledApps
  );
}

export function hasNativeLaunchMethod(): boolean {
  const launcher = getLauncherBridge();
  const bridge = getLegacyBridge();
  return Boolean(launcher?.launchApp || bridge?.launchApp);
}

export function normalizeIconDataUri(raw?: string): string | undefined {
  if (!raw || typeof raw !== 'string') return undefined;
  const trimmed = raw.trim();
  if (!trimmed) return undefined;
  if (trimmed.startsWith('data:image/')) return trimmed;
  // Treat bare Base64 payload as PNG data URI
  if (/^[A-Za-z0-9+/=\s]{32,}$/.test(trimmed)) {
    return `data:image/png;base64,${trimmed.replace(/\s+/g, '')}`;
  }
  return undefined;
}

export function parseNativeAppsJson(raw: string | undefined | null): NativeAppInfo[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    const seen = new Set<string>();
    const list: NativeAppInfo[] = [];
    for (const item of parsed) {
      if (!item || typeof item !== 'object') continue;
      const obj = item as { name?: unknown; packageName?: unknown; iconBase64?: unknown };
      const pkg = typeof obj.packageName === 'string' ? obj.packageName.trim() : '';
      if (!pkg) continue;
      const key = pkg.toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);
      const name =
        typeof obj.name === 'string' && obj.name.trim() ? obj.name.trim() : pkg;
      const iconBase64 = normalizeIconDataUri(
        typeof obj.iconBase64 === 'string' ? obj.iconBase64 : undefined
      );
      list.push({ name, packageName: pkg, iconBase64 });
    }
    return list.sort((a, b) => a.name.localeCompare(b.name));
  } catch {
    return [];
  }
}

/**
 * Reads all installed apps from window.AndroidLauncher.getInstalledApps()
 * (with fallback to window.AndroidBridge.getInstalledAppsJson()).
 * Returns { apps, isNative } so callers never confuse PC preview fallbacks
 * with real Android packages.
 */
export function getInstalledAppsFromNative(): {
  apps: NativeAppInfo[];
  isNative: boolean;
} {
  const launcher = getLauncherBridge();
  const bridge = getLegacyBridge();

  if (typeof launcher?.getInstalledApps === 'function') {
    try {
      const raw = launcher.getInstalledApps();
      return { apps: parseNativeAppsJson(raw), isNative: true };
    } catch {
      return { apps: [], isNative: true };
    }
  }

  if (typeof bridge?.getInstalledApps === 'function') {
    try {
      const raw = bridge.getInstalledApps();
      return { apps: parseNativeAppsJson(raw), isNative: true };
    } catch {
      return { apps: [], isNative: true };
    }
  }

  if (typeof bridge?.getInstalledAppsJson === 'function') {
    try {
      const raw = bridge.getInstalledAppsJson();
      return { apps: parseNativeAppsJson(raw), isNative: true };
    } catch {
      return { apps: [], isNative: true };
    }
  }

  return { apps: [], isNative: false };
}

/**
 * Checks whether a packageName is actually installed on the Android device.
 * Returns true in PC preview mode (no native bridge) or if the native bridge
 * returned an empty list so we do not falsely block launching.
 */
export function isPackageInstalled(
  packageName: string,
  installedApps: NativeAppInfo[],
  isNative: boolean
): boolean {
  if (!isNative || installedApps.length === 0) return true;
  const target = packageName.trim().toLowerCase();
  if (!target) return false;
  return installedApps.some((app) => app.packageName.trim().toLowerCase() === target);
}

/**
 * Launches a native installed Android app strictly via its packageName.
 * Never opens web URLs (https://...), window.open, or external store dialogs.
 * Returns:
 *   'launched'    -> native bridge accepted the launch
 *   'not_found'   -> native bridge explicitly returned false (not installed)
 *   'no_bridge'   -> running in PC browser preview without Android native bridge
 */
export function launchNativeApp(
  packageName: string
): 'launched' | 'not_found' | 'no_bridge' {
  const cleanPkg = packageName.trim();
  if (!cleanPkg) return 'not_found';

  const launcher = getLauncherBridge();
  if (typeof launcher?.launchApp === 'function') {
    try {
      const res = launcher.launchApp(cleanPkg);
      return res === false ? 'not_found' : 'launched';
    } catch {
      return 'not_found';
    }
  }

  const bridge = getLegacyBridge();
  if (typeof bridge?.launchApp === 'function') {
    try {
      const res = bridge.launchApp(cleanPkg);
      return res === false ? 'not_found' : 'launched';
    } catch {
      return 'not_found';
    }
  }

  return 'no_bridge';
}

export function guessAppIconKey(name: string, packageName: string): CarAppItem['iconKey'] {
  const low = `${name} ${packageName}`.toLowerCase();
  if (low.includes('radio') || low.includes('fm') || low.includes('tunein')) return 'radio';
  if (
    low.includes('map') ||
    low.includes('waze') ||
    low.includes('navi') ||
    low.includes('sygic') ||
    low.includes('magicearth') ||
    low.includes('earth')
  ) {
    return 'map';
  }
  if (
    low.includes('phone') ||
    low.includes('dial') ||
    low.includes('call') ||
    low.includes('voz') ||
    low.includes('telecom') ||
    low.includes('bt')
  ) {
    return 'phone';
  }
  if (
    low.includes('music') ||
    low.includes('spotify') ||
    low.includes('deezer') ||
    low.includes('audible') ||
    low.includes('poweramp') ||
    low.includes('audio') ||
    low.includes('vlc')
  ) {
    return 'music';
  }
  if (low.includes('youtube') || low.includes('video') || low.includes('plex') || low.includes('netflix')) {
    return 'video';
  }
  if (low.includes('chrome') || low.includes('browser') || low.includes('web') || low.includes('firefox') || low.includes('edge')) {
    return 'globe';
  }
  if (low.includes('cam') || low.includes('dvr')) return 'camera';
  if (low.includes('setting') || low.includes('ajuste') || low.includes('config')) return 'settings';
  return 'gauge';
}

export function guessAppAccentColor(name: string, packageName: string): string {
  const low = `${name} ${packageName}`.toLowerCase();
  if (low.includes('spotify')) return '#1DB954';
  if (low.includes('deezer')) return '#A238FF';
  if (low.includes('audible')) return '#F8991D';
  if (low.includes('youtube')) return '#EF4444';
  if (low.includes('maps') || low.includes('magicearth')) return '#22C55E';
  if (low.includes('waze')) return '#38BDF8';
  if (low.includes('radio') || low.includes('miradio')) return '#FF9F1C';
  if (low.includes('phone') || low.includes('dial') || low.includes('voz')) return '#10B981';
  if (low.includes('chrome') || low.includes('browser')) return '#60A5FA';
  if (low.includes('miat') || low.includes('torque')) return '#38BDF8';
  return '#FF9F1C';
}
