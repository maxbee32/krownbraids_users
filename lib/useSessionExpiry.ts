
"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter, usePathname } from "next/navigation";
import { getTokenExpiry } from "./jwt";

interface SessionState {
  expiresAt: number | null;
  msRemaining: number;
  showWarning: boolean;
  showAuthModal: boolean;
}

const WARNING_THRESHOLD_MS = 2 * 60 * 1000;

const PUBLIC_PAGES = [
  "/",
  "/login",
  "/register",
  "/marketplace",
  "/salons",
  "/forgot-password",
  "/wishlist",
  "/orders",
];

function isPublicPath(pathname: string | null): boolean {
  if (!pathname) return true;

  return PUBLIC_PAGES.some(
    (p) => pathname === p || pathname.startsWith(p + "/")
  );
}

export function useSessionExpiry() {
  const router = useRouter();
  const pathname = usePathname();

  const [state, setState] = useState<SessionState>({
    expiresAt: null,
    msRemaining: 0,
    showWarning: false,
    showAuthModal: false,
  });

  const refresh = useCallback(() => {
    const token =
      localStorage.getItem("authToken") ||
      localStorage.getItem("adminToken");

    if (!token) {
      setState((prev) => ({
        ...prev,
        expiresAt: null,
        msRemaining: 0,
        showWarning: false,
      }));
      return;
    }

    const expiry = getTokenExpiry(token);

    if (!expiry) return;

    const msRemaining = expiry - Date.now();

    setState((prev) => ({
      ...prev,
      expiresAt: expiry,
      msRemaining,
      showWarning:
        msRemaining <= WARNING_THRESHOLD_MS && msRemaining > 0,
    }));
  }, []);

  // Check the session whenever the route changes.
  useEffect(() => {
    const pending = window.requestAnimationFrame(() => {
      const token =
        localStorage.getItem("authToken") ||
        localStorage.getItem("adminToken");

      if (!token) {
        setState((prev) => ({
          ...prev,
          showAuthModal: !isPublicPath(pathname),
        }));
        return;
      }

      refresh();
    });
    return () => window.cancelAnimationFrame(pending);
  }, [pathname, refresh]);

  // Monitor session expiry.
  useEffect(() => {
    const interval = setInterval(() => {
      const token =
        localStorage.getItem("authToken") ||
        localStorage.getItem("adminToken");

      const publicNow = isPublicPath(pathname);

      if (!token) {
        setState((prev) => ({
          ...prev,
          expiresAt: null,
          msRemaining: 0,
          showWarning: false,
          showAuthModal: !publicNow,
        }));

        return;
      }

      const expiry = getTokenExpiry(token);

      if (!expiry) {
        if (!publicNow) {
          setState((prev) => ({
            ...prev,
            showAuthModal: true,
          }));
        }
        return;
      }

      const msRemaining = expiry - Date.now();

      if (msRemaining <= 0) {
        localStorage.removeItem("authToken");
        localStorage.removeItem("adminToken");
        localStorage.removeItem("adminData");

        setState((prev) => ({
          ...prev,
          expiresAt: null,
          msRemaining: 0,
          showWarning: false,
          showAuthModal: !publicNow,
        }));

        return;
      }

      setState((prev) => ({
        ...prev,
        expiresAt: expiry,
        msRemaining,
        showWarning:
          msRemaining <= WARNING_THRESHOLD_MS,
        showAuthModal: false,
      }));
    }, 1000);

    return () => clearInterval(interval);
  }, [pathname]);

  const closeAuthModal = useCallback(() => {
    setState((prev) => ({
      ...prev,
      showAuthModal: false,
    }));
  }, []);

  return {
    ...state,
    refresh,
    closeAuthModal,
  };
}
