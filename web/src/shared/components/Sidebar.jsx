import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';

export default function Sidebar({ user, onLogout }) {
  const location = useLocation();
  const isAdmin = user?.role === 'ADMIN';
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKey = (e) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [mobileOpen]);

  const dashboardPath = isAdmin ? '/admin/dashboard' : '/staff/dashboard';
  const isActive = (path) =>
    location.pathname === path ||
    (path === dashboardPath &&
      (location.pathname === '/staff/dashboard' || location.pathname === '/admin/dashboard'));

  const navLinkClass = (path) =>
    `pressable flex items-center gap-2.5 px-3.5 py-2.5 rounded-[14px] text-[14px] font-medium ${
      isActive(path)
        ? 'bg-white text-fg-primary shadow-[0_1px_4px_rgba(15,23,42,0.08),0_0_0_1px_rgba(13,13,15,0.05)]'
        : 'text-fg-secondary hover:text-fg-primary hover:bg-black/[0.035]'
    }`;

  const initials =
    [user?.firstName?.[0], user?.lastName?.[0]].filter(Boolean).join('').toUpperCase() || 'S';

  const navContent = (
    <div className="flex flex-col h-full p-3">
      {/* Sudsy Vector Brand Header (28x28, no border box) */}
      <div className="px-2 pt-2 pb-5 flex items-center justify-between">
        <Link
          to={dashboardPath}
          className="flex items-center gap-2 text-fg-primary font-semibold text-[16px] tracking-[-0.02em]"
        >
          <img
            src="/brand/sudsy-mark-color.svg"
            alt="Sudsy"
            width="28"
            height="28"
            className="w-7 h-7 shrink-0"
          />
          <span>Sudsy</span>
        </Link>
        <span className="px-2.5 py-0.5 rounded-full bg-[#EFF6FF] text-[#0E63D4] text-[11px] font-medium">
          {user?.role === 'ADMIN' ? 'Admin' : 'Staff'}
        </span>
      </div>

      {/* Nav Items (uniform 1.7px thin stroke) */}
      <nav aria-label="Operations navigation" className="flex-1 space-y-1">
        <Link to={dashboardPath} className={navLinkClass(dashboardPath)}>
          <svg
            className={`w-4 h-4 shrink-0 ${isActive(dashboardPath) ? 'text-accent' : 'text-fg-muted'}`}
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <rect x="3.5" y="4.5" width="17" height="15" rx="3" />
            <path d="M3.5 10h17M9.5 10v9.5" />
          </svg>
          Booking Queue
        </Link>

        {isAdmin && (
          <Link to="/admin/services" className={navLinkClass('/admin/services')}>
            <svg
              className={`w-4 h-4 shrink-0 ${isActive('/admin/services') ? 'text-accent' : 'text-fg-muted'}`}
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M4.5 7h15M4.5 12h15M4.5 17h10" />
            </svg>
            Service Catalog
          </Link>
        )}
      </nav>

      {/* Concentric Inset Profile Card */}
      <div className="mt-auto p-2.5 rounded-[16px] bg-[#F1F4F8] space-y-2.5">
        <div className="flex items-center gap-2.5 px-1">
          <div className="w-8 h-8 rounded-full bg-white shadow-[0_1px_2px_rgba(15,23,42,0.06)] flex items-center justify-center text-[12px] font-semibold text-accent shrink-0">
            {initials}
          </div>
          <div className="min-w-0">
            <p className="text-[13px] font-semibold text-fg-primary truncate leading-tight">
              {user?.firstName} {user?.lastName}
            </p>
            <p className="text-[11px] text-fg-muted truncate mt-0.5">{user?.email}</p>
          </div>
        </div>
        <button
          type="button"
          onClick={onLogout}
          className="pressable w-full flex items-center justify-center py-2 rounded-[10px] text-[13px] font-medium bg-white text-[#48484D] hover:text-[#0D0D0F] shadow-[0_1px_2px_rgba(15,23,42,0.05),0_0_0_1px_rgba(13,13,15,0.05)] transition-colors"
        >
          Sign Out
        </button>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden md:block w-[256px] shrink-0 p-3 pr-0 h-screen sticky top-0">
        <div className="liquid-glass rounded-[24px] h-full overflow-hidden">
          {navContent}
        </div>
      </aside>

      {/* Mobile Floating Liquid Glass Top Pill */}
      <div className="md:hidden fixed top-3 left-4 right-4 z-navbar">
        <div className="liquid-glass rounded-full px-3.5 py-2 flex items-center justify-between">
          <Link
            to={dashboardPath}
            className="flex items-center gap-2 text-fg-primary font-semibold text-[15px] tracking-[-0.02em]"
          >
            <img
              src="/brand/sudsy-mark-color.svg"
              alt="Sudsy"
              width="28"
              height="28"
              className="w-7 h-7 shrink-0"
            />
            <span>Sudsy</span>
            <span className="px-2 py-0.5 rounded-full bg-[#EFF6FF] text-[#0E63D4] text-[11px] font-medium">
              {user?.role === 'ADMIN' ? 'Admin' : 'Staff'}
            </span>
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-label="Open operations menu"
            className="pressable w-9 h-9 rounded-full flex items-center justify-center text-fg-primary hover:bg-black/[0.05]"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.75">
              <path strokeLinecap="round" strokeLinejoin="round" d="M4 8h16M4 16h16" />
            </svg>
          </button>
        </div>
      </div>

      {/* Mobile Slide-Over Liquid Glass Sheet */}
      {mobileOpen && (
        <div
          className="md:hidden fixed inset-0 z-modal flex p-3 bg-[#0D0D0F]/25 backdrop-blur-[6px]"
          onClick={() => setMobileOpen(false)}
        >
          <aside
            className="animate-overlay w-[264px] max-w-[82vw] liquid-glass-strong rounded-[26px] h-full overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {navContent}
          </aside>
        </div>
      )}
    </>
  );
}
