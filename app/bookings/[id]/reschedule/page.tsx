
'use client';

import { useEffect, useState, useMemo } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';

import {
  Loader2,
  AlertCircle,
  ArrowLeft,
  CalendarDays,
  Clock3,
  LockKeyhole,
  CheckCircle2,
  Sparkles,
  ArrowRight,
  CalendarCheck,
  Scissors,
  MapPin,
} from 'lucide-react';

import Header from '../../../components/Header';
import Footer from '../../../components/Footer';
import toast from 'react-hot-toast';

interface BookingDetails {
  id: number;
  status: string;
  serviceName: string;
  salonName: string;
  date: string;
  time: string;
  duration?: number | null;
}

function buildDateOptions(daysAhead = 30) {
  const options: { value: string; label: string }[] = [];

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  for (let i = 0; i < daysAhead; i++) {
    const d = new Date(today);
    d.setDate(today.getDate() + i);

    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');

    const iso = `${yyyy}-${mm}-${dd}`;

    const label = d.toLocaleDateString('en-GB', {
      weekday: 'short',
      day: 'numeric',
      month: 'short',
    });

    let prefix = '';

    if (i === 0) prefix = 'Today · ';
    else if (i === 1) prefix = 'Tomorrow · ';

    options.push({
      value: iso,
      label: `${prefix}${label}`,
    });
  }

  return options;
}

function buildTimeOptions() {
  const options: { value: string; label: string }[] = [];

  for (let hour = 9; hour <= 18; hour++) {
    for (const minute of [0, 30]) {
      if (hour === 18 && minute === 30) continue;

      const h = hour.toString().padStart(2, '0');
      const m = minute.toString().padStart(2, '0');

      const suffix = hour < 12 ? 'AM' : 'PM';
      const displayHour = hour % 12 === 0 ? 12 : hour % 12;

      options.push({
        value: `${h}:${m}`,
        label: `${displayHour}:${m} ${suffix}`,
      });
    }
  }

  return options;
}

function formatDate(dateStr: string): string {
  try {
    const d = new Date(dateStr + 'T00:00:00');

    return d.toLocaleDateString('en-GB', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  } catch {
    return dateStr;
  }
}

function formatTime(time: string): string {
  if (!time) return '';

  const [hours, minutes] = time.split(':');
  const hour = Number(hours);

  if (Number.isNaN(hour)) return time;

  const displayHour = hour % 12 || 12;
  const suffix = hour >= 12 ? 'PM' : 'AM';

  return `${displayHour}:${minutes ?? '00'} ${suffix}`;
}

export default function ReschedulePage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();

  const bookingId = params?.id;

  const [booking, setBooking] = useState<BookingDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [newDate, setNewDate] = useState('');
  const [newTime, setNewTime] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const dateOptions = useMemo(() => buildDateOptions(30), []);
  const timeOptions = useMemo(() => buildTimeOptions(), []);

  useEffect(() => {
    if (!bookingId) return;

    const token =
      typeof window !== 'undefined'
        ? localStorage.getItem('authToken')
        : null;

    if (!token) {
      router.replace(
        `/login?redirect=/bookings/${bookingId}/reschedule`
      );
      return;
    }

    let cancelled = false;

    const load = async () => {
      try {
        const res = await fetch(
          `/api/auth/booking-details/${bookingId}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
            cache: 'no-store',
          }
        );

        if (res.status === 401 || res.status === 403) {
          router.replace(
            `/login?redirect=/bookings/${bookingId}/reschedule`
          );
          return;
        }

        if (res.status === 404) {
          if (!cancelled) {
            setError("We couldn't find that booking.");
            setLoading(false);
          }
          return;
        }

        if (!res.ok) {
          if (!cancelled) {
            setError('Could not load booking. Please try again.');
            setLoading(false);
          }
          return;
        }

        const data = await res.json();

        if (!cancelled) {
          setBooking(data);
          setLoading(false);
        }
      } catch (err) {
        console.error(err);

        if (!cancelled) {
          setError('Network error. Please try again.');
          setLoading(false);
        }
      }
    };

    load();

    return () => {
      cancelled = true;
    };
  }, [bookingId, router]);

  const [referenceTime] = useState(Date.now);
  const hoursUntilAppointment = (() => {
    if (!booking) return Infinity;

    const appointment = new Date(
      `${booking.date}T${booking.time}:00`
    );

    return (
      (appointment.getTime() - referenceTime) /
      (1000 * 60 * 60)
    );
  })();

  const isWithinWindow = hoursUntilAppointment > 48;

  const isCancelled =
    booking?.status?.toUpperCase() === 'CANCELLED';

  const isSameAppointment =
    newDate === booking?.date &&
    newTime === booking?.time;

  const handleSubmit = async () => {
    if (!booking || submitting) return;

    if (!newDate || !newTime) {
      toast.error('Please choose a new date and time.');
      return;
    }

    if (isSameAppointment) {
      toast.error('Please choose a different date or time.');
      return;
    }

    setSubmitting(true);

    try {
      const token = localStorage.getItem('authToken');

      const res = await fetch(
        `/api/auth/bookings/${booking.id}/reschedule`,
        {
          method: 'PATCH',
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            appointmentDate: newDate,
            appointmentTime: newTime,
          }),
        }
      );

      const data = await res.json().catch(() => ({}));

      if (res.ok) {
        toast.success('Your booking has been rescheduled!');
        router.push(`/bookings/${booking.id}`);
      } else if (res.status === 409) {
        toast.error(
          data.error ??
            'That slot is unavailable or the booking can no longer be changed.'
        );
      } else if (res.status === 403) {
        toast.error('You cannot change this booking.');
      } else {
        toast.error(
          data.error ?? 'Could not reschedule. Please try again.'
        );
      }
    } catch (err) {
      console.error(err);
      toast.error('Network error. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <Header />

      <main className="relative min-h-screen overflow-hidden bg-[#FAF8F5] px-4 py-10 sm:py-14">

        {/* BACKGROUND DECORATION */}
        <div
          className="pointer-events-none absolute inset-0 overflow-hidden"
          aria-hidden="true"
        >
          <div className="absolute -left-40 top-20 h-96 w-96 rounded-full bg-[#D6B58F]/10 blur-[100px]" />
          <div className="absolute -right-40 bottom-0 h-96 w-96 rounded-full bg-[#A17A55]/10 blur-[100px]" />
        </div>

        <div className="relative mx-auto max-w-2xl">

          {/* BACK NAVIGATION */}
          <Link
            href={`/bookings/${bookingId}`}
            className="mb-8 inline-flex items-center gap-2 text-xs font-semibold text-[#887A70] transition-colors hover:text-[#493629]"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to booking
          </Link>

          {/* LOADING */}
          {loading && (
            <div className="overflow-hidden rounded-[30px] border border-[#EAE0D6] bg-white shadow-[0_25px_80px_-35px_rgba(36,26,21,0.2)]">
              <div className="bg-[#2B2019] px-8 py-10 text-center">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-white/10 bg-white/10">
                  <CalendarDays className="h-7 w-7 text-[#D6B58F]" />
                </div>

                <h1 className="mt-5 font-display text-2xl font-bold text-white">
                  Your appointment
                </h1>

                <p className="mt-2 text-xs text-white/50">
                  Preparing your booking details
                </p>
              </div>

              <div className="flex flex-col items-center px-8 py-16">
                <Loader2 className="h-8 w-8 animate-spin text-[#A17A55]" />
                <p className="mt-4 text-sm text-[#928275]">
                  Loading booking...
                </p>
              </div>
            </div>
          )}

          {/* ERROR */}
          {!loading && error && (
            <div className="rounded-[30px] border border-[#EAE0D6] bg-white px-7 py-14 text-center shadow-[0_25px_80px_-35px_rgba(36,26,21,0.2)] sm:px-12">

              <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-[26px] border border-red-100 bg-red-50 text-red-500">
                <AlertCircle className="h-9 w-9" />
              </div>

              <h1 className="mt-6 font-display text-2xl font-bold text-[#241A15]">
                Booking unavailable
              </h1>

              <p className="mx-auto mt-3 max-w-sm text-sm leading-7 text-[#887A70]">
                {error}
              </p>

              <Link
                href="/bookings"
                className="mt-8 inline-flex items-center justify-center gap-2 rounded-xl bg-[#2B2019] px-6 py-3.5 text-xs font-bold uppercase tracking-wider text-white transition-colors hover:bg-[#493629]"
              >
                Back to my bookings
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          )}

          {/* BOOKING RESTRICTION */}
          {!loading && booking && (isCancelled || !isWithinWindow) && (
            <div className="overflow-hidden rounded-[30px] border border-[#EAE0D6] bg-white shadow-[0_25px_80px_-35px_rgba(36,26,21,0.2)]">

              <div className="bg-[#2B2019] px-8 py-10 text-center">
                <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-[26px] border border-white/10 bg-white/10 text-[#D6B58F]">
                  <LockKeyhole className="h-9 w-9" />
                </div>

                <p className="mt-6 text-[10px] font-bold uppercase tracking-[0.2em] text-[#D6B58F]">
                  Appointment management
                </p>

                <h1 className="mt-3 font-display text-2xl font-bold text-white">
                  {isCancelled
                    ? 'Booking cancelled'
                    : 'Changes are locked'}
                </h1>
              </div>

              <div className="px-7 py-9 text-center sm:px-12">
                <p className="mx-auto max-w-sm text-sm leading-7 text-[#887A70]">
                  {isCancelled
                    ? 'This appointment has been cancelled, so it can no longer be rescheduled.'
                    : 'Appointments can only be rescheduled more than 48 hours before the scheduled appointment time.'}
                </p>

                <div className="mx-auto mt-7 max-w-sm rounded-2xl border border-[#EAE0D6] bg-[#FAF8F5] p-5 text-left">
                  <p className="text-[9px] font-bold uppercase tracking-[0.18em] text-[#A18F7E]">
                    Your appointment
                  </p>

                  <p className="mt-2 font-display text-lg font-bold text-[#241A15]">
                    {booking.serviceName}
                  </p>

                  <p className="mt-1 text-xs text-[#887A70]">
                    {booking.salonName}
                  </p>

                  <div className="mt-4 flex items-center gap-2 text-xs font-semibold text-[#80664D]">
                    <CalendarDays className="h-4 w-4" />
                    {formatDate(booking.date)}
                  </div>

                  <div className="mt-2 flex items-center gap-2 text-xs font-semibold text-[#80664D]">
                    <Clock3 className="h-4 w-4" />
                    {formatTime(booking.time)}
                  </div>
                </div>

                <Link
                  href={`/bookings/${booking.id}`}
                  className="mt-8 inline-flex items-center justify-center gap-2 rounded-xl bg-[#2B2019] px-6 py-3.5 text-xs font-bold uppercase tracking-wider text-white transition-colors hover:bg-[#493629]"
                >
                  Back to booking
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          )}

          {/* RESCHEDULE FORM */}
          {!loading && booking && !isCancelled && isWithinWindow && (
            <div className="overflow-hidden rounded-[30px] border border-[#EAE0D6] bg-white shadow-[0_25px_80px_-35px_rgba(36,26,21,0.2)] sm:rounded-[34px]">

              {/* CARD HEADER */}
              <div className="relative overflow-hidden bg-[#2B2019] px-7 py-9 sm:px-10 sm:py-11">

                <div className="pointer-events-none absolute -right-12 -top-20 h-64 w-64 rounded-full border border-white/[0.07]" />
                <div className="pointer-events-none absolute -right-1 -top-12 h-44 w-44 rounded-full border border-white/[0.07]" />

                <div className="relative">
                  <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.07] px-3 py-1.5">
                    <Sparkles className="h-3 w-3 text-[#D6B58F]" />
                    <span className="text-[9px] font-bold uppercase tracking-[0.18em] text-[#D6B58F]">
                      Booking #{booking.id}
                    </span>
                  </div>

                  <h1 className="mt-5 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
                    A new time,
                    <br />
                    <span className="text-[#D6B58F]">
                      just for you.
                    </span>
                  </h1>

                  <p className="mt-3 max-w-sm text-sm leading-7 text-white/55">
                    Need to change your plans? Choose a new appointment
                    date and time below.
                  </p>
                </div>
              </div>

              {/* APPOINTMENT SUMMARY */}
              <div className="px-6 pt-7 sm:px-9 sm:pt-9">

                <div className="mb-4 flex items-center justify-between">
                  <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#A18F7E]">
                    Your current appointment
                  </p>

                  <span className="rounded-full border border-[#E5D7C7] bg-[#F8F3ED] px-3 py-1 text-[9px] font-bold uppercase tracking-wider text-[#98734F]">
                    Current booking
                  </span>
                </div>

                <div className="rounded-2xl border border-[#EAE0D6] bg-[#FAF8F5] p-5 sm:p-6">

                  <div className="flex items-start gap-4">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-[#E8DCCF] bg-white text-[#98734F]">
                      <Scissors className="h-5 w-5" />
                    </div>

                    <div className="min-w-0 flex-1">
                      <h2 className="font-display text-lg font-bold text-[#241A15]">
                        {booking.serviceName}
                      </h2>

                      <p className="mt-1 flex items-center gap-1.5 text-xs text-[#887A70]">
                        <MapPin className="h-3.5 w-3.5 shrink-0 text-[#A17A55]" />
                        {booking.salonName}
                      </p>
                    </div>
                  </div>

                  <div className="mt-5 grid grid-cols-2 gap-3">

                    <div className="rounded-xl border border-[#EAE0D6] bg-white p-4">
                      <div className="flex items-center gap-2 text-[#A17A55]">
                        <CalendarDays className="h-4 w-4" />
                        <span className="text-[9px] font-bold uppercase tracking-wider text-[#A18F7E]">
                          Date
                        </span>
                      </div>

                      <p className="mt-2 text-xs font-bold leading-5 text-[#49382D]">
                        {formatDate(booking.date)}
                      </p>
                    </div>

                    <div className="rounded-xl border border-[#EAE0D6] bg-white p-4">
                      <div className="flex items-center gap-2 text-[#A17A55]">
                        <Clock3 className="h-4 w-4" />
                        <span className="text-[9px] font-bold uppercase tracking-wider text-[#A18F7E]">
                          Time
                        </span>
                      </div>

                      <p className="mt-2 text-xs font-bold leading-5 text-[#49382D]">
                        {formatTime(booking.time)}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* NEW APPOINTMENT FORM */}
              <div className="space-y-6 px-6 py-8 sm:px-9 sm:py-9">

                <div>
                  <div className="mb-5">
                    <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#A17A55]">
                      Step 01
                    </p>

                    <h2 className="mt-1 font-display text-xl font-bold text-[#241A15]">
                      Choose your new date
                    </h2>

                    <p className="mt-1 text-xs text-[#928275]">
                      Select a suitable day for your appointment.
                    </p>
                  </div>

                  <label
                    htmlFor="newDate"
                    className="mb-2 block text-xs font-bold text-[#49382D]"
                  >
                    Appointment date
                  </label>

                  <div className="group relative">
                    <CalendarDays className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#A17A55]" />

                    <select
                      id="newDate"
                      value={newDate}
                      onChange={(e) => setNewDate(e.target.value)}
                      disabled={submitting}
                      className="w-full appearance-none rounded-xl border border-[#E8DED3] bg-[#FAF8F5] py-4 pl-12 pr-11 text-sm font-medium text-[#49382D] outline-none transition-all hover:border-[#C9AC8D] focus:border-[#A17A55] focus:bg-white focus:ring-4 focus:ring-[#D6B58F]/20 disabled:opacity-60"
                    >
                      <option value="">Select a date...</option>

                      {dateOptions.map((option) => (
                        <option
                          key={option.value}
                          value={option.value}
                        >
                          {option.label}
                        </option>
                      ))}
                    </select>

                    <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-[#A18F7E]">
                      <ArrowRight className="h-4 w-4 rotate-90" />
                    </span>
                  </div>
                </div>

                <div className="border-t border-[#EEE7DF]" />

                <div>
                  <div className="mb-5">
                    <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#A17A55]">
                      Step 02
                    </p>

                    <h2 className="mt-1 font-display text-xl font-bold text-[#241A15]">
                      Choose your new time
                    </h2>

                    <p className="mt-1 text-xs text-[#928275]">
                      Pick a time that works for you.
                    </p>
                  </div>

                  <label
                    htmlFor="newTime"
                    className="mb-2 block text-xs font-bold text-[#49382D]"
                  >
                    Appointment time
                  </label>

                  <div className="group relative">
                    <Clock3 className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#A17A55]" />

                    <select
                      id="newTime"
                      value={newTime}
                      onChange={(e) => setNewTime(e.target.value)}
                      disabled={submitting}
                      className="w-full appearance-none rounded-xl border border-[#E8DED3] bg-[#FAF8F5] py-4 pl-12 pr-11 text-sm font-medium text-[#49382D] outline-none transition-all hover:border-[#C9AC8D] focus:border-[#A17A55] focus:bg-white focus:ring-4 focus:ring-[#D6B58F]/20 disabled:opacity-60"
                    >
                      <option value="">Select a time...</option>

                      {timeOptions.map((option) => (
                        <option
                          key={option.value}
                          value={option.value}
                        >
                          {option.label}
                        </option>
                      ))}
                    </select>

                    <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-[#A18F7E]">
                      <ArrowRight className="h-4 w-4 rotate-90" />
                    </span>
                  </div>
                </div>

                {/* NEW SELECTION PREVIEW */}
                {newDate && newTime && (
                  <div className="animate-in fade-in slide-in-from-bottom-2 rounded-2xl border border-[#DCC9B2] bg-[#F8F3ED] p-5 duration-300">
                    <div className="flex items-center gap-2 text-[#98734F]">
                      <CalendarCheck className="h-4 w-4" />
                      <span className="text-[9px] font-bold uppercase tracking-[0.18em]">
                        Your new appointment
                      </span>
                    </div>

                    <p className="mt-3 font-display text-lg font-bold text-[#49382D]">
                      {formatDate(newDate)}
                    </p>

                    <p className="mt-1 text-sm font-semibold text-[#98734F]">
                      {formatTime(newTime)}
                    </p>

                    {isSameAppointment && (
                      <p className="mt-3 text-xs text-amber-700">
                        This is already your current appointment time.
                      </p>
                    )}
                  </div>
                )}

                {/* POLICY NOTICE */}
                <div className="flex items-start gap-3 rounded-xl border border-[#EAE0D6] bg-[#FAF8F5] p-4">
                  <LockKeyhole className="mt-0.5 h-4 w-4 shrink-0 text-[#A17A55]" />

                  <p className="text-[11px] leading-6 text-[#887A70]">
                    Rescheduling is available more than 48 hours before
                    your appointment. Your new time is subject to
                    availability.
                  </p>
                </div>

                {/* ACTION BUTTONS */}
                <div className="grid grid-cols-1 gap-3 pt-2 sm:grid-cols-2">

                  <Link
                    href={`/bookings/${booking.id}`}
                    className="flex items-center justify-center gap-2 rounded-xl border border-[#E5DAD0] bg-white px-5 py-4 text-xs font-bold uppercase tracking-wider text-[#806F61] transition-all hover:bg-[#FAF8F5]"
                  >
                    <ArrowLeft className="h-4 w-4" />
                    Cancel
                  </Link>

                  <button
                    type="button"
                    onClick={handleSubmit}
                    disabled={
                      submitting ||
                      !newDate ||
                      !newTime ||
                      isSameAppointment
                    }
                    className="group flex items-center justify-center gap-2 rounded-xl bg-[#2B2019] px-5 py-4 text-xs font-bold uppercase tracking-wider text-white shadow-[0_10px_25px_-12px_rgba(43,32,25,0.55)] transition-all hover:-translate-y-0.5 hover:bg-[#493629] active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:translate-y-0"
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Updating...
                      </>
                    ) : (
                      <>
                        Confirm new time
                        <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* BOTTOM NOTE */}
          {!loading && booking && !isCancelled && isWithinWindow && (
            <p className="mt-6 text-center text-[10px] leading-6 text-[#A18F7E]">
              Need help with your appointment? Contact your salon
              directly for assistance.
            </p>
          )}
        </div>
      </main>

      <Footer />
    </>
  );
}
