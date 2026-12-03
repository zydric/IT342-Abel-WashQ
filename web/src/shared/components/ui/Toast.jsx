import React, { useEffect } from 'react';

export default function Toast({ message, type = 'neutral', onClose, duration = 3500 }) {
  useEffect(() => {
    if (!message || !onClose) return;
    const timer = setTimeout(onClose, duration);
    return () => clearTimeout(timer);
  }, [message, onClose, duration]);

  if (!message) return null;

  const isError = type === 'error';
  const isSuccess = type === 'success';

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-6 left-1/2 -translate-x-1/2 z-toast animate-overlay max-w-[92vw]"
    >
      <div
        className={`flex items-center gap-2.5 pl-4 pr-3 py-2.5 rounded-full text-[13px] font-medium ${
          isError
            ? 'bg-[#111113] text-white shadow-overlay'
            : 'liquid-glass-strong text-fg-primary'
        }`}
      >
        {isError ? (
          <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.2">
            <circle cx="12" cy="12" r="9" />
            <path strokeLinecap="round" d="M12 8v4m0 4h.01" />
          </svg>
        ) : isSuccess ? (
          <svg className="w-4 h-4 shrink-0 text-fg-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.4">
            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
          </svg>
        ) : null}
        <span className="leading-snug">{message}</span>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Dismiss notification"
            className="w-6 h-6 rounded-full flex items-center justify-center text-current opacity-65 hover:opacity-100"
          >
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        )}
      </div>
    </div>
  );
}
