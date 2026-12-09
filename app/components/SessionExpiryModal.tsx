
"use client";

import { useSessionExpiry } from "@/lib/useSessionExpiry";
import { useRouter } from "next/navigation";
import {
  Clock3,
  Loader2,
  ShieldCheck,
  Sparkles,
  LogOut,
  ArrowRight,
} from "lucide-react";
import { useState } from "react";

export default function SessionExpiryModal() {
  const { showWarning, msRemaining } = useSessionExpiry();
  const router = useRouter();
  const [isRefreshing, setIsRefreshing] = useState(false);

  if (!showWarning) return null;

  const secondsLeft = Math.max(0, Math.floor(msRemaining / 1000));
  const minutes = Math.floor(secondsLeft / 60);
  const seconds = secondsLeft % 60;

  const handleStayLoggedIn = async () => {
    if (isRefreshing) return;

    setIsRefreshing(true);

    try {
      const res = await fetch("/api/auth/refresh", { method: "POST" });

      if (res.ok) {
        const data = await res.json();

        const newToken = data.data?.token;
        if (typeof newToken === "string") {
          localStorage.setItem("authToken", newToken);
          localStorage.removeItem("adminToken");
          window.dispatchEvent(new Event("auth-change"));
        } else {
          router.push("/login");
        }
      } else {
        localStorage.removeItem("authToken");
        localStorage.removeItem("adminToken");
        router.push("/login");
      }
    } catch (error) {
      console.error("Session refresh failed:", error);
      router.push("/login");
    } finally {
      setIsRefreshing(false);
    }
  };

  const handleLogout = () => {
    void fetch("/api/auth/logout", {
      method: "POST", keepalive: true,
    }).catch(() => {});
    localStorage.removeItem("authToken");
    localStorage.removeItem("adminToken");
    localStorage.removeItem("adminData");
    router.push("/login");
  };

  const formattedSeconds = seconds.toString().padStart(2, "0");
  const progress = Math.min(100, Math.max(0, (secondsLeft / 300) * 100));

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-[#211812]/65 p-4 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-labelledby="session-expiry-title"
      aria-describedby="session-expiry-description"
    >
      <div className="relative w-full max-w-[440px] overflow-hidden rounded-[2rem] border border-[#E9DFD2] bg-[#FCFAF7] shadow-[0_30px_100px_rgba(25,18,12,0.28)] animate-in fade-in zoom-in-95 duration-300">
        {/* Decorative background */}
        <div className="pointer-events-none absolute -right-20 -top-24 h-64 w-64 rounded-full bg-[#D9B991]/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -left-20 h-56 w-56 rounded-full bg-[#E9DFD2]/60 blur-3xl" />

        <div className="relative p-7 sm:p-9">
          {/* Icon */}
          <div className="mb-7 flex justify-center">
            <div className="relative flex h-[76px] w-[76px] items-center justify-center rounded-[25px] border border-[#E8D8C4] bg-[#F3EADF]">
              <div className="absolute inset-2 rounded-[19px] border border-[#D9B991]/50" />
              <Clock3 className="h-8 w-8 text-[#986B43]" strokeWidth={1.7} />
              <span className="absolute -right-1 -top-1 flex h-7 w-7 items-center justify-center rounded-full border-[3px] border-[#FCFAF7] bg-[#211812]">
                <Sparkles className="h-3.5 w-3.5 text-[#E4C49D]" />
              </span>
            </div>
          </div>

          {/* Heading */}
          <div className="text-center">
            <p className="mb-3 text-[10px] font-bold uppercase tracking-[0.28em] text-[#A17A54]">
              A quick security check
            </p>

            <h2
              id="session-expiry-title"
              className="font-display text-3xl font-semibold tracking-tight text-[#211812] sm:text-[34px]"
            >
              Still with us?
            </h2>

            <p
              id="session-expiry-description"
              className="mx-auto mt-3 max-w-[310px] text-sm leading-6 text-[#82766C]"
            >
              Your session is about to expire. Stay logged in to continue
              managing your KrownBraids account.
            </p>
          </div>

          {/* Countdown */}
          <div className="my-8 rounded-2xl border border-[#EAE0D5] bg-white/80 px-5 py-6">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#A29486]">
                Time remaining
              </span>

              <span className="flex items-center gap-1.5 text-[10px] font-semibold text-[#A17A54]">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#B58A5D]" />
                Session expiring
              </span>
            </div>

            <div
              className="text-center font-mono text-5xl font-semibold tracking-[-0.06em] text-[#211812] tabular-nums"
              aria-live="off"
            >
              {minutes}:{formattedSeconds}
            </div>

            <div className="mt-5 h-1.5 overflow-hidden rounded-full bg-[#F0E9E1]">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#B58A5D] to-[#D9B991] transition-all duration-500"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>

          {/* Actions */}
          <div className="space-y-3">
            <button
              type="button"
              onClick={handleStayLoggedIn}
              disabled={isRefreshing}
              className="group flex w-full items-center justify-center gap-2.5 rounded-2xl bg-[#211812] px-5 py-4 text-sm font-semibold text-white shadow-lg shadow-[#211812]/10 transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#38291F] hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-70 disabled:hover:translate-y-0"
            >
              {isRefreshing ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Refreshing session...
                </>
              ) : (
                <>
                  <ShieldCheck className="h-4 w-4 text-[#D9B991]" />
                  Stay logged in
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleLogout}
              disabled={isRefreshing}
              className="flex w-full items-center justify-center gap-2 rounded-2xl border border-[#E8DED3] bg-transparent px-5 py-3.5 text-sm font-semibold text-[#75685D] transition-all duration-200 hover:border-[#D5C3AF] hover:bg-[#F4EEE7] hover:text-[#211812] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <LogOut className="h-4 w-4" />
              Log out now
            </button>
          </div>

          {/* Footer */}
          <div className="mt-7 flex items-center justify-center gap-2 border-t border-[#EDE5DC] pt-5">
            <ShieldCheck className="h-3.5 w-3.5 text-[#A17A54]" />
            <p className="text-[10px] font-medium tracking-wide text-[#A29486]">
              Your account security matters to us
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
