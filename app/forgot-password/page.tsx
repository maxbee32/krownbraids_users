
'use client';

import { useState } from 'react';
import type { FormEvent } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  ArrowLeft,
  ArrowRight,
  Mail,
  LockKeyhole,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  Loader2,
  ShieldCheck,
} from 'lucide-react';
import toast from 'react-hot-toast';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');

    const normalizedEmail = email.trim().toLowerCase();

    if (!normalizedEmail) {
      setError('Email address is required.');
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(normalizedEmail)) {
      setError('Please enter a valid email address.');
      return;
    }

    setLoading(true);

    try {
      const response = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: normalizedEmail,
        }),
      });

      if (!response.ok) {
        const message = await response.text();

        throw new Error(
          message || 'Unable to process your request. Please try again.'
        );
      }

      setSubmitted(true);
      toast.success('Password reset request submitted.');
    } catch (err) {
      console.error('Forgot password error:', err);

      const message =
        err instanceof Error
          ? err.message
          : 'Something went wrong. Please try again.';

      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="relative overflow-hidden bg-[#F8F6F2] px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">

        {/* Back to login */}
        <Link
          href="/login"
          className="mb-7 inline-flex items-center gap-2 text-sm font-medium text-[#76685C] transition-colors hover:text-[#211812]"
        >
          <ArrowLeft size={17} />
          Back to login
        </Link>

        {/* Main authentication container */}
        <div className="grid min-h-[680px] overflow-hidden rounded-[30px] border border-[#E9E1D7] bg-white shadow-[0_25px_80px_rgba(43,31,22,0.09)] lg:grid-cols-2">

          {/* Left brand panel */}
          <section className="relative hidden min-h-[680px] flex-col justify-between overflow-hidden bg-[#211812] p-10 text-white lg:flex xl:p-14">

            {/* Decorative circles */}
            <div
              className="pointer-events-none absolute -right-32 -top-32 h-[480px] w-[480px] rounded-full border border-white/10"
              aria-hidden="true"
            />

            <div
              className="pointer-events-none absolute -right-16 -top-16 h-[350px] w-[350px] rounded-full border border-white/10"
              aria-hidden="true"
            />

            <div
              className="pointer-events-none absolute -bottom-40 -left-32 h-[480px] w-[480px] rounded-full bg-[#A16D3C]/20 blur-3xl"
              aria-hidden="true"
            />

            {/* Logo */}
            <div className="relative z-10">
              <Link href="/" className="inline-flex items-center">
                <div className="relative h-16 w-48">
                  <Image
                    src="/assets/Krownbraids%20Crowned%20Beauty%20Logo.png"
                    alt="KrownBraids"
                    fill
                    priority
                    sizes="192px"
                    className="object-contain object-left brightness-0 invert"
                  />
                </div>
              </Link>
            </div>

            {/* Brand message */}
            <div className="relative z-10 my-16 max-w-lg">

              <div className="mb-6 inline-flex items-center rounded-full border border-[#D9B991]/30 bg-white/5 px-4 py-2 text-xs font-semibold tracking-[0.18em] text-[#E8CBA8]">
                ACCOUNT RECOVERY
              </div>

              <h1 className="font-display text-5xl font-semibold leading-[1.12] tracking-tight xl:text-6xl">
                A fresh start
                <span className="mt-2 block font-normal italic text-[#D9B991]">
                  is just ahead.
                </span>
              </h1>

              <p className="mt-7 max-w-md text-base leading-8 text-white/65">
                Your beauty journey is waiting. Recover access to your
                KrownBraids account and reconnect with the styles,
                professionals and experiences you love.
              </p>

              <div className="mt-10 flex items-center gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[#D9B991]/20 bg-[#D9B991]/10">
                  <LockKeyhole className="h-5 w-5 text-[#D9B991]" />
                </div>

                <div>
                  <p className="text-sm font-semibold text-white">
                    Your account matters
                  </p>
                  <p className="mt-1 text-xs text-white/45">
                    A secure way to get back in.
                  </p>
                </div>
              </div>
            </div>

            {/* Brand footer */}
            <div className="relative z-10 flex items-center justify-between border-t border-white/10 pt-6">
              <p className="text-xs text-white/40">
                © {new Date().getFullYear()} KrownBraids
              </p>

              <div className="flex items-center gap-2 text-xs text-white/50">
                <ShieldCheck size={15} className="text-[#D9B991]" />
                Your account, your experience
              </div>
            </div>
          </section>

          {/* Right recovery panel */}
          <section className="flex items-center justify-center px-5 py-12 sm:px-10 lg:px-12 xl:px-16">
            <div className="w-full max-w-md">

              {/* Mobile branding */}
              <div className="mb-10 flex flex-col items-center text-center lg:hidden">
                <div className="relative mb-4 h-24 w-44">
                  <Image
                    src="/assets/Krownbraids%20Crowned%20Beauty%20Logo.png"
                    alt="KrownBraids"
                    fill
                    priority
                    sizes="176px"
                    className="object-contain mix-blend-multiply"
                  />
                </div>

                <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#A16D3C]">
                  Crowned in confidence
                </p>
              </div>

              {/* Heading */}
              <div className="mb-9">
                <div className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.22em] text-[#A16D3C]">
                  <Sparkles size={14} />
                  {submitted ? 'Almost there' : 'Account recovery'}
                </div>

                <h2 className="font-display text-3xl font-semibold tracking-tight text-[#211812] sm:text-4xl">
                  {submitted
                    ? 'Check your inbox'
                    : 'Forgot your password?'}
                </h2>

                <p className="mt-3 text-sm leading-7 text-[#88796D]">
                  {submitted
                    ? 'If an account exists for this email address, you will receive instructions to reset your password.'
                    : 'No worries. Enter the email address associated with your account and we will help you get back in.'}
                </p>
              </div>

              {/* Recovery form */}
              {!submitted ? (
                <>
                  <form onSubmit={handleSubmit} className="space-y-6">

                    {/* Email */}
                    <div>
                      <label
                        htmlFor="email"
                        className="mb-2 block text-[13px] font-semibold text-[#3C3027]"
                      >
                        Email address
                      </label>

                      <div className={`group relative ${
                        error
                          ? 'rounded-xl border border-red-300 bg-red-50/30'
                          : ''
                      }`}>
                        <Mail className="absolute left-4 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-[#A3978B] transition-colors group-focus-within:text-[#A16D3C]" />

                        <input
                          id="email"
                          name="email"
                          type="email"
                          autoComplete="email"
                          value={email}
                          onChange={(e) => {
                            setEmail(e.target.value);
                            if (error) setError('');
                          }}
                          placeholder="Enter your email address"
                          required
                          disabled={loading}
                          className="w-full rounded-xl border border-[#E8DED2] bg-[#FBFAF8] py-4 pl-12 pr-4 text-sm text-[#211812] placeholder:text-[#B2A69A] outline-none transition-all duration-200 focus:border-[#A16D3C] focus:bg-white focus:ring-4 focus:ring-[#A16D3C]/10 disabled:cursor-not-allowed disabled:opacity-60"
                        />
                      </div>
                    </div>

                    {/* Error */}
                    {error && (
                      <div
                        role="alert"
                        className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4"
                      >
                        <AlertCircle
                          size={18}
                          className="mt-0.5 shrink-0 text-red-500"
                        />

                        <div>
                          <p className="text-sm font-semibold text-red-800">
                            Unable to submit request
                          </p>

                          <p className="mt-1 text-xs leading-5 text-red-700">
                            {error}
                          </p>
                        </div>
                      </div>
                    )}

                    {/* Submit */}
                    <button
                      type="submit"
                      disabled={loading}
                      className="group flex w-full items-center justify-center gap-3 rounded-xl bg-[#211812] px-6 py-4 text-sm font-semibold text-white shadow-[0_10px_25px_rgba(33,24,18,0.13)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#A16D3C] hover:shadow-[0_14px_30px_rgba(161,109,60,0.2)] active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {loading ? (
                        <>
                          <Loader2 size={18} className="animate-spin" />
                          Sending instructions...
                        </>
                      ) : (
                        <>
                          Send reset instructions
                          <ArrowRight
                            size={18}
                            className="transition-transform duration-300 group-hover:translate-x-1"
                          />
                        </>
                      )}
                    </button>
                  </form>

                  {/* Security information */}
                  <div className="mt-8 border-t border-[#EEE8E0] pt-6">
                    <div className="flex items-start gap-3">
                      <ShieldCheck
                        size={19}
                        className="shrink-0 text-[#A16D3C]"
                      />

                      <p className="text-[11px] leading-5 text-[#95877B]">
                        Your account security matters. Reset instructions
                        should only be sent to the email address registered
                        with your KrownBraids account.
                      </p>
                    </div>
                  </div>
                </>
              ) : (
                /* Success state */
                <div className="rounded-2xl border border-[#EEE8E0] bg-[#FCFAF8] p-6 sm:p-7">

                  <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-emerald-100 bg-emerald-50">
                    <CheckCircle2 className="h-8 w-8 text-emerald-600" />
                  </div>

                  <h3 className="mt-6 font-display text-2xl font-semibold text-[#211812]">
                    Request received
                  </h3>

                  <p className="mt-3 text-sm leading-7 text-[#88796D]">
                    If an account exists for{' '}
                    <span className="font-semibold text-[#3C3027]">
                      {email.trim()}
                    </span>
                    , password reset instructions will arrive shortly.
                  </p>

                  <div className="mt-6 rounded-xl border border-[#E8D7C2] bg-[#FBF5ED] p-4">
                    <p className="text-xs font-semibold text-[#4A3424]">
                      What happens next?
                    </p>

                    <p className="mt-2 text-xs leading-6 text-[#88796D]">
                      Check your inbox and spam folder. If you receive
                      a reset email, follow its instructions to create
                      a new password.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setSubmitted(false);
                      setError('');
                    }}
                    className="mt-6 text-xs font-semibold text-[#A16D3C] transition-colors hover:text-[#211812]"
                  >
                    Try another email address
                  </button>
                </div>
              )}

              {/* Bottom navigation */}
              <div className="mt-8 border-t border-[#EEE8E0] pt-6 text-center">
                <p className="text-sm text-[#88796D]">
                  <Link href="/reset-password" className="mr-3 underline">Enter your recovery code</Link>
                  Remember your password?{' '}
                  <Link
                    href="/login"
                    className="font-semibold text-[#A16D3C] transition-colors hover:text-[#211812]"
                  >
                    Sign in
                  </Link>
                </p>
              </div>

              <p className="mt-7 text-center text-[11px] leading-5 text-[#A3978B]">
                © {new Date().getFullYear()} KrownBraids. All rights reserved.
              </p>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}
