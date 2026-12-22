import React, { useEffect, useRef, useState } from 'react';
import { AlertCircle, CheckCircle2, Download, RefreshCw, X } from 'lucide-react';
import type { ThemePalette } from '../types';

export interface VersionStatusInfo {
  status: 'checking' | 'up_to_date' | 'update_available' | 'not_found' | 'offline';
  localVersion: string;
  remoteVersion: string;
}

interface UpdateModalProps {
  open: boolean;
  theme: ThemePalette;
  versionInfo: VersionStatusInfo;
  onClose: () => void;
  onUpdated?: () => void;
}

interface UpdateStreamState {
  stage: 'connecting' | 'downloading' | 'extracting' | 'installing' | 'complete' | 'error';
  progress: number;
  message: string;
  currentFile?: string;
}

export const UpdateModal: React.FC<UpdateModalProps> = ({
  open,
  theme,
  versionInfo,
  onClose,
  onUpdated,
}) => {
  const [runKey, setRunKey] = useState(0);
  const [stream, setStream] = useState<UpdateStreamState>({
    stage: 'connecting',
    progress: 0,
    message: 'Preparing to contact GitHub (Ates181/KanaFlow)...',
  });

  const onUpdatedRef = useRef(onUpdated);
  onUpdatedRef.current = onUpdated;

  useEffect(() => {
    if (!open) return;

    let finished = false;
    let disposed = false;

    setStream({
      stage: 'connecting',
      progress: 2,
      message: 'Connecting to GitHub (Ates181/KanaFlow)...',
    });

    const es = new EventSource('/api/version/update-stream');

    es.onmessage = (event) => {
      if (finished || disposed) return;
      try {
        const data = JSON.parse(event.data) as {
          stage?: UpdateStreamState['stage'];
          progress?: number;
          message?: string;
          currentFile?: string;
        };
        const nextStage = data.stage ?? 'downloading';
        setStream({
          stage: nextStage,
          progress: typeof data.progress === 'number' ? data.progress : 0,
          message: data.message ?? 'Updating KanaFlow...',
          currentFile: data.currentFile,
        });

        if (nextStage === 'complete') {
          finished = true;
          es.close();
          onUpdatedRef.current?.();
        } else if (nextStage === 'error') {
          finished = true;
          es.close();
        }
      } catch {
        // ignore malformed chunk
      }
    };

    es.onerror = () => {
      if (finished || disposed) {
        es.close();
        return;
      }
      finished = true;
      setStream((prev) => {
        if (prev.stage === 'complete' || prev.stage === 'error') return prev;
        return {
          stage: 'error',
          progress: 0,
          message:
            'Could not complete download from GitHub. Verify your internet connection and local server.',
        };
      });
      es.close();
    };

    return () => {
      disposed = true;
      es.close();
    };
  }, [open, runKey]);

  if (!open) return null;

  const isFinished = stream.stage === 'complete';
  const isError = stream.stage === 'error';
  const isBusy = !isFinished && !isError;

  return (
    <div className="fixed inset-0 z-50 bg-black/55 flex items-center justify-center p-4">
      <div
        className="kf-view-enter rounded-2xl border p-6 max-w-md w-full shadow-2xl space-y-4"
        style={{ backgroundColor: theme.card, borderColor: theme.border, color: theme.fg }}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            {isFinished ? (
              <CheckCircle2 className="w-5 h-5 shrink-0" style={{ color: theme.green }} />
            ) : isError ? (
              <AlertCircle className="w-5 h-5 shrink-0" style={{ color: theme.red }} />
            ) : (
              <Download className="w-5 h-5 shrink-0" style={{ color: theme.accent }} />
            )}
            <div>
              <h3 className="text-base font-bold leading-tight">
                {isFinished
                  ? 'KanaFlow Updated Successfully'
                  : isError
                    ? 'Update Interrupted'
                    : 'Downloading KanaFlow Update'}
              </h3>
              <div className="text-[11px] mt-0.5 tabular-nums" style={{ color: theme.subtext }}>
                Current: {versionInfo.localVersion} → Target: {versionInfo.remoteVersion}
              </div>
            </div>
          </div>

          {!isBusy && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Close update dialog"
              className="kf-btn w-8 h-8 rounded-lg flex items-center justify-center cursor-pointer"
              style={{ backgroundColor: theme.btn_bg, color: theme.subtext }}
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Progress bar */}
        <div className="space-y-2">
          <div
            className="w-full h-3 rounded-full overflow-hidden"
            style={{ backgroundColor: theme.btn_bg }}
          >
            <div
              className="h-full rounded-full transition-all duration-150"
              style={{
                width: `${Math.max(2, Math.min(100, stream.progress))}%`,
                backgroundColor: isError ? theme.red : isFinished ? theme.green : theme.accent,
              }}
            />
          </div>

          <div className="flex items-center justify-between text-xs font-semibold tabular-nums">
            <span style={{ color: isError ? theme.red : isFinished ? theme.green : theme.fg }}>
              {stream.stage === 'connecting' && 'Connecting'}
              {stream.stage === 'downloading' && 'Downloading ZIP'}
              {stream.stage === 'extracting' && 'Extracting Files'}
              {stream.stage === 'installing' && 'Installing Files'}
              {stream.stage === 'complete' && 'Ready to Reload'}
              {stream.stage === 'error' && 'Error'}
            </span>
            <span style={{ color: theme.accent }}>{Math.round(stream.progress)}%</span>
          </div>

          <div
            className="rounded-xl border px-3 py-2.5 text-xs break-all leading-relaxed"
            style={{ backgroundColor: theme.surface, borderColor: theme.border, color: theme.subtext }}
          >
            {stream.message}
          </div>
        </div>

        <div className="text-[11px] leading-relaxed" style={{ color: theme.subtext }}>
          Your <code className="font-semibold">lofi_cache/</code> audio library and saved study progress are preserved automatically during updates.
        </div>

        <div className="flex items-center justify-end gap-2 pt-1">
          {isBusy ? (
            <button
              type="button"
              onClick={onClose}
              className="kf-btn text-xs font-semibold px-3.5 py-2 rounded-xl border cursor-pointer"
              style={{ backgroundColor: theme.btn_bg, borderColor: theme.border, color: theme.subtext }}
            >
              Hide
            </button>
          ) : isError ? (
            <>
              <button
                type="button"
                onClick={onClose}
                className="kf-btn text-xs font-semibold px-3.5 py-2 rounded-xl border cursor-pointer"
                style={{ backgroundColor: theme.btn_bg, borderColor: theme.border, color: theme.fg }}
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => setRunKey((k) => k + 1)}
                className="kf-btn inline-flex items-center gap-1.5 text-xs font-semibold px-4 py-2 rounded-xl cursor-pointer"
                style={{ backgroundColor: theme.accent, color: '#ffffff' }}
              >
                <RefreshCw className="w-3.5 h-3.5" />
                Retry Download
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={onClose}
                className="kf-btn text-xs font-semibold px-3.5 py-2 rounded-xl border cursor-pointer"
                style={{ backgroundColor: theme.btn_bg, borderColor: theme.border, color: theme.fg }}
              >
                Later
              </button>
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="kf-btn inline-flex items-center gap-1.5 text-xs font-semibold px-4 py-2 rounded-xl cursor-pointer"
                style={{ backgroundColor: theme.green, color: '#1e1e2e' }}
              >
                <RefreshCw className="w-3.5 h-3.5" />
                Reload KanaFlow
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
