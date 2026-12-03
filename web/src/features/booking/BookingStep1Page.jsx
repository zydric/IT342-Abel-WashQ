import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { getServices } from '../catalog/api/serviceApi';
import BookingConfiguratorShell from './components/BookingConfiguratorShell';
import Button from '../../shared/components/ui/Button';

export default function BookingStep1Page() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const preselectedId = searchParams.get('serviceId')
    ? Number(searchParams.get('serviceId'))
    : null;

  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedId, setSelectedId] = useState(preselectedId);

  const loadServices = () => {
    setLoading(true);
    setError(null);
    getServices()
      .then((res) => {
        const raw = res.data;
        const list = Array.isArray(raw) ? raw : raw?.data ?? [];
        setServices(list.filter((s) => s.isActive ?? s.is_active ?? true));
      })
      .catch((err) => {
        setError(
          err?.response?.data?.error?.message ||
            err?.message ||
            'Failed to load services.'
        );
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadServices();
  }, []);

  const selectedService = services.find((s) => s.id === selectedId) || null;

  const handleContinue = () => {
    if (!selectedId) return;
    navigate(`/book/step2?serviceId=${selectedId}`);
  };

  return (
    <BookingConfiguratorShell
      step={1}
      title="Choose your wash cycle"
      subtitle="Select the service that matches your load. You'll pick a drop-off slot next."
      service={selectedService}
      primaryLabel="Continue to Slots"
      primaryDisabled={!selectedId}
      onPrimary={handleContinue}
      onBack={() => navigate('/services')}
      backLabel="Back to Services"
      primaryId="booking-step1-continue"
      backId="booking-step1-back"
    >
      {error && !loading ? (
        <div className="studio-card p-8 text-center">
          <p className="text-[16px] font-semibold text-fg-primary">Unable to load services</p>
          <p className="text-[14px] text-fg-secondary mt-1 mb-5">{error}</p>
          <Button variant="secondary" onClick={loadServices}>
            Retry
          </Button>
        </div>
      ) : (
        <div id="booking-step1-grid" className="space-y-3" role="radiogroup" aria-label="Select a laundry service">
          {loading ? (
            Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="studio-card p-5 animate-pulse flex items-center justify-between gap-4">
                <div className="space-y-2 flex-1">
                  <div className="h-5 w-44 rounded bg-black/[0.06]" />
                  <div className="h-3.5 w-3/4 rounded bg-black/[0.04]" />
                </div>
                <div className="h-6 w-20 rounded bg-black/[0.06]" />
              </div>
            ))
          ) : services.length === 0 ? (
            <div className="studio-card p-10 text-center">
              <p className="text-[15px] font-semibold text-fg-primary">No services available</p>
              <p className="text-[13px] text-fg-muted mt-1">Please check back later.</p>
            </div>
          ) : (
            services.map((service) => {
              const selected = selectedId === service.id;
              const price = Number(service.pricePerKg ?? service.price_per_kg ?? 0);
              const hours = service.estimatedDurationHours ?? service.estimated_duration_hours;

              return (
                <button
                  key={service.id}
                  id={`select-service-${service.id}`}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => setSelectedId(service.id)}
                  className={`pressable w-full text-left rounded-[22px] p-5 flex items-center justify-between gap-5 transition-all duration-200 ${
                    selected
                      ? 'bg-[rgba(22,119,242,0.04)] shadow-[0_0_0_1.5px_#1677F2,0_10px_28px_-12px_rgba(22,119,242,0.16)]'
                      : 'studio-card hover:shadow-card-hover'
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-baseline gap-2.5 flex-wrap">
                      <h2 className="text-[17px] font-semibold text-fg-primary tracking-[-0.018em]">
                        {service.name}
                      </h2>
                      {hours != null && (
                        <span className="tabular text-[12px] font-medium text-fg-muted">
                          ~{hours} hrs
                        </span>
                      )}
                    </div>
                    <p className="text-[13px] text-fg-secondary mt-1 line-clamp-2">
                      {service.description || 'Standard laundry care cycle.'}
                    </p>
                  </div>

                  <div className="flex items-center gap-4 shrink-0">
                    <div className="text-right">
                      <p className="tabular text-[18px] font-semibold text-fg-primary tracking-[-0.02em]">
                        ₱{price.toFixed(2)}
                      </p>
                      <p className="text-[12px] text-fg-muted">per kg</p>
                    </div>

                    <span
                      aria-hidden="true"
                      className={`w-6 h-6 rounded-full flex items-center justify-center transition-colors ${
                        selected
                          ? 'bg-accent text-white'
                          : 'bg-[#F1F3F6] text-transparent'
                      }`}
                    >
                      <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="3">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                      </svg>
                    </span>
                  </div>
                </button>
              );
            })
          )}
        </div>
      )}
    </BookingConfiguratorShell>
  );
}
