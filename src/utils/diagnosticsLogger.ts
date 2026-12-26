export interface DiagnosticLogEntry {
  timestamp: string;
  level: 'error' | 'warn';
  message: string;
  source?: string;
}

export interface CompiledReport {
  title: string;
  body: string;
  githubUrl: string;
  aiStudioPrompt: string;
  appVersion: string;
  deviceModel: string;
  logCount: number;
}

const LOG_STORAGE_KEY = 'agama_launcher_diag_logs_v1';
const MAX_LOGS = 20;

let initialized = false;
let memoryLogs: DiagnosticLogEntry[] = [];

function loadLogs(): DiagnosticLogEntry[] {
  try {
    const raw = localStorage.getItem(LOG_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.slice(-MAX_LOGS) : [];
  } catch {
    return [];
  }
}

function persistLogs(logs: DiagnosticLogEntry[]) {
  try {
    localStorage.setItem(LOG_STORAGE_KEY, JSON.stringify(logs.slice(-MAX_LOGS)));
  } catch {
    // Ignore storage quota errors
  }
}

function safeSerialize(value: unknown): string {
  if (typeof value === 'string') return value;
  if (value instanceof Error) {
    return `${value.name}: ${value.message}`;
  }
  try {
    return JSON.stringify(value);
  } catch {
    return String(value);
  }
}

export function recordDiagnosticLog(
  level: 'error' | 'warn',
  message: string,
  source?: string
) {
  const entry: DiagnosticLogEntry = {
    timestamp: new Date().toISOString(),
    level,
    message: message.slice(0, 400),
    source: source ? source.slice(0, 140) : undefined,
  };
  memoryLogs = [...memoryLogs, entry].slice(-MAX_LOGS);
  persistLogs(memoryLogs);
}

export function initDiagnosticsLogger() {
  if (initialized || typeof window === 'undefined') return;
  initialized = true;
  memoryLogs = loadLogs();

  window.addEventListener('error', (event) => {
    const loc = event.filename
      ? `${event.filename}:${event.lineno ?? 0}:${event.colno ?? 0}`
      : undefined;
    recordDiagnosticLog('error', event.message || 'Error de ejecución desconocido', loc);
  });

  window.addEventListener('unhandledrejection', (event) => {
    recordDiagnosticLog(
      'error',
      `UnhandledPromiseRejection: ${safeSerialize(event.reason)}`
    );
  });

  const origError = console.error.bind(console);
  console.error = (...args: unknown[]) => {
    const msg = args.map(safeSerialize).join(' ');
    if (msg.trim()) {
      recordDiagnosticLog('error', msg);
    }
    origError(...args);
  };

  const origWarn = console.warn.bind(console);
  console.warn = (...args: unknown[]) => {
    const msg = args.map(safeSerialize).join(' ');
    if (msg.trim()) {
      recordDiagnosticLog('warn', msg);
    }
    origWarn(...args);
  };
}

export function getRecentLogs(): DiagnosticLogEntry[] {
  if (memoryLogs.length === 0 && typeof window !== 'undefined') {
    memoryLogs = loadLogs();
  }
  return [...memoryLogs];
}

export function getDeviceModel(): string {
  if (typeof navigator === 'undefined') return 'Desconocido';

  // Optional native Android WebView bridge hook if running inside compiled APK
  const bridge = (
    window as unknown as {
      AndroidBridge?: { getDeviceModel?: () => string };
    }
  ).AndroidBridge;
  if (bridge?.getDeviceModel) {
    try {
      const model = bridge.getDeviceModel();
      if (model && model.trim()) return model.trim();
    } catch {
      // Fallback to UA parsing
    }
  }

  const ua = navigator.userAgent || '';
  const androidMatch = ua.match(/Android\s+([\d.]+);\s*([^;)]+)/i);
  if (androidMatch) {
    const ver = androidMatch[1];
    const model = androidMatch[2].replace(/\s*Build\/.*$/i, '').trim();
    return `${model} (Android ${ver})`;
  }
  if (/iPhone/i.test(ua)) return 'iPhone (iOS)';
  if (/iPad/i.test(ua)) return 'iPad (iOS)';
  if (/Windows/i.test(ua)) return 'PC Windows';
  if (/Macintosh/i.test(ua)) return 'Mac (macOS)';
  if (/Linux/i.test(ua)) return 'Linux';
  return navigator.platform || 'Navegador desconocido';
}

export function buildTechnicalReport(params: {
  description: string;
  apkAppName: string;
  apkPackageId: string;
  apkVersionName: string;
  apkVersionCode: number;
  language: 'es' | 'en';
}): CompiledReport {
  const cleanDesc = params.description.trim();
  const appVersion = `v${params.apkVersionName} (code ${params.apkVersionCode})`;
  const deviceModel = getDeviceModel();
  const logs = getRecentLogs();
  const screenInfo =
    typeof window !== 'undefined'
      ? `${window.screen.width}x${window.screen.height}`
      : 'N/A';
  const nowIso = new Date().toISOString();

  const firstLine = cleanDesc.split('\n')[0].trim().slice(0, 68);
  const title =
    params.language === 'es'
      ? `[Reporte] ${firstLine || 'Fallo o mejora en el launcher'}`
      : `[Report] ${firstLine || 'Launcher issue or improvement'}`;

  const logsText =
    logs.length > 0
      ? logs
          .map(
            (l) =>
              `[${l.timestamp}] [${l.level.toUpperCase()}] ${l.message}${
                l.source ? ` (${l.source})` : ''
              }`
          )
          .join('\n')
      : params.language === 'es'
        ? 'Sin errores internos registrados en esta sesión.'
        : 'No internal errors recorded in this session.';

  const bodyLines = [
    `## ${params.language === 'es' ? 'Descripción' : 'Description'}`,
    cleanDesc,
    '',
    `## ${params.language === 'es' ? 'Información técnica' : 'Technical details'}`,
    `- **App:** ${params.apkAppName} (\`${params.apkPackageId}\`)`,
    `- **${params.language === 'es' ? 'Versión' : 'Version'}:** ${appVersion}`,
    `- **${params.language === 'es' ? 'Dispositivo' : 'Device'}:** ${deviceModel}`,
    `- **${params.language === 'es' ? 'Pantalla' : 'Screen'}:** ${screenInfo}`,
    `- **${params.language === 'es' ? 'Fecha' : 'Date'}:** ${nowIso}`,
    `- **User-Agent:** \`${typeof navigator !== 'undefined' ? navigator.userAgent : 'N/A'}\``,
    '',
    `## ${params.language === 'es' ? 'Últimos errores internos (logs)' : 'Recent internal logs'}`,
    '```text',
    logsText,
    '```',
  ];
  const body = bodyLines.join('\n');

  const query = new URLSearchParams({ title, body }).toString();
  const githubUrl = `https://github.com/?${query}`;

  const aiStudioPrompt =
    params.language === 'es'
      ? [
          `Actúa como ingeniero senior de frontend y Android. Analiza el siguiente reporte de fallo o mejora en "${params.apkAppName}", identifica la causa probable y propón la corrección exacta en código:`,
          '',
          `Descripción del usuario:`,
          cleanDesc,
          '',
          `Contexto técnico:`,
          `- App: ${params.apkAppName} (${params.apkPackageId})`,
          `- Versión actual: ${appVersion}`,
          `- Dispositivo / plataforma: ${deviceModel}`,
          `- Resolución de pantalla: ${screenInfo}`,
          `- Fecha: ${nowIso}`,
          '',
          `Últimos errores internos registrados (logs):`,
          '```text',
          logsText,
          '```',
          '',
          `Por favor:`,
          `1. Explica brevemente qué puede estar causando el problema.`,
          `2. Indica qué archivos o funciones revisar.`,
          `3. Proporciona el código corregido listo para aplicar.`,
        ].join('\n')
      : [
          `Act as a senior frontend and Android engineer. Analyze the following bug report or improvement request for "${params.apkAppName}", identify the likely root cause, and provide the exact code fix:`,
          '',
          `User description:`,
          cleanDesc,
          '',
          `Technical context:`,
          `- App: ${params.apkAppName} (${params.apkPackageId})`,
          `- Current version: ${appVersion}`,
          `- Device / platform: ${deviceModel}`,
          `- Screen resolution: ${screenInfo}`,
          `- Timestamp: ${nowIso}`,
          '',
          `Recent internal error logs:`,
          '```text',
          logsText,
          '```',
          '',
          `Please explain the likely cause, which files to inspect, and provide the corrected code.`,
        ].join('\n');

  return {
    title,
    body,
    githubUrl,
    aiStudioPrompt,
    appVersion,
    deviceModel,
    logCount: logs.length,
  };
}

export async function copyTextToClipboard(text: string): Promise<boolean> {
  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fallback below
    }
  }
  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.left = '-9999px';
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand('copy');
    textarea.remove();
    return ok;
  } catch {
    return false;
  }
}
