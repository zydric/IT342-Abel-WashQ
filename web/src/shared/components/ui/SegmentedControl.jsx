import React, { useRef, useLayoutEffect, useEffect, useState, useCallback } from 'react';

export default function SegmentedControl({
  options,
  value,
  onChange,
  ariaLabel = 'Filter options',
  size = 'md',
  className = '',
}) {
  const containerRef = useRef(null);
  const itemRefs = useRef({});
  const [thumb, setThumb] = useState({ left: 0, width: 0, ready: false });

  const measure = useCallback(() => {
    const activeEl = itemRefs.current[value];
    if (!activeEl) return;
    setThumb({
      left: activeEl.offsetLeft,
      width: activeEl.offsetWidth,
      ready: true,
    });
  }, [value]);

  useLayoutEffect(() => {
    measure();
    const raf = requestAnimationFrame(measure);
    return () => cancelAnimationFrame(raf);
  }, [measure, options]);

  useEffect(() => {
    let cancelled = false;
    if (document.fonts?.ready) {
      document.fonts.ready.then(() => {
        if (!cancelled) measure();
      });
    }
    const ro =
      typeof ResizeObserver !== 'undefined' && containerRef.current
        ? new ResizeObserver(() => measure())
        : null;
    if (ro && containerRef.current) ro.observe(containerRef.current);
    window.addEventListener('resize', measure);
    return () => {
      cancelled = true;
      ro?.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, [measure]);

  const padCls = size === 'sm' ? 'px-3 py-1.5 text-[13px]' : 'px-4 py-2 text-[13px]';

  return (
    <div
      ref={containerRef}
      role="tablist"
      aria-label={ariaLabel}
      className={`relative inline-flex items-center p-1 rounded-full bg-[#EEF2F6] overflow-x-auto hide-scrollbar max-w-full ${className}`}
    >
      <span
        aria-hidden="true"
        style={{
          transform: `translate3d(${thumb.left}px, 0, 0)`,
          width: `${thumb.width}px`,
          opacity: thumb.ready ? 1 : 0,
          transition: thumb.ready
            ? 'transform 240ms var(--ease-apple), width 240ms var(--ease-apple), opacity 140ms ease'
            : 'none',
        }}
        className="pointer-events-none absolute top-1 bottom-1 left-0 rounded-full bg-white shadow-[0_1px_3px_rgba(0,0,0,0.09),0_0_0_1px_rgba(17,17,19,0.04)]"
      />

      {options.map((opt) => {
        const active = opt.id === value;
        return (
          <button
            key={opt.id}
            ref={(el) => {
              itemRefs.current[opt.id] = el;
            }}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(opt.id)}
            className={`relative z-10 rounded-full font-medium whitespace-nowrap select-none transition-colors duration-150 ${padCls} ${
              active ? 'text-fg-primary' : 'text-fg-secondary hover:text-fg-primary'
            }`}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}
