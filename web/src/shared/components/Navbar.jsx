import { useState, useEffect, useRef, useLayoutEffect, useCallback } from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';

const NAV_LINKS = [
  { label: 'Overview', to: '/dashboard' },
  { label: 'Services', to: '/services' },
  { label: 'Bookings', to: '/orders' },
];

export default function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();
  const menuRef = useRef(null);
  const navRef = useRef(null);
  const tabRefs = useRef({});

  const [user, setUser] = useState(() => JSON.parse(localStorage.getItem('user') || '{}'));
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [pill, setPill] = useState({ left: 0, width: 0, ready: false });

  useEffect(() => {
    const handleStorageChange = () => {
      setUser(JSON.parse(localStorage.getItem('user') || '{}'));
    };
    window.addEventListener('storage', handleStorageChange);
    window.addEventListener('userUpdated', handleStorageChange);
    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('userUpdated', handleStorageChange);
    };
  }, []);

  useEffect(() => {
    const handleKey = (e) => {
      if (e.key === 'Escape') {
        setDropdownOpen(false);
        setMobileMenuOpen(false);
      }
    };
    const handleOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('keydown', handleKey);
    document.addEventListener('mousedown', handleOutside);
    return () => {
      document.removeEventListener('keydown', handleKey);
      document.removeEventListener('mousedown', handleOutside);
    };
  }, []);

  useEffect(() => {
    setMobileMenuOpen(false);
    setDropdownOpen(false);
  }, [location.pathname]);

  const activeRoute =
    location.pathname.startsWith('/book/')
      ? '/services'
      : NAV_LINKS.find((l) => l.to === location.pathname)?.to || null;

  const measurePill = useCallback(() => {
    if (!activeRoute) {
      setPill((p) => ({ ...p, ready: false }));
      return;
    }
    const el = tabRefs.current[activeRoute];
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const parentRect = navRef.current?.getBoundingClientRect();
    if (!parentRect || rect.width === 0) return;
    setPill({
      left: Math.round(rect.left - parentRect.left),
      width: Math.round(rect.width),
      ready: true,
    });
  }, [activeRoute]);

  useLayoutEffect(() => {
    measurePill();
    const raf = requestAnimationFrame(measurePill);
    return () => cancelAnimationFrame(raf);
  }, [measurePill]);

  useEffect(() => {
    let cancelled = false;
    if (document.fonts?.ready) {
      document.fonts.ready.then(() => {
        if (!cancelled) measurePill();
      });
    }
    const ro =
      typeof ResizeObserver !== 'undefined' && navRef.current
        ? new ResizeObserver(() => measurePill())
        : null;
    if (ro && navRef.current) ro.observe(navRef.current);
    window.addEventListener('resize', measurePill);
    return () => {
      cancelled = true;
      ro?.disconnect();
      window.removeEventListener('resize', measurePill);
    };
  }, [measurePill]);

  const initials =
    [user.firstName?.[0], user.lastName?.[0]].filter(Boolean).join('').toUpperCase() || 'U';

  const handleLogout = () => {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('user');
    navigate('/login');
  };

  return (
    <>
      <div className="h-[80px] sm:h-[88px] shrink-0" aria-hidden="true" />

      <header className="fixed top-4 left-0 right-0 z-navbar px-4 pointer-events-none">
        <div className="max-w-content mx-auto flex justify-center">
          <div className="pointer-events-auto liquid-glass rounded-full p-1.5 flex items-center justify-between gap-2 sm:gap-4 w-full sm:w-auto sm:min-w-[530px]">
            {/* Sudsy Vector Brand Mark (28x28, no border box) */}
            <Link
              to="/dashboard"
              className="pressable flex items-center gap-2 pl-2 pr-2.5 py-1 rounded-full text-fg-primary font-semibold text-[15px] tracking-[-0.02em] select-none hover:bg-black/[0.035]"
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

            {/* Center Sliding Pill Nav (Desktop) */}
            <nav
              ref={navRef}
              aria-label="Primary"
              className="hidden sm:flex relative items-center p-1 rounded-full bg-[#EEF2F6]"
            >
              <span
                aria-hidden="true"
                style={{
                  transform: `translate3d(${pill.left}px, 0, 0)`,
                  width: `${pill.width}px`,
                  opacity: pill.ready ? 1 : 0,
                  transition: pill.ready
                    ? 'transform 240ms var(--ease-apple), width 240ms var(--ease-apple), opacity 150ms ease'
                    : 'none',
                }}
                className="pointer-events-none absolute top-1 bottom-1 left-0 rounded-full bg-white shadow-[0_1px_3px_rgba(15,23,42,0.09),0_0_0_1px_rgba(13,13,15,0.04)]"
              />
              {NAV_LINKS.map(({ label, to }) => {
                const active = activeRoute === to;
                return (
                  <Link
                    key={to}
                    ref={(el) => {
                      tabRefs.current[to] = el;
                    }}
                    to={to}
                    className={`relative z-10 px-4 py-1.5 rounded-full text-[13px] font-medium whitespace-nowrap transition-colors duration-150 ${
                      active ? 'text-fg-primary' : 'text-fg-secondary hover:text-fg-primary'
                    }`}
                  >
                    {label}
                  </Link>
                );
              })}
            </nav>

            {/* Right: Compact Profile Pill + Mobile Menu Trigger */}
            <div className="flex items-center gap-1.5">
              <div className="relative" ref={menuRef}>
                <button
                  id="avatar-menu-btn"
                  type="button"
                  onClick={() => setDropdownOpen((o) => !o)}
                  className="pressable flex items-center gap-2 pl-1 pr-2.5 py-1 rounded-full bg-white/90 hover:bg-white shadow-[0_0_0_1px_rgba(13,13,15,0.07),0_1px_2px_rgba(15,23,42,0.04)]"
                  aria-expanded={dropdownOpen}
                  aria-haspopup="menu"
                >
                  <span className="w-7 h-7 rounded-full bg-[#EFF6FF] text-accent flex items-center justify-center text-[11px] font-semibold overflow-hidden shrink-0">
                    {user.profilePictureUrl ? (
                      <img
                        src={user.profilePictureUrl}
                        alt={`${user.firstName || 'User'} avatar`}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      initials
                    )}
                  </span>
                  <span className="hidden sm:inline text-[13px] font-medium text-fg-primary max-w-[96px] truncate">
                    {user.firstName || 'Account'}
                  </span>
                </button>

                {dropdownOpen && (
                  <div
                    role="menu"
                    className="animate-overlay absolute right-0 top-12 w-56 liquid-glass-strong rounded-[20px] p-1.5 z-navbar"
                  >
                    <div className="px-3 py-2.5 mb-1 border-b border-black/[0.06]">
                      <p className="text-[13px] font-semibold text-fg-primary truncate">
                        {user.firstName} {user.lastName}
                      </p>
                      <p className="text-[12px] text-fg-muted truncate">{user.email}</p>
                    </div>
                    <Link
                      to="/profile"
                      role="menuitem"
                      onClick={() => setDropdownOpen(false)}
                      className="block px-3 py-2.5 rounded-[12px] text-[13px] font-medium text-fg-secondary hover:text-fg-primary hover:bg-black/[0.04]"
                    >
                      Profile &amp; Contact
                    </Link>
                    <Link
                      to="/orders"
                      role="menuitem"
                      onClick={() => setDropdownOpen(false)}
                      className="block px-3 py-2.5 rounded-[12px] text-[13px] font-medium text-fg-secondary hover:text-fg-primary hover:bg-black/[0.04]"
                    >
                      Bookings
                    </Link>
                    <div className="my-1 border-t border-black/[0.06]" />
                    <button
                      type="button"
                      role="menuitem"
                      onClick={handleLogout}
                      className="w-full text-left px-3 py-2.5 rounded-[12px] text-[13px] font-medium text-fg-secondary hover:text-fg-primary hover:bg-black/[0.04]"
                    >
                      Sign Out
                    </button>
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={() => setMobileMenuOpen((v) => !v)}
                aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
                aria-expanded={mobileMenuOpen}
                className="pressable sm:hidden w-9 h-9 rounded-full flex items-center justify-center text-fg-primary hover:bg-black/[0.05]"
              >
                {mobileMenuOpen ? (
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.75">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                ) : (
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.75">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M4 8h16M4 16h16" />
                  </svg>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Floating Liquid Glass Sheet */}
        {mobileMenuOpen && (
          <div className="sm:hidden mt-2 pointer-events-auto liquid-glass-strong rounded-[22px] p-2 space-y-1 animate-overlay">
            {NAV_LINKS.map(({ label, to }) => {
              const active = activeRoute === to;
              return (
                <Link
                  key={to}
                  to={to}
                  className={`block px-4 py-3 rounded-[14px] text-[14px] font-medium ${
                    active
                      ? 'bg-accent-soft text-accent'
                      : 'text-fg-secondary hover:text-fg-primary hover:bg-black/[0.04]'
                  }`}
                >
                  {label}
                </Link>
              );
            })}
          </div>
        )}
      </header>
    </>
  );
}
