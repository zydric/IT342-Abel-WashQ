import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { createBooking } from './api/bookingApi';
import { createPayment } from '../payment/api/paymentApi';
import BookingConfiguratorShell from './components/BookingConfiguratorShell';
import Button, { Spinner } from '../../shared/components/ui/Button';
import Dialog from '../../shared/components/ui/Dialog';

function formatTime(timeStr) {
  if (!timeStr) return '';
  const [hours, minutes] = timeStr.split(':');
  const d = new Date();
  d.setHours(Number(hours), Number(minutes), 0, 0);
  return d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
}

function formatDateLabel(dateStr) {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
  });
}

export default function BookingStep3Page() {
  const navigate = useNavigate();
  const location = useLocation();

  const { service, slot, weight } = location.state || {};

  const [specialInstructions, setSpecialInstructions] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [showSuccessModal, setShowSuccessModal] = useState(false);

  useEffect(() => {
    if (!service || !slot || weight === undefined) {
      navigate('/services');
    }
  }, [service, slot, weight, navigate]);

  if (!service || !slot) return null;

  const price = Number(service.pricePerKg ?? service.price_per_kg ?? 0);
  const estimatedTotal = price * weight;

  const handleSubmit = async () => {
    setLoading(true);
    setError(null);

    const payload = {
      serviceId: service.id,
      timeSlotId: slot.id,
      estimatedWeightKg: weight,
      specialInstructions: specialInstructions.trim(),
    };

    try {
      const response = await createBooking(payload);
      if (response.data?.success) {
        const bookingId = response.data.data.id;
        const paymentResponse = await createPayment(bookingId);
        if (paymentResponse.data?.success) {
          const checkoutUrl = paymentResponse.data.data.checkoutUrl;
          if (checkoutUrl && !checkoutUrl.includes('/mock/')) {
            window.location.href = checkoutUrl;
            return;
          }
        }
        setLoading(false);
        setShowSuccessModal(true);
      }
    } catch (err) {
      setLoading(false);
      const errDetails = err.response?.data?.error;
      if (errDetails?.code === 'SLOT-001') {
        setError('This slot was just filled. Please choose another available window.');
      } else if (errDetails?.code === 'SLOT-002') {
        setError('You already hold an active booking in this time slot.');
      } else {
        setError(errDetails?.message || 'Unable to lock your slot. Please try again.');
      }
    }
  };

  const handleBack = () => {
    navigate(`/book/step2?serviceId=${service.id}`, {
      state: { serviceId: service.id },
    });
  };

  return (
    <>
      <BookingConfiguratorShell
        step={3}
        title="Review & confirm"
        subtitle="Add optional care notes before locking your slot with PayMongo."
        service={service}
        dateLabel={formatDateLabel(slot.slotDate)}
        slotLabel={`${formatTime(slot.startTime)} – ${formatTime(slot.endTime)}`}
        weight={weight}
        estimatedTotal={estimatedTotal}
        primaryLabel={loading ? 'Locking slot…' : 'Confirm & Pay'}
        primaryLoading={loading}
        onPrimary={handleSubmit}
        onBack={handleBack}
        backLabel="Edit Slot & Weight"
      >
        {error && (
          <div
            role="alert"
            className="rounded-[20px] px-5 py-4 bg-[#FFF4ED] text-[#B84309] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
          >
            <p className="text-[13px] font-medium">{error}</p>
            <Button variant="secondary" size="sm" onClick={handleBack}>
              Change slot
            </Button>
          </div>
        )}

        {/* Care Notes Card */}
        <section className="studio-card p-6 space-y-3">
          <div className="flex items-center justify-between">
            <label
              htmlFor="specialInstructions"
              className="text-[15px] font-semibold text-fg-primary"
            >
              Care Instructions{' '}
              <span className="text-fg-muted font-normal text-[13px]">(optional)</span>
            </label>
            <span className="tabular text-[12px] text-fg-muted">
              {specialInstructions.length} / 300
            </span>
          </div>
          <textarea
            id="specialInstructions"
            value={specialInstructions}
            onChange={(e) => {
              if (e.target.value.length <= 300) setSpecialInstructions(e.target.value);
            }}
            rows={4}
            disabled={loading}
            placeholder="Separate whites from darks, low heat dry, fragrance-free detergent…"
            className="apple-input resize-none"
          />
        </section>

        {/* Payment Method & Security Card */}
        <section className="studio-card p-6 flex items-start gap-4">
          <span className="w-10 h-10 rounded-full bg-[#EFF6FF] text-accent flex items-center justify-center shrink-0">
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.75">
              <rect x="5" y="11" width="14" height="10" rx="2.5" />
              <path d="M8 11V7a4 4 0 018 0v4" />
            </svg>
          </span>
          <div>
            <p className="text-[15px] font-semibold text-fg-primary">
              Encrypted checkout via PayMongo
            </p>
            <p className="text-[13px] text-fg-secondary mt-0.5 leading-relaxed">
              Supports GCash, GrabPay, and cards. Your 2-hour drop-off slot locks immediately upon confirmation.
            </p>
          </div>
        </section>
      </BookingConfiguratorShell>

      {/* Slot-Locking Fullscreen Liquid Glass Overlay */}
      {loading && !showSuccessModal && (
        <div
          role="status"
          aria-live="assertive"
          className="fixed inset-0 z-modal bg-white/75 backdrop-blur-md flex flex-col items-center justify-center gap-3.5"
        >
          <Spinner className="w-7 h-7 text-accent" />
          <p className="text-[15px] font-medium text-fg-primary">
            Locking your slot and opening PayMongo…
          </p>
        </div>
      )}

      {/* Fallback Confirmation Sheet */}
      <Dialog
        open={showSuccessModal}
        onClose={() => navigate('/orders')}
        title="Slot reserved"
        description="Your laundry reservation is confirmed."
      >
        <p className="text-[14px] text-fg-secondary mb-6 leading-relaxed">
          Track live cycle progress and drop-off details anytime from your Bookings view.
        </p>
        <Button className="w-full" onClick={() => navigate('/orders')}>
          View Bookings
        </Button>
      </Dialog>
    </>
  );
}
