import React from 'react';

const VARIANTS = {
  primary:
    'bg-[#1677F2] text-white hover:bg-[#0E63D4] shadow-[0_1px_2px_rgba(22,119,242,0.24),inset_0_1px_0_rgba(255,255,255,0.22)] disabled:bg-[#EBF0F5] disabled:text-[#6B6B72] disabled:shadow-none',
  secondary:
    'bg-white text-fg-primary shadow-[0_0_0_1px_rgba(13,13,15,0.13),0_1px_2px_rgba(15,23,42,0.03)] hover:bg-[#F8FAFC] hover:shadow-[0_0_0_1px_rgba(13,13,15,0.22),0_2px_6px_rgba(15,23,42,0.05)] disabled:opacity-45',
  subtle:
    'bg-[#EFF6FF] text-[#1677F2] hover:bg-[#DCEBFF] disabled:opacity-45',
  ghost:
    'bg-transparent text-fg-secondary hover:bg-black/[0.045] hover:text-fg-primary disabled:opacity-45',
  danger:
    'bg-[#1D1D1F] text-white hover:bg-[#323236] shadow-[0_1px_2px_rgba(0,0,0,0.16)] disabled:opacity-45',
  'danger-outline':
    'bg-[#F4F6F9] text-fg-secondary hover:bg-[#EAECEF] hover:text-fg-primary disabled:opacity-45',
};

const SIZES = {
  sm: 'min-h-[36px] px-3.5 text-[13px] rounded-full',
  md: 'min-h-[44px] px-5 text-[14px] rounded-full',
  lg: 'min-h-[48px] px-6 text-[15px] rounded-full',
};

export function Spinner({ className = 'w-4 h-4' }) {
  return (
    <svg
      className={`animate-spin ${className}`}
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 24 24"
      aria-hidden="true"
    >
      <circle
        className="opacity-25"
        cx="12"
        cy="12"
        r="10"
        stroke="currentColor"
        strokeWidth="3.5"
      />
      <path
        className="opacity-85"
        fill="currentColor"
        d="M4 12a8 8 0 018-8v3.5a4.5 4.5 0 00-4.5 4.5H4z"
      />
    </svg>
  );
}

export default function Button({
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  type = 'button',
  className = '',
  children,
  ...props
}) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={`group pressable inline-flex items-center justify-center gap-1.5 font-medium tracking-[-0.01em] whitespace-nowrap select-none disabled:cursor-not-allowed ${VARIANTS[variant] || VARIANTS.primary} ${SIZES[size] || SIZES.md} ${className}`}
      {...props}
    >
      {loading && <Spinner className="w-4 h-4 shrink-0" />}
      {children}
    </button>
  );
}
