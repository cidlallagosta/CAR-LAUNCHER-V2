import JSZip from 'jszip';
import { LauncherSettings, ThemePreset, WingSlotConfig } from '../types/launcher';

function sanitizePackageId(pkg: string): string {
  const cleaned = pkg
    .toLowerCase()
    .replace(/[^a-z0-9._]/g, '')
    .replace(/\.{2,}/g, '.')
    .replace(/^\.+|\.+$/g, '');
  if (!cleaned.includes('.')) {
    return `com.carlauncher.${cleaned || 'app'}`;
  }
  return cleaned;
}

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function buildOfflineApkHtml(
  settings: LauncherSettings,
  theme: ThemePreset,
  wings: WingSlotConfig[]
): string {
  const isEs = settings.language === 'es';
  const isMph = settings.unit === 'mph';
  const unitFull = isMph
    ? isEs
      ? 'millas por hora'
      : 'miles per hour'
    : isEs
      ? 'kilómetros por hora'
      : 'kilometers per hour';
  const wingLabels = wings.map((w) => ({
    id: w.id,
    label: isEs ? w.labelEs : w.labelEn,
    pkg: w.packageName,
  }));

  return `<!DOCTYPE html>
<html lang="${settings.language}">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width,initial-scale=1.0,maximum-scale=1.0,user-scalable=no" />
<title>${escapeXml(settings.apkAppName)}</title>
<style>
  :root {
    --accent: ${theme.accent};
    --bg-a: #081120;
    --bg-b: #102140;
    --bg-c: #19315e;
    --bg-d: #1c2438;
    --fg: #f8fafc;
    --fg-muted: #cbd5e1;
    --panel: rgba(15,23,42,0.82);
    --panel-border: rgba(255,255,255,0.18);
    --dial-fill: rgba(38,49,69,0.56);
    --dial-core: rgba(50,64,90,0.62);
    --dial-ring: #e2e8f0;
    --btn-bg: rgba(15,23,42,0.86);
    --btn-fg: #f8fafc;
    --road: #1a243a;
    --road-line: #e2e8f0;
  }
  body.day {
    --bg-a: #dbeafe;
    --bg-b: #bfdbfe;
    --bg-c: #93c5fd;
    --bg-d: #cbd5e1;
    --fg: #0f172a;
    --fg-muted: #334155;
    --panel: rgba(255,255,255,0.92);
    --panel-border: rgba(15,23,42,0.22);
    --dial-fill: rgba(248,250,252,0.72);
    --dial-core: rgba(226,232,240,0.78);
    --dial-ring: #0f172a;
    --btn-bg: rgba(255,255,255,0.94);
    --btn-fg: #0f172a;
    --road: #475569;
    --road-line: #ffffff;
  }
  * { box-sizing: border-box; margin: 0; padding: 0; user-select: none; -webkit-tap-highlight-color: transparent; }
  html, body { width: 100%; height: 100%; overflow: hidden; background: var(--bg-a); color: var(--fg); font-family: system-ui, -apple-system, sans-serif; }
  .hud {
    position: relative; width: 100%; height: 100%; display: flex; flex-direction: column; justify-content: space-between;
    background: linear-gradient(180deg, var(--bg-a) 0%, var(--bg-b) 38%, var(--bg-c) 62%, var(--bg-d) 100%);
  }
  .top {
    display: flex; justify-content: space-between; align-items: center; padding: 8px 16px;
    font-size: 14px; font-weight: 700; z-index: 10; color: var(--fg);
  }
  .top-group { display: flex; gap: 8px; align-items: center; flex-wrap: nowrap; }
  .top-btn {
    min-height: 40px; padding: 0 12px; background: var(--btn-bg); border: 1px solid var(--panel-border);
    border-radius: 10px; color: var(--btn-fg); font-size: 12px; font-weight: 700; cursor: pointer; white-space: nowrap;
  }
  .compass-pill {
    min-height: 40px; padding: 0 12px; display: inline-flex; align-items: center; gap: 6px;
    background: var(--panel); border: 1px solid var(--panel-border); border-radius: 10px; font-size: 13px; font-weight: 700;
  }
  .compass-arrow { display: inline-block; color: var(--accent); font-size: 14px; transition: transform 0.2s linear; }
  .stage {
    position: relative; flex: 1; display: grid; grid-template-columns: 1fr minmax(210px, 260px) 1fr;
    align-items: center; gap: 10px; padding: 0 12px 6px; min-height: 0;
  }
  .road { position: absolute; left: 0; right: 0; bottom: 0; height: 56%; width: 100%; pointer-events: none; }
  @keyframes roadScroll { from { stroke-dashoffset: 0; } to { stroke-dashoffset: -44; } }
  .road-dash { animation: roadScroll 0.85s linear infinite; animation-play-state: paused; }
  body.nav-moving .road-dash, body.nav-moving .car-bob { animation-play-state: running; }
  body.sleeping .road-dash, body.sleeping .car-bob { animation-play-state: paused !important; }
  @keyframes carBob { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-2.5px); } }
  .car-bob { animation: carBob 1.2s ease-in-out infinite; animation-play-state: paused; }
  .sphere { position: relative; width: min(29vw, 52vh, 300px); aspect-ratio: 1; margin: 0 auto; z-index: 5; }
  .sphere svg { width: 100%; height: 100%; filter: drop-shadow(0 12px 26px rgba(0,0,0,0.55)); }
  .center { display: flex; flex-direction: column; align-items: center; justify-content: space-between; height: 100%; padding: 4px 0; z-index: 5; min-height: 0; }
  .clock { font-size: clamp(44px, 7vh, 58px); font-weight: 300; line-height: 1; letter-spacing: 4px; color: var(--fg); }
  .date { font-size: 13px; color: var(--fg-muted); margin-top: 4px; text-align: center; letter-spacing: 0.8px; font-weight: 600; }
  .speed-hero {
    display: flex; align-items: baseline; justify-content: center; gap: 6px; margin-top: 6px;
    padding: 4px 16px; border-radius: 14px; background: var(--panel); border: 1px solid var(--panel-border);
  }
  .speed-hero-val { font-size: clamp(32px, 5.5vh, 46px); font-weight: 700; line-height: 1; color: var(--fg); font-variant-numeric: tabular-nums; }
  .speed-hero-unit { font-size: 12px; font-weight: 800; color: var(--accent); letter-spacing: 1px; }
  .gps-status { font-size: 11px; color: var(--fg-muted); font-weight: 600; margin-top: 2px; }
  .alert-box {
    min-height: 36px; padding: 4px 12px; display: none; align-items: center; justify-content: center;
    gap: 6px; border-radius: 12px; font-size: 13px; font-weight: 800; color: #ffffff;
    box-shadow: 0 8px 20px rgba(0,0,0,0.38); border: 2px solid rgba(255,255,255,0.85);
    margin-bottom: 6px;
  }
  .alert-box.show { display: inline-flex; }
  .alert-box.turn { background: #0f766e; }
  .alert-box.stop { background: #dc2626; border-radius: 999px; letter-spacing: 0.8px; }
  .alert-box.light { background: #1e293b; border-color: #facc15; color: #fde047; }
  .mode-orb {
    position: absolute; bottom: -10px; right: -10px; width: 60px; height: 60px; border-radius: 50%;
    border: 2px solid rgba(255,255,255,0.72); background: radial-gradient(circle at 35% 30%, var(--dial-core), var(--dial-fill));
    color: var(--fg); font-size: 10px; font-weight: 800; letter-spacing: 0.5px; cursor: pointer;
    display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 1px;
    box-shadow: 0 10px 24px rgba(0,0,0,0.42); z-index: 8; backdrop-filter: blur(8px);
  }
  .mode-orb:active { transform: scale(0.94); }
  .right-mid {
    position: absolute; inset: 14% 15%; display: flex; flex-direction: column; align-items: center; justify-content: center;
    text-align: center; gap: 3px; overflow: hidden;
  }
  .m-source {
    display: inline-flex; align-items: center; gap: 5px; font-size: 10px; font-weight: 800;
    letter-spacing: 0.8px; text-transform: uppercase; color: var(--fg-muted); max-width: 100%;
    white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
  }
  .m-source-dot { width: 7px; height: 7px; border-radius: 50%; background: var(--accent); flex-shrink: 0; }
  .media-art-box {
    width: 64px; height: 64px; border-radius: 14px; overflow: hidden; border: 1.5px solid rgba(255,255,255,0.28);
    background: linear-gradient(135deg, #f59e0b, #ea580c 55%, #0f172a);
    display: flex; align-items: center; justify-content: center; box-shadow: 0 10px 22px rgba(0,0,0,0.5);
    margin: 2px 0; flex-shrink: 0;
  }
  .media-art { width: 100%; height: 100%; object-fit: cover; display: none; }
  .media-art.show { display: block; }
  .media-art-fallback { font-size: 26px; font-weight: 800; color: #fff; }
  .m-title { font-size: 16px; font-weight: 800; color: var(--fg); max-width: 100%; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .m-artist { font-size: 12px; font-weight: 600; color: var(--fg-muted); max-width: 100%; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .m-progress {
    width: 80%; max-width: 158px; height: 5px; border-radius: 999px; background: rgba(255,255,255,0.26);
    overflow: hidden; margin-top: 4px;
  }
  body.day .m-progress { background: rgba(15,23,42,0.2); }
  .m-progress-fill { height: 100%; width: 16%; background: #ffffff; border-radius: 999px; transition: width 0.3s linear; }
  body.day .m-progress-fill { background: #0f172a; }
  .m-controls { display: flex; align-items: center; justify-content: center; gap: 14px; margin-top: 5px; }
  .r-btn {
    width: 38px; height: 38px; border: none; border-radius: 50%; background: transparent;
    color: var(--fg); font-size: 18px; font-weight: 900; cursor: pointer;
    display: flex; align-items: center; justify-content: center;
  }
  .r-btn:active { transform: scale(0.9); background: rgba(255,255,255,0.16); }
  .r-play {
    width: 42px; height: 42px; border-radius: 50%; border: none; background: transparent;
    color: var(--fg); font-size: 23px; font-weight: 900; cursor: pointer;
    display: flex; align-items: center; justify-content: center;
  }
  .r-play:active { transform: scale(0.9); background: rgba(255,255,255,0.16); }
  .perm-chip {
    position: absolute; top: 5%; left: 50%; transform: translateX(-50%); display: none;
    padding: 3px 9px; border-radius: 8px; border: 1px solid var(--panel-border);
    background: var(--btn-bg); color: var(--btn-fg); font-size: 10px; font-weight: 700; cursor: pointer; white-space: nowrap;
    z-index: 9;
  }
  .perm-chip.show { display: inline-block; }
  .mcu-dock {
    display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 10px;
    padding: 8px 12px 10px; z-index: 10; background: var(--panel); border-top: 1px solid var(--panel-border);
  }
  .mcu-btn {
    min-height: 74px; min-width: 74px; padding: 8px 12px; border-radius: 16px;
    border: 2px solid var(--panel-border); background: var(--btn-bg); color: var(--btn-fg);
    display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 3px;
    font-size: 18px; font-weight: 800; cursor: pointer; transition: transform 0.1s;
  }
  .mcu-btn:active { transform: scale(0.96); }
  .mcu-btn.missing { opacity: 0.52; }
  .mcu-btn .mcu-sub { font-size: 12px; font-weight: 600; color: var(--fg-muted); max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .mcu-btn.primary { border-color: var(--accent); }
  .update-banner {
    display: none; position: fixed; top: 54px; left: 50%; transform: translateX(-50%); z-index: 40;
    align-items: center; gap: 10px; padding: 8px 14px; border-radius: 12px;
    background: var(--btn-bg); border: 2px solid var(--accent);
    box-shadow: 0 10px 28px rgba(0,0,0,0.45); font-size: 12px; font-weight: 700; color: var(--btn-fg);
  }
  .update-banner.visible { display: flex; }
  .update-btn {
    min-height: 40px; padding: 0 14px; border-radius: 8px; border: none; background: var(--accent);
    color: #090a0d; font-size: 12px; font-weight: 800; cursor: pointer;
  }
  .drawer { position: fixed; inset: 0; background: var(--bg-a); z-index: 30; display: none; flex-direction: column; padding: 18px; }
  .drawer.open { display: flex; }
  .app-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(140px, 1fr)); gap: 12px; overflow-y: auto; margin-top: 14px; }
  .app-tile {
    min-height: 56px; padding: 12px 10px; border-radius: 14px; background: var(--btn-bg);
    border: 1px solid var(--panel-border); color: var(--btn-fg); font-size: 13px; font-weight: 700; cursor: pointer;
  }
  @media (max-width: 1100px) {
    .stage { grid-template-columns: 1fr 230px 1fr; padding: 0 12px 6px; gap: 8px; }
    .sphere { width: min(27vw, 48vh, 250px); }
    .r-btn { width: 52px; height: 52px; }
    .mcu-dock { gap: 8px; padding: 6px 12px 8px; }
    .mcu-btn { font-size: 11px; }
  }
</style>
</head>
<body>
<div class="hud">
  <div class="top">
    <div class="top-group">
      <div class="compass-pill" title="Brújula">
        <span class="compass-arrow" id="compass-arrow">▲</span>
        <span id="compass-txt">0° N</span>
      </div>
      <span id="bat-badge">100%</span>
      <span id="status-clock">12:00</span>
    </div>
    <div class="top-group">
      <button class="top-btn" onclick="toggleDayNight()" id="theme-btn">${isEs ? 'Día / Noche' : 'Day / Night'}</button>
      <button class="top-btn" onclick="checkUpdateNow()">${isEs ? 'Buscar act.' : 'Updates'}</button>
      <button class="top-btn" onclick="openApps()">Apps</button>
      <button class="top-btn" onclick="openSettings()">${isEs ? 'Ajustes' : 'Settings'}</button>
    </div>
  </div>
  <div id="update-banner" class="update-banner">
    <span id="update-text"></span>
    <button class="update-btn" onclick="installUpdate()">${isEs ? 'Descargar e instalar' : 'Download & install'}</button>
  </div>

  <div class="stage">
    <svg viewBox="0 0 1200 420" class="road" preserveAspectRatio="none">
      <polygon points="552,204 648,204 855,420 345,420" fill="var(--road)"/>
      <line x1="546" y1="204" x2="338" y2="420" stroke="var(--road-line)" stroke-width="4.5"/>
      <line x1="654" y1="204" x2="862" y2="420" stroke="var(--road-line)" stroke-width="4.5"/>
      <line class="road-dash" x1="600" y1="206" x2="600" y2="420" stroke="var(--road-line)" stroke-width="3.5" stroke-dasharray="22 22" opacity="0.72"/>
    </svg>

    <div class="sphere">
      <svg viewBox="0 0 360 360">
        <circle cx="180" cy="180" r="164" fill="none" stroke="var(--dial-ring)" opacity="0.55" stroke-width="2.4" stroke-dasharray="2 6.5"/>
        <circle cx="180" cy="180" r="150" fill="var(--dial-fill)" stroke="var(--dial-ring)" stroke-width="14"/>
        <circle id="speed-arc" cx="180" cy="180" r="128" fill="none" stroke="${theme.accent}" stroke-width="10" stroke-linecap="round" stroke-dasharray="0 804" transform="rotate(135 180 180)"/>
        <g id="needle" transform="rotate(-135 180 180)">
          <polygon points="180,38 186,102 174,102" fill="var(--fg)"/>
        </g>
        <circle cx="180" cy="180" r="82" fill="var(--dial-core)" stroke="var(--dial-ring)" stroke-width="5"/>
        <text id="speed-num" x="180" y="196" text-anchor="middle" fill="var(--fg)" font-size="82" font-weight="300">0</text>
        <text x="180" y="224" text-anchor="middle" fill="${theme.accent}" font-size="13" font-weight="800">${isMph ? 'MPH' : 'KM/H'}</text>
        <text x="180" y="294" text-anchor="middle" fill="var(--fg-muted)" font-size="13" font-weight="600">${unitFull}</text>
      </svg>
    </div>

    <div class="center">
      <div style="text-align:center">
        <div class="clock" id="clock-top">12:00</div>
        <div class="date" id="date-txt"></div>
        <div class="speed-hero">
          <span class="speed-hero-val" id="speed-hero">0</span>
          <span class="speed-hero-unit">${isMph ? 'MPH' : 'KM/H'}</span>
        </div>
        <div class="gps-status" id="gps-status">${isEs ? 'Esperando GPS…' : 'Waiting GPS…'}</div>
      </div>
      <div style="display:flex;flex-direction:column;align-items:center">
        <div class="alert-box" id="nav-alert"></div>
        <svg class="car-bob" width="136" height="76" viewBox="0 0 180 100">
          <ellipse cx="90" cy="86" rx="64" ry="9" fill="#020617" opacity="0.85"/>
          <ellipse cx="42" cy="84" rx="18" ry="4" fill="#ef4444" opacity="0.34"/>
          <ellipse cx="138" cy="84" rx="18" ry="4" fill="#ef4444" opacity="0.34"/>
          <rect x="24" y="63" width="18" height="21" rx="5" fill="#090a0e"/>
          <rect x="138" y="63" width="18" height="21" rx="5" fill="#090a0e"/>
          <path d="M51 15 Q90 9 129 15 L139 27 Q90 23 41 27 Z" fill="#334155" stroke="#cbd5e1" stroke-width="1.5"/>
          <path d="M43 26 Q90 21 137 26 L146 41 Q90 38 34 41 Z" fill="#0f172a" stroke="#94a3b8" stroke-width="1.6"/>
          <rect x="77" y="23" width="26" height="2.4" rx="1.2" fill="#ff3b30"/>
          <path d="M26 44 Q90 39 154 44 L159 68 Q155 78 140 78 L40 78 Q25 78 21 68 Z" fill="#334155" stroke="#94a3b8" stroke-width="1.8"/>
          <path d="M28 50 L58 53 L55 59 L27 56.5 Z" fill="#ff2d20"/>
          <path d="M152 50 L122 53 L125 59 L153 56.5 Z" fill="#ff2d20"/>
          <rect x="71" y="58.5" width="38" height="10.5" rx="2.2" fill="#0b0f19" stroke="#64748b" stroke-width="1"/>
          <rect x="74" y="60.5" width="32" height="6.5" rx="1" fill="#e2e8f0" opacity="0.88"/>
          <ellipse cx="52" cy="74.5" rx="6.5" ry="2.8" fill="#1e293b" stroke="#cbd5e1" stroke-width="1.2"/>
          <ellipse cx="128" cy="74.5" rx="6.5" ry="2.8" fill="#1e293b" stroke="#cbd5e1" stroke-width="1.2"/>
        </svg>
      </div>
    </div>

    <div class="sphere">
      <svg viewBox="0 0 360 360">
        <circle cx="180" cy="180" r="164" fill="none" stroke="var(--dial-ring)" opacity="0.55" stroke-width="2.4" stroke-dasharray="2 6.5"/>
        <circle cx="180" cy="180" r="150" fill="var(--dial-fill)" stroke="var(--dial-ring)" stroke-width="13"/>
        <circle cx="180" cy="180" r="114" fill="var(--dial-core)" stroke="var(--dial-ring)" stroke-width="4"/>
      </svg>
      <button class="perm-chip" id="media-perm-btn" onclick="openMediaPerm()">${isEs ? 'Activar info multimedia' : 'Enable media info'}</button>
      <div class="right-mid" id="right-info">
        <div class="m-source"><span class="m-source-dot" id="m-source-dot"></span><span id="m-source">${isEs ? 'Radio / Media' : 'Radio / Media'}</span></div>
        <div class="media-art-box" id="media-art-box">
          <img id="media-art" class="media-art" alt="" />
          <span id="media-art-fallback" class="media-art-fallback">♪</span>
        </div>
        <div class="m-title" id="m-title">${isEs ? 'Sin reproducción' : 'No media'}</div>
        <div class="m-artist" id="m-artist">${isEs ? 'Spotify · Deezer · Audible · USB · Radio' : 'Spotify · Deezer · Audible · USB · Radio'}</div>
        <div class="m-progress"><div class="m-progress-fill" id="m-progress-fill"></div></div>
        <div class="m-controls">
          <button class="r-btn" onclick="mediaPrev()" aria-label="Anterior">◀◀</button>
          <button class="r-play" onclick="mediaPlayPause()" id="m-play-btn" aria-label="Play/Pause">▶</button>
          <button class="r-btn" onclick="mediaNext()" aria-label="Siguiente">▶▶</button>
        </div>
      </div>
      <button class="mode-orb" onclick="launchMcu('miradio')" aria-label="Radio / Media">
        <span style="font-size:16px">◉</span>
        <span>FM</span>
      </button>
    </div>
  </div>

  <div class="mcu-dock" id="mcu-dock">
    <button class="mcu-btn primary" data-mcu="miradio" onclick="launchMcu('miradio')"><span>MI-RADIO</span><span class="mcu-sub">${isEs ? 'Radio App' : 'Radio App'}</span></button>
    <button class="mcu-btn" data-mcu="fm_native" onclick="launchMcu('fm_native')"><span>FM</span><span class="mcu-sub">${isEs ? 'FM Nativa' : 'Native FM'}</span></button>
    <button class="mcu-btn" data-mcu="phone_bt" onclick="launchMcu('phone_bt')"><span>BT / Tel</span><span class="mcu-sub">${isEs ? 'Manos libres' : 'Bluetooth'}</span></button>
    <button class="mcu-btn" data-mcu="nav_gps" onclick="launchMcu('nav_gps')"><span>GPS Nav</span><span class="mcu-sub">Maps/Waze</span></button>
    <button class="mcu-btn" data-mcu="car_settings" onclick="launchMcu('car_settings')"><span>${isEs ? 'Coche' : 'Car'}</span><span class="mcu-sub">${isEs ? 'Ajustes' : 'Settings'}</span></button>
  </div>
</div>

<div id="apps-drawer" class="drawer">
  <div style="display:flex;justify-content:space-between;align-items:center">
    <h2 style="font-size:20px;color:var(--accent)">${isEs ? 'Aplicaciones Instaladas' : 'Installed Apps'}</h2>
    <button class="app-tile" style="min-height:44px;padding:8px 16px" onclick="closeApps()">${isEs ? 'Cerrar' : 'Close'}</button>
  </div>
  <div id="app-grid" class="app-grid"></div>
</div>

<script>
const WINGS = ${JSON.stringify(wingLabels)};
const MAX_SPEED = ${isMph ? 140 : 220};
let tickHandle = null;

try {
  if(localStorage.getItem('car_launcher_day_mode') === '1') document.body.classList.add('day');
} catch(e){}

function toggleDayNight(){
  const isDay = document.body.classList.toggle('day');
  try { localStorage.setItem('car_launcher_day_mode', isDay ? '1' : '0'); } catch(e){}
}
function launch(pkg){ if(window.AndroidBridge&&window.AndroidBridge.launchApp) window.AndroidBridge.launchApp(pkg); }
function launchMcu(key){ if(window.AndroidBridge&&window.AndroidBridge.launchMcuShortcut) window.AndroidBridge.launchMcuShortcut(key); }
function openSettings(){ if(window.AndroidBridge&&window.AndroidBridge.openSystemSettings) window.AndroidBridge.openSystemSettings(); }
function openMediaPerm(){ if(window.AndroidBridge&&window.AndroidBridge.openNotificationListenerSettings) window.AndroidBridge.openNotificationListenerSettings(); }
function mediaPrev(){ if(window.AndroidBridge&&window.AndroidBridge.mediaPrev) window.AndroidBridge.mediaPrev(); }
function mediaNext(){ if(window.AndroidBridge&&window.AndroidBridge.mediaNext) window.AndroidBridge.mediaNext(); }
function mediaPlayPause(){ if(window.AndroidBridge&&window.AndroidBridge.mediaPlayPause) window.AndroidBridge.mediaPlayPause(); }
function checkUpdateNow(){ if(window.AndroidBridge&&window.AndroidBridge.checkForUpdate) window.AndroidBridge.checkForUpdate(); }
function installUpdate(){ if(window.AndroidBridge&&window.AndroidBridge.downloadAndInstallUpdate) window.AndroidBridge.downloadAndInstallUpdate(); }

function refreshMcuButtons(){
  if(!window.AndroidBridge||!window.AndroidBridge.getMcuShortcutsJson) return;
  try {
    const items = JSON.parse(window.AndroidBridge.getMcuShortcutsJson() || '[]');
    items.forEach(item => {
      const btn = document.querySelector('[data-mcu="' + item.key + '"]');
      if(!btn) return;
      btn.classList.toggle('missing', !item.available);
      const sub = btn.querySelector('.mcu-sub');
      if(sub && item.label) sub.textContent = item.label;
    });
  } catch(e){}
}

function openApps(){
  const d = document.getElementById('apps-drawer'), g = document.getElementById('app-grid');
  g.textContent = '';
  let list = [];
  try { if(window.AndroidBridge&&window.AndroidBridge.getInstalledAppsJson) list = JSON.parse(window.AndroidBridge.getInstalledAppsJson()); } catch(e){}
  if(!list.length) list = WINGS.map(w => ({name:w.label, packageName:w.pkg}));
  list.forEach(a => {
    const b = document.createElement('button');
    b.className = 'app-tile';
    b.textContent = a.name;
    b.onclick = () => { closeApps(); launch(a.packageName); };
    g.appendChild(b);
  });
  d.classList.add('open');
}
function closeApps(){ document.getElementById('apps-drawer').classList.remove('open'); }

function updateHud(){
  const d = new Date();
  const hh = String(d.getHours()).padStart(2,'0'), mm = String(d.getMinutes()).padStart(2,'0');
  document.getElementById('clock-top').textContent = hh + ':' + mm;
  document.getElementById('status-clock').textContent = hh + ':' + mm;
  document.getElementById('date-txt').textContent = d.toLocaleDateString('${settings.language}', {weekday:'long', day:'2-digit', month:'2-digit', year:'numeric'});

  if(!window.AndroidBridge) return;
  try {
    if(window.AndroidBridge.getSpeedKmh){
      const kmh = Number(window.AndroidBridge.getSpeedKmh()) || 0;
      const val = Math.max(0, ${isMph ? 'Math.round(kmh * 0.621371)' : 'Math.round(kmh)'});
      const ratio = Math.max(0, Math.min(1, val / MAX_SPEED));
      document.getElementById('speed-num').textContent = String(val);
      document.getElementById('speed-hero').textContent = String(val);
      document.getElementById('needle').setAttribute('transform', 'rotate(' + (-135 + ratio * 270) + ' 180 180)');
      document.getElementById('speed-arc').setAttribute('stroke-dasharray', (ratio * 603) + ' 804');
      document.getElementById('gps-status').textContent = kmh >= 0.5 ? 'GPS OK' : '0 ${isMph ? 'mph' : 'km/h'} · GPS';
    }
    if(window.AndroidBridge.getCompassJson){
      const c = JSON.parse(window.AndroidBridge.getCompassJson() || '{}');
      const deg = Math.round(Number(c.degrees) || 0);
      const card = String(c.cardinal || 'N');
      document.getElementById('compass-txt').textContent = deg + '° ' + card;
      document.getElementById('compass-arrow').style.transform = 'rotate(' + deg + 'deg)';
    }
    if(window.AndroidBridge.getBatteryLevel){
      document.getElementById('bat-badge').textContent = window.AndroidBridge.getBatteryLevel() + '%';
    }
    if(window.AndroidBridge.isNotificationAccessGranted){
      const granted = Boolean(window.AndroidBridge.isNotificationAccessGranted());
      document.getElementById('media-perm-btn').classList.toggle('show', !granted);
    }
    if(window.AndroidBridge.getMediaStateJson){
      const m = JSON.parse(window.AndroidBridge.getMediaStateJson() || '{}');
      const sourceEl = document.getElementById('m-source');
      const dotEl = document.getElementById('m-source-dot');
      const titleEl = document.getElementById('m-title');
      const artistEl = document.getElementById('m-artist');
      const progEl = document.getElementById('m-progress-fill');
      const playBtn = document.getElementById('m-play-btn');
      const artEl = document.getElementById('media-art');
      const artFallback = document.getElementById('media-art-fallback');
      const artBox = document.getElementById('media-art-box');
      const srcName = String(m.sourceName || m.appName || (m.isRadio ? 'Radio FM' : 'Multimedia'));
      const srcLow = srcName.toLowerCase();
      let dotColor = '#38bdf8';
      let bgGrad = 'linear-gradient(135deg,#0ea5e9,#1e3a8a 60%,#0f172a)';
      if(m.isRadio || srcLow.indexOf('radio') !== -1 || srcLow.indexOf('fm') !== -1){
        dotColor = '#fbbf24'; bgGrad = 'linear-gradient(135deg,#f59e0b,#ea580c 60%,#0f172a)';
      } else if(srcLow.indexOf('spotify') !== -1){
        dotColor = '#1db954'; bgGrad = 'linear-gradient(135deg,#1db954,#065f46 65%,#090a0d)';
      } else if(srcLow.indexOf('deezer') !== -1){
        dotColor = '#a855f7'; bgGrad = 'linear-gradient(135deg,#c026d3,#6d28d9 60%,#0f172a)';
      } else if(srcLow.indexOf('audible') !== -1){
        dotColor = '#f97316'; bgGrad = 'linear-gradient(135deg,#fb923c,#9a3412 65%,#1c1917)';
      }
      sourceEl.textContent = srcName;
      dotEl.style.background = dotColor;
      artBox.style.background = bgGrad;
      if(m.title){
        titleEl.textContent = String(m.title);
        artistEl.textContent = String(m.artist || m.album || (m.isRadio ? '${isEs ? 'En directo' : 'Live'}' : srcName));
      } else {
        titleEl.textContent = ${isEs ? "'Sin reproducción'" : "'No media'"};
        artistEl.textContent = ${isEs ? "'Spotify · Deezer · Audible · USB · Radio'" : "'Spotify · Deezer · Audible · USB · Radio'"};
      }
      const posMs = Number(m.positionMs) || 0;
      const durMs = Number(m.durationMs) || 0;
      let pct = m.isRadio ? (m.playing ? 100 : 25) : (durMs > 0 ? Math.max(4, Math.min(100, Math.round((posMs / durMs) * 100))) : (m.playing ? 36 : 12));
      progEl.style.width = pct + '%';
      progEl.style.background = m.isRadio ? dotColor : '';
      playBtn.textContent = m.playing ? '❚❚' : '▶';
      if(m.artBase64 && String(m.artBase64).startsWith('data:image/')){
        if(artEl.getAttribute('src') !== m.artBase64) artEl.setAttribute('src', m.artBase64);
        artEl.classList.add('show');
        artFallback.style.display = 'none';
      } else {
        artEl.classList.remove('show');
        artFallback.style.display = 'inline';
        artFallback.textContent = m.isRadio ? 'FM' : '♪';
      }
    }
    if(window.AndroidBridge.getPendingUpdateJson){
      const upd = JSON.parse(window.AndroidBridge.getPendingUpdateJson() || '{}');
      const banner = document.getElementById('update-banner');
      const txt = document.getElementById('update-text');
      if(upd.available && upd.latestTag){
        txt.textContent = (${isEs ? "'Nueva versión disponible: '" : "'Update available: '"}) + String(upd.latestTag);
        banner.classList.add('visible');
      } else {
        banner.classList.remove('visible');
      }
    }
    if(window.AndroidBridge.getNavigationAlertJson){
      const nav = JSON.parse(window.AndroidBridge.getNavigationAlertJson() || '{}');
      const box = document.getElementById('nav-alert');
      const kmhNow = window.AndroidBridge.getSpeedKmh ? (Number(window.AndroidBridge.getSpeedKmh()) || 0) : 0;
      const isNavOpen = Boolean(nav.active || (nav.type && nav.type !== 'none') || nav.sourceApp);
      document.body.classList.toggle('nav-moving', kmhNow >= 0.5 || isNavOpen);
      box.className = 'alert-box';
      if(nav.type === 'left'){
        box.classList.add('show','turn');
        box.textContent = '↰ ' + (nav.distanceM ? nav.distanceM + ' m · ' : '') + '${isEs ? 'Izquierda' : 'Left'}';
      } else if(nav.type === 'right'){
        box.classList.add('show','turn');
        box.textContent = '↱ ' + (nav.distanceM ? nav.distanceM + ' m · ' : '') + '${isEs ? 'Derecha' : 'Right'}';
      } else if(nav.type === 'stop'){
        box.classList.add('show','stop');
        box.textContent = 'STOP' + (nav.distanceM ? ' · ' + nav.distanceM + ' m' : '');
      } else if(nav.type === 'traffic_light'){
        box.classList.add('show','light');
        box.textContent = '🚦 ' + (nav.distanceM ? nav.distanceM + ' m' : '${isEs ? 'Semáforo' : 'Signal'}');
      } else {
        box.textContent = '';
      }
    }
  } catch(e){}
}

function startPolling(){
  if(tickHandle) clearInterval(tickHandle);
  updateHud();
  refreshMcuButtons();
  tickHandle = setInterval(updateHud, 1000);
}
function stopPolling(){
  if(tickHandle){ clearInterval(tickHandle); tickHandle = null; }
}

window.addEventListener('acc-state', ev => {
  const awake = Boolean(ev && ev.detail && ev.detail.awake);
  document.body.classList.toggle('sleeping', !awake);
  if(awake) startPolling();
  else stopPolling();
});

startPolling();
</script>
</body>
</html>`;
}

export async function generateAndroidStudioZip(
  settings: LauncherSettings,
  theme: ThemePreset,
  wings: WingSlotConfig[]
): Promise<Blob> {
  const zip = new JSZip();
  const pkg = sanitizePackageId(settings.apkPackageId);
  const pkgPath = pkg.replace(/\./g, '/');
  const appName = settings.apkAppName.trim() || 'Car Launcher';
  const rawSlug = (settings.apkGithubRepoSlug || '').trim();
  const repoSlug = /^[A-Za-z0-9._-]+\/[A-Za-z0-9._-]+$/.test(rawSlug)
    ? rawSlug
    : 'cidlallagosta/Car-Launcher';

  zip.file(
    'settings.gradle.kts',
    `pluginManagement {
    repositories {
        google()
        mavenCentral()
        gradlePluginPortal()
    }
}
plugins {
    id("org.gradle.toolchains.foojay-resolver-convention") version "0.8.0"
}
dependencyResolutionManagement {
    repositoriesMode.set(RepositoriesMode.FAIL_ON_PROJECT_REPOS)
    repositories {
        google()
        mavenCentral()
    }
}
rootProject.name = "CarLauncher"
include(":app")
`
  );

  zip.file(
    'build.gradle.kts',
    `plugins {
    id("com.android.application") version "8.5.2" apply false
    id("org.jetbrains.kotlin.android") version "1.9.24" apply false
}
`
  );

  zip.file(
    'gradle.properties',
    `org.gradle.jvmargs=-Xmx2048m -Dfile.encoding=UTF-8
android.useAndroidX=true
kotlin.code.style=official
android.nonTransitiveRClass=true
`
  );

  zip.file(
    'gradle/wrapper/gradle-wrapper.properties',
    `distributionBase=GRADLE_USER_HOME
distributionPath=wrapper/dists
distributionUrl=https\\://services.gradle.org/distributions/gradle-8.7-bin.zip
networkTimeout=10000
validateDistributionUrl=true
zipStoreBase=GRADLE_USER_HOME
zipStorePath=wrapper/dists
`
  );

  zip.file(
    '.gitignore',
    `*.iml
.gradle
/local.properties
/.idea
.DS_Store
/build
/app/build
/captures
.externalNativeBuild
.cxx
`
  );

  zip.file(
    'local.properties.example',
    `# Copia este archivo como local.properties y completa tu token personal (NO subir a Git)
GITHUB_AUTO_FIX_TOKEN=
GITHUB_REPO_SLUG=${repoSlug}
`
  );

  zip.file(
    'app/build.gradle.kts',
    `import java.io.FileInputStream
import java.util.Properties

plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
}

val localProps = Properties().apply {
    val propsFile = rootProject.file("local.properties")
    if (propsFile.exists()) {
        FileInputStream(propsFile).use { load(it) }
    }
}

fun readConfigProp(key: String, defaultValue: String = ""): String {
    val fromEnv = System.getenv(key)?.trim().orEmpty()
    if (fromEnv.isNotEmpty()) return fromEnv
    val fromLocal = localProps.getProperty(key)?.trim().orEmpty()
    return if (fromLocal.isNotEmpty()) fromLocal else defaultValue
}

fun escapeBuildConfig(value: String): String =
    value.replace("\\\\", "\\\\\\\\").replace("\\"", "\\\\\\"")

val githubAutoFixToken = readConfigProp("GITHUB_AUTO_FIX_TOKEN", "")
val githubRepoSlug = readConfigProp("GITHUB_REPO_SLUG", "${repoSlug}")

val ciVersionCode = System.getenv("VERSION_CODE")?.trim()?.toIntOrNull()
    ?: System.getenv("GITHUB_RUN_NUMBER")?.trim()?.toIntOrNull()
val sharedDebugKeystore = rootProject.file("debug.keystore")

android {
    namespace = "${pkg}"
    compileSdk = 34

    defaultConfig {
        applicationId = "${pkg}"
        minSdk = 26
        targetSdk = 33
        versionCode = ciVersionCode ?: ${Math.max(1, settings.apkVersionCode)}
        versionName = "${settings.apkVersionName || '1.0.0'}"

        ndk {
            abiFilters += listOf("arm64-v8a")
        }

        buildConfigField("String", "GITHUB_AUTO_FIX_TOKEN", "\\"\${escapeBuildConfig(githubAutoFixToken)}\\"")
        buildConfigField("String", "GITHUB_REPO_SLUG", "\\"\${escapeBuildConfig(githubRepoSlug)}\\"")
    }

    if (sharedDebugKeystore.exists()) {
        signingConfigs {
            getByName("debug") {
                storeFile = sharedDebugKeystore
                storePassword = "android"
                keyAlias = "androiddebugkey"
                keyPassword = "android"
            }
        }
    }

    buildFeatures {
        buildConfig = true
    }

    buildTypes {
        debug {
            if (sharedDebugKeystore.exists()) {
                signingConfig = signingConfigs.getByName("debug")
            }
        }
        release {
            isMinifyEnabled = false
            proguardFiles(
                getDefaultProguardFile("proguard-android-optimize.txt"),
                "proguard-rules.pro"
            )
        }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
    kotlinOptions {
        jvmTarget = "17"
    }
}

dependencies {
    implementation("androidx.core:core-ktx:1.13.1")
    implementation("androidx.appcompat:appcompat:1.7.0")
    implementation("androidx.webkit:webkit:1.11.0")
    implementation("androidx.work:work-runtime-ktx:2.9.1")
}
`
  );

  zip.file(
    'app/proguard-rules.pro',
    `# Keep AndroidBridge JS interface methods
-keepclassmembers class * {
    @android.webkit.JavascriptInterface <methods>;
}
# Keep WorkManager Worker constructors
-keep class * extends androidx.work.ListenableWorker {
    public <init>(android.content.Context, androidx.work.WorkerParameters);
}
`
  );

  zip.file(
    'app/src/main/res/xml/file_paths.xml',
    `<?xml version="1.0" encoding="utf-8"?>
<paths xmlns:android="http://schemas.android.com/apk/res/android">
    <cache-path name="apk_updates" path="updates/" />
</paths>
`
  );

  zip.file(
    'app/src/main/AndroidManifest.xml',
    `<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android">

    <uses-permission android:name="android.permission.INTERNET" />
    <uses-permission android:name="android.permission.ACCESS_NETWORK_STATE" />
    <uses-permission android:name="android.permission.REQUEST_INSTALL_PACKAGES" />
    <uses-permission android:name="android.permission.ACCESS_FINE_LOCATION" />
    <uses-permission android:name="android.permission.ACCESS_COARSE_LOCATION" />
    <uses-permission android:name="android.permission.BLUETOOTH" />
    <uses-permission android:name="android.permission.BLUETOOTH_CONNECT" />
    <uses-permission android:name="android.permission.WAKE_LOCK" />
    <uses-permission android:name="android.permission.QUERY_ALL_PACKAGES" />

    <queries>
        <!-- XYAuto / Topway / FYT Head-Unit Hardware Apps -->
        <package android:name="com.xyauto.radio" />
        <package android:name="com.syu.radio" />
        <package android:name="com.tw.radio" />
        <package android:name="com.qf.radio" />
        <package android:name="com.xyauto.bt" />
        <package android:name="com.syu.bt" />
        <package android:name="com.tw.bt" />
        <package android:name="com.xyauto.carsetting" />
        <package android:name="com.syu.settings" />
        <!-- Navigation -->
        <package android:name="com.google.android.apps.maps" />
        <package android:name="com.waze" />
        <package android:name="com.sygic.aura" />
    </queries>

    <application
        android:name=".CarLauncherApp"
        android:allowBackup="true"
        android:icon="@mipmap/ic_launcher"
        android:label="@string/app_name"
        android:supportsRtl="true"
        android:theme="@style/Theme.CarLauncher">

        <activity
            android:name=".MainActivity"
            android:exported="true"
            android:launchMode="singleTask"
            android:stateNotNeeded="true"
            android:clearTaskOnLaunch="true"
            android:resumeWhilePausing="true"
            android:screenOrientation="sensorLandscape"
            android:configChanges="orientation|screenSize|keyboardHidden|smallestScreenSize|screenLayout">
            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.LAUNCHER" />
                <category android:name="android.intent.category.HOME" />
                <category android:name="android.intent.category.DEFAULT" />
            </intent-filter>
        </activity>

        <activity
            android:name=".SafeModeActivity"
            android:exported="false"
            android:process=":safemode"
            android:screenOrientation="sensorLandscape"
            android:theme="@style/Theme.CarLauncher" />

        <service
            android:name=".MediaNotificationListenerService"
            android:label="@string/app_name"
            android:exported="true"
            android:permission="android.permission.BIND_NOTIFICATION_LISTENER_SERVICE">
            <intent-filter>
                <action android:name="android.service.notification.NotificationListenerService" />
            </intent-filter>
        </service>

        <provider
            android:name="androidx.core.content.FileProvider"
            android:authorities="\${applicationId}.fileprovider"
            android:exported="false"
            android:grantUriPermissions="true">
            <meta-data
                android:name="android.support.FILE_PROVIDER_PATHS"
                android:resource="@xml/file_paths" />
        </provider>
    </application>
</manifest>
`
  );

  zip.file(
    `app/src/main/java/${pkgPath}/CarLauncherApp.kt`,
    `package ${pkg}

import android.app.Application

class CarLauncherApp : Application() {
    override fun onCreate() {
        super.onCreate()
        CrashReportManager.install(this)
    }
}
`
  );

  zip.file(
    `app/src/main/java/${pkgPath}/CrashReportManager.kt`,
    `package ${pkg}

import android.app.ActivityManager
import android.app.ApplicationExitInfo
import android.content.Context
import android.content.Intent
import android.os.Build
import android.os.Process
import androidx.work.Constraints
import androidx.work.Data
import androidx.work.ExistingWorkPolicy
import androidx.work.NetworkType
import androidx.work.OneTimeWorkRequestBuilder
import androidx.work.WorkManager
import java.io.PrintWriter
import java.io.StringWriter
import java.security.MessageDigest
import kotlin.system.exitProcess

object CrashReportManager {

    private const val PREFS_NAME = "car_launcher_crash_guard"
    private const val KEY_BOOT_CRASH_COUNT = "boot_crash_count"
    private const val KEY_LAST_ERROR_TITLE = "last_error_title"
    private const val KEY_LAST_STACK_TRACE = "last_stack_trace"
    private const val KEY_LAST_ERROR_HASH = "last_error_hash"
    private const val KEY_LAST_ERROR_SOURCE = "last_error_source"
    private const val KEY_REPORTED_HASHES = "reported_hashes"
    private const val KEY_LAST_EXIT_TS = "last_reported_exit_ts"
    private const val KEY_SAFE_MODE_ACTIVE = "safe_mode_active"

    private const val BOOT_CRASH_THRESHOLD = 2
    private const val MAX_STACK_TRACE_LEN = 12000

    private val SAFE_REPO_REGEX = Regex("^[A-Za-z0-9._-]+/[A-Za-z0-9._-]+$")

    @Volatile
    private var installed = false

    fun install(context: Context) {
        if (installed) return
        val appContext = context.applicationContext
        installed = true

        val isSafeModeProcess =
            Build.VERSION.SDK_INT >= Build.VERSION_CODES.P &&
                android.app.Application.getProcessName().endsWith(":safemode")

        val defaultHandler = Thread.getDefaultUncaughtExceptionHandler()
        Thread.setDefaultUncaughtExceptionHandler { thread, throwable ->
            try {
                handleUncaughtCrash(appContext, thread.name, throwable)
            } catch (_: Throwable) {
                // Avoid recursive crash handling
            } finally {
                if (defaultHandler != null && !shouldEnterSafeMode(appContext)) {
                    defaultHandler.uncaughtException(thread, throwable)
                } else {
                    Process.killProcess(Process.myPid())
                    exitProcess(1)
                }
            }
        }

        if (isSafeModeProcess) return

        // Detect repeated crashes on startup / boot loop
        val prefs = appContext.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
        val bootCount = prefs.getInt(KEY_BOOT_CRASH_COUNT, 0) + 1
        prefs.edit().putInt(KEY_BOOT_CRASH_COUNT, bootCount).apply()
        if (bootCount >= BOOT_CRASH_THRESHOLD) {
            prefs.edit().putBoolean(KEY_SAFE_MODE_ACTIVE, true).apply()
        }

        // Inspect abrupt process exits (Android 11+)
        inspectHistoricalProcessExits(appContext)
    }

    fun markHealthyLaunch(context: Context) {
        val prefs = context.applicationContext.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
        prefs.edit()
            .putInt(KEY_BOOT_CRASH_COUNT, 0)
            .putBoolean(KEY_SAFE_MODE_ACTIVE, false)
            .apply()
    }

    fun shouldEnterSafeMode(context: Context): Boolean {
        val prefs = context.applicationContext.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
        return prefs.getBoolean(KEY_SAFE_MODE_ACTIVE, false) ||
            prefs.getInt(KEY_BOOT_CRASH_COUNT, 0) >= BOOT_CRASH_THRESHOLD
    }

    fun clearSafeModeAndReset(context: Context) {
        val prefs = context.applicationContext.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
        prefs.edit()
            .putInt(KEY_BOOT_CRASH_COUNT, 0)
            .putBoolean(KEY_SAFE_MODE_ACTIVE, false)
            .apply()
    }

    fun getLastErrorTitle(context: Context): String {
        val prefs = context.applicationContext.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
        return prefs.getString(KEY_LAST_ERROR_TITLE, "Error sin detalles").orEmpty()
    }

    fun getLastStackTrace(context: Context): String {
        val prefs = context.applicationContext.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
        return prefs.getString(KEY_LAST_STACK_TRACE, "No hay traza de error guardada.").orEmpty()
    }

    fun getLastErrorHash(context: Context): String {
        val prefs = context.applicationContext.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
        return prefs.getString(KEY_LAST_ERROR_HASH, "").orEmpty()
    }

    fun isHashAlreadyReported(context: Context, hash: String): Boolean {
        if (hash.isBlank()) return false
        val prefs = context.applicationContext.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
        val reported = prefs.getStringSet(KEY_REPORTED_HASHES, emptySet()) ?: emptySet()
        return reported.contains(hash)
    }

    fun markHashReported(context: Context, hash: String) {
        if (hash.isBlank()) return
        val prefs = context.applicationContext.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
        val next = (prefs.getStringSet(KEY_REPORTED_HASHES, emptySet()) ?: emptySet()).toMutableSet()
        next.add(hash)
        // Keep set bounded
        val bounded = if (next.size > 40) next.toList().takeLast(40).toSet() else next
        prefs.edit().putStringSet(KEY_REPORTED_HASHES, bounded).apply()
    }

    fun isValidRepoSlug(slug: String): Boolean = SAFE_REPO_REGEX.matches(slug.trim())

    fun enqueueLastReportNow(context: Context, force: Boolean = false): Boolean {
        val appContext = context.applicationContext
        val prefs = appContext.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
        val hash = prefs.getString(KEY_LAST_ERROR_HASH, "").orEmpty()
        val title = prefs.getString(KEY_LAST_ERROR_TITLE, "").orEmpty()
        val trace = prefs.getString(KEY_LAST_STACK_TRACE, "").orEmpty()
        val source = prefs.getString(KEY_LAST_ERROR_SOURCE, "UncaughtException").orEmpty()
        if (hash.isBlank() || trace.isBlank()) return false
        if (!force && isHashAlreadyReported(appContext, hash)) return false

        scheduleUploadWorker(appContext, hash, title, trace, source)
        return true
    }

    private fun handleUncaughtCrash(context: Context, threadName: String, throwable: Throwable) {
        val sw = StringWriter()
        throwable.printStackTrace(PrintWriter(sw))
        val rawTrace = redactSecrets(sw.toString()).take(MAX_STACK_TRACE_LEN)
        val title = "\${throwable.javaClass.simpleName}: \${throwable.message ?: "crash"}"
            .replace(Regex("[\\\\r\\\\n]+"), " ")
            .take(110)
        val signature = "\${throwable.javaClass.name}|\${throwable.stackTrace.firstOrNull()?.toString().orEmpty()}"
        val hash = sha256(signature)

        val prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
        val nextCount = prefs.getInt(KEY_BOOT_CRASH_COUNT, 0) + 1
        prefs.edit()
            .putString(KEY_LAST_ERROR_TITLE, title)
            .putString(KEY_LAST_STACK_TRACE, "Thread: \$threadName\\n\$rawTrace")
            .putString(KEY_LAST_ERROR_HASH, hash)
            .putString(KEY_LAST_ERROR_SOURCE, "UncaughtException")
            .putInt(KEY_BOOT_CRASH_COUNT, nextCount)
            .putBoolean(KEY_SAFE_MODE_ACTIVE, nextCount >= BOOT_CRASH_THRESHOLD)
            .commit()

        if (!isHashAlreadyReported(context, hash)) {
            scheduleUploadWorker(context, hash, title, "Thread: \$threadName\\n\$rawTrace", "UncaughtException")
        }

        if (nextCount >= BOOT_CRASH_THRESHOLD) {
            val safeIntent = Intent(context, SafeModeActivity::class.java).apply {
                addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TASK)
            }
            runCatching { context.startActivity(safeIntent) }
        }
    }

    private fun inspectHistoricalProcessExits(context: Context) {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.R) return
        try {
            val am = context.getSystemService(Context.ACTIVITY_SERVICE) as ActivityManager
            val exits = am.getHistoricalProcessExitReasons(context.packageName, 0, 5)
            val prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
            val lastHandledTs = prefs.getLong(KEY_LAST_EXIT_TS, 0L)

            val abruptExit = exits.firstOrNull { info ->
                info.timestamp > lastHandledTs && (
                    info.reason == ApplicationExitInfo.REASON_CRASH ||
                        info.reason == ApplicationExitInfo.REASON_CRASH_NATIVE ||
                        info.reason == ApplicationExitInfo.REASON_ANR ||
                        info.reason == ApplicationExitInfo.REASON_UNKNOWN
                    )
            } ?: return

            val reasonLabel = when (abruptExit.reason) {
                ApplicationExitInfo.REASON_CRASH -> "REASON_CRASH"
                ApplicationExitInfo.REASON_CRASH_NATIVE -> "REASON_CRASH_NATIVE"
                ApplicationExitInfo.REASON_ANR -> "REASON_ANR"
                else -> "ABRUPT_PROCESS_EXIT (\${abruptExit.reason})"
            }

            val traceStream = runCatching {
                abruptExit.traceInputStream?.bufferedReader()?.use { it.readText() }
            }.getOrNull().orEmpty()

            val detail = buildString {
                append("Process: \${abruptExit.processName}\\n")
                append("Reason: \$reasonLabel\\n")
                append("Description: \${abruptExit.description ?: "N/A"}\\n")
                append("Status: \${abruptExit.status}\\n")
                append("Timestamp: \${abruptExit.timestamp}\\n")
                if (traceStream.isNotBlank()) {
                    append("\\n--- Trace ---\\n")
                    append(redactSecrets(traceStream).take(MAX_STACK_TRACE_LEN - 500))
                }
            }

            val title = "AbruptProcessExit: \$reasonLabel (\${abruptExit.description ?: abruptExit.processName})"
                .replace(Regex("[\\\\r\\\\n]+"), " ")
                .take(110)
            val hash = sha256("\$reasonLabel|\${abruptExit.description.orEmpty()}|exit")

            prefs.edit()
                .putLong(KEY_LAST_EXIT_TS, abruptExit.timestamp)
                .putString(KEY_LAST_ERROR_TITLE, title)
                .putString(KEY_LAST_STACK_TRACE, detail)
                .putString(KEY_LAST_ERROR_HASH, hash)
                .putString(KEY_LAST_ERROR_SOURCE, "AbruptProcessExit")
                .apply()

            if (!isHashAlreadyReported(context, hash)) {
                scheduleUploadWorker(context, hash, title, detail, "AbruptProcessExit")
            }
        } catch (_: Throwable) {
            // Historical exit inspection is best-effort
        }
    }

    private fun scheduleUploadWorker(
        context: Context,
        hash: String,
        title: String,
        stackTrace: String,
        source: String
    ) {
        val constraints = Constraints.Builder()
            .setRequiredNetworkType(NetworkType.CONNECTED)
            .build()

        // Keep WorkManager Data safely under 10KB limit
        val clippedTrace = stackTrace.take(7000)
        val inputData = Data.Builder()
            .putString(CrashReportWorker.KEY_ERROR_HASH, hash)
            .putString(CrashReportWorker.KEY_ERROR_TITLE, title)
            .putString(CrashReportWorker.KEY_STACK_TRACE, clippedTrace)
            .putString(CrashReportWorker.KEY_ERROR_SOURCE, source)
            .build()

        val request = OneTimeWorkRequestBuilder<CrashReportWorker>()
            .setConstraints(constraints)
            .setInputData(inputData)
            .build()

        WorkManager.getInstance(context).enqueueUniqueWork(
            "github_crash_report_\$hash",
            ExistingWorkPolicy.KEEP,
            request
        )
    }

    private fun redactSecrets(input: String): String {
        val token = BuildConfig.GITHUB_AUTO_FIX_TOKEN
        return if (token.isNotBlank() && token.length >= 6) {
            input.replace(token, "[REDACTED]")
        } else {
            input
        }
    }

    private fun sha256(value: String): String {
        val md = MessageDigest.getInstance("SHA-256")
        return md.digest(value.toByteArray(Charsets.UTF_8))
            .joinToString("") { "%02x".format(it) }
            .take(16)
    }
}
`
  );

  zip.file(
    `app/src/main/java/${pkgPath}/CrashReportWorker.kt`,
    `package ${pkg}

import android.content.Context
import android.os.Build
import androidx.work.Worker
import androidx.work.WorkerParameters
import org.json.JSONArray
import org.json.JSONObject
import java.io.OutputStreamWriter
import java.net.HttpURLConnection
import java.net.URL
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale
import java.util.TimeZone

class CrashReportWorker(
    appContext: Context,
    params: WorkerParameters
) : Worker(appContext, params) {

    companion object {
        const val KEY_ERROR_HASH = "error_hash"
        const val KEY_ERROR_TITLE = "error_title"
        const val KEY_STACK_TRACE = "stack_trace"
        const val KEY_ERROR_SOURCE = "error_source"
    }

    override fun doWork(): Result {
        val hash = inputData.getString(KEY_ERROR_HASH).orEmpty()
        val rawTitle = inputData.getString(KEY_ERROR_TITLE).orEmpty().ifBlank { "Error inesperado" }
        val stackTrace = inputData.getString(KEY_STACK_TRACE).orEmpty()
        val source = inputData.getString(KEY_ERROR_SOURCE).orEmpty().ifBlank { "UncaughtException" }

        if (hash.isNotBlank() && CrashReportManager.isHashAlreadyReported(applicationContext, hash)) {
            return Result.success()
        }

        val token = BuildConfig.GITHUB_AUTO_FIX_TOKEN.trim()
        val repoSlug = BuildConfig.GITHUB_REPO_SLUG.trim()
        if (token.isEmpty() || !CrashReportManager.isValidRepoSlug(repoSlug)) {
            // Missing token or invalid repo slug — avoid retrying endlessly
            return Result.failure()
        }

        val isoTime = SimpleDateFormat("yyyy-MM-dd'T'HH:mm:ss'Z'", Locale.US).apply {
            timeZone = TimeZone.getTimeZone("UTC")
        }.format(Date())

        val issueBody = buildString {
            append("### Informe automático de fallo (\$source)\\n\\n")
            append("- **Versión de la app:** \${BuildConfig.VERSION_NAME} (code \${BuildConfig.VERSION_CODE})\\n")
            append("- **Paquete:** \${BuildConfig.APPLICATION_ID}\\n")
            append("- **Dispositivo:** \${Build.MANUFACTURER} \${Build.MODEL} (Android \${Build.VERSION.RELEASE} / API \${Build.VERSION.SDK_INT})\\n")
            append("- **Fecha (UTC):** \$isoTime\\n")
            append("- **Huella (dedup):** \`\$hash\`\\n\\n")
            append("#### Stack Trace\\n")
            append("\`\`\`text\\n")
            append(stackTrace)
            append("\\n\`\`\`\\n")
        }

        val payload = JSONObject().apply {
            put("title", "[Auto-Fix] \$rawTitle (v\${BuildConfig.VERSION_NAME})".take(120))
            put("body", issueBody)
            put("labels", JSONArray().put("auto-fix"))
        }

        var conn: HttpURLConnection? = null
        return try {
            val url = URL("https://api.github.com/repos/\$repoSlug/issues")
            conn = (url.openConnection() as HttpURLConnection).apply {
                requestMethod = "POST"
                connectTimeout = 12_000
                readTimeout = 15_000
                doOutput = true
                setRequestProperty("Accept", "application/vnd.github+json")
                setRequestProperty("Authorization", "Bearer \$token")
                setRequestProperty("Content-Type", "application/json; charset=UTF-8")
                setRequestProperty("X-GitHub-Api-Version", "2022-11-28")
                setRequestProperty("User-Agent", "CarLauncher-AutoFix/\${BuildConfig.VERSION_NAME}")
            }

            OutputStreamWriter(conn.outputStream, Charsets.UTF_8).use { writer ->
                writer.write(payload.toString())
            }

            val code = conn.responseCode
            when (code) {
                in 200..299 -> {
                    CrashReportManager.markHashReported(applicationContext, hash)
                    Result.success()
                }
                in 500..599, 429 -> Result.retry()
                else -> Result.failure()
            }
        } catch (_: Exception) {
            Result.retry()
        } finally {
            conn?.disconnect()
        }
    }
}
`
  );

  zip.file(
    `app/src/main/java/${pkgPath}/GitHubUpdateManager.kt`,
    `package ${pkg}

import android.content.Context
import android.content.Intent
import android.net.Uri
import android.os.Build
import android.os.Handler
import android.os.Looper
import android.provider.Settings
import androidx.core.content.FileProvider
import org.json.JSONObject
import java.io.File
import java.io.FileOutputStream
import java.net.HttpURLConnection
import java.net.URL
import java.util.concurrent.Executors

data class UpdateCheckResult(
    val available: Boolean,
    val latestTag: String = "",
    val releaseName: String = "",
    val releaseNotes: String = "",
    val apkUrl: String = "",
    val apkName: String = "app-debug.apk",
    val error: String? = null
)

object GitHubUpdateManager {

    private val executor = Executors.newSingleThreadExecutor()
    private val mainHandler = Handler(Looper.getMainLooper())
    private val ALLOWED_HOSTS = setOf(
        "github.com",
        "api.github.com",
        "objects.githubusercontent.com",
        "release-assets.githubusercontent.com"
    )

    @Volatile
    private var latestResult: UpdateCheckResult = UpdateCheckResult(available = false)

    fun getCachedResultJson(): String {
        val r = latestResult
        return JSONObject().apply {
            put("available", r.available)
            put("latestTag", r.latestTag)
            put("releaseName", r.releaseName)
            put("apkName", r.apkName)
            put("currentVersion", BuildConfig.VERSION_NAME)
            put("error", r.error ?: "")
        }.toString()
    }

    fun getCachedResult(): UpdateCheckResult = latestResult

    fun checkLatestRelease(onResult: (UpdateCheckResult) -> Unit) {
        executor.execute {
            val result = checkLatestReleaseSync()
            latestResult = result
            mainHandler.post { onResult(result) }
        }
    }

    private fun checkLatestReleaseSync(): UpdateCheckResult {
        val repoSlug = BuildConfig.GITHUB_REPO_SLUG.trim()
        if (!CrashReportManager.isValidRepoSlug(repoSlug)) {
            return UpdateCheckResult(available = false, error = "Repositorio GitHub no válido")
        }

        var conn: HttpURLConnection? = null
        return try {
            val url = URL("https://api.github.com/repos/\$repoSlug/releases/latest")
            conn = (url.openConnection() as HttpURLConnection).apply {
                requestMethod = "GET"
                connectTimeout = 10_000
                readTimeout = 12_000
                setRequestProperty("Accept", "application/vnd.github+json")
                setRequestProperty("X-GitHub-Api-Version", "2022-11-28")
                setRequestProperty("User-Agent", "CarLauncher-Updater/\${BuildConfig.VERSION_NAME}")
                val token = BuildConfig.GITHUB_AUTO_FIX_TOKEN.trim()
                if (token.isNotEmpty()) {
                    setRequestProperty("Authorization", "Bearer \$token")
                }
            }

            if (conn.responseCode != HttpURLConnection.HTTP_OK) {
                return UpdateCheckResult(
                    available = false,
                    error = "HTTP \${conn.responseCode}"
                )
            }

            val body = conn.inputStream.bufferedReader(Charsets.UTF_8).use { it.readText() }
            val json = JSONObject(body)
            val tagName = json.optString("tag_name", "").trim()
            val releaseName = json.optString("name", tagName)
            val releaseNotes = json.optString("body", "").take(600)

            val assets = json.optJSONArray("assets")
            var apkUrl = ""
            var apkName = "app-debug.apk"
            if (assets != null) {
                // Prioritize exact app-debug.apk asset, fallback to any .apk asset
                for (i in 0 until assets.length()) {
                    val asset = assets.optJSONObject(i) ?: continue
                    val name = asset.optString("name", "")
                    val dlUrl = asset.optString("browser_download_url", "")
                    if (name.equals("app-debug.apk", ignoreCase = true) && isAllowedHttpsUrl(dlUrl)) {
                        apkUrl = dlUrl
                        apkName = name
                        break
                    }
                    if (apkUrl.isEmpty() && name.endsWith(".apk", ignoreCase = true) && isAllowedHttpsUrl(dlUrl)) {
                        apkUrl = dlUrl
                        apkName = name
                    }
                }
            }

            val isNewer = isVersionNewer(tagName, BuildConfig.VERSION_NAME)
            UpdateCheckResult(
                available = isNewer && apkUrl.isNotEmpty(),
                latestTag = tagName,
                releaseName = releaseName,
                releaseNotes = releaseNotes,
                apkUrl = apkUrl,
                apkName = apkName
            )
        } catch (e: Exception) {
            UpdateCheckResult(available = false, error = e.message ?: "Error de red")
        } finally {
            conn?.disconnect()
        }
    }

    fun downloadAndInstallApk(
        context: Context,
        apkUrl: String,
        onStatus: (String) -> Unit,
        onError: (String) -> Unit
    ) {
        if (!isAllowedHttpsUrl(apkUrl)) {
            mainHandler.post { onError("URL de descarga no permitida") }
            return
        }

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O && !context.packageManager.canRequestPackageInstalls()) {
            mainHandler.post {
                onStatus("Habilita 'Instalar apps desconocidas' para Car Launcher y vuelve a pulsar.")
                val permIntent = Intent(
                    Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES,
                    Uri.parse("package:\${context.packageName}")
                ).apply {
                    addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                }
                runCatching { context.startActivity(permIntent) }
            }
            return
        }

        executor.execute {
            val updatesDir = File(context.cacheDir, "updates").apply { mkdirs() }
            val outFile = File(updatesDir, "app-debug.apk")
            if (!outFile.canonicalPath.startsWith(updatesDir.canonicalPath + File.separator)) {
                mainHandler.post { onError("Ruta de descarga inválida") }
                return@execute
            }

            var currentUrl = apkUrl
            var redirects = 0
            var conn: HttpURLConnection? = null
            try {
                mainHandler.post { onStatus("Descargando app-debug.apk…") }

                while (redirects < 5) {
                    if (!isAllowedHttpsUrl(currentUrl)) {
                        mainHandler.post { onError("Redirección bloqueada") }
                        return@execute
                    }
                    conn?.disconnect()
                    conn = (URL(currentUrl).openConnection() as HttpURLConnection).apply {
                        instanceFollowRedirects = false
                        connectTimeout = 15_000
                        readTimeout = 30_000
                        setRequestProperty("User-Agent", "CarLauncher-Updater/\${BuildConfig.VERSION_NAME}")
                    }
                    val code = conn.responseCode
                    if (code in 301..308) {
                        val location = conn.getHeaderField("Location").orEmpty()
                        if (location.isBlank()) throw IllegalStateException("Redirección vacía")
                        currentUrl = location
                        redirects++
                        continue
                    }
                    if (code != HttpURLConnection.HTTP_OK) {
                        throw IllegalStateException("Error HTTP \$code")
                    }
                    break
                }

                if (redirects >= 5) {
                    throw IllegalStateException("Demasiadas redirecciones")
                }

                val activeConn = conn ?: throw IllegalStateException("Sin conexión")
                activeConn.inputStream.use { input ->
                    FileOutputStream(outFile).use { output ->
                        val buffer = ByteArray(8192)
                        var bytesRead: Int
                        while (input.read(buffer).also { bytesRead = it } != -1) {
                            output.write(buffer, 0, bytesRead)
                        }
                    }
                }

                if (!outFile.exists() || outFile.length() == 0L) {
                    throw IllegalStateException("El APK descargado está vacío")
                }

                mainHandler.post {
                    onStatus("Abriendo instalador de Android…")
                    val apkUri = FileProvider.getUriForFile(
                        context,
                        "\${context.packageName}.fileprovider",
                        outFile
                    )
                    val installIntent = Intent(Intent.ACTION_VIEW).apply {
                        setDataAndType(apkUri, "application/vnd.android.package-archive")
                        addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
                        addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                    }
                    context.startActivity(installIntent)
                }
            } catch (e: Exception) {
                mainHandler.post { onError(e.message ?: "Error al descargar APK") }
            } finally {
                conn?.disconnect()
            }
        }
    }

    private fun isAllowedHttpsUrl(raw: String): Boolean {
        return try {
            val uri = Uri.parse(raw)
            val host = uri.host?.lowercase().orEmpty()
            uri.scheme.equals("https", ignoreCase = true) && ALLOWED_HOSTS.contains(host)
        } catch (_: Exception) {
            false
        }
    }

    fun isVersionNewer(remoteTag: String, currentVersion: String): Boolean {
        val remoteParts = parseVersionParts(remoteTag)
        val currentParts = parseVersionParts(currentVersion)
        val maxLen = maxOf(remoteParts.size, currentParts.size)
        for (i in 0 until maxLen) {
            val r = remoteParts.getOrElse(i) { 0 }
            val c = currentParts.getOrElse(i) { 0 }
            if (r > c) return true
            if (r < c) return false
        }
        return false
    }

    private fun parseVersionParts(raw: String): List<Int> {
        val cleaned = raw.trim().removePrefix("v").removePrefix("V").substringBefore("-")
        return cleaned.split(".")
            .mapNotNull { it.filter { ch -> ch.isDigit() }.toIntOrNull() }
            .ifEmpty { listOf(0) }
    }
}
`
  );

  zip.file(
    `app/src/main/java/${pkgPath}/SafeModeActivity.kt`,
    `package ${pkg}

import android.content.ClipData
import android.content.ClipboardManager
import android.content.Context
import android.content.Intent
import android.graphics.Color
import android.graphics.Typeface
import android.os.Bundle
import android.provider.Settings
import android.view.Gravity
import android.widget.Button
import android.widget.LinearLayout
import android.widget.ScrollView
import android.widget.TextView
import android.widget.Toast
import androidx.appcompat.app.AppCompatActivity

class SafeModeActivity : AppCompatActivity() {

    private lateinit var statusView: TextView

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        val root = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setBackgroundColor(Color.parseColor("#0B101B"))
            setPadding(48, 36, 48, 36)
        }

        val title = TextView(this).apply {
            text = "Modo Seguro — Recuperación de Car Launcher"
            setTextColor(Color.WHITE)
            textSize = 22f
            setTypeface(null, Typeface.BOLD)
        }
        root.addView(title)

        val subtitle = TextView(this).apply {
            text = "Se detectaron fallos repetidos al iniciar (v\${BuildConfig.VERSION_NAME}). El informe técnico se programó automáticamente con WorkManager para enviarse a GitHub."
            setTextColor(Color.parseColor("#CBD5E1"))
            textSize = 13f
            setPadding(0, 12, 0, 16)
        }
        root.addView(subtitle)

        statusView = TextView(this).apply {
            text = "Último error: \${CrashReportManager.getLastErrorTitle(this@SafeModeActivity)}"
            setTextColor(Color.parseColor("#7DD3FC"))
            textSize = 12f
            setPadding(0, 0, 0, 12)
        }
        root.addView(statusView)

        val traceBox = ScrollView(this).apply {
            setBackgroundColor(Color.parseColor("#111827"))
            setPadding(20, 16, 20, 16)
            layoutParams = LinearLayout.LayoutParams(
                LinearLayout.LayoutParams.MATCH_PARENT,
                0,
                1f
            )
        }
        val traceText = TextView(this).apply {
            text = CrashReportManager.getLastStackTrace(this@SafeModeActivity)
            setTextColor(Color.parseColor("#E2E8F0"))
            textSize = 11f
            typeface = Typeface.MONOSPACE
        }
        traceBox.addView(traceText)
        root.addView(traceBox)

        val actions = LinearLayout(this).apply {
            orientation = LinearLayout.HORIZONTAL
            gravity = Gravity.CENTER_VERTICAL
            setPadding(0, 20, 0, 0)
        }

        fun makeBtn(label: String, bgHex: String, onClick: () -> Unit): Button {
            return Button(this).apply {
                text = label
                setTextColor(Color.WHITE)
                setBackgroundColor(Color.parseColor(bgHex))
                setPadding(24, 14, 24, 14)
                layoutParams = LinearLayout.LayoutParams(
                    0,
                    LinearLayout.LayoutParams.WRAP_CONTENT,
                    1f
                ).apply { setMargins(8, 0, 8, 0) }
                setOnClickListener { onClick() }
            }
        }

        actions.addView(makeBtn("Reintentar inicio", "#2563EB") {
            CrashReportManager.clearSafeModeAndReset(this)
            val intent = Intent(this, MainActivity::class.java).apply {
                addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TASK)
            }
            startActivity(intent)
            finish()
        })

        actions.addView(makeBtn("Enviar informe", "#0F766E") {
            val queued = CrashReportManager.enqueueLastReportNow(this, force = true)
            statusView.text = if (queued) {
                "Informe encolado en WorkManager (se enviará al haber conexión)."
            } else {
                "No hay ningún error pendiente registrado."
            }
        })

        actions.addView(makeBtn("Buscar actualización", "#4F46E5") {
            statusView.text = "Comprobando GitHub Releases…"
            GitHubUpdateManager.checkLatestRelease { res ->
                if (res.available) {
                    statusView.text = "Nueva versión \${res.latestTag} encontrada. Descargando…"
                    GitHubUpdateManager.downloadAndInstallApk(
                        this,
                        res.apkUrl,
                        onStatus = { msg -> statusView.text = msg },
                        onError = { err -> statusView.text = "Error: \$err" }
                    )
                } else {
                    statusView.text = res.error?.let { "Sin actualización (\$it)" }
                        ?: "Ya tienes la última versión instalada."
                }
            }
        })

        actions.addView(makeBtn("Copiar traza", "#334155") {
            val cm = getSystemService(Context.CLIPBOARD_SERVICE) as ClipboardManager
            cm.setPrimaryClip(
                ClipData.newPlainText("CarLauncher Error", CrashReportManager.getLastStackTrace(this))
            )
            Toast.makeText(this, "Error copiado", Toast.LENGTH_SHORT).show()
        })

        actions.addView(makeBtn("Ajustes Android", "#1E293B") {
            runCatching {
                startActivity(Intent(Settings.ACTION_SETTINGS).apply {
                    addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                })
            }
        })

        root.addView(actions)
        setContentView(root)
    }
}
`
  );

  zip.file(
    `app/src/main/java/${pkgPath}/McuShortcutManager.kt`,
    `package ${pkg}

import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.provider.Settings
import org.json.JSONArray
import org.json.JSONObject

/**
 * Smart MCU hardware shortcut resolver tailored for Unisoc SC9863A
 * XYAuto / Topway / FYT automotive head units.
 */
object McuShortcutManager {

    private val FM_NATIVE_PACKAGES = listOf(
        "com.xyauto.radio",
        "com.syu.radio",
        "com.tw.radio",
        "com.qf.radio"
    )

    private val BT_PHONE_PACKAGES = listOf(
        "com.xyauto.bt",
        "com.syu.bt",
        "com.tw.bt"
    )

    private val NAV_PACKAGES = listOf(
        "com.google.android.apps.maps",
        "com.waze",
        "com.sygic.aura"
    )

    private val CAR_SETTINGS_PACKAGES = listOf(
        "com.xyauto.carsetting",
        "com.syu.settings"
    )

    private val MIRADIO_PACKAGE_HINTS = listOf(
        "com.cidlallagosta.miradio",
        "com.miradio.app",
        "com.miradio"
    )

    private val VOICE_CALL_PACKAGE_HINTS = listOf(
        "com.cidlallagosta.llamadaporvoz",
        "com.llamadaporvoz"
    )

    data class ResolvedShortcut(
        val key: String,
        val label: String,
        val packageName: String?,
        val available: Boolean
    )

    fun resolveAll(context: Context): List<ResolvedShortcut> {
        val pm = context.packageManager
        val installed = queryLaunchableApps(pm)

        val miRadioPkg = findFirstInstalled(pm, MIRADIO_PACKAGE_HINTS)
            ?: findByLabel(installed, listOf("mi-radio", "miradio"))

        val fmNativePkg = findFirstInstalled(pm, FM_NATIVE_PACKAGES)

        val btPkg = findFirstInstalled(pm, BT_PHONE_PACKAGES)
            ?: findFirstInstalled(pm, VOICE_CALL_PACKAGE_HINTS)
            ?: findByLabel(installed, listOf("llamada-por-voz", "llamada por voz"))

        val navPkg = findFirstInstalled(pm, NAV_PACKAGES)

        val carSettingsPkg = findFirstInstalled(pm, CAR_SETTINGS_PACKAGES)

        return listOf(
            ResolvedShortcut(
                key = "miradio",
                label = miRadioPkg?.let { appLabel(pm, it, "MI-RADIO") } ?: "No instalada",
                packageName = miRadioPkg,
                available = miRadioPkg != null
            ),
            ResolvedShortcut(
                key = "fm_native",
                label = fmNativePkg?.let { appLabel(pm, it, "FM Nativa") } ?: "FM MCU",
                packageName = fmNativePkg,
                available = fmNativePkg != null
            ),
            ResolvedShortcut(
                key = "phone_bt",
                label = btPkg?.let { appLabel(pm, it, "BT / Tel") } ?: "BT / Tel",
                packageName = btPkg,
                available = btPkg != null
            ),
            ResolvedShortcut(
                key = "nav_gps",
                label = navPkg?.let { appLabel(pm, it, "GPS Nav") } ?: "Maps/Waze",
                packageName = navPkg,
                available = navPkg != null
            ),
            ResolvedShortcut(
                key = "car_settings",
                label = carSettingsPkg?.let { appLabel(pm, it, "Ajustes Coche") } ?: "Android",
                packageName = carSettingsPkg,
                available = true
            )
        )
    }

    fun getShortcutsJson(context: Context): String {
        val arr = JSONArray()
        for (item in resolveAll(context)) {
            arr.put(
                JSONObject().apply {
                    put("key", item.key)
                    put("label", item.label)
                    put("packageName", item.packageName ?: "")
                    put("available", item.available)
                }
            )
        }
        return arr.toString()
    }

    fun launch(context: Context, key: String): Boolean {
        val pm = context.packageManager
        val shortcut = resolveAll(context).firstOrNull { it.key == key } ?: return false

        val targetPkg = shortcut.packageName
        if (!targetPkg.isNullOrBlank()) {
            val intent = pm.getLaunchIntentForPackage(targetPkg)
            if (intent != null) {
                intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                return runCatching { context.startActivity(intent) }.isSuccess
            }
        }

        // Fallbacks when specific MCU app isn't installed
        return when (key) {
            "miradio" -> launch(context, "fm_native")
            "car_settings" -> runCatching {
                context.startActivity(Intent(Settings.ACTION_SETTINGS).apply {
                    addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                })
            }.isSuccess
            else -> false
        }
    }

    private fun queryLaunchableApps(pm: PackageManager): List<Pair<String, String>> {
        val mainIntent = Intent(Intent.ACTION_MAIN, null).apply {
            addCategory(Intent.CATEGORY_LAUNCHER)
        }
        return runCatching {
            pm.queryIntentActivities(mainIntent, 0).map { resolve ->
                val pkg = resolve.activityInfo.packageName
                val label = resolve.loadLabel(pm).toString()
                pkg to label
            }
        }.getOrDefault(emptyList())
    }

    private fun findFirstInstalled(pm: PackageManager, candidates: List<String>): String? {
        for (pkg in candidates) {
            if (pm.getLaunchIntentForPackage(pkg) != null) return pkg
        }
        return null
    }

    private fun findByLabel(
        installed: List<Pair<String, String>>,
        needles: List<String>
    ): String? {
        for ((pkg, label) in installed) {
            val lowLabel = label.lowercase()
            val lowPkg = pkg.lowercase()
            if (needles.any { lowLabel.contains(it) || lowPkg.contains(it.replace("-", "").replace(" ", "")) }) {
                return pkg
            }
        }
        return null
    }

    private fun appLabel(pm: PackageManager, pkg: String, fallback: String): String {
        return runCatching {
            val info = pm.getApplicationInfo(pkg, 0)
            pm.getApplicationLabel(info).toString().take(18)
        }.getOrDefault(fallback)
    }
}
`
  );

  zip.file(
    `app/src/main/java/${pkgPath}/MediaNotificationListenerService.kt`,
    `package ${pkg}

import android.content.ComponentName
import android.content.Context
import android.graphics.Bitmap
import android.media.AudioManager
import android.media.MediaMetadata
import android.media.session.MediaController
import android.media.session.MediaSessionManager
import android.media.session.PlaybackState
import android.provider.Settings
import android.service.notification.NotificationListenerService
import android.service.notification.StatusBarNotification
import android.util.Base64
import android.view.KeyEvent
import org.json.JSONObject
import java.io.ByteArrayOutputStream

/**
 * Universal media session reader & navigation alert listener.
 * Falls back to hardware media KeyEvents when notification access is not granted.
 */
class MediaNotificationListenerService : NotificationListenerService() {

    companion object {
        @Volatile
        private var navAlertType: String = "none"
        @Volatile
        private var navAlertDistanceM: Int = 0
        @Volatile
        private var navAlertSource: String = ""
        @Volatile
        private var navAlertTs: Long = 0L

        @Volatile
        private var fallbackMediaTitle: String = ""
        @Volatile
        private var fallbackMediaArtist: String = ""
        @Volatile
        private var fallbackMediaPkg: String = ""
        @Volatile
        private var fallbackMediaTs: Long = 0L

        private val NAV_PACKAGES = setOf(
            "com.google.android.apps.maps",
            "com.waze",
            "com.sygic.aura"
        )

        private val KNOWN_AUDIO_PACKAGES = listOf(
            "spotify",
            "deezer",
            "audible",
            "miradio",
            "radio",
            "tunein",
            "music",
            "poweramp",
            "vlc",
            "jetaudio",
            "usb"
        )

        private fun resolveFriendlySource(context: Context, pkg: String): Pair<String, Boolean> {
            val low = pkg.lowercase()
            return when {
                low.contains("miradio") -> "MI-RADIO" to true
                low.contains("xyauto.radio") || low.contains("syu.radio") ||
                    low.contains("tw.radio") || low.contains("qf.radio") ||
                    low.contains("fmradio") -> "Radio FM" to true
                low.contains("tunein") -> "TuneIn Radio" to true
                low.contains("spotify") -> "Spotify" to false
                low.contains("deezer") -> "Deezer" to false
                low.contains("audible") -> "Audible" to false
                low.contains("youtube.music") -> "YT Music" to false
                low.contains("usb") -> "USB Media" to false
                low.contains("radio") -> appLabel(context, pkg, "Radio") to true
                else -> appLabel(context, pkg, "Multimedia") to false
            }
        }

        private fun appLabel(context: Context, pkg: String, fallback: String): String {
            return runCatching {
                val pm = context.packageManager
                val info = pm.getApplicationInfo(pkg, 0)
                pm.getApplicationLabel(info).toString().take(20)
            }.getOrDefault(fallback)
        }

        fun isPermissionGranted(context: Context): Boolean {
            val enabled = Settings.Secure.getString(
                context.contentResolver,
                "enabled_notification_listeners"
            ).orEmpty()
            return enabled.contains(context.packageName)
        }

        fun getMediaStateJson(context: Context): String {
            val result = JSONObject()
            result.put("playing", false)
            result.put("title", "")
            result.put("artist", "")
            result.put("album", "")
            result.put("sourceName", "")
            result.put("isRadio", false)
            result.put("positionMs", 0L)
            result.put("durationMs", 0L)
            result.put("durationText", "")
            result.put("artBase64", "")
            result.put("permissionGranted", isPermissionGranted(context))

            val controller = getActiveController(context)
            if (controller != null) {
                val metadata = controller.metadata
                val playback = controller.playbackState
                val isPlaying = playback?.state == PlaybackState.STATE_PLAYING

                val title = metadata?.getString(MediaMetadata.METADATA_KEY_TITLE).orEmpty()
                val artist = metadata?.getString(MediaMetadata.METADATA_KEY_ARTIST)
                    ?: metadata?.getString(MediaMetadata.METADATA_KEY_ALBUM_ARTIST).orEmpty()
                val album = metadata?.getString(MediaMetadata.METADATA_KEY_ALBUM).orEmpty()
                val durationMs = metadata?.getLong(MediaMetadata.METADATA_KEY_DURATION) ?: 0L
                val positionMs = playback?.position ?: 0L
                val pkgName = controller.packageName.orEmpty()
                val (sourceName, isRadio) = resolveFriendlySource(context, pkgName)

                val artBmp = metadata?.getBitmap(MediaMetadata.METADATA_KEY_ALBUM_ART)
                    ?: metadata?.getBitmap(MediaMetadata.METADATA_KEY_ART)
                val artBase64 = encodeThumbnailBase64(artBmp)

                result.put("playing", isPlaying)
                result.put("title", title.take(80))
                result.put("artist", artist.take(60))
                result.put("album", album.take(60))
                result.put("sourceName", sourceName)
                result.put("isRadio", isRadio)
                result.put("positionMs", positionMs.coerceAtLeast(0L))
                result.put("durationMs", durationMs.coerceAtLeast(0L))
                result.put("packageName", pkgName)
                result.put("durationText", formatTimePair(positionMs, durationMs))
                result.put("artBase64", artBase64)
                return result.toString()
            }

            // Notification fallback for radio / USB head-unit apps without MediaSession
            val freshFallback = (System.currentTimeMillis() - fallbackMediaTs) < 60_000L
            if (freshFallback && fallbackMediaTitle.isNotBlank()) {
                val (sourceName, isRadio) = resolveFriendlySource(context, fallbackMediaPkg)
                result.put("playing", true)
                result.put("title", fallbackMediaTitle.take(80))
                result.put("artist", fallbackMediaArtist.take(60))
                result.put("sourceName", sourceName)
                result.put("isRadio", isRadio)
                result.put("packageName", fallbackMediaPkg)
            }
            return result.toString()
        }

        fun getLatestNavAlertJson(): String {
            val isFresh = (System.currentTimeMillis() - navAlertTs) < 25_000L
            return JSONObject().apply {
                put("type", if (isFresh) navAlertType else "none")
                put("distanceM", if (isFresh) navAlertDistanceM else 0)
                put("sourceApp", if (isFresh) navAlertSource else "")
            }.toString()
        }

        fun sendPlayPause(context: Context) {
            val controller = getActiveController(context)
            if (controller != null) {
                val state = controller.playbackState?.state
                if (state == PlaybackState.STATE_PLAYING) {
                    controller.transportControls.pause()
                } else {
                    controller.transportControls.play()
                }
                return
            }
            dispatchMediaKey(context, KeyEvent.KEYCODE_MEDIA_PLAY_PAUSE)
        }

        fun sendNext(context: Context) {
            val controller = getActiveController(context)
            if (controller != null) {
                controller.transportControls.skipToNext()
                return
            }
            dispatchMediaKey(context, KeyEvent.KEYCODE_MEDIA_NEXT)
        }

        fun sendPrev(context: Context) {
            val controller = getActiveController(context)
            if (controller != null) {
                controller.transportControls.skipToPrevious()
                return
            }
            dispatchMediaKey(context, KeyEvent.KEYCODE_MEDIA_PREVIOUS)
        }

        private fun getActiveController(context: Context): MediaController? {
            if (!isPermissionGranted(context)) return null
            return runCatching {
                val msm = context.getSystemService(Context.MEDIA_SESSION_SERVICE) as MediaSessionManager
                val component = ComponentName(context, MediaNotificationListenerService::class.java)
                val sessions = msm.getActiveSessions(component)
                sessions.firstOrNull { it.playbackState?.state == PlaybackState.STATE_PLAYING }
                    ?: sessions.firstOrNull()
            }.getOrNull()
        }

        private fun dispatchMediaKey(context: Context, keyCode: Int) {
            val am = context.getSystemService(Context.AUDIO_SERVICE) as AudioManager
            am.dispatchMediaKeyEvent(KeyEvent(KeyEvent.ACTION_DOWN, keyCode))
            am.dispatchMediaKeyEvent(KeyEvent(KeyEvent.ACTION_UP, keyCode))
        }

        private fun encodeThumbnailBase64(bitmap: Bitmap?): String {
            if (bitmap == null) return ""
            return runCatching {
                val scaled = Bitmap.createScaledBitmap(bitmap, 160, 160, true)
                val out = ByteArrayOutputStream()
                scaled.compress(Bitmap.CompressFormat.JPEG, 80, out)
                if (scaled != bitmap) scaled.recycle()
                "data:image/jpeg;base64," + Base64.encodeToString(out.toByteArray(), Base64.NO_WRAP)
            }.getOrDefault("")
        }

        private fun formatTimePair(posMs: Long, durMs: Long): String {
            if (durMs <= 0L) return ""
            return "\${formatMs(posMs.coerceAtLeast(0L))} / \${formatMs(durMs)}"
        }

        private fun formatMs(ms: Long): String {
            val totalSec = ms / 1000L
            val min = totalSec / 60L
            val sec = totalSec % 60L
            return "%d:%02d".format(min, sec)
        }
    }

    override fun onNotificationPosted(sbn: StatusBarNotification?) {
        val pkg = sbn?.packageName ?: return
        val extras = sbn.notification.extras ?: return
        val rawTitle = extras.getCharSequence("android.title")?.toString().orEmpty().trim()
        val rawText = extras.getCharSequence("android.text")?.toString().orEmpty().trim()

        if (NAV_PACKAGES.contains(pkg)) {
            val text = (rawTitle + " " + rawText).lowercase()
            val detected = when {
                text.contains("stop") || text.contains("alto") -> "stop"
                text.contains("semáforo") || text.contains("semaforo") || text.contains("traffic light") -> "traffic_light"
                text.contains("izquierda") || text.contains("left") -> "left"
                text.contains("derecha") || text.contains("right") -> "right"
                else -> return
            }
            val dist = Regex("(\\\\d+)\\\\s*m\\\\b").find(text)?.groupValues?.getOrNull(1)?.toIntOrNull() ?: 0
            navAlertType = detected
            navAlertDistanceM = dist
            navAlertSource = pkg
            navAlertTs = System.currentTimeMillis()
            return
        }

        val lowPkg = pkg.lowercase()
        val isAudioApp = KNOWN_AUDIO_PACKAGES.any { lowPkg.contains(it) } ||
            sbn.notification.category == android.app.Notification.CATEGORY_TRANSPORT
        if (isAudioApp && rawTitle.isNotBlank()) {
            fallbackMediaTitle = rawTitle
            fallbackMediaArtist = rawText
            fallbackMediaPkg = pkg
            fallbackMediaTs = System.currentTimeMillis()
        }
    }
}
`
  );

  zip.file(
    `app/src/main/java/${pkgPath}/MainActivity.kt`,
    `package ${pkg}

import android.Manifest
import android.annotation.SuppressLint
import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.content.IntentFilter
import android.content.pm.PackageManager
import android.graphics.Bitmap
import android.graphics.Canvas
import android.graphics.drawable.Drawable
import android.hardware.Sensor
import android.hardware.SensorEvent
import android.hardware.SensorEventListener
import android.hardware.SensorManager
import android.location.Location
import android.location.LocationListener
import android.location.LocationManager
import android.media.AudioManager
import android.net.Uri
import android.os.BatteryManager
import android.os.Build
import android.os.Bundle
import android.os.Handler
import android.os.Looper
import android.provider.Settings
import android.util.Base64
import android.view.WindowManager
import android.webkit.JavascriptInterface
import android.webkit.WebResourceRequest
import android.webkit.WebResourceResponse
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.Toast
import androidx.activity.OnBackPressedCallback
import androidx.appcompat.app.AlertDialog
import androidx.appcompat.app.AppCompatActivity
import androidx.core.app.ActivityCompat
import androidx.core.view.WindowCompat
import androidx.core.view.WindowInsetsCompat
import androidx.core.view.WindowInsetsControllerCompat
import androidx.webkit.WebViewAssetLoader
import java.io.ByteArrayOutputStream
import org.json.JSONArray
import org.json.JSONObject

class MainActivity : AppCompatActivity(), LocationListener, SensorEventListener {

    private lateinit var webView: WebView
    private var locationManager: LocationManager? = null
    private var sensorManager: SensorManager? = null
    private var accReceiverRegistered = false
    private var gpsActive = false
    private var isScreenAwake = true

    @Volatile
    private var currentSpeedKmh: Float = 0f
    @Volatile
    private var lastGpsSpeedTs: Long = 0L
    @Volatile
    private var currentHeadingDeg: Float = 0f

    private val accelValues = FloatArray(3)
    private val magValues = FloatArray(3)
    private val rotationMatrix = FloatArray(9)
    private val orientationAngles = FloatArray(3)
    private var hasAccel = false
    private var hasMag = false

    private val mainHandler = Handler(Looper.getMainLooper())
    private val healthyLaunchRunnable = Runnable {
        CrashReportManager.markHealthyLaunch(this)
    }

    /**
     * Deep Sleep ACC OFF / ACC ON power receiver.
     * Stops GPS/sensors/animations on SCREEN_OFF and resumes immediately on SCREEN_ON.
     */
    private val accPowerReceiver = object : BroadcastReceiver() {
        override fun onReceive(context: Context?, intent: Intent?) {
            when (intent?.action) {
                Intent.ACTION_SCREEN_OFF -> handleAccOff()
                Intent.ACTION_SCREEN_ON -> handleAccOn()
            }
        }
    }

    @SuppressLint("SetJavaScriptEnabled")
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        // If repeated startup crashes were detected, open recovery Safe Mode instead of looping
        if (CrashReportManager.shouldEnterSafeMode(this)) {
            startActivity(Intent(this, SafeModeActivity::class.java).apply {
                addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TASK)
            })
            finish()
            return
        }

        // Keep car head-unit display awake & immersive fullscreen
        window.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)
        applyImmersiveFullscreen()

        // Prevent hardware Back key from exiting the Home Launcher
        onBackPressedDispatcher.addCallback(this, object : OnBackPressedCallback(true) {
            override fun handleOnBackPressed() {
                if (::webView.isInitialized && webView.canGoBack()) {
                    webView.goBack()
                }
            }
        })

        locationManager = getSystemService(Context.LOCATION_SERVICE) as LocationManager
        sensorManager = getSystemService(Context.SENSOR_SERVICE) as SensorManager

        webView = WebView(this)
        setContentView(webView)

        val assetLoader = WebViewAssetLoader.Builder()
            .addPathHandler("/assets/", WebViewAssetLoader.AssetsPathHandler(this))
            .build()

        webView.settings.apply {
            javaScriptEnabled = true
            domStorageEnabled = true
            mediaPlaybackRequiresUserGesture = false
        }

        webView.webViewClient = object : WebViewClient() {
            override fun shouldInterceptRequest(
                view: WebView,
                request: WebResourceRequest
            ): WebResourceResponse? = assetLoader.shouldInterceptRequest(request.url)
        }

        webView.addJavascriptInterface(AndroidBridge(), "AndroidBridge")
        webView.addJavascriptInterface(AndroidLauncherBridge(), "AndroidLauncher")
        webView.loadUrl("https://appassets.androidplatform.net/assets/www/index.html")

        registerAccReceiver()
        startGpsAndCompass()

        // Mark startup as healthy once running stably for 10 seconds
        mainHandler.postDelayed(healthyLaunchRunnable, 10_000L)

        // Check GitHub Releases for a newer APK in the background
        checkForUpdates(interactive = false)
    }

    override fun onNewIntent(intent: Intent) {
        super.onNewIntent(intent)
        setIntent(intent)
        applyImmersiveFullscreen()
        notifyAccState(true)
    }

    override fun onResume() {
        super.onResume()
        applyImmersiveFullscreen()
        if (isScreenAwake) {
            if (::webView.isInitialized) {
                webView.resumeTimers()
                webView.onResume()
            }
            startGpsAndCompass()
        }
    }

    override fun onDestroy() {
        mainHandler.removeCallbacks(healthyLaunchRunnable)
        stopGpsAndCompass()
        unregisterAccReceiver()
        if (::webView.isInitialized) {
            webView.destroy()
        }
        super.onDestroy()
    }

    private fun applyImmersiveFullscreen() {
        WindowCompat.setDecorFitsSystemWindows(window, false)
        val controller = WindowInsetsControllerCompat(window, window.decorView)
        controller.hide(WindowInsetsCompat.Type.systemBars())
        controller.systemBarsBehavior =
            WindowInsetsControllerCompat.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE
    }

    private fun registerAccReceiver() {
        if (accReceiverRegistered) return
        val filter = IntentFilter().apply {
            addAction(Intent.ACTION_SCREEN_OFF)
            addAction(Intent.ACTION_SCREEN_ON)
        }
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            registerReceiver(accPowerReceiver, filter, Context.RECEIVER_NOT_EXPORTED)
        } else {
            registerReceiver(accPowerReceiver, filter)
        }
        accReceiverRegistered = true
    }

    private fun unregisterAccReceiver() {
        if (!accReceiverRegistered) return
        runCatching { unregisterReceiver(accPowerReceiver) }
        accReceiverRegistered = false
    }

    private fun handleAccOff() {
        isScreenAwake = false
        stopGpsAndCompass()
        currentSpeedKmh = 0f
        notifyAccState(false)
        if (::webView.isInitialized) {
            webView.onPause()
            webView.pauseTimers()
        }
    }

    private fun handleAccOn() {
        isScreenAwake = true
        if (::webView.isInitialized) {
            webView.resumeTimers()
            webView.onResume()
        }
        startGpsAndCompass()
        notifyAccState(true)
    }

    private fun notifyAccState(awake: Boolean) {
        if (!::webView.isInitialized) return
        webView.post {
            webView.evaluateJavascript(
                "window.dispatchEvent(new CustomEvent('acc-state',{detail:{awake:$awake}}));",
                null
            )
        }
    }

    private fun startGpsAndCompass() {
        startGpsSpeedListener()
        startCompassListener()
    }

    private fun stopGpsAndCompass() {
        if (gpsActive) {
            runCatching { locationManager?.removeUpdates(this) }
            gpsActive = false
        }
        runCatching { sensorManager?.unregisterListener(this) }
    }

    private fun startGpsSpeedListener() {
        if (gpsActive) return
        val hasFine = ActivityCompat.checkSelfPermission(
            this,
            Manifest.permission.ACCESS_FINE_LOCATION
        ) == PackageManager.PERMISSION_GRANTED
        val hasCoarse = ActivityCompat.checkSelfPermission(
            this,
            Manifest.permission.ACCESS_COARSE_LOCATION
        ) == PackageManager.PERMISSION_GRANTED

        if (!hasFine && !hasCoarse) {
            ActivityCompat.requestPermissions(
                this,
                arrayOf(
                    Manifest.permission.ACCESS_FINE_LOCATION,
                    Manifest.permission.ACCESS_COARSE_LOCATION
                ),
                101
            )
            return
        }

        val lm = locationManager ?: return
        runCatching {
            if (lm.isProviderEnabled(LocationManager.GPS_PROVIDER)) {
                lm.requestLocationUpdates(LocationManager.GPS_PROVIDER, 1000L, 0f, this)
                gpsActive = true
            }
        }
    }

    override fun onRequestPermissionsResult(
        requestCode: Int,
        permissions: Array<out String>,
        grantResults: IntArray
    ) {
        super.onRequestPermissionsResult(requestCode, permissions, grantResults)
        if (requestCode == 101 && grantResults.any { it == PackageManager.PERMISSION_GRANTED }) {
            startGpsSpeedListener()
        }
    }

    private fun startCompassListener() {
        val sm = sensorManager ?: return
        val rotSensor = sm.getDefaultSensor(Sensor.TYPE_ROTATION_VECTOR)
        if (rotSensor != null) {
            sm.registerListener(this, rotSensor, SensorManager.SENSOR_DELAY_UI)
            return
        }
        val accel = sm.getDefaultSensor(Sensor.TYPE_ACCELEROMETER)
        val mag = sm.getDefaultSensor(Sensor.TYPE_MAGNETIC_FIELD)
        if (accel != null && mag != null) {
            sm.registerListener(this, accel, SensorManager.SENSOR_DELAY_UI)
            sm.registerListener(this, mag, SensorManager.SENSOR_DELAY_UI)
        }
    }

    override fun onLocationChanged(location: Location) {
        if (location.hasSpeed()) {
            val kmh = (location.speed * 3.6f).coerceAtLeast(0f)
            currentSpeedKmh = if (kmh < 1.2f) 0f else kmh
            lastGpsSpeedTs = System.currentTimeMillis()
        } else {
            currentSpeedKmh = 0f
        }
        // Fallback heading from GPS bearing while driving > 5 km/h
        if (location.hasBearing() && currentSpeedKmh > 5f) {
            currentHeadingDeg = ((location.bearing % 360f) + 360f) % 360f
        }
    }

    override fun onSensorChanged(event: SensorEvent?) {
        if (event == null) return
        when (event.sensor.type) {
            Sensor.TYPE_ROTATION_VECTOR -> {
                SensorManager.getRotationMatrixFromVector(rotationMatrix, event.values)
                SensorManager.getOrientation(rotationMatrix, orientationAngles)
                val deg = Math.toDegrees(orientationAngles[0].toDouble()).toFloat()
                currentHeadingDeg = ((deg % 360f) + 360f) % 360f
            }
            Sensor.TYPE_ACCELEROMETER -> {
                System.arraycopy(event.values, 0, accelValues, 0, 3)
                hasAccel = true
                updateCompassFromAccelMag()
            }
            Sensor.TYPE_MAGNETIC_FIELD -> {
                System.arraycopy(event.values, 0, magValues, 0, 3)
                hasMag = true
                updateCompassFromAccelMag()
            }
        }
    }

    private fun updateCompassFromAccelMag() {
        if (!hasAccel || !hasMag) return
        if (SensorManager.getRotationMatrix(rotationMatrix, null, accelValues, magValues)) {
            SensorManager.getOrientation(rotationMatrix, orientationAngles)
            val deg = Math.toDegrees(orientationAngles[0].toDouble()).toFloat()
            currentHeadingDeg = ((deg % 360f) + 360f) % 360f
        }
    }

    override fun onAccuracyChanged(sensor: Sensor?, accuracy: Int) = Unit

    @Deprecated("Deprecated in Java")
    override fun onStatusChanged(provider: String?, status: Int, extras: Bundle?) = Unit
    override fun onProviderEnabled(provider: String) = Unit
    override fun onProviderDisabled(provider: String) {
        currentSpeedKmh = 0f
    }

    private fun cardinalFromDeg(deg: Float): String {
        val dirs = arrayOf("N", "NE", "E", "SE", "S", "SW", "W", "NW")
        val idx = (((deg + 22.5f) % 360f) / 45f).toInt().coerceIn(0, 7)
        return dirs[idx]
    }

    private fun checkForUpdates(interactive: Boolean) {
        GitHubUpdateManager.checkLatestRelease { result ->
            if (isFinishing || isDestroyed) return@checkLatestRelease
            if (result.available) {
                if (interactive) {
                    showUpdateDialog(result)
                }
            } else if (interactive) {
                val msg = result.error?.let { "No se pudo comprobar: \$it" }
                    ?: "Ya tienes la última versión (\${BuildConfig.VERSION_NAME})."
                Toast.makeText(this, msg, Toast.LENGTH_SHORT).show()
            }
        }
    }

    private fun showUpdateDialog(result: UpdateCheckResult) {
        val message = buildString {
            append("Versión actual: \${BuildConfig.VERSION_NAME}\\n")
            append("Nueva versión: \${result.latestTag}")
            if (result.releaseNotes.isNotBlank()) {
                append("\\n\\n\${result.releaseNotes}")
            }
        }
        AlertDialog.Builder(this)
            .setTitle("Actualización disponible")
            .setMessage(message)
            .setPositiveButton("Descargar e instalar") { _, _ ->
                GitHubUpdateManager.downloadAndInstallApk(
                    this,
                    result.apkUrl,
                    onStatus = { s -> Toast.makeText(this, s, Toast.LENGTH_SHORT).show() },
                    onError = { err -> Toast.makeText(this, "Error: \$err", Toast.LENGTH_LONG).show() }
                )
            }
            .setNegativeButton("Más tarde", null)
            .show()
    }

    private fun encodeDrawableToBase64(drawable: Drawable?): String {
        if (drawable == null) return ""
        return runCatching {
            val size = 96
            val bitmap = Bitmap.createBitmap(size, size, Bitmap.Config.ARGB_8888)
            val canvas = Canvas(bitmap)
            drawable.setBounds(0, 0, canvas.width, canvas.height)
            drawable.draw(canvas)
            val out = ByteArrayOutputStream()
            bitmap.compress(Bitmap.CompressFormat.PNG, 85, out)
            bitmap.recycle()
            "data:image/png;base64," + Base64.encodeToString(out.toByteArray(), Base64.NO_WRAP)
        }.getOrDefault("")
    }

    private fun buildInstalledAppsJson(): String {
        val mainIntent = Intent(Intent.ACTION_MAIN, null).apply {
            addCategory(Intent.CATEGORY_LAUNCHER)
        }
        val apps = packageManager.queryIntentActivities(mainIntent, 0)
        val seen = HashSet<String>()
        val arr = JSONArray()
        for (resolve in apps) {
            val pkgName = resolve.activityInfo.packageName
            if (pkgName == packageName || !seen.add(pkgName)) continue
            val label = resolve.loadLabel(packageManager).toString()
            val iconBase64 = encodeDrawableToBase64(runCatching { resolve.loadIcon(packageManager) }.getOrNull())
            val obj = JSONObject()
            obj.put("name", label)
            obj.put("packageName", pkgName)
            obj.put("iconBase64", iconBase64)
            arr.put(obj)
        }
        return arr.toString()
    }

    private fun launchPackageIfInstalled(targetPackageName: String): Boolean {
        val cleanPkg = targetPackageName.trim()
        if (cleanPkg.isEmpty()) return false
        val launchIntent = packageManager.getLaunchIntentForPackage(cleanPkg) ?: return false
        launchIntent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
        runOnUiThread {
            runCatching { startActivity(launchIntent) }
        }
        return true
    }

    inner class AndroidLauncherBridge {
        @JavascriptInterface
        fun getInstalledApps(): String = buildInstalledAppsJson()

        @JavascriptInterface
        fun launchApp(packageName: String): Boolean = launchPackageIfInstalled(packageName)
    }

    inner class AndroidBridge {
        @JavascriptInterface
        fun launchApp(packageName: String): Boolean = launchPackageIfInstalled(packageName)

        @JavascriptInterface
        fun getMcuShortcutsJson(): String = McuShortcutManager.getShortcutsJson(this@MainActivity)

        @JavascriptInterface
        fun launchMcuShortcut(key: String) {
            runOnUiThread { McuShortcutManager.launch(this@MainActivity, key) }
        }

        @JavascriptInterface
        fun getInstalledAppsJson(): String = buildInstalledAppsJson()

        @JavascriptInterface
        fun getInstalledApps(): String = buildInstalledAppsJson()

        @JavascriptInterface
        fun saveWingBindingsJson(json: String) {
            getSharedPreferences("car_launcher_bindings", Context.MODE_PRIVATE)
                .edit()
                .putString("wings_json", json)
                .apply()
        }

        @JavascriptInterface
        fun getWingBindingsJson(): String {
            return getSharedPreferences("car_launcher_bindings", Context.MODE_PRIVATE)
                .getString("wings_json", "") ?: ""
        }

        @JavascriptInterface
        fun adjustVolume(delta: Int) {
            val am = getSystemService(Context.AUDIO_SERVICE) as AudioManager
            val dir = if (delta >= 0) AudioManager.ADJUST_RAISE else AudioManager.ADJUST_LOWER
            am.adjustStreamVolume(AudioManager.STREAM_MUSIC, dir, AudioManager.FLAG_SHOW_UI)
        }

        @JavascriptInterface
        fun openSystemSettings() {
            startActivity(Intent(Settings.ACTION_SETTINGS).apply {
                addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
            })
        }

        @JavascriptInterface
        fun getSpeedKmh(): Float {
            val ageMs = System.currentTimeMillis() - lastGpsSpeedTs
            return if (lastGpsSpeedTs == 0L || ageMs > 8000L) 0f else currentSpeedKmh
        }

        @JavascriptInterface
        fun getHeadingDeg(): Float = currentHeadingDeg

        @JavascriptInterface
        fun getCompassJson(): String = JSONObject().apply {
            put("degrees", currentHeadingDeg)
            put("cardinal", cardinalFromDeg(currentHeadingDeg))
        }.toString()

        @JavascriptInterface
        fun getBatteryLevel(): Int {
            val bm = getSystemService(Context.BATTERY_SERVICE) as BatteryManager
            return bm.getIntProperty(BatteryManager.BATTERY_PROPERTY_CAPACITY)
        }

        @JavascriptInterface
        fun getDeviceModel(): String = "\${Build.MANUFACTURER} \${Build.MODEL} (Android \${Build.VERSION.RELEASE})"

        @JavascriptInterface
        fun isNotificationAccessGranted(): Boolean =
            MediaNotificationListenerService.isPermissionGranted(this@MainActivity)

        @JavascriptInterface
        fun openNotificationListenerSettings() {
            runOnUiThread {
                runCatching {
                    startActivity(Intent(Settings.ACTION_NOTIFICATION_LISTENER_SETTINGS).apply {
                        addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                    })
                }
            }
        }

        @JavascriptInterface
        fun getMediaStateJson(): String = MediaNotificationListenerService.getMediaStateJson(this@MainActivity)

        @JavascriptInterface
        fun mediaPlayPause() = MediaNotificationListenerService.sendPlayPause(this@MainActivity)

        @JavascriptInterface
        fun mediaNext() = MediaNotificationListenerService.sendNext(this@MainActivity)

        @JavascriptInterface
        fun mediaPrev() = MediaNotificationListenerService.sendPrev(this@MainActivity)

        @JavascriptInterface
        fun getPendingUpdateJson(): String = GitHubUpdateManager.getCachedResultJson()

        @JavascriptInterface
        fun checkForUpdate() {
            runOnUiThread { checkForUpdates(interactive = true) }
        }

        @JavascriptInterface
        fun downloadAndInstallUpdate() {
            val cached = GitHubUpdateManager.getCachedResult()
            if (cached.available && cached.apkUrl.isNotBlank()) {
                GitHubUpdateManager.downloadAndInstallApk(
                    this@MainActivity,
                    cached.apkUrl,
                    onStatus = { s -> runOnUiThread { Toast.makeText(this@MainActivity, s, Toast.LENGTH_SHORT).show() } },
                    onError = { err -> runOnUiThread { Toast.makeText(this@MainActivity, "Error: \$err", Toast.LENGTH_LONG).show() } }
                )
            } else {
                runOnUiThread { checkForUpdates(interactive = true) }
            }
        }

        @JavascriptInterface
        fun openSafeMode() {
            runOnUiThread {
                startActivity(Intent(this@MainActivity, SafeModeActivity::class.java))
            }
        }

        @JavascriptInterface
        fun triggerCrashReportSync(): Boolean =
            CrashReportManager.enqueueLastReportNow(this@MainActivity, force = false)

        @JavascriptInterface
        fun getNavigationAlertJson(): String =
            MediaNotificationListenerService.getLatestNavAlertJson()
    }
}
`
  );

  zip.file(
    'app/src/main/res/values/strings.xml',
    `<resources>
    <string name="app_name">${escapeXml(appName)}</string>
</resources>
`
  );

  zip.file(
    'app/src/main/res/values/themes.xml',
    `<resources>
    <style name="Theme.CarLauncher" parent="Theme.AppCompat.NoActionBar">
        <item name="android:windowBackground">#0B0C10</item>
        <item name="android:statusBarColor">#0B0C10</item>
        <item name="android:navigationBarColor">#0B0C10</item>
    </style>
</resources>
`
  );

  zip.file(
    'app/src/main/res/drawable/ic_launcher_foreground.xml',
    `<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="108dp"
    android:height="108dp"
    android:viewportWidth="108"
    android:viewportHeight="108">
    <path
        android:fillColor="${theme.accent}"
        android:pathData="M54,20a34,34 0 1,0 0,68a34,34 0 1,0 0,-68zM54,28a26,26 0 1,1 0,52a26,26 0 1,1 0,-52z" />
    <path
        android:fillColor="#F4F4F5"
        android:pathData="M54,32 L58,54 L54,60 L50,54 Z" />
</vector>
`
  );

  zip.file(
    'app/src/main/res/values/ic_launcher_background.xml',
    `<resources>
    <color name="ic_launcher_background">#0B0C10</color>
</resources>
`
  );

  zip.file(
    'app/src/main/res/mipmap-anydpi-v26/ic_launcher.xml',
    `<?xml version="1.0" encoding="utf-8"?>
<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">
    <background android:drawable="@color/ic_launcher_background"/>
    <foreground android:drawable="@drawable/ic_launcher_foreground"/>
</adaptive-icon>
`
  );

  zip.file('app/src/main/assets/www/index.html', buildOfflineApkHtml(settings, theme, wings));

  zip.file(
    '.github/workflows/build-apk.yml',
    `name: Build Android Launcher APK

on:
  push:
    branches: [ main, master ]
  workflow_dispatch:

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - name: Set up JDK 17
        uses: actions/setup-java@v4
        with:
          java-version: '17'
          distribution: 'temurin'
      - name: Setup Gradle
        uses: gradle/actions/setup-gradle@v3
        with:
          gradle-version: '8.7'
      - name: Build Debug APK
        env:
          GITHUB_AUTO_FIX_TOKEN: \${{ secrets.GITHUB_AUTO_FIX_TOKEN }}
          GITHUB_REPO_SLUG: \${{ github.repository }}
        run: gradle assembleDebug --no-daemon
      - name: Upload APK Artifact
        uses: actions/upload-artifact@v4
        with:
          name: ${appName.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-debug-apk
          path: app/build/outputs/apk/debug/app-debug.apk
`
  );

  zip.file(
    'README.md',
    `# ${appName} — Proyecto Android Car Launcher

Este proyecto contiene el código fuente nativo en **Kotlin** listo para compilar tu archivo **.apk** e instalarlo como **Launcher principal (HOME)** en radios de coche Android (Head Units), tablets o teléfonos.

## Características incluidas en la APK
- **Optimizado para Unisoc/Spreadtrum SC9863A (ARM64, Android 10–13) · XYAuto / Topway / FYT**:
  - \`minSdk = 26\`, \`targetSdk = 33\`, \`abiFilters = arm64-v8a\`, \`foojay-resolver-convention 0.8.0\`.
- **Registrado como Home Launcher** (\`CATEGORY_HOME\`, \`CATEGORY_DEFAULT\`, \`launchMode="singleTask"\`, \`clearTaskOnLaunch\`, \`resumeWhilePausing\`).
- **Pantalla completa inmersiva y orientación horizontal fija** (\`sensorLandscape\`) optimizada para \`1024x600\` y \`1280x720\` con modo **Día / Noche** de alto contraste.
- **Accesos directos inteligentes al hardware del MCU** (\`McuShortcutManager.kt\`, botones mínimos de \`56dp\`):
  - **Radio**: prioriza \`MI-RADIO\` + botón secundario para FM nativa (\`com.xyauto.radio\`, \`com.syu.radio\`, \`com.tw.radio\`, \`com.qf.radio\`).
  - **Teléfono / Bluetooth MCU**: \`com.xyauto.bt\`, \`com.syu.bt\`, \`com.tw.bt\` o \`Llamada-por-voz\`.
  - **Navegación GPS**: Google Maps, Waze o Sygic.
  - **Ajustes del Coche**: \`com.xyauto.carsetting\`, \`com.syu.settings\` o Ajustes de Android.
- **Velocímetro GPS real y brújula en tiempo real**: \`LocationManager\` (\`GPS_PROVIDER\` cada \`1000 ms\`, muestra \`0 km/h\` sin señal) + \`SensorManager\` (\`ROTATION_VECTOR\` / acelerómetro + magnetómetro / rumbo GPS).
- **Gestión Deep Sleep ACC OFF / ACC ON**: \`BroadcastReceiver\` para \`ACTION_SCREEN_OFF\` (detiene GPS, sensores y animaciones) y \`ACTION_SCREEN_ON\` (reactiva GPS, hora/fecha y multimedia).
- **Control multimedia universal** (\`MediaNotificationListenerService.kt\`): \`MediaSessionManager\` con respaldo de comandos \`KeyEvent\` (Play/Pause, Siguiente, Anterior) y carátula/título.
- **Sistema automático de autorreparación (Auto-Fix)**:
  - Captura global de errores (\`UncaughtExceptionHandler\`) y detección de cierres abruptos (\`ApplicationExitInfo\` / \`AbruptProcessExit\`).
  - **Modo Seguro** (\`SafeModeActivity\`) si se detectan cierres repetidos al arrancar.
  - Envío automático de Issues con etiqueta \`["auto-fix"]\` a GitHub mediante **AndroidX WorkManager** (con restricción de red y deduplicación por huella SHA-256).
- **Actualizaciones automáticas desde GitHub Releases**:
  - Consulta \`/repos/${repoSlug}/releases/latest\`, compara \`tag_name\` con \`BuildConfig.VERSION_NAME\`, descarga \`app-debug.apk\` y lanza la instalación nativa con \`FileProvider\` + \`REQUEST_INSTALL_PACKAGES\`.

## Configuración segura de GitHub Token (Auto-Fix)
Nunca subas tu token al repositorio. Configúralo mediante variable de entorno o en \`local.properties\` (incluido en \`.gitignore\`):
\`\`\`properties
GITHUB_AUTO_FIX_TOKEN=tu_token_con_permiso_issues
GITHUB_REPO_SLUG=${repoSlug}
\`\`\`
En GitHub Actions, guarda \`GITHUB_AUTO_FIX_TOKEN\` en **Settings → Secrets and variables → Actions**.

## Cómo obtener el archivo .APK (2 opciones)

### Opción 1: Compilar en Android Studio (Local)
1. Abre esta carpeta en **Android Studio**.
2. Espera a que Gradle sincronice las dependencias (incluye \`androidx.work:work-runtime-ktx\`).
3. Ve a **Build → Build Bundle(s) / APK(s) → Build APK(s)**.
4. El archivo quedará en \`app/build/outputs/apk/debug/app-debug.apk\`.

### Opción 2: Compilar gratis en la nube con GitHub Actions (Sin Android Studio)
1. Sube esta carpeta a un repositorio en **GitHub** (por defecto \`${repoSlug}\`).
2. Configura el secret \`GITHUB_AUTO_FIX_TOKEN\` si quieres activar el envío automático de Issues.
3. Abre la pestaña **Actions** y ejecuta **Build Android Launcher APK**.
4. Descarga el artefacto \`app-debug.apk\` generado (o publícalo en **Releases** para habilitar actualizaciones OTA automáticas).
`
  );

  return zip.generateAsync({ type: 'blob' });
}
