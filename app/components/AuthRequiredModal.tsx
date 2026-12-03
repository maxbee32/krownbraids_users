
"use client";

import { useRouter } from "next/navigation";
import { Camera, X, ArrowRight, UserRound } from "lucide-react";

interface AuthRequiredModalProps {
  isOpen: boolean;
  onClose: () => void;
  feature?: string;
  description?: string;
  returnUrl?: string;
}

export default function AuthRequiredModal({
  isOpen,
  onClose,
  feature = "this feature",
  description,
  returnUrl = "/",
}: AuthRequiredModalProps) {
  const router = useRouter();

  if (!isOpen) return null;

  const loginUrl = `/login?returnUrl=${encodeURIComponent(returnUrl)}`;
  const registerUrl = `/register?returnUrl=${encodeURIComponent(returnUrl)}`;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-[#211812]/65 backdrop-blur-sm p-4"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="auth-modal-title"
        className="relative w-full max-w-md overflow-hidden rounded-[28px] bg-[#F8F6F2] shadow-[0_30px_100px_rgba(0,0,0,0.25)] animate-in fade-in zoom-in-95 duration-200"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close dialog"
          className="absolute right-5 top-5 z-10 rounded-full p-2 text-[#76685C] transition-colors hover:bg-[#EDE7DF] hover:text-[#211812]"
        >
          <X size={19} />
        </button>

        <div className="px-7 pb-8 pt-10 sm:px-9">
          <div className="mb-7 flex justify-center">
  <div className="relative h-24 w-44">
    <img
      src="/assets/Krownbraids Crowned Beauty Logo.png"
      alt="KrownBraids"
      className="h-full w-full object-contain mix-blend-multiply"
    />
  </div>
</div>

          <div className="text-center">
            <p className="mb-3 text-[10px] font-bold uppercase tracking-[0.22em] text-[#A16D3C]">
              KrownBraids Membership
            </p>

            <h2
              id="auth-modal-title"
              className="font-display text-2xl font-bold tracking-tight text-[#211812] sm:text-3xl"
            >
              Your next look starts here.
            </h2>

            <p className="mx-auto mt-4 max-w-sm text-sm leading-7 text-[#76685C]">
              {description ||
                `Please sign in or create an account to access ${feature}. Your experience will continue right where you left off.`}
            </p>
          </div>

          <div className="mt-8 space-y-3">
            <button
              type="button"
              onClick={() => router.push(loginUrl)}
              className="group flex min-h-13 w-full items-center justify-center gap-2 rounded-xl bg-[#211812] px-6 py-4 text-sm font-semibold text-white transition-all hover:bg-[#A16D3C]"
            >
              Sign in to continue
              <ArrowRight
                size={17}
                className="transition-transform group-hover:translate-x-1"
              />
            </button>

            <button
              type="button"
              onClick={() => router.push(registerUrl)}
              className="flex min-h-13 w-full items-center justify-center gap-2 rounded-xl border border-[#D9D0C5] bg-transparent px-6 py-4 text-sm font-semibold text-[#211812] transition-all hover:border-[#A16D3C] hover:bg-[#F0EBE4]"
            >
              <UserRound size={17} />
              Create an account
            </button>
          </div>

          <p className="mt-6 text-center text-xs text-[#948679]">
            Your KrownBraids experience is just a step away.
          </p>
        </div>

        <div className="h-1 w-full bg-gradient-to-r from-[#D9C1A5] via-[#A16D3C] to-[#D9C1A5]" />
      </div>
    </div>
  );
}
