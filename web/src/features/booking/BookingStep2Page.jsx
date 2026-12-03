import { useEffect, useState, useMemo, useCallback } from 'react';
import { useNavigate, useSearchParams, useLocation } from 'react-router-dom';
import { getSlots } from '../timeslot/api/slotApi';
import { getServices } from '../catalog/api/serviceApi';
import BookingConfiguratorShell from './components/BookingConfiguratorShell';
import Button from '../../shared/components/ui/Button';

function formatTime(timeStr) {
  if (!timeStr) return '';
  const [hours, minutes] = timeStr.split(':');
  const d = new Date();
  d.setHours(Number(hours), Number(minutes), 0, 0);
  return d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
}

export default function BookingStep2Page() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const location = useLocation();
  const serviceId = searchParams.get('serviceId')
    ? Number(searchParams.get('serviceId'))
    : location.state?.serviceId
    ? Number(location.state.serviceId)
    : null;

  const [service, setService] = useState(null);
  const [slots, setSlots] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [selectedDate, setSelectedDate] = useState(() => {
    const today = new Date();
    const offset = today.getTimezoneOffset() * 60000;
    return new Date(today.getTime() - offset).toISOString().split('T')[0];
  });
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [weight, setWeight] = useState(3);

  const upcomingDates = useMemo(() => {
    const dates = [];
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    for (let i = 0; i < 7; i++) {
      const d = new Date(today);
      d.setDate(today.getDate() + i);
      const yyyy = d.getFullYear();
      const mm = String(d.getMonth() + 1).padStart(2, '0');
      const dd = String(d.getDate()).padStart(2, '0');
      const dateStr = `${yyyy}-${mm}-${dd}`;
      dates.push({
        dateStr,
        dayName: i === 0 ? 'Today' : d.toLocaleDateString('en-US', { weekday: 'short' }),
        dateNumber: d.getDate(),
        fullDateLabel: d.toLocaleDateString('en-US', {
          weekday: 'long',
          month: 'short',
          day: 'numeric',
        }),
      });
    }
    return dates;
  }, []);

  useEffect(() => {
    if (!serviceId) {
      navigate('/services');
      return;
    }

    let cancelled = false;
    getServices()
      .then((res) => {
        if (cancelled) return;
        const raw = res.data;
        const list = Array.isArray(raw) ? raw : raw?.data ?? [];
        const found = list.find((s) => s.id === serviceId);
        if (found) setService(found);
        else navigate('/services');
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, [serviceId, navigate]);

  const fetchSlots = useCallback((dateStr) => {
    setLoading(true);
    setError(null);
    setSelectedSlot(null);

    getSlots(dateStr)
      .then((res) => {
        const raw = res.data;
        const list = Array.isArray(raw) ? raw : raw?.data ?? [];
        setSlots(list);
      })
      .catch(() => {
        setError('Could not load time slots for this date.');
      })
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    fetchSlots(selectedDate);
  }, [selectedDate, fetchSlots]);

  const canContinue = Boolean(selectedDate && selectedSlot && weight >= 1);

  const handleContinue = () => {
    if (!canContinue) return;
    navigate(`/book/step3?serviceId=${serviceId}&slotId=${selectedSlot.id}`, {
      state: { service, slot: selectedSlot, weight },
    });
  };

  const selectedDateInfo = upcomingDates.find((d) => d.dateStr === selectedDate);
  const price = Number(service?.pricePerKg ?? service?.price_per_kg ?? 0);
  const estimatedTotal = service ? price * weight : null;

  return (
    <BookingConfiguratorShell
      step={2}
      title="Pick a slot & load weight"
      subtitle="Slots lock in real time when you confirm at checkout."
      service={service}
      dateLabel={selectedDateInfo?.fullDateLabel}
      slotLabel={
        selectedSlot
          ? `${formatTime(selectedSlot.startTime)} – ${formatTime(selectedSlot.endTime)}`
          : null
      }
      weight={weight}
      estimatedTotal={estimatedTotal}
      primaryLabel="Continue to Review"
      primaryDisabled={!canContinue}
      onPrimary={handleContinue}
      onBack={() => navigate(`/book/step1?serviceId=${serviceId}`)}
      backLabel="Change Service"
      primaryId="booking-step2-continue"
      backId="booking-step2-back"
    >
      {/* 7-Day Date Pill Strip */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-[14px] font-semibold text-fg-primary">Drop-off Date</h2>
          <span className="tabular text-[12px] text-fg-muted">
            {selectedDateInfo?.fullDateLabel}
          </span>
        </div>

        <div
          role="tablist"
          aria-label="Select drop-off date"
          className="flex gap-2 overflow-x-auto hide-scrollbar p-1.5 rounded-[20px] bg-[#EEF2F6]"
        >
          {upcomingDates.map((item) => {
            const isSelected = item.dateStr === selectedDate;
            return (
              <button
                key={item.dateStr}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setSelectedDate(item.dateStr)}
                className={`pressable flex-1 min-w-[64px] py-2.5 px-2 rounded-[14px] flex flex-col items-center justify-center transition-all duration-200 ${
                  isSelected
                    ? 'bg-white text-fg-primary shadow-[0_2px_8px_rgba(15,23,42,0.09),0_0_0_1px_rgba(13,13,15,0.04)]'
                    : 'text-fg-secondary hover:text-fg-primary'
                }`}
              >
                <span className={`text-[11px] font-medium ${isSelected ? 'text-accent' : 'text-fg-muted'}`}>
                  {item.dayName}
                </span>
                <span className="tabular text-[18px] font-semibold leading-tight mt-0.5">
                  {item.dateNumber}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 2-Layer Time Window Matrix with Cerulean Blue Selection & Tangerine Urgency */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-[14px] font-semibold text-fg-primary">Available Windows</h2>
          {!loading && !error && slots.length > 0 && (
            <span className="tabular text-[12px] font-medium text-fg-muted">
              {slots.filter((s) => s.currentBookingCount < s.maxCapacity).length} of {slots.length} open
            </span>
          )}
        </div>

        {error ? (
          <div className="studio-card p-8 text-center">
            <p className="text-[14px] font-medium text-[#B84309] mb-4">{error}</p>
            <Button variant="secondary" size="sm" onClick={() => fetchSlots(selectedDate)}>
              Retry
            </Button>
          </div>
        ) : loading ? (
          <div className="grid gap-3.5 sm:grid-cols-2">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="studio-card p-4 space-y-3 animate-pulse">
                <div className="h-4 w-32 rounded bg-black/[0.06]" />
                <div className="h-1.5 w-full rounded-full bg-black/[0.05]" />
              </div>
            ))}
          </div>
        ) : slots.length === 0 ? (
          <div className="studio-card p-10 text-center">
            <img
              src="/brand/sudsy-mark-mono.svg"
              alt=""
              aria-hidden="true"
              className="w-7 h-7 mx-auto mb-3 opacity-25"
            />
            <p className="text-[15px] font-medium text-fg-primary">No windows for this date</p>
            <p className="text-[13px] text-fg-muted mt-1">Select another day above.</p>
          </div>
        ) : (
          <div className="grid gap-3.5 sm:grid-cols-2">
            {slots.map((slot) => {
              const maxCap = Math.max(1, Number(slot.maxCapacity || 1));
              const used = Number(slot.currentBookingCount || 0);
              const remaining = Math.max(0, maxCap - used);
              const isFull = remaining === 0;
              const isUrgent = !isFull && (remaining === 1 || used / maxCap >= 0.8);
              const fillPct = Math.min(100, Math.round((used / maxCap) * 100));
              const isSelected = selectedSlot?.id === slot.id;

              return (
                <button
                  key={slot.id}
                  type="button"
                  disabled={isFull}
                  aria-pressed={isSelected}
                  onClick={() => setSelectedSlot(slot)}
                  className={`pressable text-left p-4 rounded-[20px] transition-all duration-200 space-y-3 ${
                    isFull
                      ? 'bg-[#F4F6F9] text-fg-muted cursor-not-allowed opacity-55'
                      : isSelected
                      ? 'bg-[rgba(22,119,242,0.04)] shadow-[0_0_0_1.5px_#1677F2,0_10px_28px_-12px_rgba(22,119,242,0.16)]'
                      : 'studio-card hover:shadow-card-hover'
                  }`}
                >
                  {/* Layer 1: Time Window + Concise Availability / Tangerine Urgency */}
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`tabular text-[15px] font-semibold tracking-[-0.015em] ${
                        isFull ? 'text-fg-muted' : 'text-fg-primary'
                      }`}
                    >
                      {formatTime(slot.startTime)} – {formatTime(slot.endTime)}
                    </span>

                    {isFull ? (
                      <span className="tabular text-[12px] font-medium text-fg-muted shrink-0">
                        Full
                      </span>
                    ) : isUrgent ? (
                      <span className="tabular px-2 py-0.5 rounded-full bg-[#FFF4ED] text-[#B84309] text-[12px] font-medium shrink-0">
                        {remaining} left
                      </span>
                    ) : (
                      <span
                        className={`tabular text-[12px] font-medium shrink-0 ${
                          isSelected ? 'text-accent font-semibold' : 'text-fg-secondary'
                        }`}
                      >
                        {remaining} left
                      </span>
                    )}
                  </div>

                  {/* Layer 2: Capacity Bar (Blue normal, Tangerine Orange urgent, Gray full) */}
                  <div className="h-[4px] w-full rounded-full bg-black/[0.07] overflow-hidden">
                    <div
                      style={{ width: `${fillPct}%` }}
                      className={`h-full rounded-full transition-all duration-300 ${
                        isFull
                          ? 'bg-[#9CA3AF]'
                          : isUrgent
                          ? 'bg-[#F97316]'
                          : 'bg-accent'
                      }`}
                    />
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Tactile Weight Stepper Card */}
      <div className="studio-card p-5 flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h2 className="text-[15px] font-semibold text-fg-primary">Estimated Load Weight</h2>
          <p className="text-[13px] text-fg-secondary mt-0.5">
            Adjust to preview your total (1–30 kg).
          </p>
        </div>

        <div className="flex items-center gap-3 p-1.5 rounded-full bg-[#EEF2F6]">
          <button
            type="button"
            aria-label="Decrease weight"
            onClick={() => setWeight((w) => Math.max(1, w - 1))}
            disabled={weight <= 1}
            className="pressable w-10 h-10 rounded-full bg-white shadow-[0_1px_3px_rgba(15,23,42,0.09)] flex items-center justify-center text-fg-primary disabled:opacity-35"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.9">
              <path strokeLinecap="round" d="M5 12h14" />
            </svg>
          </button>
          <span className="tabular min-w-[64px] text-center text-[17px] font-semibold text-fg-primary">
            {weight} kg
          </span>
          <button
            type="button"
            aria-label="Increase weight"
            onClick={() => setWeight((w) => Math.min(30, w + 1))}
            disabled={weight >= 30}
            className="pressable w-10 h-10 rounded-full bg-white shadow-[0_1px_3px_rgba(15,23,42,0.09)] flex items-center justify-center text-fg-primary disabled:opacity-35"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.9">
              <path strokeLinecap="round" d="M12 5v14m7-7H5" />
            </svg>
          </button>
        </div>
      </div>
    </BookingConfiguratorShell>
  );
}
