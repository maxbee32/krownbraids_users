
'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';

import {
  Loader2,
  AlertCircle,
  ArrowLeft,
  Star,
  Sparkles,
  CheckCircle2,
  MessageSquareText,
  Scissors,
  ShieldCheck,
  ArrowRight,
} from 'lucide-react';

import Header from '../../../components/Header';
import Footer from '../../../components/Footer';
import toast from 'react-hot-toast';

interface BookingDetails {
  id: number;
  status: string;
  serviceName: string;
  salonName: string;
}

const RATING_FEEDBACK: Record<
  number,
  { label: string; description: string; emoji: string }
> = {
  1: {
    label: 'Poor',
    description: 'We are sorry your experience fell short.',
    emoji: '😞',
  },
  2: {
    label: 'Fair',
    description: 'There is room for improvement.',
    emoji: '😕',
  },
  3: {
    label: 'Good',
    description: 'Glad your experience was good.',
    emoji: '🙂',
  },
  4: {
    label: 'Great',
    description: 'Wonderful! We are happy you enjoyed it.',
    emoji: '😊',
  },
  5: {
    label: 'Amazing',
    description: 'Fantastic! We are delighted you loved it.',
    emoji: '🤩',
  },
};

export default function ReviewPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();

  const bookingId = params?.id;

  const [booking, setBooking] = useState<BookingDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [alreadyReviewed, setAlreadyReviewed] = useState(false);

  useEffect(() => {
    if (!bookingId) return;

    const token = localStorage.getItem('authToken');

    if (!token) {
      router.replace(
        `/login?redirect=/bookings/${bookingId}/review`
      );
      return;
    }

    let cancelled = false;

    const load = async () => {
      try {
        const [bookingRes, reviewRes] = await Promise.all([
          fetch(`/api/auth/booking-details/${bookingId}`, {
            headers: { Authorization: `Bearer ${token}` },
            cache: 'no-store',
          }),

          fetch(`/api/auth/reviews/booking/${bookingId}`, {
            headers: { Authorization: `Bearer ${token}` },
            cache: 'no-store',
          }),
        ]);

        if (bookingRes.status === 401 || bookingRes.status === 403) {
          router.replace(
            `/login?redirect=/bookings/${bookingId}/review`
          );
          return;
        }

        if (bookingRes.status === 404) {
          if (!cancelled) {
            setError("We couldn't find that booking.");
          }
          return;
        }

        if (!bookingRes.ok) {
          if (!cancelled) {
            setError('Could not load booking. Please try again.');
          }
          return;
        }

        const data = await bookingRes.json();

        if (data.status?.toUpperCase() !== 'COMPLETED') {
          if (!cancelled) {
            setError('You can only review a completed booking.');
          }
          return;
        }

        if (!cancelled) {
          setBooking(data);
          setAlreadyReviewed(reviewRes.ok);
        }
      } catch (err) {
        console.error(err);

        if (!cancelled) {
          setError('Network error. Please try again.');
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    load();

    return () => {
      cancelled = true;
    };
  }, [bookingId, router]);

  const handleSubmit = async () => {
    if (rating === 0) {
      toast.error('Please select a rating.');
      return;
    }

    if (submitting) return;

    setSubmitting(true);

    try {
      const token = localStorage.getItem('authToken');

      const res = await fetch('/api/auth/reviews', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          bookingId: Number(bookingId),
          rating,
          comment,
        }),
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        throw new Error(
          data.error ?? 'Could not submit review.'
        );
      }

      toast.success('Thanks for sharing your experience!');
      router.push(`/bookings/${bookingId}`);
    } catch (err) {
      toast.error(
        err instanceof Error
          ? err.message
          : 'Could not submit review.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const activeRating = hoverRating || rating;
  const feedback = RATING_FEEDBACK[activeRating];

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

        <div className="relative mx-auto max-w-xl">

          {/* BACK LINK */}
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
                  <Star className="h-8 w-8 text-[#D6B58F]" />
                </div>

                <h1 className="mt-5 font-display text-2xl font-bold text-white">
                  Your experience matters
                </h1>
              </div>

              <div className="flex flex-col items-center px-8 py-16">
                <Loader2 className="h-8 w-8 animate-spin text-[#A17A55]" />

                <p className="mt-4 text-sm text-[#928275]">
                  Loading your booking...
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
                Unable to write a review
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

          {/* ALREADY REVIEWED */}
          {!loading && booking && alreadyReviewed && (
            <div className="overflow-hidden rounded-[30px] border border-[#EAE0D6] bg-white shadow-[0_25px_80px_-35px_rgba(36,26,21,0.2)]">

              <div className="bg-[#2B2019] px-8 py-10 text-center">
                <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-[26px] border border-white/10 bg-white/10 text-[#D6B58F]">
                  <CheckCircle2 className="h-9 w-9" />
                </div>

                <p className="mt-6 text-[10px] font-bold uppercase tracking-[0.2em] text-[#D6B58F]">
                  Thank you
                </p>

                <h1 className="mt-3 font-display text-2xl font-bold text-white">
                  Your feedback is in!
                </h1>
              </div>

              <div className="px-7 py-9 text-center sm:px-12">
                <p className="mx-auto max-w-sm text-sm leading-7 text-[#887A70]">
                  You&apos;ve already shared your experience for this
                  booking. Your feedback helps the salon continue
                  improving its service.
                </p>

                <div className="mx-auto mt-7 max-w-sm rounded-2xl border border-[#EAE0D6] bg-[#FAF8F5] p-5 text-left">
                  <p className="text-[9px] font-bold uppercase tracking-[0.18em] text-[#A18F7E]">
                    Reviewed appointment
                  </p>

                  <h2 className="mt-2 font-display text-lg font-bold text-[#241A15]">
                    {booking.serviceName}
                  </h2>

                  <p className="mt-1 text-xs text-[#887A70]">
                    {booking.salonName}
                  </p>
                </div>

                <Link
                  href={`/bookings/${bookingId}`}
                  className="mt-8 inline-flex items-center justify-center gap-2 rounded-xl bg-[#2B2019] px-6 py-3.5 text-xs font-bold uppercase tracking-wider text-white transition-colors hover:bg-[#493629]"
                >
                  Back to booking
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          )}

          {/* REVIEW FORM */}
          {!loading && booking && !alreadyReviewed && (
            <div className="overflow-hidden rounded-[30px] border border-[#EAE0D6] bg-white shadow-[0_25px_80px_-35px_rgba(36,26,21,0.2)] sm:rounded-[34px]">

              {/* HEADER */}
              <div className="relative overflow-hidden bg-[#2B2019] px-7 py-10 text-center sm:px-10 sm:py-12">

                <div className="pointer-events-none absolute -right-12 -top-20 h-64 w-64 rounded-full border border-white/[0.07]" />
                <div className="pointer-events-none absolute -right-1 -top-12 h-44 w-44 rounded-full border border-white/[0.07]" />

                <div className="relative">
                  <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-[26px] border border-white/10 bg-white/[0.08] text-[#D6B58F] shadow-lg shadow-black/10">
                    <Star className="h-9 w-9 fill-[#D6B58F]/20" />
                  </div>

                  <div className="mt-6 flex items-center justify-center gap-2">
                    <Sparkles className="h-3.5 w-3.5 text-[#D6B58F]" />

                    <span className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#D6B58F]">
                      Your feedback matters
                    </span>
                  </div>

                  <h1 className="mt-3 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
                    How was your visit?
                  </h1>

                  <p className="mx-auto mt-3 max-w-sm text-sm leading-7 text-white/55">
                    Every review helps others discover great beauty
                    experiences and helps salons grow.
                  </p>
                </div>
              </div>

              {/* BOOKING DETAILS */}
              <div className="px-6 pt-7 sm:px-9 sm:pt-9">
                <div className="rounded-2xl border border-[#EAE0D6] bg-[#FAF8F5] p-5 sm:p-6">

                  <div className="flex items-center gap-2 text-[#A17A55]">
                    <Scissors className="h-4 w-4" />

                    <span className="text-[9px] font-bold uppercase tracking-[0.18em] text-[#A18F7E]">
                      Your completed appointment
                    </span>
                  </div>

                  <h2 className="mt-3 font-display text-lg font-bold text-[#241A15]">
                    {booking.serviceName}
                  </h2>

                  <p className="mt-1 text-xs text-[#887A70]">
                    {booking.salonName}
                  </p>

                  <div className="mt-4 flex items-center gap-2 border-t border-[#EAE0D6] pt-4">
                    <CheckCircle2 className="h-4 w-4 text-[#98734F]" />

                    <span className="text-[10px] font-semibold text-[#98734F]">
                      Appointment completed
                    </span>
                  </div>
                </div>
              </div>

              {/* REVIEW FORM */}
              <div className="space-y-8 px-6 py-8 sm:px-9 sm:py-9">

                {/* RATING */}
                <section>
                  <div className="mb-5 text-center">
                    <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#A17A55]">
                      Step 01
                    </p>

                    <h2 className="mt-2 font-display text-xl font-bold text-[#241A15]">
                      Rate your experience
                    </h2>

                    <p className="mt-2 text-xs text-[#928275]">
                      Tap a star to share how you felt.
                    </p>
                  </div>

                  <div
                    className="flex items-center justify-center gap-2 sm:gap-4"
                    onMouseLeave={() => setHoverRating(0)}
                  >
                    {[1, 2, 3, 4, 5].map((star) => {
                      const isActive = activeRating >= star;

                      return (
                        <button
                          key={star}
                          type="button"
                          onClick={() => setRating(star)}
                          onMouseEnter={() => setHoverRating(star)}
                          onFocus={() => setHoverRating(star)}
                          onBlur={() => setHoverRating(0)}
                          aria-label={`${star} star${star > 1 ? 's' : ''}`}
                          aria-pressed={rating === star}
                          className="group flex h-12 w-12 items-center justify-center rounded-xl transition-all duration-200 hover:scale-110 active:scale-95 sm:h-14 sm:w-14"
                        >
                          <Star
                            className={`h-9 w-9 transition-all duration-200 sm:h-11 sm:w-11 ${
                              isActive
                                ? 'scale-110 fill-[#C39A70] text-[#C39A70] drop-shadow-sm'
                                : 'text-[#E6DCD1] group-hover:text-[#C39A70]/60'
                            }`}
                            strokeWidth={1.7}
                          />
                        </button>
                      );
                    })}
                  </div>

                  {/* RATING FEEDBACK */}
                  <div className="mt-5 min-h-[76px]">
                    {feedback ? (
                      <div className="mx-auto max-w-xs rounded-2xl border border-[#E9DCCB] bg-[#F8F3ED] px-5 py-4 text-center">
                        <p className="text-sm font-bold text-[#49382D]">
                          <span className="mr-2 text-lg">
                            {feedback.emoji}
                          </span>
                          {feedback.label}
                        </p>

                        <p className="mt-1 text-[10px] text-[#928275]">
                          {feedback.description}
                        </p>
                      </div>
                    ) : (
                      <p className="pt-5 text-center text-[10px] text-[#A18F7E]">
                        Your rating will appear here.
                      </p>
                    )}
                  </div>
                </section>

                <div className="border-t border-[#EEE7DF]" />

                {/* COMMENT */}
                <section>
                  <div className="mb-5">
                    <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#A17A55]">
                      Step 02
                    </p>

                    <h2 className="mt-2 font-display text-xl font-bold text-[#241A15]">
                      Tell us more
                    </h2>

                    <p className="mt-2 text-xs leading-6 text-[#928275]">
                      Share what you enjoyed or what could have been
                      better. Your comments are optional.
                    </p>
                  </div>

                  <label
                    htmlFor="comment"
                    className="mb-2 flex items-center gap-2 text-xs font-bold text-[#49382D]"
                  >
                    <MessageSquareText className="h-4 w-4 text-[#A17A55]" />
                    Your comments
                    <span className="font-normal text-[#A18F7E]">
                      (optional)
                    </span>
                  </label>

                  <textarea
                    id="comment"
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    rows={5}
                    maxLength={2000}
                    placeholder="Tell us about your experience..."
                    className="w-full resize-none rounded-2xl border border-[#E8DED3] bg-[#FAF8F5] px-4 py-4 text-sm leading-7 text-[#49382D] outline-none transition-all placeholder:text-[#B3A69A] hover:border-[#C9AC8D] focus:border-[#A17A55] focus:bg-white focus:ring-4 focus:ring-[#D6B58F]/20"
                  />

                  <div className="mt-2 flex items-center justify-between">
                    <p className="text-[10px] text-[#A18F7E]">
                      Keep your feedback kind and helpful.
                    </p>

                    <p className="text-[10px] font-medium tabular-nums text-[#A18F7E]">
                      {comment.length}/2000
                    </p>
                  </div>
                </section>

                {/* PRIVACY NOTE */}
                <div className="flex items-start gap-3 rounded-xl border border-[#EAE0D6] bg-[#FAF8F5] p-4">
                  <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#A17A55]" />

                  <p className="text-[10px] leading-6 text-[#887A70]">
                    Please keep your review respectful and focused on
                    your experience. Your feedback helps the KrownBraids
                    community make informed choices.
                  </p>
                </div>

                {/* SUBMIT */}
                <button
                  type="button"
                  onClick={handleSubmit}
                  disabled={submitting || rating === 0}
                  className="group flex w-full items-center justify-center gap-2 rounded-xl bg-[#2B2019] px-6 py-4 text-xs font-bold uppercase tracking-[0.14em] text-white shadow-[0_10px_25px_-12px_rgba(43,32,25,0.55)] transition-all hover:-translate-y-0.5 hover:bg-[#493629] active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:translate-y-0"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Submitting your review...
                    </>
                  ) : (
                    <>
                      Submit your review
                      <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                    </>
                  )}
                </button>

                <p className="text-center text-[10px] text-[#A18F7E]">
                  Thank you for helping our beauty community grow.
                </p>
              </div>
            </div>
          )}
        </div>
      </main>

      <Footer />
    </>
  );
}
