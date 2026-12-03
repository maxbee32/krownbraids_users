
'use client';

import Link from 'next/link';
import Image from 'next/image';
import { Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { ArrowLeft, ShieldCheck } from 'lucide-react';

import Header from '../components/Header';
import Footer from '../components/Footer';
import RegisterForm from '../components/RegisterForm';

const REASON_COPY: Record<string, string> = {
  book: 'Create an account to complete your booking.',
  wishlist: 'Create an account to save styles to your wishlist.',
  account: 'Create an account to get started.',
};

function RegisterPageContent() {
  const searchParams = useSearchParams();

  const redirectTo =
    searchParams.get('returnUrl') ||
    searchParams.get('redirect') ||
    '';

  const reason = searchParams.get('reason') || '';
  const reasonMessage = REASON_COPY[reason] || null;

  // Preserve the destination when moving between authentication pages.
  const loginParams = new URLSearchParams();

  if (redirectTo) {
    loginParams.set('returnUrl', redirectTo);
  }

  if (reason) {
    loginParams.set('reason', reason);
  }

  const loginHref = loginParams.size
    ? `/login?${loginParams.toString()}`
    : '/login';

  return (
    <main className="relative overflow-hidden bg-[#F8F6F2] px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">

        {/* Back to home */}
        <Link
          href="/"
          className="mb-7 inline-flex items-center gap-2 text-sm font-medium text-[#76685C] transition-colors hover:text-[#211812]"
        >
          <ArrowLeft size={17} />
          Back to home
        </Link>

        <div className="grid min-h-[760px] overflow-hidden rounded-[30px] border border-[#E9E1D7] bg-white shadow-[0_25px_80px_rgba(43,31,22,0.09)] lg:grid-cols-2">

          {/* Brand panel */}
          <section className="relative hidden min-h-[760px] flex-col justify-between overflow-hidden bg-[#211812] p-10 text-white lg:flex xl:p-14">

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
                <div className="relative h-16 w-44">
                  
                </div>
              </Link>
            </div>

            {/* Brand message */}
            <div className="relative z-10 my-16 max-w-lg">

              <div className="mb-6 inline-flex items-center rounded-full border border-[#D9B991]/30 bg-white/5 px-4 py-2 text-xs font-semibold tracking-[0.18em] text-[#E8CBA8]">
                JOIN THE KROWNBRAIDS COMMUNITY
              </div>

              <h1 className="font-display text-5xl font-semibold leading-[1.12] tracking-tight xl:text-6xl">
                Your beauty
                <span className="mt-2 block font-normal italic text-[#D9B991]">
                  deserves a crown.
                </span>
              </h1>

              <p className="mt-7 max-w-md text-base leading-8 text-white/65">
                Create your account and discover a better way to explore
                hairstyles, connect with beauty professionals and manage
                your appointments.
              </p>

              <div className="mt-10 space-y-5">

                <div className="flex items-center gap-4">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-[#D9B991]">
                    <span className="text-sm font-semibold">01</span>
                  </div>

                  <div>
                    <p className="text-sm font-semibold text-white">
                      Discover your next look
                    </p>
                    <p className="mt-1 text-xs text-white/50">
                      Explore hairstyles and inspiration.
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-[#D9B991]">
                    <span className="text-sm font-semibold">02</span>
                  </div>

                  <div>
                    <p className="text-sm font-semibold text-white">
                      Find your beauty professional
                    </p>
                    <p className="mt-1 text-xs text-white/50">
                      Connect with salons and stylists.
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-[#D9B991]">
                    <span className="text-sm font-semibold">03</span>
                  </div>

                  <div>
                    <p className="text-sm font-semibold text-white">
                      Manage your appointments
                    </p>
                    <p className="mt-1 text-xs text-white/50">
                      Keep your beauty journey organised.
                    </p>
                  </div>
                </div>

              </div>
            </div>

            {/* Footer */}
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

          {/* Registration panel */}
          <section className="flex items-center justify-center px-5 py-12 sm:px-10 lg:px-12 xl:px-14">
            <div className="w-full max-w-md">

              {/* Mobile branding */}
              <div className="mb-9 flex flex-col items-center text-center lg:hidden">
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
              <div className="mb-8">
                <p className="mb-3 text-xs font-bold uppercase tracking-[0.22em] text-[#A16D3C]">
                  Become a member
                </p>

                <h2 className="font-display text-3xl font-semibold tracking-tight text-[#211812] sm:text-4xl">
                  Create your account
                </h2>

                <p className="mt-3 text-sm leading-7 text-[#88796D]">
                  Join KrownBraids and start discovering your next look.
                </p>
              </div>

              {/* Contextual message */}
              {reasonMessage && (
                <div className="mb-6 rounded-2xl border border-[#E8D7C2] bg-[#FBF5ED] p-4">
                  <p className="text-sm font-semibold text-[#4A3424]">
                    {reasonMessage}
                  </p>

                  <p className="mt-1 text-xs leading-5 text-[#88796D]">
                    We&apos;ll bring you back after you verify your email.
                  </p>
                </div>
              )}

              {/* Registration form */}
              <Suspense
                fallback={
                  <div className="py-10 text-center text-sm text-[#88796D]">
                    Loading registration form...
                  </div>
                }
              >
                <RegisterForm />
              </Suspense>

              {/* Login link */}
              <div className="mt-8 border-t border-[#EEE8E0] pt-6 text-center">
                <p className="text-sm text-[#88796D]">
                  Already have an account?{' '}
                  <Link
                    href={loginHref}
                    className="font-semibold text-[#A16D3C] transition-colors hover:text-[#211812]"
                  >
                    Sign in
                  </Link>
                </p>
              </div>

              {/* Terms */}
              <p className="mt-7 text-center text-[11px] leading-6 text-[#A3978B]">
                By creating an account, you agree to our{' '}
                <Link
                  href="/terms"
                  className="font-semibold text-[#A16D3C] hover:text-[#211812]"
                >
                  Terms
                </Link>{' '}
                and{' '}
                <Link
                  href="/privacy"
                  className="font-semibold text-[#A16D3C] hover:text-[#211812]"
                >
                  Privacy Policy
                </Link>
                .
              </p>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}

export default function RegisterPage() {
  return (
    <>
      <Header />

      <Suspense
        fallback={
          <main className="flex min-h-[70vh] items-center justify-center bg-[#F8F6F2]">
            <div className="h-9 w-9 animate-spin rounded-full border-[3px] border-[#E8DED2] border-t-[#A16D3C]" />
          </main>
        }
      >
        <RegisterPageContent />
      </Suspense>

      <Footer />
    </>
  );
}
