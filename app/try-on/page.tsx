"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import AITryOn from "../components/AITryOn";

export default function TryOnPage() {
  return (
    <main className="min-h-screen bg-[#F8F6F2] px-4 py-8 sm:px-6 lg:px-10">
      <div className="mx-auto max-w-7xl">

        {/* Page navigation */}
        <div className="mb-8">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm font-medium text-[#76685C] transition-colors hover:text-[#B47B42]"
          >
            <ArrowLeft size={17} />
            Back to home
          </Link>
        </div>

        {/* Page heading */}
        <div className="mb-8 max-w-2xl">
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-[#B47B42]">
            KrownBraids AI Studio
          </p>

          <h1 className="font-display text-3xl font-bold tracking-tight text-[#211812] sm:text-4xl lg:text-5xl">
            Find your next look.
          </h1>

          <p className="mt-3 text-sm leading-7 text-[#76685C] sm:text-base">
            Upload your photo, select a hairstyle and preview how it looks
            before booking your appointment.
          </p>
        </div>

        {/* Existing Try-On functionality */}
        <AITryOn />
      </div>
    </main>
  );
}