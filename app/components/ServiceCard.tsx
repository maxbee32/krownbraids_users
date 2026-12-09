
'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import {
  Clock3,
  ImageOff,
  Heart,
  ShieldCheck,
  ChevronLeft,
  ChevronRight,
  ArrowUpRight,
  Sparkles,
} from 'lucide-react';
import toast from 'react-hot-toast';

import { Service } from '../../lib/types';
import { resolveImageUrl } from '../../lib/imageUrl';
import {
  isInWishlist,
  toggleWishlist,
  subscribeWishlist,
} from '../../lib/wishlist';

interface ServiceCardProps {
  service: Service;
  salonId: number;
}

export default function ServiceCard({
  service,
  salonId,
}: ServiceCardProps) {
  const router = useRouter();

  const [liked, setLiked] = useState(false);
  const imageSet = service.serviceImages;
  const validImages = (imageSet || []).map(resolveImageUrl).filter(Boolean);
  const [imageSelection, setImageSelection] = useState({ images: imageSet, index: 0 });
  const activeImageIndex = imageSelection.images === imageSet ? imageSelection.index : 0;
  const setActiveImageIndex = (value: number | ((index: number) => number)) => {
    setImageSelection((previous) => ({
      images: imageSet,
      index: typeof value === "function" ? value(previous.images === imageSet ? previous.index : 0) : value,
    }));
  };

  const bookHref = `/book?salonId=${salonId}&serviceId=${service.id}`;

  // Synchronise wishlist state
  useEffect(() => {
    const sync = () => {
      setLiked(isInWishlist(String(service.id)));
    };

    sync();
    return subscribeWishlist(sync);
  }, [service.id]);

  const handleBookClick = (
    e: React.MouseEvent<HTMLAnchorElement>
  ) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) {
      return;
    }

    const token = localStorage.getItem('authToken');

    if (!token) {
      e.preventDefault();

      router.push(
        `/login?returnUrl=${encodeURIComponent(bookHref)}&reason=book`
      );
    }
  };

  const handleLikeClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();

    const nowLiked = toggleWishlist({
      id: String(service.id),
      type: 'service',
      name: service.name,
      image: validImages[0],
      price: service.amount,
      category: service.category,
      salonId,
    });

    toast.success(
      nowLiked ? 'Added to wishlist' : 'Removed from wishlist'
    );
  };

  const nextImage = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();

    if (validImages.length < 2) return;

    setActiveImageIndex((prev) => (prev + 1) % validImages.length);
  };

  const prevImage = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();

    if (validImages.length < 2) return;

    setActiveImageIndex(
      (prev) => (prev - 1 + validImages.length) % validImages.length
    );
  };

  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-[24px] border border-[#EAE2D8] bg-white shadow-[0_8px_30px_-18px_rgba(33,24,18,0.18)] transition-all duration-500 hover:-translate-y-1.5 hover:border-[#D5B895] hover:shadow-[0_25px_55px_-22px_rgba(33,24,18,0.24)]">

      {/* Image section */}
      <div className="relative aspect-[4/3] overflow-hidden bg-[#F3EEE8]">

        {validImages.length > 0 ? (
          <>
            {validImages.map((src, index) => (
              <Image
                key={`${src}-${index}`}
                src={src}
                alt={`${service.name} - Image ${index + 1}`}
                fill
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                unoptimized
                className={`object-cover transition-all duration-700 ease-out ${
                  index === activeImageIndex
                    ? 'z-10 scale-100 opacity-100 group-hover:scale-105'
                    : 'z-0 scale-105 opacity-0'
                }`}
              />
            ))}

            {/* Image navigation */}
            {validImages.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={prevImage}
                  aria-label="Previous service image"
                  className="absolute left-3 top-1/2 z-20 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-white/50 bg-white/85 text-[#211812] opacity-100 shadow-md backdrop-blur-md transition hover:bg-white sm:opacity-0 sm:group-hover:opacity-100"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>

                <button
                  type="button"
                  onClick={nextImage}
                  aria-label="Next service image"
                  className="absolute right-3 top-1/2 z-20 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-white/50 bg-white/85 text-[#211812] opacity-100 shadow-md backdrop-blur-md transition hover:bg-white sm:opacity-0 sm:group-hover:opacity-100"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>

                {/* Image indicators */}
                <div className="absolute bottom-4 left-1/2 z-20 flex -translate-x-1/2 items-center gap-1.5 rounded-full bg-[#211812]/35 px-2.5 py-2 backdrop-blur-md">
                  {validImages.map((_, index) => (
                    <button
                      key={index}
                      type="button"
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        setActiveImageIndex(index);
                      }}
                      aria-label={`Show image ${index + 1}`}
                      aria-current={
                        index === activeImageIndex ? 'true' : undefined
                      }
                      className={`h-1.5 rounded-full transition-all duration-300 ${
                        index === activeImageIndex
                          ? 'w-5 bg-white'
                          : 'w-1.5 bg-white/55 hover:bg-white/90'
                      }`}
                    />
                  ))}
                </div>
              </>
            )}
          </>
        ) : (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 text-[#B4A89C]">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-[#E5DCD1] bg-white/60">
              <ImageOff className="h-7 w-7" />
            </div>
            <span className="text-[10px] font-bold uppercase tracking-[0.16em]">
              Image unavailable
            </span>
          </div>
        )}

        {/* Image overlay */}
        <div className="pointer-events-none absolute inset-0 z-[11] bg-gradient-to-t from-[#211812]/35 via-transparent to-[#211812]/10 opacity-60" />

        {/* Duration */}
        <div className="absolute left-4 top-4 z-20 inline-flex items-center gap-2 rounded-full border border-white/25 bg-[#211812]/75 px-3 py-2 text-[11px] font-semibold text-white shadow-lg backdrop-blur-md">
          <Clock3 className="h-3.5 w-3.5 text-[#D9B991]" />
          {service.durationMinutes} min
        </div>

        {/* Wishlist */}
        <button
          type="button"
          onClick={handleLikeClick}
          aria-label={liked ? 'Remove from wishlist' : 'Add to wishlist'}
          aria-pressed={liked}
          className="absolute right-4 top-4 z-20 flex h-10 w-10 items-center justify-center rounded-full border border-white/60 bg-white/90 text-[#66584C] shadow-lg backdrop-blur-md transition-all duration-300 hover:scale-110 hover:bg-white active:scale-95"
        >
          <Heart
            className={`h-[18px] w-[18px] transition-colors ${
              liked
                ? 'fill-[#A16D3C] text-[#A16D3C]'
                : 'text-[#66584C]'
            }`}
          />
        </button>

        {/* Bottom image label */}
        <div className="absolute bottom-4 left-4 z-20 flex items-center gap-1.5 text-white">
          <Sparkles className="h-3.5 w-3.5 text-[#D9B991]" />
          <span className="text-[9px] font-bold uppercase tracking-[0.17em]">
            KrownBraids beauty
          </span>
        </div>
      </div>

      {/* Content */}
      <div className="flex flex-1 flex-col p-5 sm:p-6">

        {/* Category */}
        {service.category && (
          <div className="mb-3">
            <span className="inline-flex rounded-full border border-[#E8DCCB] bg-[#F7F2EB] px-3 py-1.5 text-[9px] font-bold uppercase tracking-[0.14em] text-[#93633E]">
              {service.category}
            </span>
          </div>
        )}

        {/* Service name and price */}
        <div className="flex items-start justify-between gap-3">
          <h3 className="min-w-0 flex-1 font-display text-lg font-bold leading-snug text-[#211812] transition-colors duration-300 group-hover:text-[#98683F] sm:text-xl">
            {service.name}
          </h3>

          <div className="shrink-0 text-right">
            <span className="block text-[9px] font-semibold uppercase tracking-[0.13em] text-[#A69A8E]">
              From
            </span>
            <span className="mt-0.5 block font-display text-xl font-bold text-[#8B5B35]">
              £{Number(service.amount).toFixed(2)}
            </span>
          </div>
        </div>

        {/* Description */}
        {service.description ? (
          <p className="mt-3 line-clamp-2 text-sm leading-6 text-[#81756A]">
            {service.description}
          </p>
        ) : (
          <p className="mt-3 text-sm leading-6 text-[#A69A8E]">
            Discover this beauty service at KrownBraids.
          </p>
        )}

        {/* Service policy */}
        {service.termsAndConditions && (
          <div className="mt-5 rounded-2xl border border-[#E9E0D5] bg-[#F9F6F1] p-4">
            <div className="mb-2 flex items-center gap-2">
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#EFE3D5]">
                <ShieldCheck className="h-3.5 w-3.5 text-[#95633C]" />
              </div>
              <span className="text-[10px] font-bold uppercase tracking-[0.13em] text-[#66584C]">
                Service policy
              </span>
            </div>

            <p className="line-clamp-3 text-xs leading-5 text-[#81756A]">
              {service.termsAndConditions}
            </p>
          </div>
        )}

        {/* Bottom divider */}
        <div className="mb-4 mt-auto pt-6">
          <div className="mb-4 h-px bg-gradient-to-r from-[#EAE2D8] via-[#EAE2D8] to-transparent" />

          <Link
            href={bookHref}
            onClick={handleBookClick}
            className="group/button flex w-full items-center justify-between rounded-xl bg-[#211812] px-5 py-3.5 text-sm font-bold text-white transition-all duration-300 hover:bg-[#8B5B35] hover:shadow-lg hover:shadow-[#8B5B35]/20"
          >
            <span>Book this service</span>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/10 transition-all group-hover/button:translate-x-0.5 group-hover/button:bg-white/20">
              <ArrowUpRight className="h-4 w-4" />
            </span>
          </Link>
        </div>
      </div>
    </article>
  );
}
