
'use client';

import { useRouter } from 'next/navigation';
import Image from 'next/image';
import {
  X,
  CalendarDays,
  UserRound,
  ShoppingBag,
  ArrowRight,
  Sparkles,
  ShieldCheck,
} from 'lucide-react';

interface BookingsWelcomeModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function BookingsWelcomeModal({
  isOpen,
  onClose,
}: BookingsWelcomeModalProps) {
  const router = useRouter();

  if (!isOpen) return null;

  const navigateTo = (path: string) => {
    onClose();
    router.push(path);
  };

  return (
    <div
      className="fixed inset-0 z-[120] flex items-center justify-center overflow-y-auto bg-[#211812]/70 p-4 backdrop-blur-md"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative my-auto w-full max-w-md overflow-hidden rounded-[28px] border border-white/50 bg-[#FCFAF7] shadow-[0_35px_100px_-25px_rgba(0,0,0,0.5)]">

        <div className="h-1.5 bg-gradient-to-r from-[#8B5B35] via-[#D9B991] to-[#8B5B35]" />

        <button
          onClick={onClose}
          aria-label="Close"
          className="absolute right-5 top-5 z-20 flex h-9 w-9 items-center justify-center rounded-full border border-[#E9E0D5] bg-white text-[#66584C] transition hover:bg-[#F5EEE5]"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="px-6 pb-7 pt-9 sm:px-8">
          {/* Brand */}
          <div className="mb-7 flex justify-center">
            <Image
              src="/assets/Krownbraids Crowned Beauty Logo.png"
              alt="KrownBraids"
              width={175}
              height={65}
              className="h-auto w-[145px] object-contain"
              priority
            />
          </div>

          {/* Welcome */}
          <div className="text-center">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-[#E6D7C5] bg-[#F5EEE5]">
              <CalendarDays className="h-7 w-7 text-[#A16D3C]" />
            </div>

            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-[#E6D7C5] bg-[#F5EEE5] px-3 py-1.5">
              <Sparkles className="h-3 w-3 text-[#A16D3C]" />
              <span className="text-[9px] font-bold uppercase tracking-[0.17em] text-[#8A5A34]">
                Your beauty journey
              </span>
            </div>

            <h2 className="font-display text-2xl font-bold tracking-tight text-[#211812] sm:text-3xl">
              Your bookings await
            </h2>

            <p className="mx-auto mt-3 max-w-xs text-sm leading-6 text-[#84776B]">
              Sign in to manage your appointments, or create an account
              to keep all your beauty bookings in one place.
            </p>
          </div>

          {/* Actions */}
          <div className="mt-8 space-y-3">

            <button
              onClick={() =>
                navigateTo('/login?returnUrl=%2Fbookings')
              }
              className="group flex w-full items-center justify-between rounded-xl bg-[#211812] px-5 py-4 text-left text-white shadow-lg shadow-[#211812]/10 transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#8B5B35]"
            >
              <span className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10">
                  <CalendarDays className="h-5 w-5" />
                </span>
                <span>
                  <span className="block text-sm font-bold">
                    View my bookings
                  </span>
                  <span className="mt-1 block text-xs text-white/60">
                    Sign in to see your appointments
                  </span>
                </span>
              </span>
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </button>

            <button
              onClick={() =>
                navigateTo('/register?returnUrl=%2Fbookings')
              }
              className="group flex w-full items-center justify-between rounded-xl border border-[#E5D9CA] bg-white px-5 py-4 text-left transition-all duration-300 hover:-translate-y-0.5 hover:border-[#C6A47E] hover:bg-[#F9F5EF]"
            >
              <span className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F3EAE0]">
                  <UserRound className="h-5 w-5 text-[#98683F]" />
                </span>
                <span>
                  <span className="block text-sm font-bold text-[#211812]">
                    Create an account
                  </span>
                  <span className="mt-1 block text-xs text-[#96897D]">
                    Join KrownBraids today
                  </span>
                </span>
              </span>
              <ArrowRight className="h-4 w-4 text-[#A16D3C] transition-transform group-hover:translate-x-1" />
            </button>

            <button
              onClick={() => navigateTo('/salons')}
              className="flex w-full items-center justify-center gap-2 rounded-xl px-5 py-3.5 text-sm font-semibold text-[#75675B] transition hover:bg-[#F3EDE5] hover:text-[#211812]"
            >
              <ShoppingBag className="h-4 w-4" />
              Continue browsing
            </button>
          </div>

          {/* Trust message */}
          <div className="mt-6 flex items-center justify-center gap-2 border-t border-[#EDE5DB] pt-5">
            <ShieldCheck className="h-4 w-4 text-[#A16D3C]" />
            <p className="text-[10px] font-medium tracking-wide text-[#A09589]">
              Your beauty journey, all in one place
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
