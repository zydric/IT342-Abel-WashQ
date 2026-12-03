import React from 'react';

export const BOOKING_STATUS_META = {
  PENDING: {
    label: 'Pending',
    cls: 'bg-[#F2F2F5] text-[#3A3A3F]',
    dot: null,
  },
  RECEIVED: {
    label: 'Received',
    cls: 'bg-[#F2F2F5] text-[#111113]',
    dot: null,
  },
  IN_PROGRESS: {
    label: 'In Progress',
    cls: 'bg-white text-[#111113] shadow-[inset_0_0_0_1px_rgba(17,17,19,0.22)]',
    dot: '#111113',
  },
  READY_FOR_PICKUP: {
    label: 'Ready for Pickup',
    cls: 'bg-[#111113] text-white',
    dot: null,
  },
  COMPLETED: {
    label: 'Completed',
    cls: 'bg-[#F4F4F6] text-[#6B6B72]',
    dot: null,
  },
  CANCELLED: {
    label: 'Cancelled',
    cls: 'bg-[#F4F4F6] text-[#6B6B72]',
    dot: null,
  },
};

const TONE_MAP = {
  blue: { cls: 'bg-[#111113] text-white', dot: null },
  yellow: { cls: 'bg-white text-[#111113] shadow-[inset_0_0_0_1px_rgba(17,17,19,0.22)]', dot: '#111113' },
  orange: { cls: 'bg-[#111113] text-white', dot: null },
  neutral: { cls: 'bg-[#F2F2F5] text-[#3A3A3F]', dot: null },
  muted: { cls: 'bg-[#F4F4F6] text-[#6B6B72]', dot: null },
  success: { cls: 'bg-[#111113] text-white', dot: null },
};

export default function StatusBadge({ status, label, tone, className = '' }) {
  const statusMeta = status ? BOOKING_STATUS_META[status] : null;
  const resolved = tone
    ? TONE_MAP[tone] || TONE_MAP.neutral
    : statusMeta || TONE_MAP.neutral;

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-[12px] font-medium leading-none rounded-full whitespace-nowrap tracking-[-0.005em] ${resolved.cls} ${className}`}
    >
      {resolved.dot && (
        <span
          aria-hidden="true"
          style={{ backgroundColor: resolved.dot }}
          className="w-1.5 h-1.5 rounded-full shrink-0"
        />
      )}
      {label || statusMeta?.label || String(status || '').replace(/_/g, ' ')}
    </span>
  );
}
