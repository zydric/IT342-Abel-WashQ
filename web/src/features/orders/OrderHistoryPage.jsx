import { useState, useEffect, useMemo, useRef } from 'react';
import { Link } from 'react-router-dom';
import { getBookings, cancelBooking } from '../booking/api/bookingApi';
import StatusTimeline from '../staff/components/StatusTimeline';
import Navbar from '../../shared/components/Navbar';
import Button from '../../shared/components/ui/Button';
import StatusBadge from '../../shared/components/ui/StatusBadge';
import SegmentedControl from '../../shared/components/ui/SegmentedControl';
import Dialog from '../../shared/components/ui/Dialog';
import Toast from '../../shared/components/ui/Toast';
import { ChevronDownIcon } from '../../shared/components/ui/Icons';

function formatDateTime(dateStr) {
  if (!dateStr) return '';
  return new Date(dateStr).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

function formatDate(dateStr) {
  if (!dateStr) return '';
  return new Date(dateStr).toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
}

const SORT_OPTIONS = [
  { id: 'NEWEST', label: 'Newest first' },
  { id: 'OLDEST', label: 'Oldest first' },
];

function SortDropdown({ value, onChange }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const handleOutside = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    const handleEsc = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, []);

  const currentLabel = SORT_OPTIONS.find((o) => o.id === value)?.label || 'Newest first';

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="listbox"
        aria-expanded={open}
        className="pressable h-[38px] inline-flex items-center gap-2 pl-4 pr-3 rounded-full bg-white text-[13px] font-medium text-fg-primary shadow-[0_0_0_1px_rgba(13,13,15,0.11),0_1px_2px_rgba(15,23,42,0.03)] hover:shadow-[0_0_0_1px_rgba(13,13,15,0.20)]"
      >
        <span>{currentLabel}</span>
        <ChevronDownIcon
          className={`w-3.5 h-3.5 text-fg-muted transition-transform duration-150 ${
            open ? 'rotate-180' : ''
          }`}
        />
      </button>

      {open && (
        <div
          role="listbox"
          className="animate-overlay absolute right-0 mt-1.5 w-40 liquid-glass-strong rounded-[16px] p-1.5 z-30"
        >
          {SORT_OPTIONS.map((opt) => {
            const active = opt.id === value;
            return (
              <button
                key={opt.id}
                type="button"
                role="option"
                aria-selected={active}
                onClick={() => {
                  onChange(opt.id);
                  setOpen(false);
                }}
                className={`w-full text-left px-3 py-2 rounded-[10px] text-[13px] font-medium transition-colors ${
                  active
                    ? 'bg-[#EFF6FF] text-accent'
                    : 'text-fg-secondary hover:text-fg-primary hover:bg-black/[0.04]'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

function BookingRowCard({ booking, onRequestCancel }) {
  const [expanded, setExpanded] = useState(false);
  const s = booking.service || {};
  const t = booking.timeSlot || {};

  return (
    <article className="studio-card overflow-hidden">
      <button
        type="button"
        onClick={() => setExpanded((v) => !v)}
        aria-expanded={expanded}
        className="w-full text-left p-5 sm:p-6 flex flex-col md:flex-row gap-4 md:items-center justify-between hover:bg-black/[0.015] transition-colors"
      >
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2.5 flex-wrap">
            <h3 className="text-[17px] font-semibold text-fg-primary tracking-[-0.018em]">
              {s.name || 'Laundry Service'}
            </h3>
            <StatusBadge status={booking.status} />
          </div>
          <p className="tabular text-[13px] text-fg-secondary mt-1">
            #{booking.id} · {formatDate(t.slotDate)}
            {t.startTime ? `, ${t.startTime}–${t.endTime}` : ''} · {booking.estimatedWeightKg} kg
          </p>
        </div>

        <div className="flex items-center justify-between md:justify-end gap-4 shrink-0">
          <span className="tabular text-[18px] font-semibold text-fg-primary tracking-[-0.02em]">
            ₱{Number(booking.totalAmount || 0).toFixed(2)}
          </span>
          <span className="w-8 h-8 rounded-full bg-[#F1F4F8] flex items-center justify-center text-fg-secondary">
            <ChevronDownIcon
              className={`w-3.5 h-3.5 transition-transform duration-200 ${
                expanded ? 'rotate-180' : ''
              }`}
            />
          </span>
        </div>
      </button>

      {/* Smooth Accordion — Only Additional Details */}
      <div className="accordion-grid" data-open={expanded ? 'true' : 'false'}>
        <div className="accordion-inner">
          <div className="px-5 sm:px-6 pb-6 pt-4 border-t border-black/[0.06] space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 rounded-[16px] bg-surface-subtle p-4 text-[13px]">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-fg-muted mb-1">
                  Rate Breakdown
                </p>
                <p className="tabular text-fg-primary font-medium">
                  {s.pricePerKg != null
                    ? `₱${Number(s.pricePerKg).toFixed(2)} / kg × ${booking.estimatedWeightKg} kg`
                    : `${booking.estimatedWeightKg} kg`}
                </p>
              </div>
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-fg-muted mb-1">
                  Care Notes
                </p>
                <p className="text-fg-secondary">
                  {booking.specialInstructions || 'None provided.'}
                </p>
              </div>
            </div>

            <StatusTimeline currentStatus={booking.status} />

            <div className="pt-3 border-t border-black/[0.06] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <p className="tabular text-[12px] text-fg-muted">
                Booked {formatDateTime(booking.createdAt)}
              </p>
              {booking.status === 'PENDING' && (
                <Button
                  variant="danger-outline"
                  size="sm"
                  onClick={() => onRequestCancel(booking)}
                >
                  Cancel Booking
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}

const FILTER_OPTIONS = [
  { id: 'ALL', label: 'All' },
  { id: 'PENDING', label: 'Pending' },
  { id: 'RECEIVED', label: 'Received' },
  { id: 'IN_PROGRESS', label: 'In Progress' },
  { id: 'READY_FOR_PICKUP', label: 'Ready' },
  { id: 'COMPLETED', label: 'Completed' },
  { id: 'CANCELLED', label: 'Cancelled' },
];

export default function OrderHistoryPage() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [statusFilter, setStatusFilter] = useState('ALL');
  const [sortOrder, setSortOrder] = useState('NEWEST');

  const [currentPage, setCurrentPage] = useState(1);
  const ITEMS_PER_PAGE = 10;

  const [bookingToCancel, setBookingToCancel] = useState(null);
  const [cancelling, setCancelling] = useState(false);
  const [toast, setToast] = useState(null);

  const fetchBookings = () => {
    setLoading(true);
    getBookings()
      .then((res) => {
        const data = Array.isArray(res.data) ? res.data : res.data?.data || [];
        setBookings(data);
        setError(null);
      })
      .catch(() => {
        setError('Failed to load your booking history.');
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  const confirmCancelBooking = async () => {
    if (!bookingToCancel) return;
    setCancelling(true);
    try {
      await cancelBooking(bookingToCancel.id);
      setBookingToCancel(null);
      setToast({ message: 'Booking cancelled.', type: 'success' });
      fetchBookings();
    } catch (err) {
      setToast({
        message: err.response?.data?.error?.message || 'Failed to cancel booking.',
        type: 'error',
      });
    } finally {
      setCancelling(false);
    }
  };

  const activeBooking = useMemo(
    () => bookings.find((b) => b.status !== 'COMPLETED' && b.status !== 'CANCELLED'),
    [bookings]
  );

  const filteredBookings = useMemo(() => {
    let filtered = [...bookings];
    if (statusFilter !== 'ALL') {
      filtered = filtered.filter((b) => b.status === statusFilter);
    }
    filtered.sort((a, b) => {
      const dateA = new Date(a.createdAt).getTime();
      const dateB = new Date(b.createdAt).getTime();
      return sortOrder === 'NEWEST' ? dateB - dateA : dateA - dateB;
    });
    return filtered;
  }, [bookings, statusFilter, sortOrder]);

  const totalPages = Math.ceil(filteredBookings.length / ITEMS_PER_PAGE);
  const paginatedBookings = filteredBookings.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  useEffect(() => {
    setCurrentPage(1);
  }, [statusFilter, sortOrder]);

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      <main className="flex-1 w-full max-w-content mx-auto px-4 sm:px-6 pt-4 pb-20 space-y-8">
        <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h1 className="text-[32px] sm:text-[38px] font-semibold text-fg-primary tracking-[-0.032em] leading-[1.12]">
              Bookings
            </h1>
            <p className="text-[15px] text-fg-secondary mt-1.5">
              Follow active wash cycles and review past receipts.
            </p>
          </div>

          <Link
            to="/book/step1"
            className="pressable inline-flex items-center justify-center min-h-[44px] px-5 rounded-full bg-accent hover:bg-accent-hover text-white text-[14px] font-medium self-start sm:self-auto shadow-[0_1px_2px_rgba(22,119,242,0.24)]"
          >
            Reserve a Slot
          </Link>
        </header>

        {error && (
          <div className="studio-card p-5 flex items-center justify-between gap-4 bg-[#FFF4ED] text-[#B84309]">
            <p className="text-[13px] font-medium">{error}</p>
            <Button variant="secondary" size="sm" onClick={fetchBookings}>
              Retry
            </Button>
          </div>
        )}

        {/* Active Cycle Summary */}
        {!loading && activeBooking && (
          <section aria-label="Active cycle" className="studio-card-hero p-6 sm:p-8 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3 flex-wrap">
                <h2 className="text-[20px] font-semibold text-fg-primary tracking-[-0.02em]">
                  {activeBooking.service?.name || 'Active Booking'}
                </h2>
                <StatusBadge status={activeBooking.status} />
              </div>
              <span className="tabular text-[13px] text-fg-secondary">
                #{activeBooking.id} · {formatDate(activeBooking.timeSlot?.slotDate)}
                {activeBooking.timeSlot?.startTime &&
                  `, ${activeBooking.timeSlot.startTime}–${activeBooking.timeSlot.endTime}`}
              </span>
            </div>
            <StatusTimeline currentStatus={activeBooking.status} />
          </section>
        )}

        {/* Sliding Segmented Filter Bar + Custom Sort Pill Dropdown */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <SegmentedControl
            options={FILTER_OPTIONS}
            value={statusFilter}
            onChange={setStatusFilter}
            ariaLabel="Filter bookings by status"
            size="sm"
          />

          <div className="flex items-center gap-2.5 shrink-0">
            <span className="text-[12px] font-medium text-fg-muted">Sort</span>
            <SortDropdown value={sortOrder} onChange={setSortOrder} />
          </div>
        </div>

        {/* Order List */}
        {loading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="studio-card p-6 animate-pulse flex items-center justify-between gap-4">
                <div className="space-y-2.5 flex-1">
                  <div className="h-5 w-44 rounded bg-black/[0.06]" />
                  <div className="h-3.5 w-60 rounded bg-black/[0.04]" />
                </div>
                <div className="h-6 w-20 rounded bg-black/[0.06]" />
              </div>
            ))}
          </div>
        ) : filteredBookings.length === 0 ? (
          <div className="studio-card p-12 text-center">
            <img
              src="/brand/sudsy-mark-mono.svg"
              alt=""
              aria-hidden="true"
              className="w-7 h-7 mx-auto mb-3 opacity-25"
            />
            <p className="text-[16px] font-semibold text-fg-primary">No bookings found</p>
            <p className="text-[14px] text-fg-secondary mt-1 mb-6">
              {statusFilter !== 'ALL'
                ? 'No reservations match this status.'
                : 'You have not reserved a laundry slot yet.'}
            </p>
            {statusFilter !== 'ALL' && (
              <Button variant="secondary" size="sm" onClick={() => setStatusFilter('ALL')}>
                Show all bookings
              </Button>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            {paginatedBookings.map((booking) => (
              <BookingRowCard
                key={booking.id}
                booking={booking}
                onRequestCancel={setBookingToCancel}
              />
            ))}
          </div>
        )}

        {/* Pagination */}
        {!loading && totalPages > 1 && (
          <div className="pt-2 flex items-center justify-between">
            <p className="tabular text-[13px] text-fg-muted">
              Page {currentPage} of {totalPages}
            </p>
            <div className="flex items-center gap-2">
              <Button
                variant="secondary"
                size="sm"
                disabled={currentPage === 1}
                onClick={() => setCurrentPage((p) => p - 1)}
              >
                Previous
              </Button>
              <Button
                variant="secondary"
                size="sm"
                disabled={currentPage === totalPages}
                onClick={() => setCurrentPage((p) => p + 1)}
              >
                Next
              </Button>
            </div>
          </div>
        )}
      </main>

      <Dialog
        open={Boolean(bookingToCancel)}
        onClose={() => !cancelling && setBookingToCancel(null)}
        title="Cancel booking?"
        description="This releases your reserved drop-off window."
      >
        <p className="text-[14px] text-fg-secondary mb-6 leading-relaxed">
          Cancel your{' '}
          <span className="font-semibold text-fg-primary">
            {bookingToCancel?.service?.name || 'laundry'}
          </span>{' '}
          reservation (#{bookingToCancel?.id})? This cannot be undone.
        </p>
        <div className="flex items-center justify-end gap-2.5">
          <Button
            variant="secondary"
            onClick={() => setBookingToCancel(null)}
            disabled={cancelling}
          >
            Keep
          </Button>
          <Button variant="danger" loading={cancelling} onClick={confirmCancelBooking}>
            Cancel Booking
          </Button>
        </div>
      </Dialog>

      <Toast message={toast?.message} type={toast?.type} onClose={() => setToast(null)} />
    </div>
  );
}
