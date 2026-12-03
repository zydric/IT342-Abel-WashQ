import { useState, useEffect } from 'react';
import Dialog from '../../../shared/components/ui/Dialog';
import Button from '../../../shared/components/ui/Button';

export default function ServiceFormModal({ isOpen, onClose, onSave, service = null }) {
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    pricePerKg: '',
    estimatedDurationHours: '',
    isActive: true,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (service) {
      setFormData({
        name: service.name || '',
        description: service.description || '',
        pricePerKg: service.pricePerKg ?? '',
        estimatedDurationHours: service.estimatedDurationHours ?? '',
        isActive: service.isActive !== undefined ? service.isActive : true,
      });
    } else {
      setFormData({
        name: '',
        description: '',
        pricePerKg: '',
        estimatedDurationHours: '',
        isActive: true,
      });
    }
    setError('');
  }, [service, isOpen]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.pricePerKg || !formData.estimatedDurationHours) {
      setError('Fill in service name, rate per kg, and turnaround hours.');
      return;
    }

    setLoading(true);
    setError('');
    try {
      await onSave(formData);
      onClose();
    } catch (err) {
      setError(err.response?.data?.error?.message || 'Failed to save service.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog
      open={isOpen}
      onClose={() => !loading && onClose()}
      title={service ? 'Edit service' : 'New service'}
      description="Configure per-kilogram rate and estimated turnaround."
      maxWidth="max-w-[480px]"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div
            role="alert"
            className="px-4 py-3 rounded-[14px] bg-[#F2F2F5] border border-black/15 text-fg-primary text-[13px] font-medium"
          >
            {error}
          </div>
        )}

        <div>
          <label htmlFor="svc-name" className="block text-[13px] font-medium text-fg-secondary mb-1.5">
            Service name
          </label>
          <input
            id="svc-name"
            type="text"
            name="name"
            value={formData.name}
            onChange={handleChange}
            placeholder="e.g. Wash, Dry & Fold"
            disabled={loading}
            required
            className="apple-input"
          />
        </div>

        <div>
          <label htmlFor="svc-desc" className="block text-[13px] font-medium text-fg-secondary mb-1.5">
            Description
          </label>
          <textarea
            id="svc-desc"
            name="description"
            value={formData.description}
            onChange={handleChange}
            placeholder="Brief description of what this cycle includes…"
            rows={3}
            disabled={loading}
            className="apple-input resize-none"
          />
        </div>

        <div className="grid grid-cols-2 gap-3.5">
          <div>
            <label htmlFor="svc-price" className="block text-[13px] font-medium text-fg-secondary mb-1.5">
              Rate (₱ / kg)
            </label>
            <input
              id="svc-price"
              type="number"
              name="pricePerKg"
              value={formData.pricePerKg}
              onChange={handleChange}
              step="0.50"
              min="0"
              placeholder="0.00"
              disabled={loading}
              required
              className="apple-input tabular"
            />
          </div>

          <div>
            <label htmlFor="svc-hours" className="block text-[13px] font-medium text-fg-secondary mb-1.5">
              Turnaround (hrs)
            </label>
            <input
              id="svc-hours"
              type="number"
              name="estimatedDurationHours"
              value={formData.estimatedDurationHours}
              onChange={handleChange}
              min="1"
              placeholder="2"
              disabled={loading}
              required
              className="apple-input tabular"
            />
          </div>
        </div>

        <label className="flex items-center justify-between p-4 rounded-[16px] bg-black/[0.03] cursor-pointer">
          <div>
            <p className="text-[14px] font-medium text-fg-primary">Active in catalog</p>
            <p className="text-[12px] text-fg-muted">Visible for customer reservations</p>
          </div>
          <input
            type="checkbox"
            name="isActive"
            checked={formData.isActive}
            onChange={handleChange}
            disabled={loading}
            className="w-5 h-5 accent-[var(--accent)]"
          />
        </label>

        <div className="pt-3 flex items-center justify-end gap-2.5">
          <Button variant="secondary" onClick={onClose} disabled={loading}>
            Cancel
          </Button>
          <Button type="submit" loading={loading}>
            Save Service
          </Button>
        </div>
      </form>
    </Dialog>
  );
}
