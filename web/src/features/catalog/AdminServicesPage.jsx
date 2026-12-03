import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import Sidebar from '../../shared/components/Sidebar';
import ServiceFormModal from './components/ServiceFormModal';
import Button from '../../shared/components/ui/Button';
import StatusBadge from '../../shared/components/ui/StatusBadge';
import Dialog from '../../shared/components/ui/Dialog';
import Toast from '../../shared/components/ui/Toast';
import { SearchIcon } from '../../shared/components/ui/Icons';
import { getServices, createService, updateService } from './api/serviceApi';

export default function AdminServicesPage() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user') || '{}');

  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedService, setSelectedService] = useState(null);
  const [deactivateTarget, setDeactivateTarget] = useState(null);
  const [toggling, setToggling] = useState(false);
  const [search, setSearch] = useState('');

  const fetchServices = async () => {
    setLoading(true);
    try {
      const res = await getServices();
      const data = Array.isArray(res.data) ? res.data : res.data?.data || [];
      setServices(data);
    } catch {
      setToast({ message: 'Failed to load services.', type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user.role !== 'ADMIN') {
      navigate('/staff/dashboard');
      return;
    }
    fetchServices();
  }, []);

  const handleCreateOrUpdate = async (formData) => {
    if (selectedService) {
      await updateService(selectedService.id, formData);
      setToast({ message: 'Service updated.', type: 'success' });
    } else {
      await createService(formData);
      setToast({ message: 'Service created.', type: 'success' });
    }
    fetchServices();
  };

  const executeToggleActive = async (service) => {
    setToggling(true);
    const nextActive = !service.isActive;
    try {
      await updateService(service.id, { ...service, isActive: nextActive });
      setToast({
        message: nextActive ? `${service.name} activated.` : `${service.name} deactivated.`,
        type: 'success',
      });
      setDeactivateTarget(null);
      fetchServices();
    } catch {
      setToast({ message: 'Failed to update service status.', type: 'error' });
    } finally {
      setToggling(false);
    }
  };

  const handleToggleRequest = (service) => {
    if (service.isActive) setDeactivateTarget(service);
    else executeToggleActive(service);
  };

  const filteredServices = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return services;
    return services.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        s.description?.toLowerCase().includes(q)
    );
  }, [services, search]);

  const handleLogout = () => {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('user');
    navigate('/login');
  };

  return (
    <div className="min-h-screen flex">
      <Sidebar user={user} onLogout={handleLogout} />

      <main className="flex-1 min-w-0 px-4 sm:px-6 lg:px-8 pt-20 pb-16 md:py-8 space-y-6 max-w-[1160px]">
        <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <h1 className="text-[28px] sm:text-[32px] font-semibold text-fg-primary tracking-[-0.03em] leading-tight">
            Service Catalog
          </h1>
          <Button
            onClick={() => {
              setSelectedService(null);
              setIsModalOpen(true);
            }}
          >
            Add Service
          </Button>
        </header>

        {/* Search */}
        <div className="relative max-w-xs">
          <SearchIcon className="w-4 h-4 text-fg-muted absolute top-1/2 -translate-y-1/2 left-3.5 pointer-events-none" />
          <input
            type="search"
            placeholder="Filter services…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="apple-input !min-h-[40px] !pl-10 !py-2 !rounded-full"
          />
        </div>

        {/* Luminous Services List */}
        <section className="studio-card overflow-hidden">
          <div className="hidden md:grid grid-cols-12 gap-4 px-5 py-3 bg-surface-subtle/70 border-b border-black/[0.05] text-[11px] font-semibold uppercase tracking-[0.06em] text-fg-muted">
            <span className="col-span-5">Service</span>
            <span className="col-span-2">Rate</span>
            <span className="col-span-2">Turnaround</span>
            <span className="col-span-3 text-right">Actions</span>
          </div>

          {loading ? (
            <div className="divide-y divide-black/[0.05]">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="px-5 py-5 animate-pulse flex items-center justify-between gap-4">
                  <div className="h-4 w-56 rounded bg-black/[0.06]" />
                  <div className="h-8 w-32 rounded-full bg-black/[0.05]" />
                </div>
              ))}
            </div>
          ) : filteredServices.length === 0 ? (
            <div className="px-5 py-14 text-center">
              <p className="text-[15px] font-semibold text-fg-primary">No services found</p>
              <p className="text-[13px] text-fg-muted mt-1">Add a wash cycle to publish it.</p>
            </div>
          ) : (
            <div className="divide-y divide-black/[0.05]">
              {filteredServices.map((service) => (
                <div
                  key={service.id}
                  className="px-5 py-4 hover:bg-black/[0.015] transition-colors grid grid-cols-1 md:grid-cols-12 gap-3 md:gap-4 items-center"
                >
                  <div className="md:col-span-5 min-w-0">
                    <div className="flex items-center gap-2.5 flex-wrap">
                      <p className="text-[15px] font-semibold text-fg-primary truncate">
                        {service.name}
                      </p>
                      <StatusBadge
                        tone={service.isActive ? 'success' : 'neutral'}
                        label={service.isActive ? 'Active' : 'Inactive'}
                      />
                    </div>
                    {service.description && (
                      <p className="text-[13px] text-fg-muted truncate mt-0.5">
                        {service.description}
                      </p>
                    )}
                  </div>

                  <div className="md:col-span-2 tabular text-[15px] font-semibold text-fg-primary">
                    ₱{Number(service.pricePerKg ?? 0).toFixed(2)}
                    <span className="text-[12px] font-normal text-fg-muted"> / kg</span>
                  </div>

                  <div className="md:col-span-2 tabular text-[13px] text-fg-secondary">
                    ~{service.estimatedDurationHours} hrs
                  </div>

                  <div className="md:col-span-3 flex items-center md:justify-end gap-2">
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => {
                        setSelectedService(service);
                        setIsModalOpen(true);
                      }}
                    >
                      Edit
                    </Button>
                    <Button
                      variant={service.isActive ? 'danger-outline' : 'subtle'}
                      size="sm"
                      onClick={() => handleToggleRequest(service)}
                    >
                      {service.isActive ? 'Deactivate' : 'Activate'}
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>

      <ServiceFormModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={handleCreateOrUpdate}
        service={selectedService}
      />

      <Dialog
        open={Boolean(deactivateTarget)}
        onClose={() => !toggling && setDeactivateTarget(null)}
        title="Deactivate service?"
        description="Customers will no longer see this service in the catalog."
      >
        <p className="text-[14px] text-fg-secondary mb-6 leading-relaxed">
          Hide{' '}
          <span className="font-semibold text-fg-primary">{deactivateTarget?.name}</span> from
          new bookings? Existing orders remain unaffected.
        </p>
        <div className="flex items-center justify-end gap-2.5">
          <Button
            variant="secondary"
            onClick={() => setDeactivateTarget(null)}
            disabled={toggling}
          >
            Cancel
          </Button>
          <Button
            variant="danger"
            loading={toggling}
            onClick={() => executeToggleActive(deactivateTarget)}
          >
            Deactivate
          </Button>
        </div>
      </Dialog>

      <Toast message={toast?.message} type={toast?.type} onClose={() => setToast(null)} />
    </div>
  );
}
