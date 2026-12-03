
"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  Sparkles,
  MapPin,
  Heart,
} from "lucide-react";

import { Logo } from "../components/ui/Logo";
import AuthRequiredModal from "./AuthRequiredModal";

interface FooterLink {
  label: string;
  href: string;
}

export default function Footer() {
  const year = new Date().getFullYear();
  const [isTryOnOpen, setIsTryOnOpen] = useState(false);

  const discoverLinks: FooterLink[] = [
    { label: "Browse salons", href: "/salons" },
    { label: "Shop marketplace", href: "/marketplace" },
    { label: "Explore hairstyles", href: "/try-on" },
    { label: "About KrownBraids", href: "/about" },
    { label: "Contact us", href: "/contact" },
  ];

  const accountLinks: FooterLink[] = [
    { label: "My bookings", href: "/bookings" },
    { label: "My orders", href: "/orders" },
    { label: "My wishlist", href: "/wishlist" },
    { label: "Account settings", href: "/account" },
    { label: "Sign in", href: "/login" },
  ];

  const supportLinks: FooterLink[] = [
    { label: "Help centre", href: "/contact" },
    { label: "FAQs", href: "/faq" },
    { label: "Booking support", href: "/contact" },
    { label: "Order support", href: "/contact" },
  ];

  const legalLinks: FooterLink[] = [
    { label: "Privacy policy", href: "/privacy" },
    { label: "Terms of service", href: "/terms" },
    { label: "Cookie policy", href: "/cookies" },
  ];

  return (
    <>
      <footer className="relative overflow-hidden bg-[#211812] text-white">
        {/* Decorative background */}
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none overflow-hidden"
        >
          <div className="absolute -top-48 -right-24 w-[500px] h-[500px] rounded-full bg-[#A16D3C]/10 blur-[130px]" />

          <div className="absolute -bottom-64 -left-32 w-[450px] h-[450px] rounded-full bg-[#8C603C]/10 blur-[120px]" />

          <div className="absolute inset-0 opacity-[0.025] bg-[radial-gradient(#ffffff_0.7px,transparent_0.7px)] [background-size:22px_22px]" />
        </div>

        {/* Gold accent */}
        <div className="relative h-px w-full bg-gradient-to-r from-transparent via-[#C9A477]/70 to-transparent" />

        <div className="relative max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12">
          <div className="pt-16 lg:pt-20 pb-14">
            {/* Brand and AI promotion */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 pb-16 border-b border-white/[0.09]">
              {/* Brand */}
              <div className="lg:col-span-5">
                <Logo className="mb-7" size="md" />

                <p className="max-w-md text-sm md:text-[15px] leading-7 text-[#B9AEA2]">
                  Your beauty journey, beautifully connected. Discover trusted
                  braiding salons, explore your next hairstyle with AI, and
                  shop premium beauty essentials — all in one place.
                </p>

                <div className="flex items-center gap-2.5 mt-7 text-xs text-[#A99B8D]">
                  <span className="w-8 h-8 rounded-full border border-white/10 bg-white/[0.04] flex items-center justify-center">
                    <MapPin className="w-3.5 h-3.5 text-[#D9B991]" />
                  </span>

                  <span>Made with care in the United Kingdom</span>
                </div>
              </div>

              {/* AI promotion */}
              <div className="lg:col-span-7">
                <div className="relative h-full min-h-[230px] overflow-hidden rounded-[26px] border border-[#D9B991]/20 bg-gradient-to-br from-[#3A2A20] via-[#302219] to-[#241912] p-7 md:p-9">
                  <div className="absolute -right-16 -top-20 w-64 h-64 rounded-full border border-[#D9B991]/10" />

                  <div className="absolute -right-6 -top-10 w-44 h-44 rounded-full border border-[#D9B991]/10" />

                  <div className="absolute right-10 bottom-[-80px] w-48 h-48 rounded-full bg-[#A16D3C]/20 blur-[65px]" />

                  <div className="relative z-10 max-w-lg">
                    <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-[#D9B991]/20 bg-[#D9B991]/10 text-[#D9B991] text-[10px] uppercase tracking-[0.18em] font-bold">
                      <Sparkles className="w-3.5 h-3.5" />
                      Beauty meets technology
                    </div>

                    <h3 className="font-display text-2xl md:text-3xl font-semibold text-white mt-5 leading-tight">
                      Your next look.
                      <br />
                      <span className="text-[#D9B991]">
                        Before the appointment.
                      </span>
                    </h3>

                    <p className="text-sm text-[#B9AEA2] leading-6 mt-3 max-w-md">
                      Explore new hairstyles and preview different looks with
                      our AI-powered hairstyle experience.
                    </p>

                    <button
                      type="button"
                      onClick={() => setIsTryOnOpen(true)}
                      className="group inline-flex items-center gap-3 mt-6 px-5 py-3 rounded-xl bg-[#D9B991] text-[#211812] text-xs font-bold hover:bg-[#E9D6BD] transition-all duration-300"
                    >
                      Try AI hairstyle preview

                      <ArrowUpRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </button>
                  </div>

                  <div className="hidden sm:flex absolute right-9 bottom-8 w-24 h-24 rounded-full border border-[#D9B991]/20 items-center justify-center">
                    <div className="w-16 h-16 rounded-full bg-[#D9B991]/10 flex items-center justify-center">
                      <Sparkles className="w-7 h-7 text-[#D9B991]" />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Navigation columns */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-x-8 gap-y-12 py-14">
              {/* Discover */}
              <div>
                <h4 className="text-[10px] uppercase tracking-[0.22em] font-bold text-[#D9B991] mb-7">
                  Discover
                </h4>

                <ul className="space-y-4">
                  {discoverLinks.map((link) => (
                    <li key={link.label}>
                      <Link
                        href={link.href}
                        className="group inline-flex items-center gap-1.5 text-[13px] text-[#B9AEA2] hover:text-white transition-colors"
                      >
                        {link.label}

                        <ArrowUpRight className="w-3 h-3 opacity-0 -translate-y-1 transition-all group-hover:opacity-100 group-hover:translate-y-0" />
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>

              {/* My account */}
              <div>
                <h4 className="text-[10px] uppercase tracking-[0.22em] font-bold text-[#D9B991] mb-7">
                  My account
                </h4>

                <ul className="space-y-4">
                  {accountLinks.map((link) => (
                    <li key={link.label}>
                      <Link
                        href={link.href}
                        className="group inline-flex items-center gap-1.5 text-[13px] text-[#B9AEA2] hover:text-white transition-colors"
                      >
                        {link.label}

                        <ArrowUpRight className="w-3 h-3 opacity-0 -translate-y-1 transition-all group-hover:opacity-100 group-hover:translate-y-0" />
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Customer care */}
              <div>
                <h4 className="text-[10px] uppercase tracking-[0.22em] font-bold text-[#D9B991] mb-7">
                  Customer care
                </h4>

                <ul className="space-y-4">
                  {supportLinks.map((link) => (
                    <li key={link.label}>
                      <Link
                        href={link.href}
                        className="group inline-flex items-center gap-1.5 text-[13px] text-[#B9AEA2] hover:text-white transition-colors"
                      >
                        {link.label}

                        <ArrowUpRight className="w-3 h-3 opacity-0 -translate-y-1 transition-all group-hover:opacity-100 group-hover:translate-y-0" />
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Brand statement */}
              <div>
                <h4 className="text-[10px] uppercase tracking-[0.22em] font-bold text-[#D9B991] mb-7">
                  The KrownBraids experience
                </h4>

                <p className="font-display text-lg text-white leading-relaxed">
                  Beauty is personal.
                  <br />
                  <span className="italic text-[#D9B991]">
                    Your experience should be too.
                  </span>
                </p>

                <div className="flex items-center gap-2 mt-5 text-xs text-[#A99B8D]">
                  <Heart className="w-3.5 h-3.5 text-[#D9B991]" />
                  <span>Made for every crown.</span>
                </div>
              </div>
            </div>

            {/* Bottom bar */}
            <div className="border-t border-white/[0.09] pt-7 flex flex-col lg:flex-row items-center justify-between gap-6">
              <p className="text-[11px] text-[#8F8378] text-center lg:text-left">
                © {year} KrownBraids. All rights reserved.
              </p>

              <div className="flex flex-wrap justify-center items-center gap-x-7 gap-y-3">
                {legalLinks.map((link) => (
                  <Link
                    key={link.label}
                    href={link.href}
                    className="text-[11px] text-[#A99B8D] hover:text-[#D9B991] transition-colors"
                  >
                    {link.label}
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      </footer>

      {/* Authentication popup for AI hairstyle preview */}
      <AuthRequiredModal
        isOpen={isTryOnOpen}
        onClose={() => setIsTryOnOpen(false)}
        feature="the AI hairstyle preview"
        description="Sign in or create your KrownBraids account to explore hairstyles and preview your next look with our AI-powered experience."
        returnUrl="/try-on"
      />
    </>
  );
}
