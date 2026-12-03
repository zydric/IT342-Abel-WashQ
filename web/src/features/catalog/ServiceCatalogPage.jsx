import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getServices } from './api/serviceApi';
import Navbar from '../../shared/components/Navbar';
import Button from '../../shared/components/ui/Button';
import Toast from '../../shared/components/ui/Toast';

function SkeletonCard() {
  return (
    <div className="studio-card p-6 flex flex-col gap-5 animate-pulse">
      <div className="space-y-2.5">
        <div className="h-5 w-2/3 rounded bg-black/[0.06]" />
        <div className="h-4 w-full rounded bg-black/[0.04]" />
        <div className="h-4 w-4/5 rounded bg-black/[0.04]" />
      </div>
      <div className="pt-4 mt-auto border-t border-black/[0.06] flex items-center justify-between">
        <div className="h-6 w-24 rounded bg-black/[0.06]" />
        <div className="h-9 w-24 rounded-full bg-black/[0.05]" />
      </div>
    </div>
  );
}

function ServiceCard({ service, onBook }) {
  const price = Number(service.pricePerKg ?? service.price_per_kg ?? 0);
  const hours = service.estimatedDurationHours ?? service.estimated_duration_hours;

  return (
    <article className="studio-card-interactive h-full p-6 flex flex-col justify-between gap-6">
      <div className="space-y-2">
        <div className="flex items-baseline justify-between gap-3">
          <h2 className="text-[19px] font-semibold text-fg-primary tracking-[-0.02em] leading-snug">
            {service.name}
          </h2>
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

      <div className="pt-4 mt-auto border-t border-black/[0.06] flex items-center justify-between gap-3">
        <span className="tabular text-[20px] font-semibold text-fg-primary tracking-[-0.02em] leading-none">
          ₱{price.toFixed(2)}
          <span className="text-[13px] font-normal text-fg-muted"> / kg</span>
        </span>
        <Button
          id={`book-service-${service.id}`}
          size="sm"
          variant="subtle"
          onClick={() => onBook(service.id)}
        >
          Reserve
        </Button>
      </div>
    </article>
  );
}

export default function ServiceCatalogPage() {
  const navigate = useNavigate();
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [toast, setToast] = useState(null);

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
        const msg =
          err?.response?.data?.error?.message ||
          err?.message ||
          'Failed to load services. Please try again.';
        setError(msg);
        setToast(msg);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadServices();
  }, []);

  const handleBook = (serviceId) => {
    navigate(`/book/step2?serviceId=${serviceId}`);
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      <main className="flex-1 w-full max-w-content mx-auto px-4 sm:px-6 pt-4 pb-20 space-y-10">
        <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h1 className="text-[32px] sm:text-[38px] font-semibold text-fg-primary tracking-[-0.032em] leading-[1.12]">
              Services
            </h1>
            <p className="text-[15px] text-fg-secondary mt-1.5">
              Transparent per-kilogram pricing, weighed on arrival.
            </p>
          </div>
          {!loading && services.length > 0 && (
            <p className="tabular text-[13px] font-medium text-fg-muted">
              {services.length} active {services.length === 1 ? 'cycle' : 'cycles'}
            </p>
          )}
        </header>

        {error && !loading ? (
          <div className="studio-card p-10 text-center max-w-md mx-auto">
            <p className="text-[16px] font-semibold text-fg-primary">Could not load services</p>
            <p className="text-[14px] text-fg-secondary mt-1 mb-6">{error}</p>
            <Button variant="secondary" onClick={loadServices}>
              Retry
            </Button>
          </div>
        ) : (
          <section
            id="service-catalog-grid"
            className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3"
            aria-label="Available laundry services"
          >
            {loading ? (
              Array.from({ length: 6 }).map((_, i) => <SkeletonCard key={i} />)
            ) : services.length === 0 ? (
              <div className="col-span-full studio-card p-12 text-center">
                <img
                  src="/brand/sudsy-mark-mono.svg"
                  alt=""
                  aria-hidden="true"
                  className="w-7 h-7 mx-auto mb-3 opacity-25"
                />
                <p className="text-[16px] font-semibold text-fg-primary">No services available</p>
                <p className="text-[14px] text-fg-muted mt-1">
                  Active laundry services will appear here once configured.
                </p>
              </div>
            ) : (
              services.map((service) => (
                <ServiceCard key={service.id} service={service} onBook={handleBook} />
              ))
            )}
          </section>
        )}
      </main>

      <Toast message={toast} type="error" onClose={() => setToast(null)} />
    </div>
  );
}
