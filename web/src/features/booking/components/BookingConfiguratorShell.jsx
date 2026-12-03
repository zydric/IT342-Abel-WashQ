import React from 'react';
import Navbar from '../../../shared/components/Navbar';
import Button from '../../../shared/components/ui/Button';
import { ArrowLeftIcon } from '../../../shared/components/ui/Icons';

const STEPS = [
  { number: 1, label: 'Service', shortLabel: 'Service' },
  { number: 2, label: 'Slot & Weight', shortLabel: 'Slot' },
  { number: 3, label: 'Review & Pay', shortLabel: 'Review' },
];

export default function BookingConfiguratorShell({
  step,
  title,
  subtitle,
  service,
  slotLabel,
  dateLabel,
  weight,
  estimatedTotal,
  primaryLabel,
  primaryDisabled,
  primaryLoading,
  onPrimary,
  onBack,
  backLabel = 'Back',
  primaryId,
  backId,
  children,
}) {
  const price = service ? Number(service.pricePerKg ?? service.price_per_kg ?? 0) : null;

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      <main className="flex-1 w-full max-w-content mx-auto px-4 sm:px-6 pt-4 pb-32 lg:pb-20 space-y-8">
        {/* Compact Apple Step Indicator */}
        <nav aria-label="Booking progress" className="overflow-x-auto hide-scrollbar">
          <ol className="inline-flex items-center gap-1.5 sm:gap-2 p-1.5 rounded-full bg-[#EEF2F6]">
            {STEPS.map((s) => {
              const isActive = s.number === step;
              const isCompleted = s.number < step;
              return (
                <li
                  key={s.number}
                  aria-current={isActive ? 'step' : undefined}
                  className={`flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3.5 py-1.5 rounded-full text-[12px] sm:text-[13px] font-medium whitespace-nowrap transition-all duration-200 ${
                    isActive
                      ? 'bg-white text-fg-primary shadow-[0_1px_3px_rgba(15,23,42,0.10)]'
                      : isCompleted
                      ? 'text-accent'
                      : 'text-fg-muted'
                  }`}
                >
                  <span
                    className={`tabular w-5 h-5 rounded-full flex items-center justify-center text-[11px] font-semibold ${
                      isCompleted
                        ? 'bg-accent text-white'
                        : isActive
                        ? 'bg-[#F2F2F5] text-accent'
                        : 'bg-black/[0.06] text-fg-muted'
                    }`}
                  >
                    {isCompleted ? (
                      <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="3">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                      </svg>
                    ) : (
                      s.number
                    )}
                  </span>
                  <span className="sm:hidden">{s.shortLabel}</span>
                  <span className="hidden sm:inline">{s.label}</span>
                </li>
              );
            })}
          </ol>
        </nav>

        {/* Split Configurator Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Interactive Canvas */}
          <div key={step} className="lg:col-span-7 min-w-0 animate-step space-y-6">
            <header>
              <h1 className="text-[28px] sm:text-[34px] font-semibold text-fg-primary tracking-[-0.03em] leading-[1.14]">
                {title}
              </h1>
              {subtitle && (
                <p className="text-[15px] text-fg-secondary mt-1.5">{subtitle}</p>
              )}
            </header>

            {children}
          </div>

          {/* Right Persistent Floating Liquid Glass Live Receipt (Desktop) */}
          <aside className="hidden lg:block lg:col-span-5 lg:sticky lg:top-24">
            <div className="liquid-glass rounded-[28px] p-6 sm:p-7 space-y-5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <img
                    src="/brand/sudsy-mark-mono.svg"
                    alt=""
                    aria-hidden="true"
                    className="w-4 h-4 opacity-30"
                  />
                  <h2 className="text-[16px] font-semibold text-fg-primary tracking-[-0.015em]">
                    Live Summary
                  </h2>
                </div>
                <span className="tabular text-[12px] font-medium text-fg-muted">
                  Step {step} of 3
                </span>
              </div>

              <div className="space-y-3.5 rounded-[18px] bg-white/80 p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.92),0_0_0_1px_rgba(13,13,15,0.04)]">
                {/* Service Row */}
                <div className="flex items-baseline justify-between gap-3">
                  <span className="text-[13px] text-fg-muted">Service</span>
                  <span className="text-[14px] font-semibold text-fg-primary text-right">
                    {service ? service.name : 'Not selected'}
                  </span>
                </div>

                {price != null && (
                  <div className="flex items-baseline justify-between gap-3">
                    <span className="text-[13px] text-fg-muted">Rate</span>
                    <span className="tabular text-[13px] font-medium text-fg-secondary">
                      ₱{price.toFixed(2)} / kg
                    </span>
                  </div>
                )}

                <div className="h-px bg-black/[0.055]" />

                {/* Drop-off Window */}
                <div className="flex items-baseline justify-between gap-3">
                  <span className="text-[13px] text-fg-muted">Drop-off</span>
                  <div className="text-right">
                    <p className="text-[14px] font-medium text-fg-primary">
                      {dateLabel || 'Choose date'}
                    </p>
                    {slotLabel && (
                      <p className="tabular text-[12px] text-fg-muted mt-0.5">{slotLabel}</p>
                    )}
                  </div>
                </div>

                {weight != null && (
                  <div className="flex items-baseline justify-between gap-3">
                    <span className="text-[13px] text-fg-muted">Weight</span>
                    <span className="tabular text-[14px] font-medium text-fg-primary">
                      {weight} kg
                    </span>
                  </div>
                )}
              </div>

              {/* Live Total */}
              <div className="px-1">
                <div className="flex items-baseline justify-between">
                  <span className="text-[14px] font-medium text-fg-secondary">
                    Estimated Total
                  </span>
                  <span className="tabular text-[26px] font-semibold text-fg-primary tracking-[-0.025em]">
                    {estimatedTotal != null ? `₱${estimatedTotal.toFixed(2)}` : '—'}
                  </span>
                </div>
                <p className="text-[12px] text-fg-muted mt-1">
                  Final charge adjusts to actual shop scale weight.
                </p>
              </div>

              {/* Actions */}
              <div className="space-y-2.5 pt-1">
                <Button
                  id={primaryId}
                  size="lg"
                  className="w-full"
                  disabled={primaryDisabled}
                  loading={primaryLoading}
                  onClick={onPrimary}
                >
                  {primaryLabel}
                </Button>
                {onBack && (
                  <Button
                    id={backId}
                    variant="ghost"
                    size="sm"
                    className="w-full"
                    disabled={primaryLoading}
                    onClick={onBack}
                  >
                    <ArrowLeftIcon className="w-3.5 h-3.5 transition-transform duration-150 group-hover:-translate-x-0.5" />
                    <span>{backLabel}</span>
                  </Button>
                )}
              </div>
            </div>
          </aside>
        </div>
      </main>

      {/* Mobile Sticky Liquid Glass Summary Dock */}
      <div className="lg:hidden fixed bottom-3 left-3 right-3 z-navbar">
        <div className="liquid-glass-strong rounded-[22px] px-4 py-3 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[11px] font-medium text-fg-muted leading-none">
              {estimatedTotal != null ? 'Estimated Total' : service ? service.name : 'Select a service'}
            </p>
            <p className="tabular text-[18px] font-semibold text-fg-primary tracking-[-0.02em] leading-tight mt-0.5 truncate">
              {estimatedTotal != null
                ? `₱${estimatedTotal.toFixed(2)}`
                : price != null
                ? `₱${price.toFixed(2)} / kg`
                : '—'}
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {onBack && (
              <Button variant="secondary" size="sm" onClick={onBack} disabled={primaryLoading}>
                Back
              </Button>
            )}
            <Button
              size="sm"
              disabled={primaryDisabled}
              loading={primaryLoading}
              onClick={onPrimary}
            >
              {primaryLabel}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
