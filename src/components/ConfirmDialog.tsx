import {AlertTriangle, X} from 'lucide-react';

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  destructive?: boolean;
  isBusy?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  destructive = false,
  isBusy = false,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-dialog-title"
      onClick={onCancel}
    >
      <div
        className="w-full max-w-md rounded-2xl border border-[#26262B] bg-[#141417] p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            {destructive && (
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#E11D48]/15 text-[#FB7185]">
                <AlertTriangle className="h-5 w-5" aria-hidden="true" />
              </div>
            )}
            <h3 id="confirm-dialog-title" className="text-lg font-semibold text-[#F5F5F7]">
              {title}
            </h3>
          </div>
          <button
            type="button"
            onClick={onCancel}
            disabled={isBusy}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-[#9A9AA3] hover:bg-[#1C1C21] hover:text-[#F5F5F7] cursor-pointer"
            aria-label="Close confirmation dialog"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <p className="mt-3 text-sm leading-relaxed text-[#B4B4BE]">{description}</p>

        <div className="mt-6 flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onCancel}
            disabled={isBusy}
            className="min-h-[42px] rounded-xl border border-[#2E2E35] bg-[#1C1C21] px-4 text-sm font-medium text-[#F5F5F7] transition-colors hover:border-[#44444D] cursor-pointer"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={isBusy}
            className={`min-h-[42px] rounded-xl px-4 text-sm font-semibold transition-opacity hover:opacity-90 disabled:opacity-50 cursor-pointer ${
              destructive
                ? 'bg-[#E11D48] text-white'
                : 'bg-[#F5B700] text-[#0A0A0B]'
            }`}
          >
            {isBusy ? 'Working...' : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
