import React from 'react';

/**
 * Minimal Braun-inspired geometric appliance glyphs (1.75px uniform stroke).
 */
export default function ApplianceIcon({ name = '', className = 'w-5 h-5' }) {
  const lower = name.toLowerCase();

  if (lower.includes('iron') || lower.includes('press')) {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
        <path d="M4 16.5h16l-1.5-5.5a3 3 0 00-2.9-2.2H9.5" />
        <path d="M4 16.5a4 4 0 014-4h11" />
        <path d="M9 8.8V6.5h4.5" />
      </svg>
    );
  }

  if (lower.includes('dry clean')) {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
        <path d="M12 6a2 2 0 10-2-2" />
        <path d="M12 6v2l8 5.2a1.2 1.2 0 01-.65 2.2H4.65A1.2 1.2 0 014 13.2L12 8z" />
        <path d="M6.5 18.5h11" />
      </svg>
    );
  }

  if (lower.includes('fold')) {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
        <rect x="4" y="6" width="16" height="4" rx="1" />
        <rect x="4" y="10" width="16" height="4" rx="1" />
        <rect x="4" y="14" width="16" height="4" rx="1" />
      </svg>
    );
  }

  if (lower.includes('dry')) {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
        <rect x="4" y="3.5" width="16" height="17" rx="2.5" />
        <circle cx="12" cy="13.5" r="4.5" />
        <path d="M7.5 6.8h2" />
        <circle cx="16" cy="6.8" r="0.8" fill="currentColor" stroke="none" />
      </svg>
    );
  }

  // Default: Front-load washer drum
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <rect x="4" y="3.5" width="16" height="17" rx="2.5" />
      <circle cx="12" cy="13.5" r="4.5" />
      <path d="M8.5 13.8c1.2-1 2.4-1 3.5 0s2.3 1 3.5 0" />
      <path d="M7.5 6.8h2.5" />
      <circle cx="16" cy="6.8" r="0.8" fill="currentColor" stroke="none" />
    </svg>
  );
}
