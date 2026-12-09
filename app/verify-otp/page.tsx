
'use client';

import {
  useState,
  useRef,
  useEffect,
  Suspense,
} from 'react';

import type {
  FormEvent,
  KeyboardEvent,
  ClipboardEvent,
} from 'react';

import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';

import {
  Loader2,
  AlertCircle,
  CheckCircle2,
  Mail,
  ShieldCheck,
  ArrowLeft,
  RefreshCw,
  Sparkles,
  LockKeyhole,
} from 'lucide-react';

import toast from 'react-hot-toast';

import Header from '../components/Header';
import Footer from '../components/Footer';

const OTP_LENGTH = 4;

function VerifyOtpForm() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const email = searchParams.get('email') ?? '';
  const redirectTo = searchParams.get('redirect') ?? '';
  const reason = searchParams.get('reason') ?? '';

  const [digits, setDigits] = useState<string[]>(
    Array(OTP_LENGTH).fill('')
  );

  const [submitting, setSubmitting] = useState(false);
  const [resending, setResending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const inputRefs = useRef<Array<HTMLInputElement | null>>([]);

  const otp = digits.join('');
  const isComplete = otp.length === OTP_LENGTH;

  const getToken = () => {
    if (typeof window === 'undefined') return null;
    return localStorage.getItem('authToken');
  };

  useEffect(() => {
    inputRefs.current[0]?.focus();
  }, []);

  const handleChange = (index: number, value: string) => {
    const cleaned = value.replace(/\D/g, '');

    if (!cleaned && value !== '') return;

    const next = [...digits];

    if (cleaned.length > 1) {
      const availableDigits = cleaned.slice(0, OTP_LENGTH - index);

      availableDigits.split('').forEach((digit, offset) => {
        next[index + offset] = digit;
      });

      setDigits(next);

      const nextIndex = Math.min(
        index + availableDigits.length,
        OTP_LENGTH - 1
      );

      inputRefs.current[nextIndex]?.focus();
      setError(null);
      return;
    }

    next[index] = cleaned;
    setDigits(next);
    setError(null);

    if (cleaned && index < OTP_LENGTH - 1) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (
    index: number,
    e: KeyboardEvent<HTMLInputElement>
  ) => {
    if (e.key === 'Backspace') {
      if (!digits[index] && index > 0) {
        e.preventDefault();

        const next = [...digits];
        next[index - 1] = '';

        setDigits(next);
        inputRefs.current[index - 1]?.focus();
      }

      return;
    }

    if (e.key === 'ArrowLeft' && index > 0) {
      e.preventDefault();
      inputRefs.current[index - 1]?.focus();
    }

    if (e.key === 'ArrowRight' && index < OTP_LENGTH - 1) {
      e.preventDefault();
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handlePaste = (
    index: number,
    e: ClipboardEvent<HTMLInputElement>
  ) => {
    e.preventDefault();

    const pasted = e.clipboardData
      .getData('text')
      .replace(/\D/g, '');

    if (!pasted) return;

    const next = [...digits];
    const availableDigits = pasted.slice(0, OTP_LENGTH - index);

    availableDigits.split('').forEach((digit, offset) => {
      next[index + offset] = digit;
    });

    setDigits(next);

    const nextIndex = Math.min(
      index + availableDigits.length,
      OTP_LENGTH - 1
    );

    inputRefs.current[nextIndex]?.focus();
    setError(null);
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const token = getToken();

    if (!token) {
      setError('Your session has expired. Please register again.');
      return;
    }

    if (!isComplete) {
      setError(`Please enter all ${OTP_LENGTH} digits.`);
      return;
    }

    setSubmitting(true);
    setError(null);

    try {
      const res = await fetch('/api/auth/verify-otp', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ otp }),
      });

      const contentType = res.headers.get('content-type') ?? '';

      if (!contentType.includes('application/json')) {
        const raw = await res.text();

        console.error(
          'Non-JSON response from verify-otp:',
          raw.slice(0, 200)
        );

        throw new Error(
          raw.includes('<!DOCTYPE')
            ? 'The verification service is unavailable right now. Please try again.'
            : `Unexpected response (${res.status}).`
        );
      }

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || 'Verification failed.');
      }

      setSuccess(true);
      toast.success('Your email has been verified!');

      const params = new URLSearchParams();

      if (redirectTo) params.set('redirect', redirectTo);
      if (reason) params.set('reason', reason);

      const loginUrl = params.toString()
        ? `/login?${params.toString()}`
        : '/login';

      window.setTimeout(() => {
        router.push(loginUrl);
      }, 1800);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Verification failed. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleResend = async () => {
    const token = getToken();

    if (!token) {
      setError('Your session has expired. Please register again.');
      return;
    }

    setResending(true);
    setError(null);

    try {
      const res = await fetch('/api/auth/resend-otp', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const contentType = res.headers.get('content-type') ?? '';

      if (!contentType.includes('application/json')) {
        const raw = await res.text();

        throw new Error(
          raw.includes('<!DOCTYPE')
            ? 'The verification service is unavailable right now. Please try again.'
            : `Unexpected response (${res.status}).`
        );
      }

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || 'Failed to resend code.');
      }

      setDigits(Array(OTP_LENGTH).fill(''));
      inputRefs.current[0]?.focus();

      toast.success('A new verification code has been sent.');
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Failed to resend verification code.'
      );
    } finally {
      setResending(false);
    }
  };

  /* ---------------- SUCCESS STATE ---------------- */

  if (success) {
    return (
      <div className="px-2 py-8 text-center sm:px-5 sm:py-12">
        <div className="relative mx-auto mb-7 flex h-24 w-24 items-center justify-center">
          <div className="absolute inset-0 animate-ping rounded-full bg-[#D6B58F]/20" />

          <div className="relative flex h-20 w-20 items-center justify-center rounded-[28px] border border-[#D8C2A7] bg-[#F5EFE7] text-[#98734F] shadow-lg shadow-[#D6B58F]/15">
            <CheckCircle2 className="h-10 w-10" strokeWidth={1.6} />
          </div>
        </div>

        <div className="mb-3 flex items-center justify-center gap-2 text-[#98734F]">
          <Sparkles className="h-4 w-4" />
          <span className="text-[10px] font-bold uppercase tracking-[0.2em]">
            Verification complete
          </span>
        </div>

        <h2 className="font-display text-3xl font-bold text-[#241A15]">
          You&apos;re all set!
        </h2>

        <p className="mx-auto mt-3 max-w-xs text-sm leading-7 text-[#887A70]">
          Your email address has been successfully verified.
          You can now continue to sign in to KrownBraids.
        </p>

        <div className="mt-8 flex items-center justify-center gap-2 text-xs font-semibold text-[#98734F]">
          <Loader2 className="h-4 w-4 animate-spin" />
          Taking you to sign in...
        </div>
      </div>
    );
  }

  /* ---------------- VERIFICATION FORM ---------------- */

  return (
    <form onSubmit={handleSubmit} className="space-y-7">

      {/* OTP INTRODUCTION */}
      <div className="text-center">
        <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-[22px] border border-[#E9DCCB] bg-[#F6F0E8] text-[#98734F]">
          <Mail className="h-7 w-7" strokeWidth={1.6} />
        </div>

        <h2 className="font-display text-xl font-bold text-[#241A15]">
          Enter your verification code
        </h2>

        <p className="mx-auto mt-2 max-w-xs text-xs leading-6 text-[#928275]">
          We&apos;ve sent a one-time code to your email.
          Enter the code below to verify your account.
        </p>

        {email && (
          <div className="mt-4 inline-flex max-w-full items-center gap-2 rounded-full border border-[#EAE0D6] bg-[#FCFAF7] px-4 py-2">
            <Mail className="h-3.5 w-3.5 shrink-0 text-[#A17A55]" />
            <span className="truncate text-xs font-semibold text-[#49382D]">
              {email}
            </span>
          </div>
        )}
      </div>

      {/* OTP INPUTS */}
      <div>
        <label className="mb-4 block text-center text-[10px] font-bold uppercase tracking-[0.18em] text-[#A18F7E]">
          Your 4-digit code
        </label>

        <div className="flex items-center justify-center gap-3 sm:gap-4">
          {digits.map((digit, index) => (
            <input
              key={index}
              ref={(el) => {
                inputRefs.current[index] = el;
              }}
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              maxLength={1}
              value={digit}
              onChange={(e) => handleChange(index, e.target.value)}
              onKeyDown={(e) => handleKeyDown(index, e)}
              onPaste={(e) => handlePaste(index, e)}
              onFocus={(e) => e.target.select()}
              disabled={submitting}
              autoComplete={index === 0 ? 'one-time-code' : 'off'}
              aria-label={`Digit ${index + 1} of ${OTP_LENGTH}`}
              className={`h-[66px] w-[58px] rounded-2xl border-2 text-center text-2xl font-bold text-[#241A15] outline-none transition-all duration-200 sm:h-[72px] sm:w-[66px] ${
                digit
                  ? 'border-[#B58D65] bg-[#FBF7F1] shadow-[0_4px_15px_-10px_rgba(161,122,85,0.5)]'
                  : 'border-[#E8DED3] bg-[#FCFAF7]'
              } focus:border-[#A17A55] focus:bg-white focus:ring-4 focus:ring-[#D6B58F]/20 disabled:opacity-60`}
            />
          ))}
        </div>

        <div className="mt-4 flex items-center justify-center gap-2">
          {digits.map((digit, index) => (
            <span
              key={index}
              className={`h-1 rounded-full transition-all duration-300 ${
                digit ? 'w-7 bg-[#A17A55]' : 'w-4 bg-[#E8DED3]'
              }`}
            />
          ))}
        </div>

        <p className="mt-3 text-center text-[10px] text-[#A18F7E]">
          You can paste your complete code into any box.
        </p>
      </div>

      {/* ERROR */}
      {error && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-2xl border border-red-100 bg-red-50 px-4 py-3.5"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-500" />

          <p className="text-xs font-medium leading-6 text-red-700">
            {error}
          </p>
        </div>
      )}

      {/* VERIFY BUTTON */}
      <button
        type="submit"
        disabled={submitting || !isComplete}
        className="group flex w-full items-center justify-center gap-2 rounded-xl bg-[#2B2019] px-6 py-4 text-xs font-bold uppercase tracking-[0.14em] text-white shadow-[0_10px_25px_-12px_rgba(43,32,25,0.55)] transition-all hover:-translate-y-0.5 hover:bg-[#493629] active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:translate-y-0"
      >
        {submitting ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Verifying your email...
          </>
        ) : (
          <>
            Verify email
            <CheckCircle2 className="h-4 w-4 transition-transform group-hover:scale-110" />
          </>
        )}
      </button>

      {/* RESEND */}
      <div className="border-t border-[#EEE7DF] pt-6 text-center">
        <p className="text-xs text-[#928275]">
          Didn&apos;t receive your code?
        </p>

        <button
          type="button"
          onClick={handleResend}
          disabled={resending || submitting}
          className="mt-3 inline-flex items-center gap-2 text-xs font-bold text-[#98734F] transition-colors hover:text-[#493629] disabled:cursor-not-allowed disabled:opacity-50"
        >
          {resending ? (
            <>
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
              Sending new code...
            </>
          ) : (
            <>
              <RefreshCw className="h-3.5 w-3.5" />
              Resend verification code
            </>
          )}
        </button>
      </div>

      {/* SECURITY NOTE */}
      <div className="flex items-center justify-center gap-2 rounded-xl bg-[#F8F4EF] px-4 py-3">
        <LockKeyhole className="h-3.5 w-3.5 shrink-0 text-[#A17A55]" />
        <p className="text-center text-[10px] leading-5 text-[#928275]">
          Your verification code is private. Never share it with anyone.
        </p>
      </div>
    </form>
  );
}

/* ------------------------------------------------------------------ */
/* PAGE CONTENT                                                        */
/* ------------------------------------------------------------------ */

function VerifyOtpPageContent() {
  const searchParams = useSearchParams();

  const redirectTo = searchParams.get('redirect') ?? '';
  const reason = searchParams.get('reason') ?? '';

  const registerParams = new URLSearchParams();

  if (redirectTo) registerParams.set('redirect', redirectTo);
  if (reason) registerParams.set('reason', reason);

  const registerHref = registerParams.toString()
    ? `/register?${registerParams.toString()}`
    : '/register';

  return (
    <main className="relative min-h-[75vh] overflow-hidden bg-[#FAF8F5] px-4 py-14 sm:py-20">

      {/* BACKGROUND DECORATION */}
      <div
        className="pointer-events-none absolute inset-0 overflow-hidden"
        aria-hidden="true"
      >
        <div className="absolute -left-40 top-20 h-96 w-96 rounded-full bg-[#D6B58F]/10 blur-[100px]" />
        <div className="absolute -right-40 bottom-0 h-96 w-96 rounded-full bg-[#A17A55]/10 blur-[100px]" />
        <div className="absolute left-1/2 top-0 h-[450px] w-[700px] -translate-x-1/2 rounded-full bg-gradient-to-b from-[#E8D7C4]/25 to-transparent blur-3xl" />
      </div>

      <div className="relative mx-auto max-w-[480px]">

        {/* PAGE HEADING */}
        <div className="mb-8 text-center">

          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-[#E8DCCF] bg-white/80 px-4 py-2 shadow-sm">
            <ShieldCheck className="h-3.5 w-3.5 text-[#A17A55]" />
            <span className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#80664D]">
              Secure account verification
            </span>
          </div>

          <h1 className="font-display text-3xl font-bold tracking-tight text-[#241A15] sm:text-4xl">
            Verify your email.
          </h1>

          <p className="mx-auto mt-3 max-w-sm text-sm leading-7 text-[#887A70]">
            One quick step to complete your KrownBraids registration
            and get started.
          </p>
        </div>

        {/* VERIFICATION CARD */}
        <div className="overflow-hidden rounded-[28px] border border-[#EAE0D6] bg-white shadow-[0_25px_80px_-35px_rgba(36,26,21,0.25)] sm:rounded-[32px]">

          {/* CARD TOP STRIP */}
          <div className="relative overflow-hidden bg-[#2B2019] px-7 py-6 sm:px-9">
            <div className="pointer-events-none absolute -right-8 -top-16 h-48 w-48 rounded-full border border-white/[0.08]" />
            <div className="pointer-events-none absolute -right-1 -top-9 h-32 w-32 rounded-full border border-white/[0.08]" />

            <div className="relative flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/10 bg-white/10 text-[#D6B58F]">
                <Sparkles className="h-5 w-5" />
              </div>

              <div>
                <p className="font-display text-lg font-bold text-white">
                  KrownBraids
                </p>
                <p className="mt-0.5 text-[9px] font-semibold uppercase tracking-[0.2em] text-white/45">
                  Crowned beauty
                </p>
              </div>
            </div>
          </div>

          {/* FORM */}
          <div className="px-6 py-8 sm:px-9 sm:py-10">
            <Suspense
              fallback={
                <div className="flex flex-col items-center py-16">
                  <Loader2 className="h-8 w-8 animate-spin text-[#A17A55]" />
                  <p className="mt-4 text-xs text-[#928275]">
                    Preparing verification...
                  </p>
                </div>
              }
            >
              <VerifyOtpForm />
            </Suspense>
          </div>
        </div>

        {/* BACK TO REGISTRATION */}
        <div className="mt-8 text-center">
          <Link
            href={registerHref}
            className="inline-flex items-center gap-2 text-xs font-semibold text-[#887A70] transition-colors hover:text-[#493629]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to registration
          </Link>
        </div>

        {/* FOOTNOTE */}
        <div className="mt-8 flex items-center justify-center gap-2 text-[10px] text-[#A18F7E]">
          <ShieldCheck className="h-3.5 w-3.5" />
          <span>Secure verification powered by KrownBraids</span>
        </div>
      </div>
    </main>
  );
}

/* ------------------------------------------------------------------ */
/* PAGE                                                                 */
/* ------------------------------------------------------------------ */

export default function VerifyOtpPage() {
  return (
    <>
      <Header />

      <Suspense
        fallback={
          <main className="flex min-h-[75vh] items-center justify-center bg-[#FAF8F5]">
            <div className="text-center">
              <Loader2 className="mx-auto h-9 w-9 animate-spin text-[#A17A55]" />
              <p className="mt-4 text-xs text-[#928275]">
                Loading verification...
              </p>
            </div>
          </main>
        }
      >
        <VerifyOtpPageContent />
      </Suspense>

      <Footer />
    </>
  );
}
