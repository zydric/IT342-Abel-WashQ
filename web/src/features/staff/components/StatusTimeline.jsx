import React from 'react';

const STATUS_STAGES = [
  { id: 'PENDING', label: 'Pending', order: 1 },
  { id: 'RECEIVED', label: 'Received', order: 2 },
  { id: 'IN_PROGRESS', label: 'In Progress', order: 3 },
  { id: 'READY_FOR_PICKUP', label: 'Ready', order: 4 },
  { id: 'COMPLETED', label: 'Completed', order: 5 },
];

export default function StatusTimeline({ currentStatus }) {
  if (currentStatus === 'CANCELLED') {
    return (
      <div className="w-full rounded-[14px] bg-[#F4F6F9] text-fg-secondary px-4 py-3 flex items-center gap-2.5 text-[13px] font-medium">
        <svg className="w-4 h-4 shrink-0 text-fg-muted" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.75">
          <circle cx="12" cy="12" r="9" />
          <path strokeLinecap="round" d="M15 9l-6 6m0-6l6 6" />
        </svg>
        <span>This booking was cancelled.</span>
      </div>
    );
  }

  const currentIndex = STATUS_STAGES.findIndex((s) => s.id === currentStatus);
  const activeStage = currentIndex !== -1 ? STATUS_STAGES[currentIndex] : STATUS_STAGES[0];
  const activeOrder = activeStage.order;

  return (
    <div className="w-full" aria-label="Order cycle progress">
      {/* Mobile concise stage readout */}
      <div className="flex sm:hidden items-center justify-between mb-2.5">
        <span className="text-[13px] font-semibold text-fg-primary">{activeStage.label}</span>
        <span className="tabular text-[12px] font-medium text-fg-muted">
          Step {activeOrder} of {STATUS_STAGES.length}
        </span>
      </div>

      <ol className="grid grid-cols-5 gap-2">
        {STATUS_STAGES.map((step) => {
          const isCompleted = step.order < activeOrder;
          const isCurrent = step.order === activeOrder;

          return (
            <li key={step.id} className="flex flex-col gap-2.5">
              <div className="h-[5px] rounded-full bg-black/[0.07] overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${
                    isCompleted || isCurrent ? 'w-full bg-accent' : 'w-0 bg-transparent'
                  }`}
                />
              </div>

              <div className="hidden sm:flex items-center gap-1.5 min-w-0">
                <span
                  className={`tabular w-[18px] h-[18px] rounded-full flex items-center justify-center text-[10px] font-semibold shrink-0 transition-colors ${
                    isCompleted
                      ? 'bg-accent text-white'
                      : isCurrent
                      ? 'bg-accent-soft text-accent shadow-[inset_0_0_0_1.5px_#1677F2]'
                      : 'bg-[#F1F3F6] text-fg-muted'
                  }`}
                >
                  {isCompleted ? (
                    <svg className="w-2.5 h-2.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="3">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                    </svg>
                  ) : (
                    step.order
                  )}
                </span>
                <span
                  className={`text-[12px] truncate ${
                    isCurrent
                      ? 'font-semibold text-fg-primary'
                      : isCompleted
                      ? 'font-medium text-fg-secondary'
                      : 'text-fg-muted'
                  }`}
                >
                  {step.label}
                </span>
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
