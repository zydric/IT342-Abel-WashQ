import React from 'react';

export const BOOKING_STATUS_META = {
  PENDING: {
    label: 'Pending',
    cls: 'bg-[#F1F3F6] text-[#48484D]',
    dot: null,
  },
  RECEIVED: {
    label: 'Received',
    cls: 'bg-[#EFF6FF] text-[#0E63D4]',
    dot: '#1677F2',
  },
  IN_PROGRESS: {
    label: 'In Progress',
    cls: 'bg-[#FEF9E7] text-[#8A5A00]',
    dot: '#F5B82E',
  },
  READY_FOR_PICKUP: {
    label: 'Ready for Pickup',
    cls: 'bg-[#FFF4ED] text-[#B84309]',
    dot: '#F97316',
  },
  COMPLETED: {
    label: 'Completed',
    cls: 'bg-[#F4F6F9] text-[#6B6B72]',
    dot: null,
  },
  CANCELLED: {
    label: 'Cancelled',
    cls: 'bg-[#F4F6F9] text-[#6B6B72]',
    dot: null,
  },
};

const TONE_MAP = {
  blue: { cls: 'bg-[#EFF6FF] text-[#0E63D4]', dot: '#1677F2' },
  yellow: { cls: 'bg-[#FEF9E7] text-[#8A5A00]', dot: '#F5B82E' },
  orange: { cls: 'bg-[#FFF4ED] text-[#B84309]', dot: '#F97316' },
  neutral: { cls: 'bg-[#F1F3F6] text-[#48484D]', dot: null },
  muted: { cls: 'bg-[#F4F6F9] text-[#6B6B72]', dot: null },
  success: { cls: 'bg-[#EFF6FF] text-[#0E63D4]', dot: '#1677F2' },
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
