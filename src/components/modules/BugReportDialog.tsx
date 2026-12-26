import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Bug,
  Check,
  Copy,
  ExternalLink,
  Send,
  X,
} from 'lucide-react';
import { LauncherSettings, ThemePreset } from '../../types/launcher';
import {
  buildTechnicalReport,
  CompiledReport,
  copyTextToClipboard,
  getDeviceModel,
  getRecentLogs,
} from '../../utils/diagnosticsLogger';

interface BugReportDialogProps {
  theme: ThemePreset;
  settings: LauncherSettings;
  onClose: () => void;
}

export const BugReportDialog: React.FC<BugReportDialogProps> = ({
  theme,
  settings,
  onClose,
}) => {
  const isEs = settings.language === 'es';
  const [description, setDescription] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [report, setReport] = useState<CompiledReport | null>(null);
  const [copied, setCopied] = useState(false);

  const previewLogCount = getRecentLogs().length;
  const previewDevice = getDeviceModel();

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [onClose]);

  const handlePrepareReport = (e: React.FormEvent) => {
    e.preventDefault();
    if (!description.trim()) {
      setErrorMsg(
        isEs
          ? 'Escribe brevemente qué ha pasado o qué mejora quieres.'
          : 'Briefly describe what happened or what you would like improved.'
      );
      return;
    }
    setErrorMsg('');
    const compiled = buildTechnicalReport({
      description,
      apkAppName: settings.apkAppName,
      apkPackageId: settings.apkPackageId,
      apkVersionName: settings.apkVersionName,
      apkVersionCode: settings.apkVersionCode,
      language: settings.language,
    });
    setReport(compiled);
    setCopied(false);
  };

  const handleCopyForAiStudio = async () => {
    if (!report) return;
    const ok = await copyTextToClipboard(report.aiStudioPrompt);
    if (ok) {
      setCopied(true);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[60] bg-black/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl max-h-[90vh] rounded-3xl bg-[#111318] border border-white/15 shadow-2xl flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="bug-report-title"
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-white/10 flex items-center justify-between bg-zinc-950/80">
          <div className="flex items-center gap-2.5">
            <Bug size={20} style={{ color: theme.accent }} />
            <h3
              id="bug-report-title"
              className="font-display font-bold text-2xl tracking-wide text-zinc-100"
            >
              {isEs ? 'Reportar fallo o mejora' : 'Report bug or improvement'}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="min-w-[44px] min-h-[44px] rounded-xl bg-zinc-900 border border-white/10 hover:bg-zinc-800 text-zinc-200 flex items-center justify-center cursor-pointer"
            aria-label={isEs ? 'Cerrar' : 'Close'}
          >
            <X size={18} />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 overflow-y-auto flex-1 flex flex-col gap-4">
          {!report ? (
            <form onSubmit={handlePrepareReport} className="flex flex-col gap-4">
              <div className="flex flex-col gap-2">
                <label
                  htmlFor="bug-report-description"
                  className="text-sm font-medium text-zinc-200"
                >
                  {isEs
                    ? 'Cuéntanos brevemente qué ha pasado o qué mejora te gustaría'
                    : 'Briefly describe what happened or what improvement you want'}
                </label>
                <textarea
                  id="bug-report-description"
                  rows={4}
                  autoFocus
                  value={description}
                  onChange={(e) => {
                    setDescription(e.target.value);
                    if (errorMsg) setErrorMsg('');
                  }}
                  placeholder={
                    isEs
                      ? 'Ej: Al cambiar al velocímetro se corta la pantalla o quiero añadir un acceso directo...'
                      : 'E.g. Switching to the speedometer clips the dial or I want a shortcut...'
                  }
                  className="w-full rounded-xl bg-zinc-950 border border-white/15 px-3.5 py-3 text-sm text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-amber-500 resize-none"
                />
                {errorMsg && (
                  <p className="text-xs text-red-400">{errorMsg}</p>
                )}
              </div>

              <div className="text-xs text-zinc-400 leading-relaxed flex flex-wrap items-center gap-x-2 gap-y-1">
                <span>
                  {isEs ? 'Se adjuntará automáticamente:' : 'Automatically attached:'}
                </span>
                <span className="text-zinc-300 font-mono-tabular">
                  v{settings.apkVersionName} ({settings.apkVersionCode})
                </span>
                <span aria-hidden="true">·</span>
                <span className="text-zinc-300">{previewDevice}</span>
                <span aria-hidden="true">·</span>
                <span className="text-zinc-300 font-mono-tabular">
                  {previewLogCount}{' '}
                  {isEs
                    ? previewLogCount === 1
                      ? 'log registrado'
                      : 'logs registrados'
                    : previewLogCount === 1
                      ? 'recorded log'
                      : 'recorded logs'}
                </span>
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-white/10">
                <button
                  type="button"
                  onClick={onClose}
                  className="min-h-[44px] px-4 rounded-xl bg-zinc-900 border border-white/10 hover:bg-zinc-800 text-xs font-semibold text-zinc-200 cursor-pointer"
                >
                  {isEs ? 'Cancelar' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  className="min-h-[44px] px-5 rounded-xl font-semibold text-sm text-zinc-950 flex items-center gap-2 cursor-pointer transition-transform active:scale-95"
                  style={{ backgroundColor: theme.accent }}
                >
                  <Send size={16} />
                  <span>{isEs ? 'Enviar' : 'Submit'}</span>
                </button>
              </div>
            </form>
          ) : (
            <div className="flex flex-col gap-4">
              <div className="text-xs text-zinc-400 flex flex-wrap items-center gap-x-2 gap-y-1">
                <span className="text-zinc-200 font-medium">
                  {isEs ? 'Informe técnico listo' : 'Technical report ready'}
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-mono-tabular">{report.appVersion}</span>
                <span aria-hidden="true">·</span>
                <span>{report.deviceModel}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono-tabular">
                  {report.logCount} {isEs ? 'logs' : 'logs'}
                </span>
              </div>

              <pre className="max-h-48 overflow-auto rounded-xl bg-zinc-950 border border-white/10 p-3.5 text-[11px] font-mono-tabular text-zinc-300 whitespace-pre-wrap break-words leading-relaxed">
                {report.body}
              </pre>

              {/* Two Free Export Options */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <a
                  href={report.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[48px] px-4 rounded-xl font-semibold text-sm text-zinc-950 flex items-center justify-center gap-2 cursor-pointer transition-transform active:scale-95 whitespace-nowrap"
                  style={{ backgroundColor: theme.accent }}
                >
                  <ExternalLink size={17} />
                  <span>{isEs ? 'Enviar a GitHub' : 'Send to GitHub'}</span>
                </a>

                <button
                  type="button"
                  onClick={handleCopyForAiStudio}
                  className="min-h-[48px] px-4 rounded-xl bg-zinc-900 border border-white/20 hover:bg-zinc-800 font-semibold text-sm text-zinc-100 flex items-center justify-center gap-2 cursor-pointer transition-colors whitespace-nowrap"
                >
                  {copied ? (
                    <Check size={17} className="text-emerald-400" />
                  ) : (
                    <Copy size={17} />
                  )}
                  <span>
                    {copied
                      ? isEs
                        ? 'Informe copiado'
                        : 'Report copied'
                      : isEs
                        ? 'Copiar informe para AI Studio'
                        : 'Copy report for AI Studio'}
                  </span>
                </button>
              </div>

              {copied && (
                <p className="text-xs text-emerald-400 text-center">
                  {isEs
                    ? 'Texto estructurado copiado al portapapeles. Pégalo en AI Studio para analizarlo.'
                    : 'Structured report copied to clipboard. Paste it into AI Studio to analyze it.'}
                </p>
              )}

              <div className="flex items-center justify-between pt-2 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => setReport(null)}
                  className="min-h-[40px] px-3 rounded-xl text-xs font-medium text-zinc-300 hover:text-white flex items-center gap-1.5 cursor-pointer"
                >
                  <ArrowLeft size={15} />
                  <span>{isEs ? 'Editar descripción' : 'Edit description'}</span>
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="min-h-[40px] px-4 rounded-xl bg-zinc-900 border border-white/10 hover:bg-zinc-800 text-xs font-semibold text-zinc-200 cursor-pointer"
                >
                  {isEs ? 'Cerrar' : 'Close'}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
