// app/book/success/page.tsx
'use client';

import { useEffect, useState, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import {
  CheckCircle2,
  Loader2,
  AlertCircle,
  ArrowLeft,
} from 'lucide-react';
import Header from '../../components/Header';
import Footer from '../../components/Footer';

function SuccessContent() {
  const searchParams = useSearchParams();
  const sessionId = searchParams.get('session_id') ?? '';

  return <BookingResult key={sessionId} sessionId={sessionId} />;
}

function BookingResult({ sessionId }: { sessionId: string }) {
  const valid = /^cs_[A-Za-z0-9_]+$/.test(sessionId) && sessionId.length <= 255;
  const [state, setState] = useState<'checking' | 'login' | 'error' | 'pending' | 'paid'>('checking');
  const [bookingId, setBookingId] = useState<number | null>(null);
  const [amount, setAmount] = useState<number | null>(null);
  const verifying = valid && state === 'checking';
  const ok = state === 'paid';
  const login = state === 'login';
  const returnPath = '/book/success?session_id=' + encodeURIComponent(sessionId);
  const error = !valid ? 'Missing or invalid payment session reference.'
    : login ? 'Please sign in with the account used for this booking to check your payment.'
    : state === 'error' ? 'We could not verify this booking. Check your bookings before making another payment.'
    : null;

  useEffect(() => {
    if (!valid) return;
    const controller = new AbortController();
    const { signal } = controller;
    let retry: ReturnType<typeof setTimeout> | undefined;
    let attempts = 0;

    const check = async () => {
      if (signal.aborted) return;
      attempts++;
      try {
        const token = localStorage.getItem('authToken')?.trim();
        if (!token || token === 'null' || token === 'undefined') {
          setState('login');
          return;
        }
        const res = await fetch('/api/auth/stripe/verify/' + encodeURIComponent(sessionId), {
          headers: { Authorization: 'Bearer ' + token, Accept: 'application/json' },
          cache: 'no-store',
          signal,
        });
        if (signal.aborted) return;
        if (res.status === 401) {
          setState('login');
          return;
        }
        if (!res.ok) {
          setState('error');
          return;
        }
        const data = await res.json();
        if (signal.aborted) return;
        if (data?.success !== true || data.userType !== 'SALON_BOOKING' ||
            !Number.isSafeInteger(Number(data.bookingId)) || Number(data.bookingId) <= 0) {
          setState('error');
          return;
        }
        if (data.status === 'SUCCESS' && data.stripeStatus === 'paid') {
          setBookingId(Number(data.bookingId));
          const paid = Number(data.amount);
          setAmount(Number.isFinite(paid) && paid > 0 ? paid : null);
          setState('paid');
          return;
        }
        if (data.status !== 'PENDING') {
          setState('error');
          return;
        }
        if (attempts < 15) retry = setTimeout(check, 2000);
        else setState('pending');
      } catch {
        if (!signal.aborted) setState('error');
      }
    };

    void check();
    return () => {
      controller.abort();
      clearTimeout(retry);
    };
  }, [sessionId, valid]);

  return (
    <main className="min-h-screen bg-espresso-50 py-16 px-4">
      <div className="container-custom max-w-md mx-auto">
        <div className="bg-white rounded-[2rem] border border-espresso-100 p-8 sm:p-10 text-center shadow-[0_30px_80px_-30px_rgba(42,34,31,0.15)]">
          {verifying ? (
            <>
              <div className="w-16 h-16 mx-auto mb-6 rounded-2xl bg-espresso-50 border border-espresso-100 flex items-center justify-center">
                <Loader2 className="w-8 h-8 text-primary-500 animate-spin" />
              </div>
              <h1 className="text-2xl font-display font-bold text-espresso-950">
                Confirming your payment…
              </h1>
              <p className="text-espresso-500 mt-3 leading-relaxed text-sm">
                This usually takes a few seconds. Please don&apos;t close this page.
              </p>
            </>
          ) : ok ? (
            <>
              <div className="w-16 h-16 mx-auto mb-6 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-center">
                <CheckCircle2 className="w-8 h-8 text-emerald-600" />
              </div>
              <h1 className="text-2xl font-display font-bold text-espresso-950">
                Payment successful
              </h1>
              <p className="text-espresso-500 mt-3 leading-relaxed">
                Payment received. Check your bookings for the salon’s appointment confirmation.
              </p>

              {(bookingId || amount) && (
                <div className="mt-8 p-5 bg-espresso-50 rounded-2xl border border-espresso-100 text-left text-sm">
                  {bookingId && (
                    <div className="flex items-center justify-between py-1">
                      <span className="text-espresso-500 font-medium">Booking</span>
                      <span className="font-bold text-espresso-950">
                        #{bookingId}
                      </span>
                    </div>
                  )}
                  {bookingId && amount && (
                    <div className="my-2 border-t border-espresso-100" />
                  )}
                  {amount && (
                    <div className="flex items-center justify-between py-1">
                      <span className="text-espresso-500 font-medium">Amount paid</span>
                      <span className="font-display font-bold text-primary-600 text-base">
                        £{amount.toFixed(2)}
                      </span>
                    </div>
                  )}
                </div>
              )}

              <div className="mt-8 flex flex-col sm:flex-row gap-3">
                <Link
                  href="/salons"
                  className="flex-1 py-3 text-sm font-bold text-espresso-700 border border-espresso-200 rounded-xl hover:bg-espresso-50 transition-colors text-center"
                >
                  Browse more
                </Link>
                <Link
                  href="/"
                  className="flex-1 py-3 text-sm font-bold text-white bg-espresso-950 rounded-xl hover:bg-primary-500 hover:text-espresso-950 transition-all text-center"
                >
                  Back to home
                </Link>
              </div>
            </>
          ) : error ? (
            <>
              <div className="w-16 h-16 mx-auto mb-6 rounded-2xl bg-red-50 border border-red-200 flex items-center justify-center">
                <AlertCircle className="w-8 h-8 text-red-500" />
              </div>
              <h1 className="text-2xl font-display font-bold text-espresso-950">
                {login ? 'Sign in to check payment' : 'Payment status unavailable'}
              </h1>
              <p className="text-espresso-500 mt-3 leading-relaxed text-sm">
                {error}
              </p>
              <Link
                href={login ? '/login?redirect=' + encodeURIComponent(returnPath) + '&reason=book' : '/salons'}
                className="mt-8 inline-flex items-center gap-2 px-6 py-3 bg-espresso-950 text-white font-bold text-sm rounded-xl hover:bg-primary-500 hover:text-espresso-950 transition-colors"
              >
                <ArrowLeft className="w-4 h-4" />
                {login ? 'Sign in' : 'Back to salons'}
              </Link>
            </>
          ) : (
            <>
              <div className="w-16 h-16 mx-auto mb-6 rounded-2xl bg-amber-50 border border-amber-200 flex items-center justify-center">
                <Loader2 className="w-8 h-8 text-amber-600" />
              </div>
              <h1 className="text-2xl font-display font-bold text-espresso-950">
                Payment processing
              </h1>
              <p className="text-espresso-500 mt-3 leading-relaxed text-sm">
                Confirmation is still pending. Check your bookings before making another payment.
              </p>
              <Link
                href="/"
                className="mt-8 inline-flex items-center gap-2 px-6 py-3 bg-espresso-950 text-white font-bold text-sm rounded-xl hover:bg-primary-500 hover:text-espresso-950 transition-colors"
              >
                Back to home
              </Link>
            </>
          )}
        </div>
      </div>
    </main>
  );
}

export default function BookSuccessPage() {
  return (
    <>
      <Header />
      <Suspense
        fallback={
          <main className="min-h-screen bg-espresso-50 py-16 px-4">
            <div className="container-custom text-center py-24">
              <div className="h-10 w-10 animate-spin rounded-full border-[3px] border-espresso-200 border-t-primary-500 mx-auto" />
            </div>
          </main>
        }
      >
        <SuccessContent />
      </Suspense>
      <Footer />
    </>
  );
}