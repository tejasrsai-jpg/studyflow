import { useEffect } from 'react';
import { AlertTriangle, X } from 'lucide-react';

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  destructive?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel = 'Delete',
  cancelLabel = 'Cancel',
  destructive = true,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCancel();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onCancel]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-gutter-md bg-light-on-surface/40"
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="confirmDialogTitle"
      aria-describedby="confirmDialogMessage"
      onClick={(e) => {
        if (e.target === e.currentTarget) onCancel();
      }}
    >
      <div className="w-full max-w-md rounded-lg border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface shadow-xl overflow-hidden">
        <header className="flex items-start justify-between gap-gutter-md px-gutter-lg py-gutter-md border-b border-light-outline-variant">
          <div className="flex items-center gap-2.5">
            <span
              className={`w-8 h-8 rounded inline-flex items-center justify-center shrink-0 ${
                destructive
                  ? 'bg-light-error-container text-light-on-error-container'
                  : 'bg-warning-container text-on-warning-container'
              }`}
            >
              <AlertTriangle className="w-4 h-4" aria-hidden="true" />
            </span>
            <h2 id="confirmDialogTitle" className="font-headline text-title-lg text-light-on-surface">
              {title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onCancel}
            aria-label="Close confirmation dialog"
            className="inline-flex items-center justify-center w-8 h-8 rounded text-light-on-surface-variant hover:bg-light-surface-container-low cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </header>

        <div className="p-gutter-lg">
          <p id="confirmDialogMessage" className="font-body text-body-md text-light-on-surface-variant">
            {message}
          </p>
        </div>

        <footer className="flex items-center justify-end gap-gutter-sm px-gutter-lg py-gutter-md border-t border-light-outline-variant bg-light-surface-container-low">
          <button
            type="button"
            onClick={onCancel}
            className="px-gutter-md py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface hover:bg-light-surface-container transition-colors duration-state-change cursor-pointer whitespace-nowrap shrink-0"
          >
            <span className="font-label text-label-lg">{cancelLabel}</span>
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className={`px-gutter-md py-2 rounded transition-colors duration-state-change cursor-pointer whitespace-nowrap shrink-0 ${
              destructive
                ? 'bg-light-error text-light-on-error hover:opacity-90'
                : 'bg-light-primary text-light-on-primary hover:bg-light-on-primary-container'
            }`}
          >
            <span className="font-label text-label-lg">{confirmLabel}</span>
          </button>
        </footer>
      </div>
    </div>
  );
}
