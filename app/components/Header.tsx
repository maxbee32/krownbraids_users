
'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import {
  Menu,
  X,
  UserRound,
  CalendarDays,
  Heart,
  LogOut,
  LogIn,
  ShoppingBag,
  Search,
  ArrowRight,
  ChevronRight,
  Bell,
} from 'lucide-react';

import { Logo } from '../components/ui/Logo';
import { getWishlistCount, subscribeWishlist } from '../../lib/wishlist';

export default function Header() {
  const router = useRouter();
  const pathname = usePathname();

  const [menu, setMenu] = useState({ pathname, open: false });
  const isMenuOpen = menu.pathname === pathname && menu.open;
  const setIsMenuOpen = (value: boolean | ((open: boolean) => boolean)) => {
    setMenu((previous) => ({
      pathname,
      open: typeof value === "function" ? value(previous.pathname === pathname && previous.open) : value,
    }));
  };
  const [isAuthed, setIsAuthed] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [wishlistCount, setWishlistCount] = useState(0);
  const [mounted, setMounted] = useState(false);

  // Authentication and wishlist
  useEffect(() => {
    const checkAuth = () => {
      setIsAuthed(!!localStorage.getItem('authToken'));
    };

    const checkWishlist = () => {
      setWishlistCount(getWishlistCount());
    };

    const pending = window.requestAnimationFrame(() => {
      setMounted(true);
      checkAuth();
      checkWishlist();
    });

    window.addEventListener('storage', checkAuth);
    window.addEventListener('auth-change', checkAuth);

    const unsubscribeWishlist = subscribeWishlist(checkWishlist);

    return () => {
      window.cancelAnimationFrame(pending);
      window.removeEventListener('storage', checkAuth);
      window.removeEventListener('auth-change', checkAuth);
      unsubscribeWishlist();
    };
  }, []);

  // Header scroll effect
  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 12);
    };

    handleScroll();

    window.addEventListener('scroll', handleScroll, {
      passive: true,
    });

    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  // Lock background scrolling when mobile menu is open
  useEffect(() => {
    if (!isMenuOpen) return;

    const scrollY = window.scrollY;

    const originalBodyStyles = {
      position: document.body.style.position,
      top: document.body.style.top,
      left: document.body.style.left,
      right: document.body.style.right,
      width: document.body.style.width,
      overflow: document.body.style.overflow,
    };

    const originalHtmlOverflow =
      document.documentElement.style.overflow;

    document.documentElement.style.overflow = 'hidden';

    document.body.style.position = 'fixed';
    document.body.style.top = `-${scrollY}px`;
    document.body.style.left = '0';
    document.body.style.right = '0';
    document.body.style.width = '100%';
    document.body.style.overflow = 'hidden';

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsMenuOpen(false);
      }
    };

    window.addEventListener('keydown', handleEscape);

    return () => {
      document.documentElement.style.overflow =
        originalHtmlOverflow;

      document.body.style.position =
        originalBodyStyles.position;

      document.body.style.top =
        originalBodyStyles.top;

      document.body.style.left =
        originalBodyStyles.left;

      document.body.style.right =
        originalBodyStyles.right;

      document.body.style.width =
        originalBodyStyles.width;

      document.body.style.overflow =
        originalBodyStyles.overflow;

      window.scrollTo(0, scrollY);

      window.removeEventListener('keydown', handleEscape);
    };
  }, [isMenuOpen]);

  // Close menu when navigating
  const closeMenu = () => {
    setIsMenuOpen(false);
  };

  // Sign out
  const handleSignOut = () => {
    void fetch('/api/auth/logout', {
      method: 'POST', keepalive: true,
    }).catch(() => {});
    localStorage.removeItem('authToken');
    localStorage.removeItem('adminToken');
    localStorage.removeItem('userId');
    localStorage.removeItem('role');

    window.dispatchEvent(new Event('storage'));
    window.dispatchEvent(new Event('auth-change'));

    setIsAuthed(false);
    closeMenu();

    const currentPath = pathname + window.location.search;

    const safeRedirect =
      currentPath.startsWith('/login') ||
      currentPath.startsWith('/register')
        ? '/'
        : currentPath;

    router.push(
      `/login?redirect=${encodeURIComponent(safeRedirect)}&reason=account`
    );
  };

  const isActive = (href: string) =>
    !!pathname &&
    (pathname === href || pathname.startsWith(`${href}/`));

  const onLoginPage = pathname?.startsWith('/login') ?? false;
  const onRegisterPage = pathname?.startsWith('/register') ?? false;

  const showSignIn = mounted && !isAuthed && !onLoginPage;
  const showRegister = mounted && !isAuthed && !onRegisterPage;

  return (
    <>
      {/* Main header */}
      <header
        className={`sticky top-0 z-50 border-b transition-all duration-300 ${
          scrolled
            ? 'border-white/10 bg-espresso-950/95 shadow-[0_12px_35px_-18px_rgba(0,0,0,0.65)] backdrop-blur-xl'
            : 'border-white/[0.06] bg-espresso-950'
        }`}
      >
        {/* Subtle gold accent */}
        <div className="h-[2px] w-full bg-gradient-to-r from-transparent via-primary-500/70 to-transparent" />

        <div className="container-custom">
          <div className="flex h-[72px] items-center justify-between gap-4 sm:h-[82px]">

            {/* Brand */}
            <div className="flex shrink-0 items-center">
              <Logo
                onClick={closeMenu}
                size="md"
              />
            </div>

            {/* Desktop navigation */}
            <nav
              aria-label="Main navigation"
              className="hidden flex-1 items-center justify-center gap-7 lg:flex xl:gap-10"
            >
              <NavLink
                href="/salons"
                active={isActive('/salons')}
              >
                Find a salon
              </NavLink>

              <NavLink
                href="/marketplace"
                active={isActive('/marketplace')}
              >
                Marketplace
              </NavLink>

              <NavLink
                href="/wishlist"
                active={isActive('/wishlist')}
              >
                Wishlist

                {wishlistCount > 0 && (
                  <span className="ml-1.5 inline-flex items-center justify-center rounded-full bg-primary-500/15 px-1.5 py-0.5 text-[10px] font-bold text-primary-400">
                    {wishlistCount > 99 ? '99+' : wishlistCount}
                  </span>
                )}
              </NavLink>
            </nav>

            {/* Desktop actions */}
            <div className="hidden shrink-0 items-center gap-1.5 md:flex">

              <IconLink
                href="/salons"
                label="Search salons"
                active={isActive('/salons')}
              >
                <Search size={19} />
              </IconLink>

              {/* Notifications */}
              <IconLink
                href="/notifications"
                label="Notifications"
                active={isActive('/notifications')}
              >
                <Bell size={19} />
              </IconLink>

              {isAuthed ? (
                <>
                  <IconLink
                    href="/bookings"
                    label="My bookings"
                    active={isActive('/bookings')}
                  >
                    <CalendarDays size={19} />
                  </IconLink>

                  <IconLink
                    href="/orders"
                    label="My orders"
                    active={isActive('/orders')}
                  >
                    <ShoppingBag size={19} />
                  </IconLink>

                  <Link
                    href="/account"
                    className={`ml-2 inline-flex items-center gap-2 rounded-full border px-4 py-2.5 text-sm font-medium transition-all ${
                      isActive('/account')
                        ? 'border-primary-500/40 bg-primary-500/10 text-primary-400'
                        : 'border-white/15 bg-white/[0.04] text-white hover:border-primary-500/50 hover:bg-white/[0.08]'
                    }`}
                  >
                    <UserRound
                      size={17}
                      className="text-primary-400"
                    />
                    Account
                  </Link>

                  <button
                    type="button"
                    onClick={handleSignOut}
                    aria-label="Sign out"
                    className="ml-1 flex h-10 w-10 items-center justify-center rounded-full text-white/60 transition-colors hover:bg-red-500/10 hover:text-red-400"
                  >
                    <LogOut size={18} />
                  </button>
                </>
              ) : (
                <>
                  {showSignIn && (
                    <Link
                      href="/login"
                      className="ml-2 rounded-full px-4 py-2.5 text-sm font-medium text-white/80 transition-colors hover:text-primary-400"
                    >
                      Sign in
                    </Link>
                  )}

                  {showRegister && (
                    <Link
                      href="/register"
                      className="group ml-1 inline-flex items-center gap-2 rounded-full bg-primary-500 px-5 py-3 text-sm font-semibold text-espresso-950 shadow-[0_4px_18px_rgba(212,145,76,0.15)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-primary-400 hover:shadow-[0_7px_24px_rgba(212,145,76,0.25)]"
                    >
                      Get started

                      <ArrowRight
                        size={16}
                        className="transition-transform duration-300 group-hover:translate-x-1"
                      />
                    </Link>
                  )}
                </>
              )}
            </div>

            {/* Mobile actions */}
            <div className="flex shrink-0 items-center gap-2 md:hidden">

              {/* Notifications */}
              <IconLink
                href="/notifications"
                label="Notifications"
                active={isActive('/notifications')}
              >
                <Bell size={20} />
              </IconLink>

              <IconLink
                href="/wishlist"
                label="Wishlist"
                badge={wishlistCount}
                active={isActive('/wishlist')}
              >
                <Heart size={20} />
              </IconLink>

              <button
                type="button"
                onClick={() =>
                  setIsMenuOpen((previous) => !previous)
                }
                className={`flex h-10 w-10 items-center justify-center rounded-full border transition-all duration-200 ${
                  isMenuOpen
                    ? 'border-primary-500/50 bg-primary-500/10 text-primary-400'
                    : 'border-white/15 text-white hover:border-primary-500/40 hover:bg-white/5'
                }`}
                aria-label={
                  isMenuOpen ? 'Close menu' : 'Open menu'
                }
                aria-expanded={isMenuOpen}
                aria-controls="mobile-menu"
              >
                {isMenuOpen ? (
                  <X size={20} />
                ) : (
                  <Menu size={20} />
                )}
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Mobile navigation */}
      {isMenuOpen && (
        <>
          {/* Background overlay */}
          <button
            type="button"
            aria-label="Close navigation menu"
            onClick={closeMenu}
            className="fixed inset-0 top-[74px] z-40 bg-black/60 backdrop-blur-sm md:hidden"
          />

          {/* Menu panel */}
          <div
            id="mobile-menu"
            role="dialog"
            aria-modal="true"
            aria-label="Mobile navigation"
            className="fixed inset-x-0 bottom-0 top-[74px] z-50 overflow-y-auto overscroll-contain touch-pan-y border-t border-white/10 bg-espresso-950 shadow-2xl md:hidden"
          >
            <div className="container-custom py-7">

              {/* Menu introduction */}
              <div className="mb-7">
                <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.25em] text-primary-400">
                  Explore KrownBraids
                </p>

                <h2 className="font-display text-2xl font-semibold text-white">
                  Find your next look.
                </h2>

                <p className="mt-2 max-w-xs text-sm leading-relaxed text-white/50">
                  Discover beautiful styles, connect with braiders
                  and book with confidence.
                </p>
              </div>

              {/* Main links */}
              <div className="space-y-2">
                <MobileLink
                  href="/salons"
                  active={isActive('/salons')}
                  onClick={closeMenu}
                >
                  <span className="flex items-center gap-3">
                    <Search
                      size={18}
                      className="text-primary-400"
                    />
                    Find a salon
                  </span>
                </MobileLink>

                <MobileLink
                  href="/marketplace"
                  active={isActive('/marketplace')}
                  onClick={closeMenu}
                >
                  <span className="flex items-center gap-3">
                    <ShoppingBag
                      size={18}
                      className="text-primary-400"
                    />
                    Marketplace
                  </span>
                </MobileLink>

                <MobileLink
                  href="/wishlist"
                  active={isActive('/wishlist')}
                  onClick={closeMenu}
                >
                  <span className="flex items-center gap-3">
                    <Heart
                      size={18}
                      className="text-primary-400"
                    />
                    Wishlist
                  </span>

                  {wishlistCount > 0 && (
                    <span className="rounded-full bg-primary-500/15 px-2.5 py-1 text-xs font-semibold text-primary-400">
                      {wishlistCount > 99 ? '99+' : wishlistCount}
                    </span>
                  )}
                </MobileLink>

                <MobileLink
                  href="/notifications"
                  active={isActive('/notifications')}
                  onClick={closeMenu}
                >
                  <span className="flex items-center gap-3">
                    <Bell
                      size={18}
                      className="text-primary-400"
                    />
                    Notifications
                  </span>
                </MobileLink>
              </div>

              {/* Authenticated links */}
              {isAuthed && (
                <div className="mt-8 border-t border-white/10 pt-6">
                  <p className="mb-3 px-4 text-[10px] font-bold uppercase tracking-[0.2em] text-white/35">
                    Your account
                  </p>

                  <div className="space-y-2">
                    <MobileLink
                      href="/bookings"
                      active={isActive('/bookings')}
                      onClick={closeMenu}
                    >
                      <span className="flex items-center gap-3">
                        <CalendarDays
                          size={18}
                          className="text-primary-400"
                        />
                        My bookings
                      </span>
                    </MobileLink>

                    <MobileLink
                      href="/orders"
                      active={isActive('/orders')}
                      onClick={closeMenu}
                    >
                      <span className="flex items-center gap-3">
                        <ShoppingBag
                          size={18}
                          className="text-primary-400"
                        />
                        My orders
                      </span>
                    </MobileLink>

                    <MobileLink
                      href="/account"
                      active={isActive('/account')}
                      onClick={closeMenu}
                    >
                      <span className="flex items-center gap-3">
                        <UserRound
                          size={18}
                          className="text-primary-400"
                        />
                        Account settings
                      </span>
                    </MobileLink>
                  </div>
                </div>
              )}

              {/* Authentication actions */}
              <div className="mt-8 space-y-3 border-t border-white/10 pt-6">
                {isAuthed ? (
                  <button
                    type="button"
                    onClick={handleSignOut}
                    className="flex w-full items-center justify-center gap-2 rounded-full border border-white/15 py-3.5 text-sm font-semibold text-white transition-colors hover:border-red-400/40 hover:bg-red-500/10 hover:text-red-400"
                  >
                    <LogOut size={17} />
                    Sign out
                  </button>
                ) : (
                  <>
                    {showRegister && (
                      <Link
                        href="/register"
                        onClick={closeMenu}
                        className="flex w-full items-center justify-center gap-2 rounded-full bg-primary-500 py-4 text-sm font-semibold text-espresso-950 transition-colors hover:bg-primary-400"
                      >
                        Get started
                        <ArrowRight size={17} />
                      </Link>
                    )}

                    {showSignIn && (
                      <Link
                        href="/login"
                        onClick={closeMenu}
                        className="flex w-full items-center justify-center gap-2 rounded-full border border-white/15 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-white/5"
                      >
                        <LogIn size={17} />
                        Sign in
                      </Link>
                    )}
                  </>
                )}
              </div>

              {/* Brand panel */}
              <div className="relative mt-9 overflow-hidden rounded-2xl border border-primary-500/20 bg-gradient-to-br from-[#302219] to-[#1a1410] p-5">
                <div className="absolute -right-8 -top-8 h-28 w-28 rounded-full border border-primary-500/10" />

                <div className="absolute -right-3 -top-3 h-16 w-16 rounded-full border border-primary-500/10" />

                <p className="relative mb-2 text-[10px] font-bold uppercase tracking-[0.25em] text-primary-400">
                  KrownBraids
                </p>

                <p className="relative font-display text-lg font-semibold text-white">
                  Beauty begins with your next look.
                </p>

                <p className="relative mt-2 text-xs leading-relaxed text-white/55">
                  Discover styles, connect with braiders and book
                  with confidence.
                </p>
              </div>
            </div>
          </div>
        </>
      )}
    </>
  );
}

/* Desktop navigation link */

function NavLink({
  href,
  active,
  children,
}: {
  href: string;
  active: boolean;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      className={`group relative flex items-center gap-1.5 py-3 text-[13px] font-medium transition-colors duration-200 ${
        active
          ? 'text-primary-400'
          : 'text-white/70 hover:text-white'
      }`}
    >
      {children}

      <span
        className={`absolute -bottom-[1px] left-0 right-0 h-[2px] origin-left rounded-full bg-primary-500 transition-transform duration-300 ${
          active
            ? 'scale-x-100'
            : 'scale-x-0 group-hover:scale-x-100'
        }`}
      />
    </Link>
  );
}

/* Icon action */

function IconLink({
  href,
  label,
  badge,
  active,
  children,
}: {
  href: string;
  label: string;
  badge?: number;
  active?: boolean;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      aria-label={label}
      aria-current={active ? 'page' : undefined}
      className={`relative flex h-10 w-10 items-center justify-center rounded-full transition-all duration-200 ${
        active
          ? 'bg-primary-500/10 text-primary-400'
          : 'text-white/70 hover:bg-white/[0.08] hover:text-primary-400'
      }`}
    >
      {children}

      {badge !== undefined && badge > 0 && (
        <span className="absolute right-0 top-0 flex h-[17px] min-w-[17px] items-center justify-center rounded-full bg-primary-500 px-1 text-[9px] font-bold text-espresso-950 ring-2 ring-espresso-950">
          {badge > 99 ? '99+' : badge}
        </span>
      )}
    </Link>
  );
}

/* Mobile navigation link */

function MobileLink({
  href,
  active,
  onClick,
  children,
}: {
  href: string;
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      onClick={onClick}
      aria-current={active ? 'page' : undefined}
      className={`flex items-center justify-between rounded-xl border px-4 py-4 text-[14px] font-medium transition-all duration-200 ${
        active
          ? 'border-primary-500/20 bg-primary-500/10 text-primary-400'
          : 'border-transparent text-white/80 hover:border-white/10 hover:bg-white/[0.04] hover:text-white'
      }`}
    >
      {children}

      <ChevronRight
        size={17}
        className={
          active ? 'text-primary-400' : 'text-white/25'
        }
      />
    </Link>
  );
}
