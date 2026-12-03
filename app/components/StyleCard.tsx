
"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import {
  Heart,
  Clock3,
  Star,
  Sparkles,
  CalendarDays,
  Brain,
  ImageOff,
  ArrowUpRight,
  Bookmark,
} from "lucide-react";
import toast from "react-hot-toast";

import BookingModal from "./BookingModal";
import AITryOn from "./AITryOn";
import { Style } from "../types";
import { resolveImageUrl } from "../../lib/imageUrl";
import {
  isInWishlist,
  toggleWishlist,
  subscribeWishlist,
} from "../../lib/wishlist";

interface StyleCardProps {
  style: Style;
}

export default function StyleCard({ style }: StyleCardProps) {
  const [isLiked, setIsLiked] = useState(false);
  const [showBooking, setShowBooking] = useState(false);
  const [showAITryOn, setShowAITryOn] = useState(false);
  const [imageError, setImageError] = useState(false);

  const imageSrc = resolveImageUrl(style.image);

  useEffect(() => {
    const sync = () => setIsLiked(isInWishlist(String(style.id)));

    sync();

    return subscribeWishlist(sync);
  }, [style.id]);

  const handleLikeClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();

    const nowLiked = toggleWishlist({
      id: String(style.id),
      type: "style",
      name: style.name,
      image: imageSrc,
      price: style.price,
      category: style.category,
    });

    toast.success(
      nowLiked ? "Added to wishlist" : "Removed from wishlist"
    );
  };

  const getLengthLabel = (length: string) => {
    const labels: Record<string, string> = {
      Short: "Short length",
      Medium: "Medium length",
      Long: "Long length",
      "Extra Long": "Extra long",
    };

    return labels[length] || length;
  };

  return (
    <>
      <article className="group relative flex h-full flex-col overflow-hidden rounded-[1.75rem] border border-[#EAE2D8] bg-[#FCFAF7] transition-all duration-500 hover:-translate-y-2 hover:border-[#D9C5AD] hover:shadow-[0_28px_65px_-25px_rgba(46,31,20,0.22)]">
        {/* Image area */}
        <div className="relative h-[320px] overflow-hidden bg-[#F0E9E1] sm:h-[370px]">
          {!imageError && imageSrc ? (
            <Image
              src={imageSrc}
              alt={style.name}
              fill
              unoptimized
              priority={style.id <= 4}
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
              onError={() => setImageError(true)}
              className="object-cover transition-transform duration-1000 ease-out group-hover:scale-110"
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center gap-3 bg-gradient-to-br from-[#F4EDE4] to-[#E8DDD0] text-[#A18C77]">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-[#DCCBB8] bg-white/50">
                <ImageOff className="h-7 w-7" strokeWidth={1.5} />
              </div>
              <span className="text-[10px] font-semibold uppercase tracking-[0.2em]">
                Image unavailable
              </span>
            </div>
          )}

          {/* Image overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-[#211812]/65 via-transparent to-[#211812]/10 opacity-80 transition-opacity duration-500 group-hover:opacity-100" />

          {/* Top badges */}
          <div className="absolute left-4 top-4 flex flex-wrap gap-2">
            <span className="rounded-full border border-white/30 bg-[#FCFAF7]/90 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.12em] text-[#574536] shadow-sm backdrop-blur-md">
              {getLengthLabel(style.length)}
            </span>

            {style.isNew && (
              <span className="flex items-center gap-1.5 rounded-full bg-[#211812] px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.12em] text-[#E8CDAE] shadow-sm">
                <Sparkles className="h-3 w-3" />
                New
              </span>
            )}
          </div>

          {/* Wishlist */}
          <button
            type="button"
            onClick={handleLikeClick}
            aria-label={
              isLiked ? "Remove from wishlist" : "Add to wishlist"
            }
            aria-pressed={isLiked}
            className="absolute right-4 top-4 flex h-11 w-11 items-center justify-center rounded-full border border-white/50 bg-white/90 text-[#47382D] shadow-lg backdrop-blur-md transition-all duration-300 hover:scale-110 hover:bg-white active:scale-95"
          >
            <Heart
              className={`h-[19px] w-[19px] transition-all duration-300 ${
                isLiked
                  ? "fill-[#A66F55] text-[#A66F55]"
                  : "text-[#574536]"
              }`}
              strokeWidth={1.8}
            />
          </button>

          {/* Trending indicator */}
          {style.isTrending && (
            <div className="absolute right-4 top-[68px] flex items-center gap-1.5 rounded-full border border-white/20 bg-[#211812]/75 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.12em] text-[#F0D3AD] shadow-lg backdrop-blur-md">
              <Sparkles className="h-3 w-3" />
              Trending
            </div>
          )}

          {/* Bottom image details */}
          <div className="absolute bottom-0 left-0 right-0 flex items-end justify-between gap-3 p-5">
            <div>
              <p className="mb-1 text-[9px] font-semibold uppercase tracking-[0.25em] text-[#E5C9A8]">
                KrownBraids collection
              </p>
              <p className="text-sm font-medium text-white">
                {style.duration}
              </p>
            </div>

            <button
              type="button"
              onClick={() => setShowAITryOn(true)}
              className="group/try flex items-center gap-2 rounded-full border border-white/40 bg-white/95 px-4 py-2.5 text-xs font-semibold text-[#302219] shadow-lg backdrop-blur-md transition-all duration-300 hover:-translate-y-1 hover:bg-white"
            >
              <Brain className="h-4 w-4 text-[#A17A54]" />
              Try on
              <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover/try:translate-x-0.5 group-hover/try:-translate-y-0.5" />
            </button>
          </div>
        </div>

        {/* Card content */}
        <div className="flex flex-1 flex-col p-5 sm:p-6">
          {/* Category */}
          <div className="mb-3 flex items-center gap-2">
            <span className="h-px w-5 bg-[#B18B65]" />
            <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#A17A54]">
              {style.category}
            </span>
          </div>

          {/* Name and price */}
          <div className="mb-4 flex items-start justify-between gap-3">
            <div className="min-w-0">
              <h3 className="font-display text-xl font-semibold leading-tight tracking-tight text-[#211812] transition-colors duration-300 group-hover:text-[#926B48] sm:text-2xl">
                {style.name}
              </h3>

              <p className="mt-1.5 text-xs leading-5 text-[#918276]">
                A beautiful style from our curated collection.
              </p>
            </div>

            <div className="shrink-0 text-right">
              <p className="font-display text-2xl font-semibold tracking-tight text-[#211812]">
                £{Number(style.price).toFixed(2)}
              </p>
              <span className="text-[9px] font-medium uppercase tracking-[0.15em] text-[#A29486]">
                From
              </span>
            </div>
          </div>

          {/* Details */}
          <div className="mb-5 flex flex-wrap items-center gap-x-4 gap-y-2 border-y border-[#ECE4DA] py-3">
            <div className="flex items-center gap-1.5">
              <Star className="h-3.5 w-3.5 fill-[#C49B6C] text-[#C49B6C]" />
              <span className="text-xs font-semibold text-[#45362A]">
                {style.rating}
              </span>
              <span className="text-[10px] text-[#A29486]">
                ({style.reviews} reviews)
              </span>
            </div>

            <span className="h-3 w-px bg-[#E3D8CB]" />

            <div className="flex items-center gap-1.5 text-[#827568]">
              <Clock3 className="h-3.5 w-3.5" />
              <span className="text-xs">{style.duration}</span>
            </div>
          </div>

          {/* CTA */}
          <div className="mt-auto flex items-center gap-3">
            <button
              type="button"
              onClick={() => setShowBooking(true)}
              className="group/book flex min-h-[49px] flex-1 items-center justify-center gap-2 rounded-xl bg-[#211812] px-4 py-3 text-xs font-bold uppercase tracking-[0.12em] text-white transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#3B2A20] hover:shadow-lg hover:shadow-[#211812]/15 active:translate-y-0"
            >
              <CalendarDays className="h-4 w-4 text-[#D9B991]" />
              Book this style
              <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover/book:translate-x-0.5 group-hover/book:-translate-y-0.5" />
            </button>

            <div className="flex h-[49px] w-[49px] shrink-0 items-center justify-center rounded-xl border border-[#E8DED2] bg-white text-[#A17A54] transition-all duration-300 group-hover:border-[#D9B991] group-hover:bg-[#F5EFE7]">
              <Bookmark className="h-[17px] w-[17px]" strokeWidth={1.6} />
            </div>
          </div>

          {/* Small footer note */}
          <p className="mt-4 text-center text-[9px] font-medium uppercase tracking-[0.17em] text-[#B0A294]">
            Discover your next signature look
          </p>
        </div>
      </article>

      {/* Booking modal */}
      <BookingModal
        isOpen={showBooking}
        onClose={() => setShowBooking(false)}
        style={style}
      />

      {/* AI Try-On modal */}
      {showAITryOn && (
        <div
          className="fixed inset-0 z-[100] flex items-start justify-center overflow-y-auto bg-[#211812]/75 p-3 backdrop-blur-md sm:items-center sm:p-6"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setShowAITryOn(false);
            }
          }}
        >
          <div className="my-3 w-full max-w-5xl animate-in fade-in slide-in-from-bottom-4 duration-300 sm:my-6">
            <AITryOn
              selectedStyle={style}
              onClose={() => setShowAITryOn(false)}
            />
          </div>
        </div>
      )}
    </>
  );
}
