
'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  Loader2,
  AlertCircle,
  CalendarDays,
  Clock3,
  MapPin,
  ChevronRight,
  ArrowLeft,
  ArrowUpRight,
  Sparkles,
  CalendarCheck,
  History,
  RefreshCw,
  Search,
  Scissors,
} from 'lucide-react';

import Header from '../components/Header';
import Footer from '../components/Footer';

interface BookingSummary {
  id: number;
  status: string;
  serviceName: string;
  salonName: string;
  salonCity?: string | null;
  date: string;
  time: string;
  amount: number;
  paymentStatus?: string | null;
  currency?: string;
}

export default function BookingsListPage() {
  const router = useRouter();

  const [bookings, setBookings] = useState<BookingSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadBookings = async () => {
    const token =
      typeof window !== 'undefined'
        ? localStorage.getItem('authToken')
        : null;

    if (!token) {
      router.replace('/login?redirect=/bookings');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const res = await fetch('/api/auth/bookings', {
        headers: { Authorization: `Bearer ${token}` },
        cache: 'no-store',
      });

      if (res.status === 401 || res.status === 403) {
        router.replace('/login?redirect=/bookings');
        return;
      }

      if (!res.ok) {
        setError('Could not load your bookings. Please try again.');
        return;
      }

      const data = await res.json();
      const list = Array.isArray(data) ? data : data.content ?? [];

      setBookings(list);
    } catch (err) {
      console.error(err);
      setError('Network error. Please check your connection and try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      const token =
        typeof window !== 'undefined'
          ? localStorage.getItem('authToken')
          : null;

      if (!token) {
        router.replace('/login?redirect=/bookings');
        return;
      }

      try {
        const res = await fetch('/api/auth/bookings', {
          headers: { Authorization: `Bearer ${token}` },
          cache: 'no-store',
        });

        if (res.status === 401 || res.status === 403) {
          router.replace('/login?redirect=/bookings');
          return;
        }

        if (!res.ok) {
          if (!cancelled) {
            setError('Could not load your bookings. Please try again.');
            setLoading(false);
          }
          return;
        }

        const data = await res.json();
        const list = Array.isArray(data) ? data : data.content ?? [];

        if (!cancelled) {
          setBookings(list);
          setLoading(false);
        }
      } catch (err) {
        console.error(err);

        if (!cancelled) {
          setError('Network error. Please check your connection and try again.');
          setLoading(false);
        }
      }
    };

    load();

    return () => {
      cancelled = true;
    };
  }, [router]);

  const stats = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const upcoming = bookings.filter((booking) => {
      const status = (booking.status ?? '').toUpperCase();
      const date = new Date(`${booking.date}T00:00:00`);

      return (
        date >= today &&
        !['CANCELLED', 'REJECTED', 'COMPLETED'].includes(status)
      );
    }).length;

    const completed = bookings.filter(
      (booking) => (booking.status ?? '').toUpperCase() === 'COMPLETED'
    ).length;

    return {
      total: bookings.length,
      upcoming,
      completed,
    };
  }, [bookings]);

  return (
    <>
      <Header />

      <main className="min-h-screen bg-[#F8F6F2] text-[#211812]">
        {/* Decorative background */}
        <div className="relative overflow-hidden">
          <div className="absolute -top-32 -right-32 w-96 h-96 rounded-full bg-[#D9B991]/10 blur-3xl pointer-events-none" />
          <div className="absolute top-40 -left-40 w-80 h-80 rounded-full bg-[#E9D8C7]/20 blur-3xl pointer-events-none" />

          <div className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 sm:pt-12 pb-16">
            {/* Back navigation */}
            <Link
              href="/"
              className="inline-flex items-center gap-2 text-sm font-medium text-[#8A7A6D] hover:text-[#211812] transition-colors mb-8"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to home
            </Link>

            {/* Hero */}
            <section className="relative overflow-hidden rounded-[28px] sm:rounded-[36px] bg-[#241912] text-white px-6 py-9 sm:px-10 sm:py-12 lg:px-14 lg:py-14 shadow-[0_24px_70px_-30px_rgba(36,25,18,0.5)]">
              <div className="absolute top-0 right-0 w-72 h-72 rounded-full border border-white/[0.06] translate-x-1/3 -translate-y-1/3" />
              <div className="absolute top-8 right-12 w-52 h-52 rounded-full border border-white/[0.06]" />
              <div className="absolute -bottom-24 right-1/4 w-64 h-64 rounded-full bg-[#B88B5B]/10 blur-3xl" />

              <div className="relative z-10 max-w-2xl">
                <div className="inline-flex items-center gap-2 rounded-full border border-[#D9B991]/25 bg-[#D9B991]/10 px-3.5 py-1.5 mb-6">
                  <Sparkles className="w-3.5 h-3.5 text-[#D9B991]" />
                  <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#E4C9A8]">
                    Your beauty journey
                  </span>
                </div>

                <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-semibold leading-[1.08] tracking-tight">
                  Your appointments,
                  <span className="block italic font-normal text-[#D9B991] mt-1">
                    beautifully organised.
                  </span>
                </h1>

                <p className="mt-5 text-sm sm:text-base leading-7 text-white/60 max-w-lg">
                  Keep track of your salon visits, manage upcoming
                  appointments and revisit your beauty experiences.
                </p>

                <Link
                  href="/salons"
                  className="mt-8 inline-flex items-center gap-3 rounded-full bg-[#D9B991] px-6 py-3.5 text-sm font-semibold text-[#241912] hover:bg-[#E8D1B5] transition-all duration-300 hover:gap-4"
                >
                  Explore salons
                  <ArrowUpRight className="w-4 h-4" />
                </Link>
              </div>

              <div className="hidden lg:flex absolute bottom-10 right-14 w-40 h-40 rounded-full border border-[#D9B991]/20 items-center justify-center">
                <div className="w-32 h-32 rounded-full border border-[#D9B991]/20 flex items-center justify-center">
                  <Scissors className="w-12 h-12 text-[#D9B991]/70" />
                </div>
              </div>
            </section>

            {/* Section heading */}
            <div className="mt-12 sm:mt-14 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#A16D3C] mb-2">
                  Personal dashboard
                </p>
                <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#211812]">
                  My bookings
                </h2>
                <p className="mt-2 text-sm text-[#887B70]">
                  Everything about your salon appointments in one place.
                </p>
              </div>

              {!loading && !error && bookings.length > 0 && (
                <Link
                  href="/salons"
                  className="inline-flex items-center gap-2 text-sm font-semibold text-[#8B633E] hover:text-[#211812] transition-colors"
                >
                  Book another service
                  <ArrowUpRight className="w-4 h-4" />
                </Link>
              )}
            </div>

            {/* Overview statistics */}
            {!loading && !error && bookings.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4 mt-7">
                <StatCard
                  icon={<CalendarDays className="w-5 h-5" />}
                  label="Total bookings"
                  value={stats.total}
                  description="All your appointments"
                />

                <StatCard
                  icon={<CalendarCheck className="w-5 h-5" />}
                  label="Upcoming"
                  value={stats.upcoming}
                  description="Appointments ahead"
                />

                <StatCard
                  icon={<History className="w-5 h-5" />}
                  label="Completed"
                  value={stats.completed}
                  description="Services enjoyed"
                />
              </div>
            )}

            {/* Booking list heading */}
            {!loading && !error && bookings.length > 0 && (
              <div className="mt-12 mb-5 flex items-center justify-between">
                <div>
                  <h3 className="font-display text-xl sm:text-2xl font-semibold">
                    All appointments
                  </h3>
                  <p className="text-xs text-[#9A8C80] mt-1">
                    Select an appointment to view its details.
                  </p>
                </div>

                <span className="rounded-full bg-white border border-[#EAE2D9] px-3 py-1.5 text-xs font-semibold text-[#75675C]">
                  {bookings.length} {bookings.length === 1 ? 'booking' : 'bookings'}
                </span>
              </div>
            )}

            {/* Loading */}
            {loading && (
              <div className="mt-9 rounded-[28px] bg-white border border-[#EDE5DC] p-14 sm:p-20 text-center shadow-[0_15px_45px_-30px_rgba(42,34,31,0.15)]">
                <div className="w-16 h-16 mx-auto rounded-2xl bg-[#F8F3EC] flex items-center justify-center">
                  <Loader2 className="w-7 h-7 animate-spin text-[#A16D3C]" />
                </div>
                <h3 className="font-display text-xl font-semibold mt-5">
                  Preparing your appointments
                </h3>
                <p className="text-sm text-[#95877B] mt-2">
                  Just a moment while we retrieve your bookings.
                </p>
              </div>
            )}

            {/* Error */}
            {!loading && error && (
              <div className="mt-9 rounded-[28px] bg-white border border-red-100 p-10 sm:p-14 text-center shadow-sm">
                <div className="w-16 h-16 mx-auto rounded-2xl bg-red-50 flex items-center justify-center">
                  <AlertCircle className="w-7 h-7 text-red-500" />
                </div>

                <h3 className="font-display text-2xl font-semibold mt-5">
                  Something went wrong
                </h3>

                <p className="text-sm text-[#95877B] mt-2 max-w-md mx-auto">
                  {error}
                </p>

                <button
                  onClick={loadBookings}
                  className="mt-7 inline-flex items-center gap-2 rounded-full bg-[#241912] px-6 py-3 text-sm font-semibold text-white hover:bg-[#A16D3C] transition-colors"
                >
                  <RefreshCw className="w-4 h-4" />
                  Try again
                </button>
              </div>
            )}

            {/* Empty state */}
            {!loading && !error && bookings.length === 0 && (
              <div className="mt-9 relative overflow-hidden rounded-[30px] bg-white border border-[#EDE5DC] px-6 py-16 sm:px-12 sm:py-20 text-center shadow-[0_20px_60px_-35px_rgba(42,34,31,0.2)]">
                <div className="absolute top-0 left-0 w-48 h-48 rounded-full bg-[#EAD9C5]/20 blur-3xl" />
                <div className="absolute bottom-0 right-0 w-48 h-48 rounded-full bg-[#EAD9C5]/20 blur-3xl" />

                <div className="relative">
                  <div className="w-24 h-24 mx-auto rounded-[28px] bg-[#F8F3EC] border border-[#EDE2D5] flex items-center justify-center">
                    <CalendarDays className="w-10 h-10 text-[#B28B64]" />
                  </div>

                  <p className="mt-7 text-[10px] font-bold uppercase tracking-[0.2em] text-[#A16D3C]">
                    Your next chapter
                  </p>

                  <h3 className="font-display text-3xl sm:text-4xl font-semibold mt-3">
                    Your beauty story starts here.
                  </h3>

                  <p className="mt-4 text-sm leading-7 text-[#8D8075] max-w-md mx-auto">
                    You haven&apos;t booked an appointment yet. Discover
                    talented beauty professionals and find your next
                    favourite salon.
                  </p>

                  <Link
                    href="/salons"
                    className="mt-8 inline-flex items-center gap-3 rounded-full bg-[#241912] px-7 py-3.5 text-sm font-semibold text-white hover:bg-[#A16D3C] transition-all duration-300"
                  >
                    Discover salons
                    <ArrowUpRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            )}

            {/* Bookings */}
            {!loading && !error && bookings.length > 0 && (
              <div className="space-y-4">
                {bookings.map((booking) => (
                  <BookingCard key={booking.id} booking={booking} />
                ))}
              </div>
            )}

            {/* Bottom discovery panel */}
            {!loading && !error && bookings.length > 0 && (
              <div className="mt-10 rounded-[26px] bg-[#EEE5D9] border border-[#E6D8C7] p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-5">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#A16D3C]">
                    Ready for something new?
                  </p>
                  <h3 className="font-display text-xl sm:text-2xl font-semibold mt-2">
                    Your next appointment awaits.
                  </h3>
                  <p className="text-sm text-[#88796B] mt-1">
                    Discover more services and beauty professionals.
                  </p>
                </div>

                <Link
                  href="/salons"
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-[#241912] text-white px-6 py-3 text-sm font-semibold hover:bg-[#A16D3C] transition-colors shrink-0"
                >
                  Browse salons
                  <ArrowUpRight className="w-4 h-4" />
                </Link>
              </div>
            )}
          </div>
        </div>
      </main>

      <Footer />
    </>
  );
}

/* ─────────────────────────────────────────
   Booking card
───────────────────────────────────────── */

function BookingCard({ booking }: { booking: BookingSummary }) {
  return (
    <Link
      href={`/bookings/${booking.id}`}
      className="group relative block overflow-hidden rounded-[24px] sm:rounded-[28px] bg-white border border-[#EDE5DC] p-4 sm:p-5 lg:p-6 transition-all duration-300 hover:border-[#D5B995] hover:shadow-[0_20px_55px_-30px_rgba(42,34,31,0.25)] hover:-translate-y-0.5"
    >
      <div className="flex items-center gap-4 sm:gap-6">
        {/* Date */}
        <div className="w-[68px] h-[88px] sm:w-[82px] sm:h-[100px] shrink-0 rounded-[18px] bg-[#241912] text-white flex flex-col items-center justify-center relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-[#493321] to-transparent opacity-70" />

          <span className="relative text-[10px] sm:text-[11px] uppercase font-bold tracking-[0.17em] text-[#D9B991]">
            {formatMonth(booking.date)}
          </span>

          <span className="relative font-display text-3xl sm:text-4xl font-semibold leading-none mt-1">
            {formatDay(booking.date)}
          </span>

          <span className="relative text-[10px] sm:text-[11px] text-white/55 mt-2 font-medium">
            {formatWeekday(booking.date)}
          </span>
        </div>

        {/* Booking information */}
        <div className="flex-1 min-w-0">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
            <p className="text-[9px] sm:text-[10px] font-bold uppercase tracking-[0.17em] text-[#A16D3C]">
              Appointment #{booking.id}
            </p>

            <div className="self-start sm:self-auto">
              <StatusBadge status={booking.status} />
            </div>
          </div>

          <h3 className="font-display text-lg sm:text-xl lg:text-2xl font-semibold text-[#241912] mt-1.5 truncate group-hover:text-[#95683F] transition-colors">
            {booking.serviceName}
          </h3>

          <div className="mt-2.5 flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-1.5 sm:gap-x-5 sm:gap-y-2 text-xs text-[#887B70]">
            <span className="inline-flex items-center gap-1.5 min-w-0">
              <MapPin className="w-3.5 h-3.5 shrink-0 text-[#B18A64]" />
              <span className="font-medium text-[#594A3F] truncate">
                {booking.salonName}
              </span>
              {booking.salonCity && (
                <span className="text-[#A99B8E] truncate">
                  · {booking.salonCity}
                </span>
              )}
            </span>

            <span className="inline-flex items-center gap-1.5">
              <Clock3 className="w-3.5 h-3.5 shrink-0 text-[#B18A64]" />
              {booking.time}
            </span>
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-2">
            {booking.amount != null && (
              <span className="font-display text-base font-semibold text-[#241912]">
                {booking.currency ?? 'GBP'} {Number(booking.amount).toFixed(2)}
              </span>
            )}

            {booking.paymentStatus && (
              <PaymentBadge status={booking.paymentStatus} />
            )}
          </div>
        </div>

        {/* Arrow */}
        <div className="hidden sm:flex w-10 h-10 shrink-0 rounded-full border border-[#EEE6DD] items-center justify-center group-hover:bg-[#241912] group-hover:border-[#241912] transition-all duration-300">
          <ChevronRight className="w-5 h-5 text-[#9D8C7E] group-hover:text-white group-hover:translate-x-0.5 transition-all" />
        </div>
      </div>

      <div className="sm:hidden absolute bottom-4 right-4">
        <ChevronRight className="w-4 h-4 text-[#B8A99B] group-hover:text-[#A16D3C] transition-colors" />
      </div>
    </Link>
  );
}

/* ─────────────────────────────────────────
   Statistics
───────────────────────────────────────── */

function StatCard({
  icon,
  label,
  value,
  description,
}: {
  icon: React.ReactNode;
  label: string;
  value: number;
  description: string;
}) {
  return (
    <div className="rounded-[22px] bg-white border border-[#EDE5DC] p-5 sm:p-6 shadow-[0_12px_35px_-28px_rgba(42,34,31,0.2)]">
      <div className="flex items-center justify-between">
        <div className="w-10 h-10 rounded-xl bg-[#F8F3EC] text-[#A16D3C] flex items-center justify-center">
          {icon}
        </div>

        <span className="text-[10px] font-bold uppercase tracking-wider text-[#B4A79B]">
          KrownBraids
        </span>
      </div>

      <p className="mt-5 font-display text-3xl font-semibold text-[#241912]">
        {value}
      </p>

      <p className="text-sm font-semibold text-[#514238] mt-1">
        {label}
      </p>

      <p className="text-xs text-[#A09286] mt-1">
        {description}
      </p>
    </div>
  );
}

/* ─────────────────────────────────────────
   Date helpers
───────────────────────────────────────── */

function getDate(dateStr: string): Date | null {
  if (!dateStr) return null;

  const d = new Date(`${dateStr}T00:00:00`);

  return Number.isNaN(d.getTime()) ? null : d;
}

function formatMonth(dateStr: string): string {
  const d = getDate(dateStr);
  return d
    ? d.toLocaleString('en-GB', { month: 'short' })
    : '---';
}

function formatDay(dateStr: string): string {
  const d = getDate(dateStr);
  return d ? String(d.getDate()) : '—';
}

function formatWeekday(dateStr: string): string {
  const d = getDate(dateStr);
  return d
    ? d.toLocaleString('en-GB', { weekday: 'short' })
    : '';
}

/* ─────────────────────────────────────────
   Status badges
───────────────────────────────────────── */

function StatusBadge({ status }: { status: string }) {
  const s = (status ?? '').toUpperCase();

  const map: Record<string, { cls: string; label: string }> = {
    CONFIRMED: {
      cls: 'bg-emerald-50 text-emerald-700 border-emerald-200',
      label: 'Confirmed',
    },
    PENDING: {
      cls: 'bg-amber-50 text-amber-700 border-amber-200',
      label: 'Pending',
    },
    COMPLETED: {
      cls: 'bg-blue-50 text-blue-700 border-blue-200',
      label: 'Completed',
    },
    CANCELLED: {
      cls: 'bg-red-50 text-red-700 border-red-200',
      label: 'Cancelled',
    },
    REJECTED: {
      cls: 'bg-red-50 text-red-700 border-red-200',
      label: 'Rejected',
    },
  };

  const style = map[s] ?? {
    cls: 'bg-[#F5F0EA] text-[#78685B] border-[#E9DED2]',
    label: status || 'Unknown',
  };

  return (
    <span
      className={`inline-flex items-center rounded-full border px-3 py-1 text-[10px] font-bold tracking-wide ${style.cls}`}
    >
      {style.label}
    </span>
  );
}

function PaymentBadge({ status }: { status: string }) {
  const s = (status ?? '').toUpperCase();

  const map: Record<string, { cls: string; label: string }> = {
    SUCCESS: {
      cls: 'bg-emerald-50 text-emerald-700',
      label: 'Paid',
    },
    PENDING: {
      cls: 'bg-amber-50 text-amber-700',
      label: 'Unpaid',
    },
    PROCESSING: {
      cls: 'bg-amber-50 text-amber-700',
      label: 'Processing',
    },
    FAILED: {
      cls: 'bg-red-50 text-red-700',
      label: 'Failed',
    },
    REFUNDED: {
      cls: 'bg-blue-50 text-blue-700',
      label: 'Refunded',
    },
  };

  const style = map[s] ?? {
    cls: 'bg-[#F2EEE9] text-[#78685B]',
    label: status,
  };

  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-1 text-[9px] font-bold uppercase tracking-wider ${style.cls}`}
    >
      {style.label}
    </span>
  );
}
