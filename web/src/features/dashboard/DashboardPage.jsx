import { useState, useEffect, useMemo } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { getBookings } from '../booking/api/bookingApi';
import { getServices } from '../catalog/api/serviceApi';
import { getCurrentWeather } from '../weather/api/weatherApi';
import StatusTimeline from '../staff/components/StatusTimeline';
import Navbar from '../../shared/components/Navbar';
import Button from '../../shared/components/ui/Button';
import StatusBadge from '../../shared/components/ui/StatusBadge';
import { ArrowRightIcon } from '../../shared/components/ui/Icons';

function formatShortDate(dateStr) {
  if (!dateStr) return '—';
  return new Date(dateStr).toLocaleDateString('en-PH', {
    month: 'short',
    day: 'numeric',
  });
}

export default function DashboardPage() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user') || '{}');

  const [bookings, setBookings] = useState([]);
  const [services, setServices] = useState([]);
  const [weather, setWeather] = useState(null);
  const [loadingBookings, setLoadingBookings] = useState(true);
  const [loadingServices, setLoadingServices] = useState(true);

  useEffect(() => {
    let cancelled = false;

    getBookings()
      .then((res) => {
        if (cancelled) return;
        const data = Array.isArray(res.data) ? res.data : res.data?.data || [];
        setBookings(data);
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setLoadingBookings(false);
      });

    getServices()
      .then((res) => {
        if (cancelled) return;
        const raw = res.data;
        const list = Array.isArray(raw) ? raw : raw?.data ?? [];
        setServices(list.filter((s) => s.isActive ?? s.is_active ?? true));
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setLoadingServices(false);
      });

    getCurrentWeather()
      .then((res) => {
        if (cancelled) return;
        if (res.data?.success && res.data.data) setWeather(res.data.data);
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, []);

  const activeOrder = useMemo(
    () => bookings.find((b) => !['COMPLETED', 'CANCELLED'].includes(b.status)) || null,
    [bookings]
  );

  const now = new Date();
  const greeting = (() => {
    const h = now.getHours();
    if (h < 12) return 'Good morning';
    if (h < 18) return 'Good afternoon';
    return 'Good evening';
  })();

  const dateStr = now.toLocaleDateString('en-PH', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
  });

  const weatherSummary = weather
    ? `${weather.city || 'Cebu City'} ${Math.round(weather.temperature)}°C ${weather.condition || ''}`.trim()
    : null;

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      <main className="flex-1 w-full max-w-content mx-auto px-4 sm:px-6 pt-4 pb-20 space-y-12">
        {/* Greeting Header */}
        <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="tabular text-[13px] font-medium text-fg-secondary">
              {dateStr}
              {weatherSummary ? ` · ${weatherSummary}` : ''}
            </p>
            <h1 className="text-[32px] sm:text-[38px] font-semibold text-fg-primary tracking-[-0.032em] leading-[1.12] mt-1.5">
              {greeting}
              {user.firstName ? `, ${user.firstName}` : ''}
            </h1>
          </div>

          <Button id="dashboard-book-now-btn" onClick={() => navigate('/book/step1')}>
            Reserve a Slot
          </Button>
        </header>

        {/* Active Cycle Hero Card */}
        <section aria-label="Active laundry cycle">
          {loadingBookings ? (
            <div className="studio-card-hero p-7 sm:p-8 animate-pulse space-y-6">
              <div className="flex items-center justify-between">
                <div className="space-y-2.5">
                  <div className="h-7 w-56 rounded-lg bg-black/[0.06]" />
                  <div className="h-4 w-44 rounded bg-black/[0.04]" />
                </div>
                <div className="h-7 w-24 rounded-full bg-black/[0.06]" />
              </div>
              <div className="h-5 w-full rounded-full bg-black/[0.05]" />
            </div>
          ) : activeOrder ? (
            <div className="studio-card-hero p-7 sm:p-9 space-y-7">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                <div className="space-y-1.5">
                  <div className="flex items-center gap-3 flex-wrap">
                    <h2 className="text-[24px] sm:text-[26px] font-semibold text-fg-primary tracking-[-0.025em] leading-snug">
                      {activeOrder.service?.name || 'Laundry Cycle'}
                    </h2>
                    <StatusBadge status={activeOrder.status} />
                  </div>
                  <p className="tabular text-[14px] text-fg-secondary">
                    #{activeOrder.id} · {formatShortDate(activeOrder.timeSlot?.slotDate)}
                    {activeOrder.timeSlot?.startTime &&
                      `, ${activeOrder.timeSlot.startTime}–${activeOrder.timeSlot.endTime}`}
                    {activeOrder.estimatedWeightKg != null &&
                      ` · ${activeOrder.estimatedWeightKg} kg`}
                  </p>
                </div>

                <div className="flex sm:flex-col items-center sm:items-end justify-between gap-1.5 shrink-0">
                  <span className="tabular text-[22px] font-semibold text-fg-primary tracking-[-0.02em]">
                    ₱{Number(activeOrder.totalAmount || 0).toFixed(2)}
                  </span>
                  <Link
                    to="/orders"
                    className="group inline-flex items-center gap-1 text-[13px] font-medium text-accent hover:text-accent-hover transition-colors"
                  >
                    <span>Track order</span>
                    <ArrowRightIcon className="w-3.5 h-3.5 transition-transform duration-150 group-hover:translate-x-0.5" />
                  </Link>
                </div>
              </div>

              <div className="pt-1">
                <StatusTimeline currentStatus={activeOrder.status} />
              </div>
            </div>
          ) : (
            <div className="studio-card-hero p-7 sm:p-9 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
              <div>
                <h2 className="text-[22px] sm:text-[24px] font-semibold text-fg-primary tracking-[-0.025em]">
                  No active laundry cycles
                </h2>
                <p className="text-[14px] text-fg-secondary mt-1 max-w-md">
                  Select a service below to inspect open 2-hour drop-off windows.
                </p>
              </div>
              <Link
                to="/orders"
                className="group inline-flex items-center gap-1 text-[14px] font-medium text-accent hover:text-accent-hover transition-colors shrink-0"
              >
                <span>Past bookings</span>
                <ArrowRightIcon className="w-3.5 h-3.5 transition-transform duration-150 group-hover:translate-x-0.5" />
              </Link>
            </div>
          )}
        </section>

        {/* Quick Reserve — Clean Typographic Cards */}
        <section aria-label="Quick reserve services" className="space-y-5">
          <div className="flex items-baseline justify-between gap-4">
            <div>
              <h2 className="text-[20px] font-semibold text-fg-primary tracking-[-0.02em]">
                Quick Reserve
              </h2>
              <p className="text-[14px] text-fg-secondary mt-0.5">
                Choose a cycle to jump straight into open time slots.
              </p>
            </div>
            <Link
              to="/services"
              className="group inline-flex items-center gap-1 text-[14px] font-medium text-accent hover:text-accent-hover transition-colors shrink-0"
            >
              <span>All services</span>
              <ArrowRightIcon className="w-3.5 h-3.5 transition-transform duration-150 group-hover:translate-x-0.5" />
            </Link>
          </div>

          {loadingServices ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {[1, 2, 3].map((i) => (
                <div key={i} className="studio-card p-6 space-y-4 animate-pulse">
                  <div className="h-5 w-2/3 rounded bg-black/[0.06]" />
                  <div className="h-4 w-full rounded bg-black/[0.04]" />
                  <div className="h-6 w-24 rounded bg-black/[0.06] pt-4" />
                </div>
              ))}
            </div>
          ) : services.length === 0 ? (
            <div className="studio-card p-10 text-center">
              <img
                src="/brand/sudsy-mark-mono.svg"
                alt=""
                aria-hidden="true"
                className="w-7 h-7 mx-auto mb-3 opacity-25"
              />
              <p className="text-[15px] font-medium text-fg-primary">No services available yet</p>
              <p className="text-[13px] text-fg-muted mt-1">
                Active laundry cycles will appear here once published.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {services.slice(0, 6).map((service) => {
                const price = Number(service.pricePerKg ?? service.price_per_kg ?? 0);
                const hours = service.estimatedDurationHours ?? service.estimated_duration_hours;

                return (
                  <button
                    key={service.id}
                    type="button"
                    onClick={() => navigate(`/book/step2?serviceId=${service.id}`)}
                    className="studio-card-interactive h-full p-6 text-left flex flex-col justify-between gap-6 group"
                  >
                    <div className="space-y-2">
                      <div className="flex items-baseline justify-between gap-3">
                        <h3 className="text-[18px] font-semibold text-fg-primary tracking-[-0.02em] leading-snug">
                          {service.name}
                        </h3>
                        {hours != null && (
                          <span className="tabular text-[12px] font-medium text-fg-muted shrink-0">
                            ~{hours} {Number(hours) === 1 ? 'hr' : 'hrs'}
                          </span>
                        )}
                      </div>
                      <p className="text-[14px] text-fg-secondary line-clamp-2 leading-relaxed">
                        {service.description || 'Standard wash and care cycle.'}
                      </p>
                    </div>

                    <div className="flex items-baseline justify-between pt-4 border-t border-black/[0.06]">
                      <span className="tabular text-[20px] font-semibold text-fg-primary tracking-[-0.02em]">
                        ₱{price.toFixed(2)}
                        <span className="text-[13px] font-normal text-fg-muted"> / kg</span>
                      </span>
                      <span className="inline-flex items-center gap-1 text-[13px] font-medium text-accent group-hover:text-accent-hover transition-colors">
                        <span>Select</span>
                        <ArrowRightIcon className="w-3.5 h-3.5 transition-transform duration-150 group-hover:translate-x-0.5" />
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
