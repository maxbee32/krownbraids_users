
'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  MapPin,
  ArrowRight,
  ImageOff,
  Clock3,
  ChevronLeft,
  ChevronRight,
  Sparkles,
} from 'lucide-react';

import { resolveImageUrl } from '../../lib/imageUrl';

interface FeaturedService {
  id: string;
  name: string;
  amount: number;
  durationMinutes: number;
  serviceImages: string[];
  salonId: number;
  salonName: string;
  salonCity?: string;
}

export default function FeaturedServices() {
  const [services, setServices] = useState<FeaturedService[]>([]);
  const [loading, setLoading] = useState(true);
  const [imageErrors, setImageErrors] = useState<string[]>([]);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await fetch('/api/auth/featured-services', {
          cache: 'no-store',
        });

        if (!res.ok) return;

        const data = await res.json();
        setServices(data.services ?? []);
      } catch (err) {
        console.error('Failed to load featured services:', err);
      } finally {
        setLoading(false);
      }
    };

    load();
  }, []);

  const scroll = (direction: 'left' | 'right') => {
    if (!scrollRef.current) return;

    scrollRef.current.scrollBy({
      left: direction === 'left' ? -320 : 320,
      behavior: 'smooth',
    });
  };

  const formatPrice = (amount: number) =>
    new Intl.NumberFormat('en-GB', {
      style: 'currency',
      currency: 'GBP',
      maximumFractionDigits: 2,
    }).format(amount);

  if (loading || services.length === 0) return null;

  return (
    <section className="relative overflow-hidden border-b border-[#EDE5DC] bg-[#FAF8F5]">
      {/* Subtle background decoration */}
      <div className="pointer-events-none absolute -right-32 top-0 h-80 w-80 rounded-full bg-[#DCC4A8]/15 blur-3xl" />
      <div className="pointer-events-none absolute -left-32 bottom-0 h-72 w-72 rounded-full bg-[#E9DCD0]/30 blur-3xl" />

      <div className="container-custom relative mx-auto py-14 sm:py-20">
        {/* Section heading */}
        <div className="mb-9 flex items-end justify-between gap-5 sm:mb-11">
          <div className="max-w-xl">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#E4D3C0] bg-white/70 px-3.5 py-1.5">
              <Sparkles className="h-3.5 w-3.5 text-[#A17A55]" />
              <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#94704F]">
                The Krown edit
              </span>
            </div>

            <h2 className="font-display text-3xl font-bold tracking-tight text-[#241A15] sm:text-4xl lg:text-[44px]">
              Styles worth
              <span className="ml-2 font-normal italic text-[#A17A55]">
                falling for.
              </span>
            </h2>

            <p className="mt-3 max-w-md text-sm leading-7 text-[#827469] sm:text-base">
              Discover beautiful treatments and fresh inspiration from
              talented salons around the UK.
            </p>
          </div>

          <div className="hidden shrink-0 items-center gap-3 sm:flex">
            <button
              type="button"
              onClick={() => scroll('left')}
              aria-label="Scroll services left"
              className="flex h-11 w-11 items-center justify-center rounded-full border border-[#E5D9CC] bg-white text-[#715B48] transition-all hover:border-[#B99570] hover:bg-[#F5EFE7]"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>

            <button
              type="button"
              onClick={() => scroll('right')}
              aria-label="Scroll services right"
              className="flex h-11 w-11 items-center justify-center rounded-full border border-[#E5D9CC] bg-white text-[#715B48] transition-all hover:border-[#B99570] hover:bg-[#F5EFE7]"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Service cards */}
        <div
          ref={scrollRef}
          className="-mx-4 flex snap-x snap-mandatory gap-5 overflow-x-auto px-4 pb-5 scrollbar-hide sm:mx-0 sm:px-0"
        >
          {services.map((service, index) => {
            const imageSrc = resolveImageUrl(service.serviceImages?.[0]);
            const hasImageError = imageErrors.includes(service.id);

            return (
              <Link
                key={service.id}
                href={`/salons/${service.salonId}`}
                className="group w-[260px] shrink-0 snap-start sm:w-[280px] lg:w-[290px]"
              >
                <article className="overflow-hidden rounded-[22px] border border-[#EAE0D6] bg-white shadow-[0_8px_30px_-24px_rgba(45,30,20,0.3)] transition-all duration-500 group-hover:-translate-y-1.5 group-hover:border-[#CDB18F] group-hover:shadow-[0_25px_50px_-25px_rgba(45,30,20,0.3)]">
                  {/* Image */}
                  <div className="relative h-[320px] overflow-hidden bg-[#F1EAE2] sm:h-[350px]">
                    {imageSrc && !hasImageError ? (
                      <Image
                        src={imageSrc}
                        alt={service.name}
                        fill
                        className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                        sizes="(max-width: 640px) 260px, 290px"
                        unoptimized
                        onError={() =>
                          setImageErrors((prev) =>
                            prev.includes(service.id)
                              ? prev
                              : [...prev, service.id]
                          )
                        }
                      />
                    ) : (
                      <div className="flex h-full w-full flex-col items-center justify-center gap-3 text-[#A99784]">
                        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/70">
                          <ImageOff className="h-7 w-7" />
                        </div>
                        <span className="text-[10px] font-bold uppercase tracking-[0.18em]">
                          Image unavailable
                        </span>
                      </div>
                    )}

                    {/* Image overlay */}
                    <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-[#1E140F]/45 to-transparent" />

                    <div className="absolute left-4 top-4">
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-white/50 bg-white/90 px-3 py-1.5 text-[9px] font-bold uppercase tracking-[0.15em] text-[#77583C] shadow-sm backdrop-blur-md">
                        <Sparkles className="h-3 w-3" />
                        Featured
                      </span>
                    </div>

                    <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between gap-3">
                      <p className="truncate text-xs font-medium text-white/90">
                        {service.salonName}
                      </p>
                      <span className="shrink-0 rounded-full border border-white/30 bg-black/20 px-2.5 py-1 text-[10px] font-medium text-white backdrop-blur-md">
                        {index + 1 < 10 ? `0${index + 1}` : index + 1}
                      </span>
                    </div>
                  </div>

                  {/* Card content */}
                  <div className="p-5">
                    <h3 className="truncate font-display text-lg font-bold text-[#2A1E17] transition-colors group-hover:text-[#98734F]">
                      {service.name}
                    </h3>

                    <div className="mt-2 flex min-w-0 items-center gap-1.5 text-[#918174]">
                      <MapPin className="h-3.5 w-3.5 shrink-0 text-[#A17A55]" />
                      <p className="truncate text-xs">
                        {service.salonName}
                        {service.salonCity ? ` · ${service.salonCity}` : ''}
                      </p>
                    </div>

                    <div className="my-4 h-px bg-[#F0E9E1]" />

                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <p className="mb-1 text-[9px] font-bold uppercase tracking-[0.16em] text-[#A18F7E]">
                          Starting from
                        </p>
                        <p className="font-display text-xl font-bold text-[#8D6846]">
                          {formatPrice(service.amount)}
                        </p>
                      </div>

                      <div className="flex items-center gap-1.5 rounded-full bg-[#F7F3EE] px-3 py-2 text-[#796858]">
                        <Clock3 className="h-3.5 w-3.5" />
                        <span className="text-[11px] font-semibold">
                          {service.durationMinutes} min
                        </span>
                      </div>
                    </div>

                    <div className="mt-5 flex items-center justify-between border-t border-[#F0E9E1] pt-4">
                      <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#92704F]">
                        Explore service
                      </span>
                      <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#F5EFE7] text-[#98734F] transition-all duration-300 group-hover:bg-[#2B2019] group-hover:text-white">
                        <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                      </span>
                    </div>
                  </div>
                </article>
              </Link>
            );
          })}
        </div>

        {/* Bottom navigation */}
        <div className="mt-5 flex items-center justify-between border-t border-[#EAE1D8] pt-6 sm:mt-7">
          <p className="text-xs text-[#9A8B7D]">
            Discover your next favourite look.
          </p>

          <Link
            href="/salons"
            className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.13em] text-[#76583D] transition-colors hover:text-[#2B2019]"
          >
            Explore all salons
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}
