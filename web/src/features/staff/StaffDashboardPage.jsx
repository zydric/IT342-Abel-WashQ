import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import StatusTimeline from './components/StatusTimeline';
import { getBookings, updateBookingStatus, cancelBooking } from '../booking/api/bookingApi';
import BookingStatusDropdown from './components/BookingStatusDropdown';
import Sidebar from '../../shared/components/Sidebar';
import Button from '../../shared/components/ui/Button';
import StatusBadge, { BOOKING_STATUS_META } from '../../shared/components/ui/StatusBadge';
import SegmentedControl from '../../shared/components/ui/SegmentedControl';
import Dialog from '../../shared/components/ui/Dialog';
import Toast from '../../shared/components/ui/Toast';
import { SearchIcon } from '../../shared/components/ui/Icons';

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

function formatSlotDate(dateStr) {
  if (!dateStr) return '';
  return new Date(dateStr).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });
}

function QueueRow({ booking, onUpdateStatus, onCancelBooking, isAdmin }) {
  const [expanded, setExpanded] = useState(false);
  const [optimisticStatus, setOptimisticStatus] = useState(booking.status);

  useEffect(() => {
    setOptimisticStatus(booking.status);
  }, [booking.status]);

  const handleUpdate = async (id, newStatus) => {
    const original = optimisticStatus;
    setOptimisticStatus(newStatus);
    try {
      await onUpdateStatus(id, newStatus);
    } catch (err) {
      setOptimisticStatus(original);
      throw err;
    }
  };

  const s = booking.service || {};
  const t = booking.timeSlot || {};

  return (
    <div className="border-b border-black/[0.05] last:border-b-0">
      <div
        role="button"
        tabIndex={0}
        onClick={() => setExpanded((v) => !v)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            setExpanded((v) => !v);
          }
        }}
        className="px-5 py-4 hover:bg-black/[0.018] transition-colors cursor-pointer grid grid-cols-1 lg:grid-cols-12 gap-3 lg:gap-4 items-center"
      >
        {/* Ref + Customer + Service */}
        <div className="lg:col-span-3 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="tabular text-[12px] font-semibold text-fg-muted">
              #{booking.id}
            </span>
            <span className="text-[14px] font-semibold text-fg-primary truncate">
              {booking.user?.firstName} {booking.user?.lastName}
            </span>
            <span className="lg:hidden ml-auto">
              <StatusBadge status={optimisticStatus} />
            </span>
          </div>
          <p className="text-[13px] text-fg-secondary truncate mt-0.5">{s.name}</p>
        </div>

        {/* Slot & Weight */}
        <div className="lg:col-span-3 flex items-center gap-2 text-[13px] text-fg-secondary">
          <span className="tabular">
            {t.slotDate ? formatSlotDate(t.slotDate) : ''}
            {t.startTime ? `, ${t.startTime}` : ''}
          </span>
          <span className="text-fg-muted">·</span>
          <span className="tabular">{booking.estimatedWeightKg} kg</span>
          <span className="lg:hidden ml-auto tabular font-semibold text-fg-primary">
            ₱{Number(booking.totalAmount || 0).toFixed(2)}
          </span>
        </div>

        {/* Amount (Right-Aligned Column) */}
        <div className="hidden lg:block lg:col-span-1 text-right">
          <span className="tabular text-[14px] font-semibold text-fg-primary">
            ₱{Number(booking.totalAmount || 0).toFixed(2)}
          </span>
        </div>

        {/* Status (Left-Aligned Column) */}
        <div className="hidden lg:flex lg:col-span-2 items-center justify-start pl-3">
          <StatusBadge status={optimisticStatus} />
        </div>

        {/* 1-Click Inline Primary Action + Secondary Menu */}
        <div
          className="lg:col-span-3 flex items-center justify-end"
          onClick={(e) => e.stopPropagation()}
        >
          <BookingStatusDropdown
            booking={{ ...booking, status: optimisticStatus }}
            isAdmin={isAdmin}
            onUpdateStatus={handleUpdate}
            onViewDetails={() => setExpanded((v) => !v)}
            onCancelBooking={() => onCancelBooking(booking)}
          />
        </div>
      </div>

      {/* Smooth Grid-Template-Rows Detail Drawer */}
      <div className="accordion-grid" data-open={expanded ? 'true' : 'false'}>
        <div className="accordion-inner">
          <div className="px-5 pb-5 pt-3 bg-surface-subtle/80 space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 rounded-[16px] bg-white p-4 text-[13px] shadow-[0_0_0_1px_rgba(0,0,0,0.04)]">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-fg-muted mb-1">
                  Customer
                </p>
                <p className="text-fg-primary font-medium">
                  {booking.user?.firstName} {booking.user?.lastName}
                </p>
                <p className="text-fg-secondary">{booking.user?.email}</p>
                <p className="tabular text-fg-secondary">
                  {booking.user?.contactNumber || 'No contact number'}
                </p>
              </div>
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-fg-muted mb-1">
                  Reservation
                </p>
                <p className="tabular text-fg-primary">
                  Created {formatDateTime(booking.createdAt)}
                </p>
                <p className="tabular text-fg-secondary">
                  ₱{Number(booking.totalAmount || 0).toFixed(2)} ({booking.estimatedWeightKg} kg)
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

            <StatusTimeline currentStatus={optimisticStatus} />
          </div>
        </div>
      </div>
    </div>
  );
}

const QUEUE_FILTERS = [
  { id: 'ALL', label: 'All' },
  { id: 'PENDING', label: 'Pending' },
  { id: 'RECEIVED', label: 'Received' },
  { id: 'IN_PROGRESS', label: 'In Progress' },
  { id: 'READY_FOR_PICKUP', label: 'Ready' },
  { id: 'COMPLETED', label: 'Completed' },
];

export default function StaffDashboardPage() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);
  const [cancelTarget, setCancelTarget] = useState(null);
  const [cancelling, setCancelling] = useState(false);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [currentPage, setCurrentPage] = useState(1);
  const ITEMS_PER_PAGE = 10;

  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const isAdmin = user.role === 'ADMIN';

  const fetchBookings = () => {
    setLoading(true);
    getBookings()
      .then((res) => {
        const data = Array.isArray(res.data) ? res.data : res.data?.data || [];
        setBookings(data);
      })
      .catch(() => {
        setToast({ message: 'Failed to fetch bookings.', type: 'error' });
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    if (user.role !== 'STAFF' && user.role !== 'ADMIN') {
      navigate('/dashboard');
      return;
    }
    fetchBookings();
  }, []);

  const handleUpdateStatus = async (id, newStatus) => {
    try {
      await updateBookingStatus(id, newStatus);
      const label = BOOKING_STATUS_META[newStatus]?.label || newStatus;
      setToast({ message: `Order #${id} marked ${label}.`, type: 'success' });
      fetchBookings();
    } catch (err) {
      setToast({
        message: err.response?.data?.error?.message || 'Failed to update status.',
        type: 'error',
      });
      throw err;
    }
  };

  const confirmCancelBooking = async () => {
    if (!cancelTarget) return;
    setCancelling(true);
    try {
      await cancelBooking(cancelTarget.id);
      setToast({ message: `Booking #${cancelTarget.id} cancelled.`, type: 'success' });
      setCancelTarget(null);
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

  const handleLogout = () => {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('user');
    navigate('/login');
  };

  const stats = useMemo(() => {
    const today = new Date().toISOString().split('T')[0];
    return {
      todayCount: bookings.filter((b) => b.createdAt?.startsWith(today)).length,
      pending: bookings.filter((b) => b.status === 'PENDING').length,
      inProgress: bookings.filter((b) => b.status === 'IN_PROGRESS').length,
      ready: bookings.filter((b) => b.status === 'READY_FOR_PICKUP').length,
    };
  }, [bookings]);

  const filteredBookings = useMemo(() => {
    let f = bookings;
    if (statusFilter !== 'ALL') f = f.filter((b) => b.status === statusFilter);
    if (search.trim()) {
      const s = search.trim().toLowerCase();
      f = f.filter(
        (b) =>
          b.id.toString().includes(s) ||
          `${b.user?.firstName || ''} ${b.user?.lastName || ''}`.toLowerCase().includes(s)
      );
    }
    return f;
  }, [bookings, statusFilter, search]);

  const totalPages = Math.ceil(filteredBookings.length / ITEMS_PER_PAGE);
  const paginated = filteredBookings.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  return (
    <div className="min-h-screen flex">
      <Sidebar user={user} onLogout={handleLogout} />

      <main className="flex-1 min-w-0 px-4 sm:px-6 lg:px-8 pt-20 pb-16 md:py-8 space-y-6 max-w-[1160px]">
        {/* Header (no redundant OPERATIONS eyebrow) */}
        <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <h1 className="text-[28px] sm:text-[32px] font-semibold text-fg-primary tracking-[-0.03em] leading-tight">
            Booking Queue
          </h1>
          <Button variant="secondary" size="sm" onClick={fetchBookings} loading={loading}>
            Refresh
          </Button>
        </header>

        {/* Compact Unified KPI Ribbon (boardui.com-inspired) */}
        <section
          aria-label="Queue metrics"
          className="studio-card rounded-[20px] grid grid-cols-2 sm:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-black/[0.06] overflow-hidden"
        >
          {[
            { label: 'Created Today', value: stats.todayCount },
            { label: 'Pending Drop-Off', value: stats.pending },
            { label: 'In Progress', value: stats.inProgress },
            { label: 'Ready for Pickup', value: stats.ready },
          ].map((m) => (
            <div key={m.label} className="px-5 py-4 flex items-baseline justify-between gap-2">
              <span className="text-[12px] font-medium text-fg-muted">{m.label}</span>
              <span className="tabular text-[22px] font-semibold text-fg-primary tracking-[-0.02em]">
                {loading ? '—' : m.value}
              </span>
            </div>
          ))}
        </section>

        {/* Search + Sliding Segmented Filter */}
        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3.5">
          <div className="relative w-full xl:max-w-xs">
            <SearchIcon className="w-4 h-4 text-fg-muted absolute top-1/2 -translate-y-1/2 left-3.5 pointer-events-none" />
            <input
              type="search"
              placeholder="Search ref # or customer…"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setCurrentPage(1);
              }}
              className="apple-input !min-h-[40px] !pl-10 !py-2 !rounded-full"
            />
          </div>

          <SegmentedControl
            options={QUEUE_FILTERS}
            value={statusFilter}
            onChange={(val) => {
              setStatusFilter(val);
              setCurrentPage(1);
            }}
            ariaLabel="Filter queue by status"
            size="sm"
          />
        </div>

        {/* Luminous Operational Queue */}
        <section className="studio-card overflow-hidden">
          {/* Desktop Column Headers — Split Amount (Right) & Status (Left) */}
          <div className="hidden lg:grid grid-cols-12 gap-4 px-5 py-3 bg-surface-subtle/75 border-b border-black/[0.06] text-[11px] font-semibold uppercase tracking-[0.06em] text-fg-muted">
            <span className="col-span-3">Order &amp; Customer</span>
            <span className="col-span-3">Slot &amp; Load</span>
            <span className="col-span-1 text-right">Amount</span>
            <span className="col-span-2 pl-3">Status</span>
            <span className="col-span-3 text-right">Action</span>
          </div>

          {loading ? (
            <div className="divide-y divide-black/[0.05]">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="px-5 py-5 animate-pulse flex items-center justify-between gap-4">
                  <div className="h-4 w-56 rounded bg-black/[0.06]" />
                  <div className="h-8 w-28 rounded-full bg-black/[0.05]" />
                </div>
              ))}
            </div>
          ) : paginated.length === 0 ? (
            <div className="px-5 py-14 text-center">
              <p className="text-[15px] font-semibold text-fg-primary">No bookings match</p>
              <p className="text-[13px] text-fg-muted mt-1">
                Try clearing your search or selecting another status.
              </p>
            </div>
          ) : (
            <div>
              {paginated.map((booking) => (
                <QueueRow
                  key={booking.id}
                  booking={booking}
                  isAdmin={isAdmin}
                  onUpdateStatus={handleUpdateStatus}
                  onCancelBooking={setCancelTarget}
                />
              ))}
            </div>
          )}

          {!loading && totalPages > 1 && (
            <div className="px-5 py-3.5 border-t border-black/[0.05] bg-surface-subtle/60 flex items-center justify-between">
              <p className="tabular text-[13px] text-fg-muted">
                {filteredBookings.length} results · Page {currentPage} of {totalPages}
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
        </section>
      </main>

      <Dialog
        open={Boolean(cancelTarget)}
        onClose={() => !cancelling && setCancelTarget(null)}
        title="Force cancel booking?"
        description="This releases the occupied drop-off slot."
      >
        <p className="text-[14px] text-fg-secondary mb-6 leading-relaxed">
          Cancel booking <span className="tabular font-semibold text-fg-primary">#{cancelTarget?.id}</span>{' '}
          for {cancelTarget?.user?.firstName} {cancelTarget?.user?.lastName}?
        </p>
        <div className="flex items-center justify-end gap-2.5">
          <Button
            variant="secondary"
            onClick={() => setCancelTarget(null)}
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
