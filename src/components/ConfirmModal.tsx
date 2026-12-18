import React from 'react';

interface ConfirmModalProps {
  open: boolean;
  title: string;
  description: string;
  confirmLabel: string;
  cancelLabel: string;
  destructive?: boolean;
  loading?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export const ConfirmModal: React.FC<ConfirmModalProps> = ({
  open,
  title,
  description,
  confirmLabel,
  cancelLabel,
  destructive = false,
  loading = false,
  onConfirm,
  onCancel,
}) => {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      onClick={() => !loading && onCancel()}
    >
      <div
        className="animate-modal-pop oink-card w-full max-w-sm rounded-3xl border-2 border-[#141418] bg-white p-6 text-[#141418] dark:border-white/20 dark:bg-[#1A1A22] dark:text-[#F5F5F7]"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 className="font-display text-lg font-bold leading-snug text-balance">
          {title}
        </h2>
        <p className="mt-2.5 text-sm leading-relaxed text-[#525260] dark:text-[#A8A8B8]">
          {description}
        </p>

        <div className="mt-6 flex items-center gap-3">
          <button
            type="button"
            disabled={loading}
            onClick={onCancel}
            className="flex-1 min-h-[46px] rounded-2xl border-2 border-[#141418]/20 bg-[#F2F2F6] px-4 py-2.5 text-sm font-bold text-[#141418] transition-colors hover:bg-[#E7E7EE] active:scale-[0.98] disabled:opacity-50 dark:border-white/15 dark:bg-[#262632] dark:text-[#F5F5F7] dark:hover:bg-[#313140] whitespace-nowrap"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            disabled={loading}
            onClick={onConfirm}
            className={`oink-btn-shadow flex-1 min-h-[46px] rounded-2xl border-2 border-[#141418] px-4 py-2.5 text-sm font-bold text-white disabled:opacity-60 whitespace-nowrap ${
              destructive
                ? 'bg-[#D91656] hover:bg-[#BE124A]'
                : 'bg-[#E6007E] hover:bg-[#CC0070]'
            }`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
};
