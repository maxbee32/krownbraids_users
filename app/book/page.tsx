
'use client';

import { useState, useEffect, Suspense, useRef, useMemo } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Clock3,
  UserRound,
  Mail,
  Phone,
  MessageSquare,
  ImagePlus,
  X,
  Loader2,
  AlertCircle,
  MapPin,
  ChevronDown,
  LockKeyhole,
  CheckCircle2,
  ShieldCheck,
  Scissors,
  Camera,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { loadStripe } from '@stripe/stripe-js';
import {
  EmbeddedCheckoutProvider,
  EmbeddedCheckout,
} from '@stripe/react-stripe-js';

import Header from '../components/Header';
import Footer from '../components/Footer';
import { Salon, Service } from '../../lib/types';
import { resolveImageUrl } from '../../lib/imageUrl';

const stripePromise = loadStripe(
  process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY ?? ''
);

function buildDateOptions(daysAhead = 30) {
  const options: { value: string; label: string }[] = [];
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  for (let i = 0; i < daysAhead; i++) {
    const date = new Date(today);
    date.setDate(today.getDate() + i);

    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const value = `${year}-${month}-${day}`;

    let prefix = '';
    if (i === 0) prefix = 'Today · ';
    if (i === 1) prefix = 'Tomorrow · ';

    options.push({
      value,
      label:
        prefix +
        date.toLocaleDateString('en-GB', {
          weekday: 'short',
          day: 'numeric',
          month: 'short',
        }),
    });
  }

  return options;
}

function buildTimeOptions() {
  const options: { value: string; label: string }[] = [];

  for (let hour = 9; hour <= 18; hour++) {
    for (const minute of [0, 30]) {
      if (hour === 18 && minute === 30) continue;

      const value = `${String(hour).padStart(2, '0')}:${String(
        minute
      ).padStart(2, '0')}`;

      const displayHour = hour % 12 || 12;
      const suffix = hour < 12 ? 'AM' : 'PM';

      options.push({
        value,
        label: `${displayHour}:${String(minute).padStart(2, '0')} ${suffix}`,
      });
    }
  }

  return options;
}

function extractErrorMessage(payload: unknown, status: number): string {
  if (typeof payload === 'string' && payload.trim()) return payload;

  if (payload && typeof payload === 'object') {
    const data = payload as Record<string, unknown>;

    if (data.message) return String(data.message);
    if (data.error) return String(data.error);
    if (data.detail) return String(data.detail);
  }

  if (status === 409)
    return 'That time slot is already booked. Please pick another.';
  if (status === 401)
    return 'Your session expired. Please sign in again.';
  if (status === 403)
    return 'You are not allowed to make this booking.';
  if (status === 400)
    return 'Please double-check your booking details.';
  if (status >= 500)
    return 'Booking service is unavailable. Please try again.';

  return 'Failed to create booking. Please try again.';
}

const inputClass =
  'w-full rounded-xl border border-[#E9E2D8] bg-[#FCFBF9] px-4 py-3.5 text-sm text-[#261C16] placeholder:text-[#A69A8E] outline-none transition-all focus:border-[#B58A59] focus:bg-white focus:ring-4 focus:ring-[#B58A59]/10 disabled:opacity-60';

const labelClass =
  'mb-2 block text-[11px] font-bold uppercase tracking-[0.13em] text-[#76695D]';

function SectionHeading({
  number,
  title,
  description,
}: {
  number: string;
  title: string;
  description: string;
}) {
  return (
    <div className="mb-6 flex items-start gap-3">
      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#F2E8DA] text-xs font-bold text-[#936A3F]">
        {number}
      </div>
      <div>
        <h2 className="font-display text-xl font-bold text-[#261C16]">
          {title}
        </h2>
        <p className="mt-1 text-sm leading-relaxed text-[#8B7E72]">
          {description}
        </p>
      </div>
    </div>
  );
}

function BookPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const salonId = searchParams.get('salonId') ?? '';
  const serviceId = searchParams.get('serviceId') ?? '';
  const cameFromLogin = searchParams.get('welcome') === '1';
  const cancelled = searchParams.get('cancelled') === '1';

  const fileInputRef = useRef<HTMLInputElement>(null);

  const [salon, setSalon] = useState<Salon | null>(null);
  const [service, setService] = useState<Service | null>(null);

  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  const [form, setForm] = useState({
    customerName: '',
    customerEmail: '',
    customerPhone: '',
    appointmentDate: '',
    appointmentTime: '',
    notes: '',
  });

  const [referenceImages, setReferenceImages] = useState<File[]>([]);
  const [imagePreviews, setImagePreviews] = useState<string[]>([]);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [clientSecret, setClientSecret] = useState<string | null>(null);
  const [checkoutSessionId, setCheckoutSessionId] = useState<string | null>(null);
  const [createdBookingId, setCreatedBookingId] = useState<number | null>(null);

  const [serviceImageError, setServiceImageError] = useState(false);
  const [showWelcome, setShowWelcome] = useState(cameFromLogin);
  const [showCancelled, setShowCancelled] = useState(cancelled);

  const dateOptions = useMemo(() => buildDateOptions(30), []);
  const timeOptions = useMemo(() => buildTimeOptions(), []);

  useEffect(() => {
    if (!showWelcome) return;
    const timer = setTimeout(() => setShowWelcome(false), 5000);
    return () => clearTimeout(timer);
  }, [showWelcome]);

  useEffect(() => {
    if (!showCancelled) return;
    const timer = setTimeout(() => setShowCancelled(false), 8000);
    return () => clearTimeout(timer);
  }, [showCancelled]);

  // Authentication and customer prefill
  useEffect(() => {
    const pending = window.requestAnimationFrame(() => {
      const token = localStorage.getItem('authToken');

      if (!token) {
        const current = window.location.pathname + window.location.search;
        router.replace(
          `/login?redirect=${encodeURIComponent(current)}&reason=book`
        );
        return;
      }

      setForm((previous) => ({
        ...previous,
        customerName:
          previous.customerName || localStorage.getItem('userName') || '',
        customerEmail:
          previous.customerEmail || localStorage.getItem('userEmail') || '',
        customerPhone:
          previous.customerPhone || localStorage.getItem('userPhone') || '',
      }));
    });
    return () => window.cancelAnimationFrame(pending);
  }, [router]);

  // Load salon and service
  useEffect(() => {
    let active = true;

    const load = async () => {
      if (!/^[1-9]\d*$/.test(salonId) || !serviceId.trim() || /^(undefined|null)$/i.test(serviceId)) {
        setNotFound(true);
        setLoading(false);
        return;
      }
      setLoading(true);
      setNotFound(false);
      setSalon(null);
      setService(null);
      try {
        const [salonRes, servicesRes] = await Promise.all([
          fetch(`/api/auth/salons/public/${salonId}`, { cache: 'no-store' }),
          fetch(`/api/auth/services/salon/${salonId}`, { cache: 'no-store' }),
        ]);

        if (!active) return;
        if (!salonRes.ok || !servicesRes.ok) {
          setNotFound(true);
          return;
        }

        const [salonData, servicesData] = await Promise.all([
          salonRes.json(), servicesRes.json(),
        ]);
        if (!active) return;
        if (String(salonData?.id) !== salonId) {
          setNotFound(true);
          return;
        }

        const list = Array.isArray(servicesData)
          ? servicesData
          : servicesData?.data ?? [];

        const found = list.find(
          (item: Service) => String(item.id) === String(serviceId)
        );

        if (!found) {
          setNotFound(true);
          return;
        }

        setSalon(salonData);
        setService(found);
      } catch (loadError) {
        console.error('Failed to load booking data:', loadError);
        if (active) setNotFound(true);
      } finally {
        if (active) setLoading(false);
      }
    };

    const pending = window.setTimeout(load, 0);

    return () => {
      window.clearTimeout(pending);
      active = false;
    };
  }, [salonId, serviceId]);

  // Clean up preview URLs
  useEffect(() => {
    return () => {
      imagePreviews.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [imagePreviews]);

  const handleChange = (
    event: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    setForm((previous) => ({
      ...previous,
      [event.target.name]: event.target.value,
    }));

    if (error) setError(null);
  };

  const handleImageChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (!files?.length) return;

    const incoming = Array.from(files);

    if (referenceImages.length + incoming.length > 3) {
      toast.error('You can upload up to 3 reference images.');
      event.target.value = '';
      return;
    }

    setReferenceImages((previous) => [...previous, ...incoming]);

    setImagePreviews((previous) => [
      ...previous,
      ...incoming.map((file) => URL.createObjectURL(file)),
    ]);

    event.target.value = '';
  };

  const removeImage = (index: number) => {
    const url = imagePreviews[index];

    if (url?.startsWith('blob:')) {
      URL.revokeObjectURL(url);
    }

    setReferenceImages((previous) => previous.filter((_, i) => i !== index));
    setImagePreviews((previous) => previous.filter((_, i) => i !== index));
  };

  const validate = (): string | null => {
    if (!form.customerName.trim()) return 'Your name is required';
    if (!form.customerEmail.trim()) return 'Email is required';

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.customerEmail)) {
      return 'Enter a valid email';
    }

    if (!form.customerPhone.trim()) return 'Phone number is required';
    if (!form.appointmentDate) return 'Pick a date';
    if (!form.appointmentTime) return 'Pick a time';

    return null;
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();

    const validationError = validate();

    if (validationError) {
      setError(validationError);
      return;
    }

    if (!salon || !service || String(salon.id) !== salonId ||
        String(service.id) !== serviceId || !/^[1-9]\d*$/.test(salonId)) {
      setError('Please reopen the salon and select your service again.');
      return;
    }

    setSubmitting(true);
    setError(null);

    try {
      const token = localStorage.getItem('authToken');

      if (!token) {
        throw new Error('Your session expired. Please sign in again.');
      }

      const bookingData = {
        salonId: salon.id,
        serviceId: service.id,
        serviceName: service.name,
        servicePrice: Number(service.amount),
        durationMinutes: service.durationMinutes,
        customerName: form.customerName.trim(),
        customerEmail: form.customerEmail.trim().toLowerCase(),
        customerPhone: form.customerPhone.trim(),
        appointmentDate: form.appointmentDate,
        appointmentTime: form.appointmentTime,
        notes: form.notes.trim(),
      };

      let response: Response;

      if (referenceImages.length > 0) {
        const formData = new FormData();

        formData.append(
          'booking',
          new Blob([JSON.stringify(bookingData)], {
            type: 'application/json',
          }),
          'booking.json'
        );

        referenceImages.forEach((image) => {
          formData.append('images', image);
        });

        response = await fetch('/api/auth/bookings/with-images', {
          method: 'POST',
          headers: { Authorization: `Bearer ${token}` },
          body: formData,
        });
      } else {
        response = await fetch('/api/auth/bookings', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(bookingData),
        });
      }

      const contentType = response.headers.get('content-type') ?? '';

      if (!contentType.includes('application/json')) {
        const responseText = await response.text();

        throw new Error(
          responseText.includes('<!DOCTYPE')
            ? 'Booking service unreachable. Please try again.'
            : `Unexpected response (${response.status})`
        );
      }

      const booking = await response.json();

      if (!response.ok) {
        throw new Error(extractErrorMessage(booking, response.status));
      }

      setCreatedBookingId(booking.id);

      const amount = Number(service.amount);
      const commissionRate = 0.08;
      const commissionAmount = Number((amount * commissionRate).toFixed(2));
      const salonPayout = Number((amount - commissionAmount).toFixed(2));

      const stripeRes = await fetch(
        '/api/auth/stripe/create-embedded-session',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            userType: 'SALON_BOOKING',
            bookingId: booking.id,
            salonId: salon.id,
            customerEmail: form.customerEmail.trim().toLowerCase(),
            serviceName: service.name,
            amount,
            currency: 'GBP',
            commissionRate,
            commissionAmount,
            salonPayout,
          }),
        }
      );

      if (!stripeRes.ok) {
        const stripeError = await stripeRes.json().catch(() => ({}));
        throw new Error(
          stripeError?.error || 'Failed to start payment. Please try again.'
        );
      }

      const stripeData = await stripeRes.json();

      setClientSecret(stripeData.clientSecret);
      setCheckoutSessionId(stripeData.sessionId);

      toast.success('Booking saved — complete payment to confirm.');
    } catch (submitError) {
      const message =
        submitError instanceof Error
          ? submitError.message
          : 'Failed to create booking';

      setError(message);
      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  };

  const handlePaymentComplete = () => {
    if (!checkoutSessionId) return;

    router.push(`/book/success?session_id=${checkoutSessionId}`);
  };

  const selectedImage = service
    ? resolveImageUrl(service.serviceImages?.[0])
    : null;

  // Loading state
  if (loading) {
    return (
      <>
        <Header />
        <main className="min-h-screen bg-[#F8F6F2] px-4 py-24">
          <div className="mx-auto max-w-5xl text-center">
            <div className="mx-auto h-11 w-11 animate-spin rounded-full border-[3px] border-[#E8DED1] border-t-[#A8794E]" />
            <p className="mt-5 text-sm text-[#817469]">
              Preparing your booking experience...
            </p>
          </div>
        </main>
        <Footer />
      </>
    );
  }

  // Not found state
  if (notFound || !salon || !service) {
    return (
      <>
        <Header />
        <main className="flex min-h-[70vh] items-center justify-center bg-[#F8F6F2] px-4 py-20">
          <div className="max-w-md text-center">
            <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl border border-[#E9E0D5] bg-white text-[#A8794E] shadow-sm">
              <Scissors size={27} />
            </div>

            <p className="mb-3 text-[11px] font-bold uppercase tracking-[0.2em] text-[#A8794E]">
              KrownBraids appointments
            </p>

            <h1 className="font-display text-3xl font-bold text-[#261C16]">
              Booking unavailable
            </h1>

            <p className="mt-3 text-sm leading-7 text-[#817469]">
              We couldn&apos;t load this salon or service. It may have been
              removed or is temporarily unavailable.
            </p>

            <Link
              href="/salons"
              className="mt-8 inline-flex items-center gap-2 rounded-xl bg-[#261C16] px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-[#A8794E]"
            >
              Explore salons <ArrowRight size={16} />
            </Link>
          </div>
        </main>
        <Footer />
      </>
    );
  }

  // Payment state
  if (clientSecret) {
    return (
      <>
        <Header />
        <main className="min-h-screen bg-[#F8F6F2] px-4 py-12 sm:py-16">
          <div className="mx-auto max-w-2xl">
            <Link
              href={`/salons/${salon.id}`}
              className="mb-8 inline-flex items-center gap-2 text-sm font-medium text-[#817469] transition hover:text-[#A8794E]"
            >
              <ArrowLeft size={16} /> Back to salon
            </Link>

            <div className="mb-7">
              <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#A8794E]">
                Final step
              </p>
              <h1 className="mt-2 font-display text-3xl font-bold text-[#261C16] sm:text-4xl">
                Complete your booking
              </h1>
              <p className="mt-2 text-sm leading-6 text-[#817469]">
                Your appointment request has been saved. Complete your payment
                securely to continue.
              </p>
            </div>

            <div className="mb-6 flex items-start gap-3 rounded-2xl border border-[#E9D9C4] bg-[#F4EBDD] p-5">
              <CheckCircle2 className="mt-0.5 shrink-0 text-[#987044]" size={21} />
              <div>
                <p className="text-sm font-bold text-[#493522]">
                  Booking #{createdBookingId} saved
                </p>
                <p className="mt-1 text-xs leading-5 text-[#806B55]">
                  Please finish the secure payment step below.
                </p>
              </div>
            </div>

            <div className="overflow-hidden rounded-3xl border border-[#EAE3D9] bg-white p-5 shadow-[0_18px_60px_-25px_rgba(38,28,22,0.2)] sm:p-8">
              <EmbeddedCheckoutProvider
                stripe={stripePromise}
                options={{
                  clientSecret,
                  onComplete: handlePaymentComplete,
                }}
              >
                <EmbeddedCheckout />
              </EmbeddedCheckoutProvider>
            </div>

            <div className="mt-6 flex items-center justify-center gap-2 text-xs text-[#8B7E72]">
              <ShieldCheck size={15} />
              Secure payment powered by Stripe
            </div>
          </div>
        </main>
        <Footer />
      </>
    );
  }

  const showServiceImage = Boolean(selectedImage) && !serviceImageError;

  return (
    <>
      <Header />

      <main className="min-h-screen bg-[#F8F6F2] pb-20">

        {/* Booking progress - directly underneath the main header */}
        <div className="mx-auto max-w-6xl px-4 pt-6">
          <div className="flex items-center justify-between">
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#A8794E]">
              Your appointment
            </p>

            <span className="flex items-center gap-2 rounded-full border border-[#E9E0D5] bg-white px-3 py-2 text-[10px] font-semibold text-[#77695D]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#A8794E]" />
              Step 1 of 2
            </span>
          </div>

          <div
            className="mt-4 h-1 overflow-hidden rounded-full bg-[#E9E0D5]"
            role="progressbar"
            aria-label="Booking progress"
            aria-valuenow={50}
            aria-valuemin={0}
            aria-valuemax={100}
          >
            <div className="h-full w-1/2 rounded-full bg-[#A8794E]" />
          </div>
        </div>

        <div className="mx-auto max-w-6xl px-4 pt-7">

          {/* Alerts */}
          {showCancelled && (
            <div className="mb-5 flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4">
              <AlertCircle size={18} className="mt-0.5 shrink-0 text-amber-700" />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-bold text-amber-900">
                  Payment was cancelled
                </p>
                <p className="mt-1 text-xs leading-5 text-amber-800">
                  Your booking request may be saved but is not confirmed.
                  Please continue with payment when you&apos;re ready.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowCancelled(false)}
                aria-label="Dismiss message"
                className="text-amber-700"
              >
                <X size={17} />
              </button>
            </div>
          )}

          {showWelcome && (
            <div className="mb-5 flex items-start gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4">
              <CheckCircle2 size={19} className="mt-0.5 shrink-0 text-emerald-700" />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-bold text-emerald-900">
                  Welcome back!
                </p>
                <p className="mt-1 text-xs text-emerald-800">
                  Your booking is ready. Complete the details below.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowWelcome(false)}
                aria-label="Dismiss message"
                className="text-emerald-700"
              >
                <X size={17} />
              </button>
            </div>
          )}

          <div className="grid grid-cols-1 items-start gap-7 lg:grid-cols-[1fr_370px] lg:gap-9">

            {/* Booking form */}
            <div className="min-w-0">

              {/* Form heading - progress indicator has moved above */}
              <div className="mb-7">
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#A8794E]">
                  Appointment details
                </p>
                <h2 className="mt-1 font-display text-2xl font-bold text-[#261C16] sm:text-3xl">
                  Book your appointment
                </h2>
              </div>

              <form onSubmit={handleSubmit} className="space-y-5">

                {/* Customer details */}
                <section className="rounded-2xl border border-[#EAE3D9] bg-white p-5 shadow-[0_8px_30px_-24px_rgba(38,28,22,0.25)] sm:p-7">
                  <SectionHeading
                    number="01"
                    title="Your details"
                    description="Let the salon know who they're welcoming."
                  />

                  <div className="space-y-5">
                    <div>
                      <label htmlFor="customerName" className={labelClass}>
                        Full name
                      </label>
                      <div className="relative">
                        <UserRound
                          size={17}
                          className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#A99B8E]"
                        />
                        <input
                          id="customerName"
                          name="customerName"
                          type="text"
                          autoComplete="name"
                          value={form.customerName}
                          onChange={handleChange}
                          placeholder="Enter your full name"
                          className={`${inputClass} pl-11`}
                          disabled={submitting}
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                      <div>
                        <label htmlFor="customerEmail" className={labelClass}>
                          Email address
                        </label>
                        <div className="relative">
                          <Mail
                            size={17}
                            className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#A99B8E]"
                          />
                          <input
                            id="customerEmail"
                            name="customerEmail"
                            type="email"
                            autoComplete="email"
                            value={form.customerEmail}
                            onChange={handleChange}
                            placeholder="you@example.com"
                            className={`${inputClass} pl-11`}
                            disabled={submitting}
                          />
                        </div>
                      </div>

                      <div>
                        <label htmlFor="customerPhone" className={labelClass}>
                          Phone number
                        </label>
                        <div className="relative">
                          <Phone
                            size={17}
                            className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#A99B8E]"
                          />
                          <input
                            id="customerPhone"
                            name="customerPhone"
                            type="tel"
                            autoComplete="tel"
                            value={form.customerPhone}
                            onChange={handleChange}
                            placeholder="+44 7000 000000"
                            className={`${inputClass} pl-11`}
                            disabled={submitting}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </section>

                {/* Appointment date and time */}
                <section className="rounded-2xl border border-[#EAE3D9] bg-white p-5 shadow-[0_8px_30px_-24px_rgba(38,28,22,0.25)] sm:p-7">
                  <SectionHeading
                    number="02"
                    title="Choose your time"
                    description="Select the date and preferred appointment time."
                  />

                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div>
                      <label htmlFor="appointmentDate" className={labelClass}>
                        Appointment date
                      </label>
                      <div className="relative">
                        <CalendarDays
                          size={17}
                          className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#A99B8E]"
                        />
                        <select
                          id="appointmentDate"
                          name="appointmentDate"
                          value={form.appointmentDate}
                          onChange={handleChange}
                          className={`${inputClass} cursor-pointer appearance-none pl-11 pr-10`}
                          disabled={submitting}
                        >
                          <option value="">Choose a date</option>
                          {dateOptions.map((option) => (
                            <option key={option.value} value={option.value}>
                              {option.label}
                            </option>
                          ))}
                        </select>
                        <ChevronDown
                          size={16}
                          className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-[#A99B8E]"
                        />
                      </div>
                    </div>

                    <div>
                      <label htmlFor="appointmentTime" className={labelClass}>
                        Preferred time
                      </label>
                      <div className="relative">
                        <Clock3
                          size={17}
                          className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#A99B8E]"
                        />
                        <select
                          id="appointmentTime"
                          name="appointmentTime"
                          value={form.appointmentTime}
                          onChange={handleChange}
                          className={`${inputClass} cursor-pointer appearance-none pl-11 pr-10`}
                          disabled={submitting}
                        >
                          <option value="">Choose a time</option>
                          {timeOptions.map((option) => (
                            <option key={option.value} value={option.value}>
                              {option.label}
                            </option>
                          ))}
                        </select>
                        <ChevronDown
                          size={16}
                          className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-[#A99B8E]"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="mt-5 flex items-start gap-3 rounded-xl bg-[#F8F5F0] p-4">
                    <Clock3 size={17} className="mt-0.5 shrink-0 text-[#A8794E]" />
                    <p className="text-xs leading-6 text-[#817469]">
                      Your preferred time is subject to salon availability.
                      The salon can confirm or suggest another time if needed.
                    </p>
                  </div>
                </section>

                {/* Reference images */}
                <section className="rounded-2xl border border-[#EAE3D9] bg-white p-5 shadow-[0_8px_30px_-24px_rgba(38,28,22,0.25)] sm:p-7">
                  <SectionHeading
                    number="03"
                    title="Your inspiration"
                    description="Share a reference image to help communicate the style you want."
                  />

                  <div className="rounded-xl border border-dashed border-[#DCCDBB] bg-[#FCFAF7] p-5">
                    <div className="mb-4 flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F1E7DA] text-[#A8794E]">
                        <Camera size={19} />
                      </div>
                      <div>
                        <p className="text-sm font-bold text-[#382A20]">
                          Style reference photos
                        </p>
                        <p className="mt-0.5 text-xs text-[#918477]">
                          Optional · Up to 3 images
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-3">
                      {imagePreviews.map((preview, index) => (
                        <div
                          key={`${preview}-${index}`}
                          className="group relative h-24 w-24 overflow-hidden rounded-xl border border-[#EAE3D9] bg-white"
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={preview}
                            alt={`Style reference ${index + 1}`}
                            className="h-full w-full object-cover"
                          />
                          <button
                            type="button"
                            onClick={() => removeImage(index)}
                            aria-label={`Remove reference image ${index + 1}`}
                            className="absolute right-1.5 top-1.5 rounded-full bg-[#261C16]/85 p-1.5 text-white opacity-100 transition sm:opacity-0 sm:group-hover:opacity-100"
                          >
                            <X size={12} />
                          </button>
                        </div>
                      ))}

                      {imagePreviews.length < 3 && (
                        <button
                          type="button"
                          onClick={() => fileInputRef.current?.click()}
                          className="flex h-24 w-24 flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-[#D6C5B1] bg-white text-[#9B8269] transition hover:border-[#A8794E] hover:bg-[#F8F3EC] hover:text-[#805B38]"
                        >
                          <ImagePlus size={21} />
                          <span className="text-[10px] font-bold uppercase tracking-wider">
                            Add photo
                          </span>
                        </button>
                      )}
                    </div>

                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={handleImageChange}
                      className="hidden"
                    />
                  </div>
                </section>

                {/* Notes */}
                <section className="rounded-2xl border border-[#EAE3D9] bg-white p-5 shadow-[0_8px_30px_-24px_rgba(38,28,22,0.25)] sm:p-7">
                  <SectionHeading
                    number="04"
                    title="Anything else?"
                    description="Add any helpful information for the salon."
                  />

                  <label htmlFor="notes" className={labelClass}>
                    Notes for the salon{' '}
                    <span className="font-normal normal-case tracking-normal">
                      (optional)
                    </span>
                  </label>

                  <div className="relative">
                    <MessageSquare
                      size={17}
                      className="pointer-events-none absolute left-4 top-4 text-[#A99B8E]"
                    />
                    <textarea
                      id="notes"
                      name="notes"
                      rows={4}
                      value={form.notes}
                      onChange={handleChange}
                      placeholder="Tell the salon about your preferred style, hair length, or any questions..."
                      className={`${inputClass} resize-none pl-11`}
                      disabled={submitting}
                    />
                  </div>
                </section>

                {/* Form error */}
                {error && (
                  <div
                    role="alert"
                    className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4"
                  >
                    <AlertCircle
                      size={18}
                      className="mt-0.5 shrink-0 text-red-600"
                    />
                    <p className="text-sm leading-6 text-red-700">{error}</p>
                  </div>
                )}

                {/* Submit */}
                <div className="rounded-2xl border border-[#E9E0D5] bg-white p-5 sm:p-6">
                  <div className="mb-5 flex items-start gap-3">
                    <ShieldCheck
                      size={20}
                      className="mt-0.5 shrink-0 text-[#A8794E]"
                    />
                    <div>
                      <p className="text-sm font-bold text-[#382A20]">
                        Secure checkout
                      </p>
                      <p className="mt-1 text-xs leading-5 text-[#918477]">
                        Your payment is processed securely through Stripe.
                      </p>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="group flex w-full items-center justify-center gap-3 rounded-xl bg-[#261C16] px-6 py-4 text-sm font-bold text-white shadow-lg shadow-[#261C16]/10 transition duration-300 hover:-translate-y-0.5 hover:bg-[#A8794E] disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0"
                  >
                    {submitting ? (
                      <>
                        <Loader2 size={18} className="animate-spin" />
                        Preparing your payment...
                      </>
                    ) : (
                      <>
                        <LockKeyhole size={17} />
                        Continue to secure payment
                        <ArrowRight
                          size={17}
                          className="transition-transform group-hover:translate-x-1"
                        />
                      </>
                    )}
                  </button>

                  <p className="mt-4 text-center text-[11px] leading-5 text-[#918477]">
                    By continuing, you agree to proceed with this appointment
                    request and its payment.
                  </p>
                </div>
              </form>
            </div>

            {/* Booking summary */}
            <aside className="min-w-0 lg:sticky lg:top-24">
              <div className="overflow-hidden rounded-2xl border border-[#EAE3D9] bg-white shadow-[0_15px_45px_-25px_rgba(38,28,22,0.3)]">
                <div className="border-b border-[#EAE3D9] px-6 py-5">
                  <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#A8794E]">
                    Your selection
                  </p>
                  <h2 className="mt-1 font-display text-xl font-bold text-[#261C16]">
                    Booking summary
                  </h2>
                </div>

                <div className="relative aspect-[4/3] overflow-hidden bg-[#F3EEE7]">
                  {showServiceImage ? (
                    <Image
                      src={selectedImage!}
                      alt={service.name}
                      fill
                      priority
                      fetchPriority="high"
                      sizes="(max-width: 1024px) 100vw, 370px"
                      className="object-cover"
                      onError={() => setServiceImageError(true)}
                      unoptimized
                    />
                  ) : (
                    <div className="absolute inset-0 flex flex-col items-center justify-center text-[#B5A694]">
                      <Scissors size={36} strokeWidth={1.2} />
                      <span className="mt-3 text-[10px] font-bold uppercase tracking-[0.15em]">
                        KrownBraids
                      </span>
                    </div>
                  )}

                  <div className="absolute bottom-4 left-4 rounded-full border border-white/20 bg-[#261C16]/75 px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-white backdrop-blur-md">
                    Selected service
                  </div>
                </div>

                <div className="space-y-6 p-6">
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#A8794E]">
                      Service
                    </p>
                    <h3 className="mt-2 font-display text-2xl font-bold text-[#261C16]">
                      {service.name}
                    </h3>
                    {service.category && (
                      <p className="mt-1 text-xs text-[#918477]">
                        {service.category}
                      </p>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="rounded-xl bg-[#F8F6F2] p-4">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-[#918477]">
                        Price
                      </p>
                      <p className="mt-2 font-display text-2xl font-bold text-[#261C16]">
                        £{service.amount}
                      </p>
                    </div>
                    <div className="rounded-xl bg-[#F8F6F2] p-4">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-[#918477]">
                        Duration
                      </p>
                      <p className="mt-2 font-display text-2xl font-bold text-[#261C16]">
                        {service.durationMinutes}
                        <span className="ml-1 text-xs font-medium text-[#918477]">
                          min
                        </span>
                      </p>
                    </div>
                  </div>

                  <div className="border-t border-[#EEE8E0] pt-5">
                    <p className="mb-3 text-[10px] font-bold uppercase tracking-[0.16em] text-[#A8794E]">
                      Salon
                    </p>

                    <Link
                      href={`/salons/${salon.id}`}
                      className="group flex items-start gap-3"
                    >
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F2E8DA] text-[#A8794E]">
                        <Scissors size={18} />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-[#382A20] transition group-hover:text-[#A8794E]">
                          {salon.name}
                        </p>

                        {(salon.city || salon.country) && (
                          <p className="mt-1 flex items-center gap-1 text-xs text-[#918477]">
                            <MapPin size={12} />
                            {[salon.city, salon.country]
                              .filter(Boolean)
                              .join(', ')}
                          </p>
                        )}
                      </div>
                      <ArrowRight
                        size={15}
                        className="ml-auto mt-1 shrink-0 text-[#B8A99A] transition group-hover:translate-x-1 group-hover:text-[#A8794E]"
                      />
                    </Link>
                  </div>

                  <div className="border-t border-[#EEE8E0] pt-5">
                    <p className="mb-3 text-[10px] font-bold uppercase tracking-[0.16em] text-[#A8794E]">
                      Appointment
                    </p>

                    {form.appointmentDate && form.appointmentTime ? (
                      <div className="rounded-xl bg-[#F8F6F2] p-4">
                        <p className="text-sm font-bold text-[#382A20]">
                          {new Date(
                            `${form.appointmentDate}T00:00:00`
                          ).toLocaleDateString('en-GB', {
                            weekday: 'long',
                            day: 'numeric',
                            month: 'long',
                            year: 'numeric',
                          })}
                        </p>
                        <p className="mt-1 flex items-center gap-2 text-xs text-[#817469]">
                          <Clock3 size={13} />
                          {form.appointmentTime}
                        </p>
                      </div>
                    ) : (
                      <div className="rounded-xl border border-dashed border-[#DED4C8] bg-[#FCFAF7] p-4">
                        <p className="text-xs leading-5 text-[#918477]">
                          Your selected date and time will appear here.
                        </p>
                      </div>
                    )}
                  </div>

                  <div className="border-t border-[#EEE8E0] pt-5">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium text-[#817469]">
                        Total
                      </span>
                      <span className="font-display text-2xl font-bold text-[#261C16]">
                        £{service.amount}
                      </span>
                    </div>
                    <p className="mt-2 text-[10px] leading-5 text-[#A09589]">
                      Final payment is handled securely through Stripe.
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-4 flex items-start gap-3 rounded-2xl border border-[#EAE3D9] bg-white p-4">
                <ShieldCheck
                  size={19}
                  className="mt-0.5 shrink-0 text-[#A8794E]"
                />
                <div>
                  <p className="text-xs font-bold text-[#382A20]">
                    Your booking, protected
                  </p>
                  <p className="mt-1 text-[11px] leading-5 text-[#918477]">
                    Your payment details are handled by Stripe&apos;s secure
                    checkout.
                  </p>
                </div>
              </div>
            </aside>
          </div>
        </div>
      </main>

      <Footer />
    </>
  );
}

export default function BookPage() {
  return (
    <Suspense
      fallback={
        <>
          <Header />
          <main className="min-h-[70vh] bg-[#F8F6F2] px-4 py-24">
            <div className="mx-auto max-w-5xl text-center">
              <div className="mx-auto h-11 w-11 animate-spin rounded-full border-[3px] border-[#E8DED1] border-t-[#A8794E]" />
              <p className="mt-5 text-sm text-[#817469]">
                Preparing your booking experience...
              </p>
            </div>
          </main>
          <Footer />
        </>
      }
    >
      <BookPageContent />
    </Suspense>
  );
}
