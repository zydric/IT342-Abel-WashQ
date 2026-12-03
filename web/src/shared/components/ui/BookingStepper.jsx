import React from 'react';

const STEPS = [
  { number: 1, label: 'Service' },
  { number: 2, label: 'Slot & Weight' },
  { number: 3, label: 'Review & Pay' },
];

export default function BookingStepper({ current }) {
  return (
    <nav aria-label="Booking progress" className="mb-8 overflow-x-auto hide-scrollbar">
      <ol className="flex items-center gap-1.5 sm:gap-3 min-w-0">
        {STEPS.map((step, idx) => {
          const isActive = step.number === current;
          const isCompleted = step.number < current;
          const isLast = idx === STEPS.length - 1;

          return (
            <li key={step.number} className={`flex items-center ${isLast ? 'shrink-0' : 'flex-1 min-w-0'}`}>
              <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
                <span
                  aria-current={isActive ? 'step' : undefined}
                  className={`tabular w-6 h-6 rounded-full flex items-center justify-center text-[12px] font-semibold transition-colors ${
                    isCompleted || isActive
                      ? 'bg-accent text-white'
                      : 'bg-surface border border-[var(--border-strong)] text-fg-muted'
                  }`}
                >
                  {isCompleted ? (
                    <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                    </svg>
                  ) : (
                    step.number
                  )}
                </span>
                <span
                  className={`text-[12px] sm:text-[13px] whitespace-nowrap ${
                    isActive
                      ? 'font-semibold text-fg-primary'
                      : isCompleted
                      ? 'font-medium text-fg-secondary'
                      : 'font-normal text-fg-muted'
                  }`}
                >
                  {step.label}
                </span>
              </div>

              {!isLast && (
                <div
                  className={`flex-1 h-px mx-2 sm:mx-3 min-w-[12px] transition-colors ${
                    isCompleted ? 'bg-accent' : 'bg-[var(--border-hairline)]'
                  }`}
                />
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
