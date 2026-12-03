import React, { useEffect } from 'react';

export default function Dialog({
  open,
  onClose,
  title,
  description,
  children,
  maxWidth = 'max-w-[440px]',
}) {
  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && onClose) onClose();
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-modal flex items-center justify-center p-4 bg-[#1D1D1F]/22 backdrop-blur-[6px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby={title ? 'dialog-title' : undefined}
      onClick={onClose}
    >
      <div
        className={`animate-overlay liquid-glass-strong rounded-[28px] w-full ${maxWidth} overflow-hidden`}
        onClick={(e) => e.stopPropagation()}
      >
        {(title || onClose) && (
          <div className="px-6 pt-6 pb-3 flex items-start justify-between gap-4">
            <div>
              {title && (
                <h2
                  id="dialog-title"
                  className="text-[18px] font-semibold text-fg-primary tracking-[-0.02em] leading-snug"
                >
                  {title}
                </h2>
              )}
              {description && (
                <p className="text-[13px] text-fg-muted mt-1">{description}</p>
              )}
            </div>
            {onClose && (
              <button
                type="button"
                onClick={onClose}
                aria-label="Close dialog"
                className="pressable w-8 h-8 rounded-full flex items-center justify-center text-fg-muted hover:text-fg-primary bg-black/[0.04] hover:bg-black/[0.08] shrink-0"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            )}
          </div>
        )}
        <div className="px-6 pb-6 pt-2">{children}</div>
      </div>
    </div>
  );
}
