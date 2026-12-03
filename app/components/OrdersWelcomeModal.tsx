
"use client";

import { useRouter } from "next/navigation";
import {
  X,
  ArrowRight,
  UserRound,
  Package,
  ShoppingBag,
  Sparkles,
} from "lucide-react";

interface OrdersWelcomeModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function OrdersWelcomeModal({
  isOpen,
  onClose,
}: OrdersWelcomeModalProps) {
  const router = useRouter();

  if (!isOpen) return null;

  const loginUrl = "/login?returnUrl=%2Forders";
  const registerUrl = "/register?returnUrl=%2Forders";

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-[#211812]/70 p-4 backdrop-blur-md"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="orders-modal-title"
        className="relative w-full max-w-lg overflow-hidden rounded-[30px] bg-[#F8F6F2] shadow-[0_30px_100px_rgba(0,0,0,0.3)] animate-in fade-in zoom-in-95 duration-200"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close dialog"
          className="absolute right-5 top-5 z-10 rounded-full p-2 text-[#76685C] transition-colors hover:bg-[#EDE7DF]"
        >
          <X size={19} />
        </button>

        <div className="px-6 pb-8 pt-9 sm:px-9 sm:pt-10">
          {/* Logo */}
          <div className="mb-6 flex justify-center">
            <div className="relative h-20 w-40">
              <img
                src="/assets/Krownbraids Crowned Beauty Logo.png"
                alt="KrownBraids"
                className="h-full w-full object-contain mix-blend-multiply"
              />
            </div>
          </div>

          {/* Heading */}
          <div className="text-center">
            <div className="mb-3 flex items-center justify-center gap-2">
              <span className="h-px w-6 bg-[#A16D3C]" />
              <span className="text-[10px] font-bold uppercase tracking-[0.23em] text-[#A16D3C]">
                Welcome to KrownBraids
              </span>
              <span className="h-px w-6 bg-[#A16D3C]" />
            </div>

            <h2
              id="orders-modal-title"
              className="font-display text-2xl font-bold tracking-tight text-[#211812] sm:text-3xl"
            >
              What would you like to do?
            </h2>

            <p className="mx-auto mt-3 max-w-sm text-sm leading-7 text-[#88796D]">
              Choose how you&apos;d like to continue. Your beauty and shopping
              experience starts here.
            </p>
          </div>

          {/* Choices */}
          <div className="mt-8 space-y-3">

            {/* Existing customer */}
            <button
              type="button"
              onClick={() => router.push(loginUrl)}
              className="group flex w-full items-center gap-4 rounded-2xl bg-[#211812] p-4 text-left transition-all hover:-translate-y-0.5 hover:bg-[#35271E] sm:p-5"
            >
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white/10 text-[#D9B991]">
                <Package size={23} />
              </div>

              <div className="min-w-0 flex-1">
                <p className="font-display text-base font-semibold text-white">
                  View my orders
                </p>
                <p className="mt-1 text-xs leading-5 text-white/55">
                  Sign in to track purchases and manage your orders.
                </p>
              </div>

              <ArrowRight
                size={19}
                className="shrink-0 text-[#D9B991] transition-transform group-hover:translate-x-1"
              />
            </button>

            {/* New customer */}
            <button
              type="button"
              onClick={() => router.push(registerUrl)}
              className="group flex w-full items-center gap-4 rounded-2xl border border-[#E8DED1] bg-white p-4 text-left transition-all hover:-translate-y-0.5 hover:border-[#A16D3C] hover:shadow-lg hover:shadow-[#211812]/5 sm:p-5"
            >
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#F3EAE0] text-[#A16D3C]">
                <UserRound size={23} />
              </div>

              <div className="min-w-0 flex-1">
                <p className="font-display text-base font-semibold text-[#211812]">
                  Create an account
                </p>
                <p className="mt-1 text-xs leading-5 text-[#88796D]">
                  Join KrownBraids and enjoy a personalised experience.
                </p>
              </div>

              <ArrowRight
                size={19}
                className="shrink-0 text-[#A16D3C] transition-transform group-hover:translate-x-1"
              />
            </button>

            {/* Guest */}
            <button
              type="button"
              onClick={() => router.push("/marketplace")}
              className="group flex w-full items-center gap-4 rounded-2xl border border-transparent bg-[#EEE9E2] p-4 text-left transition-all hover:border-[#D9B991] hover:bg-[#E8DED1] sm:p-5"
            >
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white text-[#88796D]">
                <ShoppingBag size={23} />
              </div>

              <div className="min-w-0 flex-1">
                <p className="font-display text-base font-semibold text-[#211812]">
                  Continue shopping
                </p>
                <p className="mt-1 text-xs leading-5 text-[#88796D]">
                  Explore the marketplace without signing in.
                </p>
              </div>

              <ArrowRight
                size={19}
                className="shrink-0 text-[#88796D] transition-transform group-hover:translate-x-1"
              />
            </button>
          </div>

          <div className="mt-7 flex items-center justify-center gap-2 text-xs text-[#A09285]">
            <Sparkles size={13} className="text-[#A16D3C]" />
            Your KrownBraids experience, your way.
          </div>
        </div>

        <div className="h-1 w-full bg-gradient-to-r from-[#D9C1A5] via-[#A16D3C] to-[#D9C1A5]" />
      </div>
    </div>
  );
}
