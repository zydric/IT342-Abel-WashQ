import { useState, useRef, useEffect } from 'react';
import Button from '../../../shared/components/ui/Button';
import { ArrowRightIcon, MoreHorizontalIcon } from '../../../shared/components/ui/Icons';

export const NEXT_STAGE_MAP = {
  PENDING: { id: 'RECEIVED', label: 'Mark Received' },
  RECEIVED: { id: 'IN_PROGRESS', label: 'Start Cycle' },
  IN_PROGRESS: { id: 'READY_FOR_PICKUP', label: 'Mark Ready' },
  READY_FOR_PICKUP: { id: 'COMPLETED', label: 'Complete' },
  COMPLETED: null,
  CANCELLED: null,
};

export default function BookingStatusDropdown({
  booking,
  onUpdateStatus,
  onViewDetails,
  onCancelBooking,
  isAdmin,
}) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    const handleEsc = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, []);

  const nextStage = NEXT_STAGE_MAP[booking.status] || null;
  const canCancel = isAdmin && booking.status === 'PENDING';

  const handleAdvance = async () => {
    if (!nextStage) return;
    setLoading(true);
    try {
      await onUpdateStatus(booking.id, nextStage.id);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="inline-flex items-center gap-1.5" ref={menuRef}>
      {nextStage && (
        <Button
          size="sm"
          variant="subtle"
          loading={loading}
          onClick={handleAdvance}
          className="!min-h-[34px] !px-3 text-[12px]"
        >
          <span>{nextStage.label}</span>
          {!loading && (
            <ArrowRightIcon className="w-3.5 h-3.5 transition-transform duration-150 group-hover:translate-x-0.5" />
          )}
        </Button>
      )}

      <div className="relative">
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-label={`More actions for booking #${booking.id}`}
          aria-expanded={open}
          aria-haspopup="menu"
          className="pressable w-8 h-8 rounded-full flex items-center justify-center text-fg-muted hover:text-fg-primary hover:bg-black/[0.05]"
        >
          <MoreHorizontalIcon className="w-4 h-4" />
        </button>

        {open && (
          <div
            role="menu"
            className="animate-overlay origin-top-right absolute right-0 mt-1.5 w-44 liquid-glass-strong rounded-[16px] p-1.5 z-30"
          >
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setOpen(false);
                onViewDetails();
              }}
              className="w-full text-left px-3 py-2 rounded-[10px] text-[13px] font-medium text-fg-secondary hover:text-fg-primary hover:bg-black/[0.045]"
            >
              Inspect details
            </button>

            {canCancel && (
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setOpen(false);
                  onCancelBooking();
                }}
                className="w-full text-left px-3 py-2 rounded-[10px] text-[13px] font-medium text-fg-secondary hover:text-fg-primary hover:bg-black/[0.045]"
              >
                Force cancel
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
