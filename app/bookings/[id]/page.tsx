
'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';

import {
  Loader2,
  AlertCircle,
  ArrowLeft,
  CalendarDays,
  Clock3,
  MapPin,
  CreditCard,
  Phone,
  UserRound,
  CheckCircle2,
  XCircle,
  FileText,
  ImagePlus,
  Trash2,
  Pencil,
  Lock,
  Star,
  ArrowRight,
  Scissors,
  ShieldCheck,
  Receipt,
  ChevronRight,
  CalendarCheck,
  Sparkles,
} from 'lucide-react';

import Header from '../../components/Header';
import Footer from '../../components/Footer';
import { BookingImageLink } from "@/app/components/BookingImageLink";
import { resolveBookingImageUrl } from '@/lib/imageUrl';
import toast from 'react-hot-toast';

interface BookingDetails {
  id: number;
  status: string;
  serviceName: string;
  salonId: number;
  salonName: string;
  salonAddress?: string | null;
  salonPhone?: string | null;
  salonImageUrl?: string | null;
  date: string;
  time: string;
  duration?: number | null;
  amount: number;
  currency?: string;
  paymentStatus?: string | null;
  paymentReference?: string | null;
  amountPaid?: number | null;
  customerName?: string;
  customerEmail?: string;
  staffName?: string | null;
  notes?: string | null;
  referenceImages?: string[] | null;
}

export default function BookingDetailsPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const bookingId = params?.id;

  const [booking, setBooking] = useState<BookingDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [cancelling, setCancelling] = useState(false);
  const [showCancelConfirm, setShowCancelConfirm] = useState(false);

  useEffect(() => {
    if (!bookingId) return;

    const token =
      typeof window !== 'undefined'
        ? localStorage.getItem('authToken')
        : null;

    if (!token) {
      router.replace(`/login?redirect=/bookings/${bookingId}`);
      return;
    }

    let cancelled = false;

    const load = async () => {
      try {
        const res = await fetch(
          `/api/auth/booking-details/${bookingId}`,
          {
            headers: { Authorization: `Bearer ${token}` },
            cache: 'no-store',
          }
        );

        if (res.status === 401 || res.status === 403) {
          router.replace(`/login?redirect=/bookings/${bookingId}`);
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

  const status = booking?.status?.toUpperCase();

  const isPending = status === 'PENDING';
  const isConfirmed = status === 'CONFIRMED';
  const isCancelled = status === 'CANCELLED';
  const isCompleted = status === 'COMPLETED';
  const isPaid = booking?.paymentStatus?.toUpperCase() === 'SUCCESS';

  // Only allow changes when the appointment is more than 48 hours away.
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

  const canManage =
    !isCancelled &&
    isWithinWindow &&
    (isPending || isConfirmed);

  const handleCancel = async () => {
    if (!booking || cancelling) return;

    setCancelling(true);

    try {
      const token = localStorage.getItem('authToken');

      const res = await fetch(
        `/api/auth/bookings/${booking.id}/cancel`,
        {
          method: 'PATCH',
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            reason: 'Cancelled by customer',
          }),
        }
      );

      const data = await res.json().catch(() => ({}));

      if (res.ok) {
        toast.success('Booking cancelled');

        setBooking({
          ...booking,
          status: 'CANCELLED',
        });

        setShowCancelConfirm(false);
      } else if (res.status === 409) {
        toast.error(
          data.error ?? 'This booking can no longer be cancelled.'
        );
      } else if (res.status === 403) {
        toast.error('You cannot cancel this booking.');
      } else {
        toast.error(
          data.error ?? 'Could not cancel booking. Please try again.'
        );
      }
    } catch (err) {
      console.error(err);
      toast.error('Network error. Please try again.');
    } finally {
      setCancelling(false);
    }
  };

  return (
    <>
      <Header />

      <main className="min-h-screen bg-[#FAF8F5] px-4 py-8 sm:py-12">
        <div className="mx-auto max-w-5xl">

          {/* BREADCRUMB */}
          <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
            <Link
              href="/bookings"
              className="group inline-flex items-center gap-2 text-xs font-semibold text-[#8F8176] transition-colors hover:text-[#493629]"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-full border border-[#EAE0D6] bg-white transition-colors group-hover:border-[#C5A27F]">
                <ArrowLeft className="h-4 w-4" />
              </span>
              All bookings
            </Link>

            {!loading && booking && (
              <span className="text-[10px] font-semibold uppercase tracking-[0.15em] text-[#A18F7E]">
                Booking reference #{booking.id}
              </span>
            )}
          </div>

          {/* LOADING */}
          {loading && (
            <div className="rounded-[30px] border border-[#EAE0D6] bg-white px-6 py-24 text-center shadow-[0_20px_60px_-35px_rgba(36,26,21,0.2)]">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#F8F3ED] text-[#A17A55]">
                <Loader2 className="h-8 w-8 animate-spin" />
              </div>

              <h2 className="mt-5 font-display text-xl font-bold text-[#241A15]">
                Preparing your booking
              </h2>

              <p className="mt-2 text-sm text-[#928275]">
                Just a moment while we retrieve your appointment.
              </p>
            </div>
          )}

          {/* ERROR */}
          {!loading && error && (
            <div className="rounded-[30px] border border-[#EAE0D6] bg-white px-7 py-16 text-center shadow-[0_20px_60px_-35px_rgba(36,26,21,0.2)] sm:px-12">
              <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-[26px] border border-red-100 bg-red-50 text-red-500">
                <AlertCircle className="h-9 w-9" />
              </div>

              <h1 className="mt-6 font-display text-2xl font-bold text-[#241A15]">
                Booking unavailable
              </h1>

              <p className="mt-3 text-sm leading-7 text-[#887A70]">
                {error}
              </p>

              <Link
                href="/bookings"
                className="mt-8 inline-flex items-center gap-2 rounded-xl bg-[#2B2019] px-6 py-3.5 text-xs font-bold uppercase tracking-wider text-white transition-colors hover:bg-[#493629]"
              >
                Back to my bookings
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          )}

          {/* BOOKING */}
          {!loading && booking && (
            <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[1fr_320px]">

              {/* MAIN COLUMN */}
              <div className="min-w-0 space-y-5">

                {/* BOOKING HERO */}
                <section className="relative overflow-hidden rounded-[30px] bg-[#2B2019] shadow-[0_20px_60px_-25px_rgba(36,26,21,0.35)] sm:rounded-[34px]">

                  <div className="pointer-events-none absolute -right-20 -top-24 h-80 w-80 rounded-full border border-white/[0.06]" />
                  <div className="pointer-events-none absolute -right-5 -top-12 h-56 w-56 rounded-full border border-white/[0.06]" />
                  <div className="pointer-events-none absolute -bottom-24 -left-16 h-64 w-64 rounded-full bg-[#C19A70]/10 blur-3xl" />

                  <div className="relative p-6 sm:p-9">

                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <span className="inline-flex items-center gap-2 text-[9px] font-bold uppercase tracking-[0.2em] text-[#D6B58F]">
                        <Sparkles className="h-3.5 w-3.5" />
                        KrownBraids appointment
                      </span>

                      <StatusBadge status={booking.status} />
                    </div>

                    <div className="mt-9">
                      <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-white/45">
                        Your selected service
                      </p>

                      <h1 className="mt-2 max-w-xl font-display text-3xl font-bold leading-tight text-white sm:text-4xl">
                        {booking.serviceName}
                      </h1>

                      <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-white/60">
                        <span className="inline-flex items-center gap-2">
                          <MapPin className="h-4 w-4 text-[#D6B58F]" />
                          {booking.salonName}
                        </span>

                        {booking.duration && (
                          <span className="inline-flex items-center gap-2">
                            <Clock3 className="h-4 w-4 text-[#D6B58F]" />
                            {booking.duration} minutes
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="mt-9 grid grid-cols-2 gap-3 border-t border-white/10 pt-6">

                      <div>
                        <p className="text-[9px] font-bold uppercase tracking-[0.16em] text-white/40">
                          Appointment date
                        </p>

                        <div className="mt-2 flex items-center gap-2 text-sm font-semibold text-white">
                          <CalendarDays className="h-4 w-4 text-[#D6B58F]" />
                          {formatDate(booking.date)}
                        </div>
                      </div>

                      <div>
                        <p className="text-[9px] font-bold uppercase tracking-[0.16em] text-white/40">
                          Appointment time
                        </p>

                        <div className="mt-2 flex items-center gap-2 text-sm font-semibold text-white">
                          <Clock3 className="h-4 w-4 text-[#D6B58F]" />
                          {booking.time}
                        </div>
                      </div>

                    </div>
                  </div>
                </section>

                {/* STATUS MESSAGES */}
                {isPending && (
                  <Notice
                    variant={isPaid ? 'amber' : 'neutral'}
                    icon={
                      isPaid
                        ? <Clock3 className="h-5 w-5" />
                        : <AlertCircle className="h-5 w-5" />
                    }
                    title={
                      isPaid
                        ? 'Waiting for salon confirmation'
                        : 'Payment pending'
                    }
                    description={
                      isPaid
                        ? 'Your payment was successful. The salon will review your booking and confirm your appointment.'
                        : 'Complete payment to send your booking to the salon for review.'
                    }
                  />
                )}

                {isConfirmed && (
                  <Notice
                    variant="green"
                    icon={<CalendarCheck className="h-5 w-5" />}
                    title="Your appointment is confirmed"
                    description="Your salon has confirmed your booking. We look forward to your visit."
                  />
                )}

                {isCancelled && (
                  <Notice
                    variant="red"
                    icon={<XCircle className="h-5 w-5" />}
                    title="Booking cancelled"
                    description="This booking was cancelled. If you were charged, please check the payment and refund status below."
                  />
                )}

                {isCompleted && (
                  <Link
                    href={`/bookings/${booking.id}/review`}
                    className="group block rounded-[26px] border border-[#E7D7C4] bg-gradient-to-br from-[#F8F1E9] via-[#FCFAF7] to-[#F2E9E0] p-5 transition-all hover:-translate-y-0.5 hover:border-[#C5A27F] hover:shadow-[0_12px_35px_-20px_rgba(43,32,25,0.3)] sm:p-6"
                  >
                    <div className="flex items-start gap-4">
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-[#E7D7C4] bg-white text-[#A17A55] shadow-sm">
                        <Star className="h-6 w-6 fill-[#D6B58F]/40" />
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-3">
                          <p className="font-display text-lg font-bold text-[#2B2019]">
                            How was your visit?
                          </p>

                          <ArrowRight className="h-4 w-4 shrink-0 text-[#A17A55] transition-transform group-hover:translate-x-1" />
                        </div>

                        <p className="mt-1 text-xs leading-6 text-[#887A70]">
                          Share your experience at{' '}
                          <span className="font-semibold text-[#493629]">
                            {booking.salonName}
                          </span>
                          . Your feedback helps others discover great salons.
                        </p>

                        <div className="mt-3 flex items-center gap-1">
                          {[1, 2, 3, 4, 5].map((n) => (
                            <Star
                              key={n}
                              className="h-4 w-4 fill-[#D6B58F]/40 text-[#B18A63] transition-transform group-hover:scale-110"
                            />
                          ))}

                          <span className="ml-2 text-[10px] font-semibold text-[#A17A55]">
                            Leave a review
                          </span>
                        </div>
                      </div>
                    </div>
                  </Link>
                )}

                {/* APPOINTMENT DETAILS */}
                <section className="overflow-hidden rounded-[28px] border border-[#EAE0D6] bg-white shadow-[0_12px_40px_-30px_rgba(36,26,21,0.2)]">

                  <SectionHeading
                    icon={<CalendarDays className="h-4 w-4" />}
                    eyebrow="Appointment"
                    title="Booking details"
                  />

                  <div className="space-y-6 px-6 py-6 sm:px-8">

                    <DetailRow
                      icon={<MapPin className="h-4 w-4" />}
                      label="Salon"
                      value={
                        <>
                          <p className="font-semibold text-[#2B2019]">
                            {booking.salonName}
                          </p>

                          {booking.salonAddress && (
                            <p className="mt-1 text-xs leading-6 text-[#928275]">
                              {booking.salonAddress}
                            </p>
                          )}

                          {booking.salonId && (
                            <Link
                              href={`/salons/${booking.salonId}`}
                              className="mt-2 inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-[#A17A55] hover:text-[#493629]"
                            >
                              View salon
                              <ChevronRight className="h-3 w-3" />
                            </Link>
                          )}
                        </>
                      }
                    />

                    <Divider />

                    <DetailRow
                      icon={<CalendarDays className="h-4 w-4" />}
                      label="Date and time"
                      value={
                        <>
                          <p className="font-semibold text-[#2B2019]">
                            {formatDate(booking.date)}
                          </p>

                          <p className="mt-1 text-xs text-[#928275]">
                            {booking.time}
                            {booking.duration
                              ? ` · ${booking.duration} minutes`
                              : ''}
                          </p>
                        </>
                      }
                    />

                    {booking.staffName && (
                      <>
                        <Divider />

                        <DetailRow
                          icon={<UserRound className="h-4 w-4" />}
                          label="Stylist"
                          value={
                            <p className="font-semibold text-[#2B2019]">
                              {booking.staffName}
                            </p>
                          }
                        />
                      </>
                    )}

                    {booking.salonPhone && (
                      <>
                        <Divider />

                        <DetailRow
                          icon={<Phone className="h-4 w-4" />}
                          label="Salon contact"
                          value={
                            <a
                              href={`tel:${booking.salonPhone}`}
                              className="font-semibold text-[#A17A55] transition-colors hover:text-[#493629]"
                            >
                              {booking.salonPhone}
                            </a>
                          }
                        />
                      </>
                    )}

                  </div>
                </section>

                {/* CUSTOMER DETAILS */}
                {(booking.customerName || booking.customerEmail) && (
                  <section className="overflow-hidden rounded-[28px] border border-[#EAE0D6] bg-white shadow-[0_12px_40px_-30px_rgba(36,26,21,0.2)]">

                    <SectionHeading
                      icon={<UserRound className="h-4 w-4" />}
                      eyebrow="Customer"
                      title="Guest information"
                    />

                    <div className="space-y-5 px-6 py-6 sm:px-8">
                      {booking.customerName && (
                        <DetailRow
                          icon={<UserRound className="h-4 w-4" />}
                          label="Booked for"
                          value={
                            <p className="font-semibold text-[#2B2019]">
                              {booking.customerName}
                            </p>
                          }
                        />
                      )}

                      {booking.customerEmail && (
                        <DetailRow
                          icon={<Receipt className="h-4 w-4" />}
                          label="Email address"
                          value={
                            <p className="break-all text-sm font-medium text-[#493629]">
                              {booking.customerEmail}
                            </p>
                          }
                        />
                      )}
                    </div>
                  </section>
                )}

                {/* NOTES */}
                {booking.notes && (
                  <section className="overflow-hidden rounded-[28px] border border-[#EAE0D6] bg-white">
                    <SectionHeading
                      icon={<FileText className="h-4 w-4" />}
                      eyebrow="Additional information"
                      title="Booking notes"
                    />

                    <div className="px-6 py-6 sm:px-8">
                      <p className="whitespace-pre-line rounded-2xl bg-[#FAF8F5] p-4 text-sm leading-7 text-[#6F6055]">
                        {booking.notes}
                      </p>
                    </div>
                  </section>
                )}

                {/* REFERENCE IMAGES */}
                {booking.referenceImages &&
                  booking.referenceImages.length > 0 && (
                    <section className="overflow-hidden rounded-[28px] border border-[#EAE0D6] bg-white">

                      <SectionHeading
                        icon={<ImagePlus className="h-4 w-4" />}
                        eyebrow="Inspiration"
                        title="Reference photos"
                      />

                      <div className="grid grid-cols-2 gap-3 px-6 py-6 sm:grid-cols-3 sm:px-8">
                        {booking.referenceImages.map((filename, i) => {
                          const url = resolveBookingImageUrl(
                            booking.id,
                            filename
                          );

                          return (
                            <BookingImageLink
                              key={`${filename}-${i}`}
                              url={url}
                              tokenKey="authToken"
                              className="group relative aspect-square overflow-hidden rounded-2xl border border-[#EAE0D6] bg-[#FAF8F5]"
                            >
                              {(imageUrl) => <>
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img
                                src={imageUrl}
                                alt={`Reference ${i + 1}`}
                                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                              />

                              <div className="absolute inset-0 bg-black/0 transition-colors group-hover:bg-black/10" />

                              <span className="absolute bottom-2 left-2 rounded-lg bg-black/50 px-2 py-1 text-[9px] font-semibold text-white backdrop-blur-sm">
                                Photo {i + 1}
                              </span>
                            </>}
                            </BookingImageLink>
                          );
                        })}
                      </div>
                    </section>
                  )}

                {/* LOCK NOTICE */}
                {!isCancelled && !isWithinWindow && !isCompleted && (
                  <div className="flex items-start gap-3 rounded-2xl border border-[#EAE0D6] bg-[#F5F0EA] p-4">
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-white text-[#927A62]">
                      <Lock className="h-4 w-4" />
                    </div>

                    <div>
                      <p className="text-xs font-bold text-[#493629]">
                        Booking changes are locked
                      </p>

                      <p className="mt-1 text-[11px] leading-6 text-[#887A70]">
                        Changes are only available more than 48 hours
                        before your appointment.
                      </p>
                    </div>
                  </div>
                )}

              </div>

              {/* SIDEBAR */}
              <aside className="space-y-5">

                {/* PAYMENT CARD */}
                <section className="overflow-hidden rounded-[28px] border border-[#EAE0D6] bg-white shadow-[0_12px_40px_-30px_rgba(36,26,21,0.2)]">

                  <div className="flex items-center gap-3 border-b border-[#EEE7DF] px-5 py-5">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F8F3ED] text-[#A17A55]">
                      <CreditCard className="h-5 w-5" />
                    </div>

                    <div>
                      <p className="text-[9px] font-bold uppercase tracking-[0.17em] text-[#A18F7E]">
                        Payment
                      </p>

                      <h2 className="mt-0.5 font-display text-lg font-bold text-[#2B2019]">
                        Summary
                      </h2>
                    </div>
                  </div>

                  <div className="p-5">
                    <p className="text-[9px] font-bold uppercase tracking-[0.16em] text-[#A18F7E]">
                      {isPaid ? 'Amount paid' : 'Booking amount'}
                    </p>

                    <p className="mt-2 font-display text-3xl font-bold tracking-tight text-[#2B2019]">
                      {booking.currency ?? 'GBP'}{' '}
                      {Number(
                        booking.amountPaid ?? booking.amount ?? 0
                      ).toFixed(2)}
                    </p>

                    <div className="mt-4 flex items-center justify-between border-t border-[#EEE7DF] pt-4">
                      <span className="text-xs text-[#928275]">
                        Payment status
                      </span>

                      <PaymentBadge status={booking.paymentStatus} />
                    </div>

                    {booking.paymentReference && (
                      <div className="mt-4 rounded-xl bg-[#FAF8F5] p-3">
                        <p className="text-[9px] font-bold uppercase tracking-[0.15em] text-[#A18F7E]">
                          Transaction reference
                        </p>

                        <p className="mt-2 break-all font-mono text-[10px] leading-5 text-[#6F6055]">
                          {booking.paymentReference}
                        </p>
                      </div>
                    )}

                    <div className="mt-4 flex items-start gap-2 rounded-xl bg-[#F8F3ED] p-3">
                      <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#A17A55]" />

                      <p className="text-[10px] leading-5 text-[#887A70]">
                        Your payment information is associated with
                        this booking.
                      </p>
                    </div>
                  </div>
                </section>

                {/* ACTIONS */}
                <section className="overflow-hidden rounded-[28px] border border-[#EAE0D6] bg-white p-5 shadow-[0_12px_40px_-30px_rgba(36,26,21,0.2)]">

                  <p className="text-[9px] font-bold uppercase tracking-[0.18em] text-[#A17A55]">
                    Manage appointment
                  </p>

                  <h2 className="mt-2 font-display text-xl font-bold text-[#2B2019]">
                    Booking actions
                  </h2>

                  <div className="mt-5 space-y-3">

                    {booking.salonId && (
                      <Link
                        href={`/salons/${booking.salonId}`}
                        className="flex w-full items-center justify-between rounded-xl border border-[#EAE0D6] px-4 py-3 text-xs font-semibold text-[#493629] transition-colors hover:border-[#C5A27F] hover:bg-[#FAF8F5]"
                      >
                        View salon
                        <ArrowRight className="h-4 w-4 text-[#A17A55]" />
                      </Link>
                    )}

                    {canManage && (
                      <>
                        <Link
                          href={`/bookings/${booking.id}/reschedule`}
                          className="flex w-full items-center justify-between rounded-xl border border-[#E7D7C4] bg-[#F8F3ED] px-4 py-3 text-xs font-bold text-[#493629] transition-colors hover:border-[#C5A27F] hover:bg-[#F2E9E0]"
                        >
                          <span className="flex items-center gap-2">
                            <Pencil className="h-4 w-4 text-[#A17A55]" />
                            Reschedule appointment
                          </span>

                          <ChevronRight className="h-4 w-4" />
                        </Link>

                        <button
                          type="button"
                          onClick={() => setShowCancelConfirm(true)}
                          disabled={cancelling}
                          className="flex w-full items-center justify-between rounded-xl border border-red-100 px-4 py-3 text-xs font-bold text-red-600 transition-colors hover:border-red-200 hover:bg-red-50 disabled:opacity-50"
                        >
                          <span className="flex items-center gap-2">
                            <Trash2 className="h-4 w-4" />
                            Cancel booking
                          </span>

                          <ChevronRight className="h-4 w-4" />
                        </button>
                      </>
                    )}

                    {!canManage && !isCompleted && !isCancelled && (
                      <div className="flex items-center gap-2 rounded-xl bg-[#F5F0EA] p-3 text-[10px] leading-5 text-[#887A70]">
                        <Lock className="h-4 w-4 shrink-0" />
                        Booking changes are currently unavailable.
                      </div>
                    )}

                    {isCancelled && (
                      <div className="flex items-center gap-2 rounded-xl bg-red-50 p-3 text-[10px] leading-5 text-red-600">
                        <XCircle className="h-4 w-4 shrink-0" />
                        This booking has been cancelled.
                      </div>
                    )}

                    <Link
                      href="/bookings"
                      className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#2B2019] px-4 py-3.5 text-xs font-bold uppercase tracking-wider text-white transition-colors hover:bg-[#493629]"
                    >
                      All my bookings
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </div>
                </section>

                {/* HELP CARD */}
                <div className="rounded-[24px] border border-[#EAE0D6] bg-[#F5F0EA] p-5">
                  <div className="flex items-center gap-2 text-[#A17A55]">
                    <Sparkles className="h-4 w-4" />

                    <p className="text-[9px] font-bold uppercase tracking-[0.17em]">
                      Need assistance?
                    </p>
                  </div>

                  <p className="mt-3 font-display text-lg font-bold text-[#2B2019]">
                    We&apos;re here to help.
                  </p>

                  <p className="mt-2 text-[11px] leading-6 text-[#887A70]">
                    For appointment questions, contact your salon
                    using the details in your booking.
                  </p>

                  {booking.salonPhone && (
                    <a
                      href={`tel:${booking.salonPhone}`}
                      className="mt-4 inline-flex items-center gap-2 text-xs font-bold text-[#A17A55] transition-colors hover:text-[#493629]"
                    >
                      <Phone className="h-3.5 w-3.5" />
                      Contact salon
                      <ArrowRight className="h-3.5 w-3.5" />
                    </a>
                  )}
                </div>

              </aside>
            </div>
          )}
        </div>
      </main>

      <Footer />

      {/* CANCEL CONFIRMATION MODAL */}
      {showCancelConfirm && booking && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-[#1B120E]/60 p-4 backdrop-blur-sm"
          onClick={() =>
            !cancelling && setShowCancelConfirm(false)
          }
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="cancel-title"
            className="w-full max-w-md overflow-hidden rounded-[30px] border border-[#EAE0D6] bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-[#2B2019] px-7 py-8 text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-red-300/20 bg-red-400/10 text-red-300">
                <AlertCircle className="h-8 w-8" />
              </div>

              <h2
                id="cancel-title"
                className="mt-5 font-display text-2xl font-bold text-white"
              >
                Cancel this booking?
              </h2>

              <p className="mt-2 text-xs leading-6 text-white/55">
                Please review the appointment details before
                confirming.
              </p>
            </div>

            <div className="p-6 sm:p-7">
              <div className="rounded-2xl border border-[#EAE0D6] bg-[#FAF8F5] p-4">
                <p className="font-display text-base font-bold text-[#2B2019]">
                  {booking.serviceName}
                </p>

                <p className="mt-1 text-xs text-[#887A70]">
                  {booking.salonName}
                </p>

                <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-[10px] font-medium text-[#6F6055]">
                  <span className="flex items-center gap-1.5">
                    <CalendarDays className="h-3.5 w-3.5 text-[#A17A55]" />
                    {formatDate(booking.date)}
                  </span>

                  <span className="flex items-center gap-1.5">
                    <Clock3 className="h-3.5 w-3.5 text-[#A17A55]" />
                    {booking.time}
                  </span>
                </div>
              </div>

              <p className="mt-5 text-xs leading-6 text-[#887A70]">
                This action will cancel your appointment.
                {isPaid && (
                  <>
                    {' '}
                    Your payment of{' '}
                    <strong className="text-[#493629]">
                      {booking.currency ?? 'GBP'}{' '}
                      {Number(
                        booking.amountPaid ?? booking.amount ?? 0
                      ).toFixed(2)}
                    </strong>{' '}
                    may be subject to the salon&apos;s refund policy.
                  </>
                )}
              </p>

              <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row">
                <button
                  type="button"
                  onClick={() => setShowCancelConfirm(false)}
                  disabled={cancelling}
                  className="flex-1 rounded-xl border border-[#EAE0D6] px-4 py-3 text-xs font-bold text-[#493629] transition-colors hover:bg-[#FAF8F5] disabled:opacity-50"
                >
                  Keep my booking
                </button>

                <button
                  type="button"
                  onClick={handleCancel}
                  disabled={cancelling}
                  className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-red-600 px-4 py-3 text-xs font-bold text-white transition-colors hover:bg-red-700 disabled:opacity-50"
                >
                  {cancelling ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Cancelling...
                    </>
                  ) : (
                    <>
                      <XCircle className="h-4 w-4" />
                      Confirm cancellation
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

/* ---------------------------------
   REUSABLE COMPONENTS
---------------------------------- */

function formatDate(dateStr: string): string {
  try {
    const d = new Date(`${dateStr}T00:00:00`);

    return d.toLocaleDateString('en-GB', {
      weekday: 'short',
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  } catch {
    return dateStr;
  }
}

function SectionHeading({
  icon,
  eyebrow,
  title,
}: {
  icon: React.ReactNode;
  eyebrow: string;
  title: string;
}) {
  return (
    <div className="flex items-center gap-3 border-b border-[#EEE7DF] px-6 py-5 sm:px-8">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#EAE0D6] bg-[#F8F3ED] text-[#A17A55]">
        {icon}
      </div>

      <div>
        <p className="text-[9px] font-bold uppercase tracking-[0.17em] text-[#A18F7E]">
          {eyebrow}
        </p>

        <h2 className="mt-0.5 font-display text-lg font-bold text-[#2B2019]">
          {title}
        </h2>
      </div>
    </div>
  );
}

function DetailRow({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: React.ReactNode;
}) {
  return (
    <div className="flex items-start gap-3">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#EAE0D6] bg-[#FAF8F5] text-[#A17A55]">
        {icon}
      </div>

      <div className="min-w-0 flex-1">
        <p className="mb-1.5 text-[9px] font-bold uppercase tracking-[0.16em] text-[#A18F7E]">
          {label}
        </p>

        <div className="min-w-0 text-sm">
          {value}
        </div>
      </div>
    </div>
  );
}

function Divider() {
  return <div className="border-t border-[#F0EBE5]" />;
}

function Notice({
  variant,
  icon,
  title,
  description,
}: {
  variant: 'amber' | 'neutral' | 'green' | 'red';
  icon: React.ReactNode;
  title: string;
  description: string;
}) {
  const styles = {
    amber: {
      wrapper: 'border-amber-200 bg-amber-50',
      icon: 'text-amber-600',
      title: 'text-amber-900',
      description: 'text-amber-800/75',
    },
    neutral: {
      wrapper: 'border-[#EAE0D6] bg-[#F5F0EA]',
      icon: 'text-[#8B7865]',
      title: 'text-[#493629]',
      description: 'text-[#887A70]',
    },
    green: {
      wrapper: 'border-emerald-200 bg-emerald-50',
      icon: 'text-emerald-600',
      title: 'text-emerald-900',
      description: 'text-emerald-800/75',
    },
    red: {
      wrapper: 'border-red-200 bg-red-50',
      icon: 'text-red-600',
      title: 'text-red-900',
      description: 'text-red-800/75',
    },
  };

  const style = styles[variant];

  return (
    <div className={`flex items-start gap-3 rounded-2xl border p-4 ${style.wrapper}`}>
      <div className={`mt-0.5 shrink-0 ${style.icon}`}>
        {icon}
      </div>

      <div>
        <p className={`text-xs font-bold ${style.title}`}>
          {title}
        </p>

        <p className={`mt-1 text-[11px] leading-6 ${style.description}`}>
          {description}
        </p>
      </div>
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const s = (status ?? '').toUpperCase();

  const map: Record<
    string,
    { cls: string; icon: React.ReactNode; label: string }
  > = {
    CONFIRMED: {
      cls: 'border-emerald-300/20 bg-emerald-400/10 text-emerald-200',
      icon: <CheckCircle2 className="h-3.5 w-3.5" />,
      label: 'Confirmed',
    },
    PENDING: {
      cls: 'border-amber-300/20 bg-amber-400/10 text-amber-200',
      icon: <Clock3 className="h-3.5 w-3.5" />,
      label: 'Pending',
    },
    COMPLETED: {
      cls: 'border-blue-300/20 bg-blue-400/10 text-blue-200',
      icon: <CheckCircle2 className="h-3.5 w-3.5" />,
      label: 'Completed',
    },
    CANCELLED: {
      cls: 'border-red-300/20 bg-red-400/10 text-red-200',
      icon: <XCircle className="h-3.5 w-3.5" />,
      label: 'Cancelled',
    },
    REJECTED: {
      cls: 'border-red-300/20 bg-red-400/10 text-red-200',
      icon: <XCircle className="h-3.5 w-3.5" />,
      label: 'Rejected',
    },
  };

  const style = map[s] ?? {
    cls: 'border-white/10 bg-white/10 text-white/70',
    icon: null,
    label: status || 'Unknown',
  };

  return (
    <span className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-[9px] font-bold uppercase tracking-wider ${style.cls}`}>
      {style.icon}
      {style.label}
    </span>
  );
}

function PaymentBadge({ status }: { status?: string | null }) {
  if (!status) {
    return (
      <span className="inline-flex items-center rounded-full border border-gray-200 bg-gray-50 px-2.5 py-1 text-[9px] font-bold text-gray-600">
        Not recorded
      </span>
    );
  }

  const s = status.toUpperCase();

  const map: Record<string, { cls: string; label: string }> = {
    SUCCESS: {
      cls: 'border-emerald-200 bg-emerald-50 text-emerald-700',
      label: 'Paid',
    },
    PENDING: {
      cls: 'border-amber-200 bg-amber-50 text-amber-700',
      label: 'Pending',
    },
    PROCESSING: {
      cls: 'border-amber-200 bg-amber-50 text-amber-700',
      label: 'Processing',
    },
    FAILED: {
      cls: 'border-red-200 bg-red-50 text-red-700',
      label: 'Failed',
    },
    CANCELLED: {
      cls: 'border-gray-200 bg-gray-50 text-gray-700',
      label: 'Cancelled',
    },
    REFUNDED: {
      cls: 'border-blue-200 bg-blue-50 text-blue-700',
      label: 'Refunded',
    },
  };

  const style = map[s] ?? {
    cls: 'border-gray-200 bg-gray-50 text-gray-700',
    label: status,
  };

  return (
    <span className={`inline-flex items-center rounded-full border px-2.5 py-1 text-[9px] font-bold ${style.cls}`}>
      {style.label}
    </span>
  );
}
