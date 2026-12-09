
'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import {
  Heart,
  Trash2,
  ArrowLeft,
  BookOpen,
  Sparkles,
  CalendarDays,
  ImageOff,
  X,
  ArrowRight,
} from 'lucide-react';
import toast from 'react-hot-toast';

import Header from '../components/Header';
import Footer from '../components/Footer';
import AuthRequiredModal from '../components/AuthRequiredModal';

import {
  WishlistItem,
  getWishlist,
  removeFromWishlist,
  clearWishlist,
  subscribeWishlist,
} from '../../lib/wishlist';

export default function WishlistPage() {
  const router = useRouter();

  const [items, setItems] = useState<WishlistItem[]>([]);
  const [mounted, setMounted] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);

  useEffect(() => {
    let unsubscribe: (() => void) | undefined;
    const pending = window.requestAnimationFrame(() => {
      const token = localStorage.getItem('authToken');

      setIsAuthenticated(Boolean(token));
      setMounted(true);

      if (!token) {
        setAuthModalOpen(true);
        return;
      }

      const sync = () => setItems(getWishlist());
      sync();
      unsubscribe = subscribeWishlist(sync);
    });

    return () => {
      window.cancelAnimationFrame(pending);
      unsubscribe?.();
    };
  }, []);

  const handleRemove = (item: WishlistItem) => {
    removeFromWishlist(item.id);
    toast.success('Removed from your wishlist');
  };

  const handleClear = () => {
    if (!window.confirm('Are you sure you want to clear your entire wishlist?')) {
      return;
    }

    clearWishlist();
    toast.success('Your wishlist has been cleared');
  };

  const handleBook = (item: WishlistItem) => {
    if (!item.salonId) {
      toast.error('Salon information is unavailable');
      return;
    }

    const bookHref = `/book?salonId=${encodeURIComponent(
      String(item.salonId)
    )}&serviceId=${encodeURIComponent(String(item.id))}`;

    const token = localStorage.getItem('authToken');

    if (!token) {
      setAuthModalOpen(true);
      return;
    }

    router.push(bookHref);
  };

  if (!mounted) {
    return (
      <>
        <Header />
        <main className="flex min-h-[75vh] items-center justify-center bg-[#F8F6F2]">
          <div className="relative h-12 w-12">
            <div className="absolute inset-0 rounded-full border-[3px] border-[#E8DED1]" />
            <div className="absolute inset-0 animate-spin rounded-full border-[3px] border-transparent border-t-[#A16D3C]" />
          </div>
        </main>
        <Footer />
      </>
    );
  }

  return (
    <>
      <Header />

      <main className="relative min-h-screen overflow-hidden bg-[#F8F6F2] px-4 py-10 sm:px-6 lg:py-16">

        {/* Background decoration */}
        <div
          className="pointer-events-none absolute inset-0 overflow-hidden"
          aria-hidden="true"
        >
          <div className="absolute -top-48 left-1/2 h-[500px] w-[700px] -translate-x-1/2 rounded-full bg-[#D9B991]/15 blur-[120px]" />
          <div className="absolute right-[-180px] top-[500px] h-[400px] w-[400px] rounded-full bg-[#E8DED1]/40 blur-[100px]" />
        </div>

        <div className="relative mx-auto max-w-7xl">

          {/* Page heading */}
          <section className="mb-10 flex flex-col justify-between gap-6 border-b border-[#E8DED1] pb-9 sm:flex-row sm:items-end">
            <div>
              <Link
                href="/salons"
                className="mb-7 inline-flex items-center gap-2 text-sm font-medium text-[#88796D] transition-colors hover:text-[#211812]"
              >
                <ArrowLeft className="h-4 w-4" />
                Continue browsing
              </Link>

              <div className="mb-4 flex items-center gap-2">
                <span className="h-px w-7 bg-[#A16D3C]" />
                <span className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#A16D3C]">
                  Your personal collection
                </span>
              </div>

              <h1 className="font-display text-4xl font-semibold tracking-tight text-[#211812] sm:text-5xl">
                Your wishlist
                <span className="text-[#A16D3C]">.</span>
              </h1>

              <p className="mt-3 max-w-lg text-sm leading-7 text-[#88796D] sm:text-base">
                Keep the styles you love close. Your next favourite look
                could be just one booking away.
              </p>
            </div>

            {isAuthenticated && (
              <div className="flex items-center gap-3">
                <div className="flex h-12 min-w-12 items-center justify-center rounded-2xl border border-[#E8DED1] bg-white px-3">
                  <span className="font-display text-xl font-semibold text-[#211812]">
                    {items.length}
                  </span>
                </div>

                <div>
                  <p className="text-sm font-semibold text-[#211812]">
                    Saved {items.length === 1 ? 'item' : 'items'}
                  </p>
                  <p className="mt-0.5 text-xs text-[#9A8C80]">
                    Your beauty inspiration
                  </p>
                </div>

                {items.length > 0 && (
                  <button
                    type="button"
                    onClick={handleClear}
                    className="ml-2 inline-flex items-center gap-2 rounded-xl border border-[#E8DED1] bg-white px-4 py-3 text-xs font-semibold text-[#88796D] transition-all hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                  >
                    <Trash2 className="h-4 w-4" />
                    <span className="hidden sm:inline">Clear all</span>
                  </button>
                )}
              </div>
            )}
          </section>

          {/* Authenticated wishlist */}
          {isAuthenticated && (
            <>
              {items.length > 0 ? (
                <>
                  <div className="mb-7 flex items-center gap-2 text-xs text-[#88796D]">
                    <Heart className="h-4 w-4 fill-[#A16D3C] text-[#A16D3C]" />
                    Your saved services and styles are collected in one place.
                  </div>

                  <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                    {items.map((item) => (
                      <WishlistCard
                        key={`${item.type}-${item.id}`}
                        item={item}
                        onRemove={() => handleRemove(item)}
                        onBook={() => handleBook(item)}
                      />
                    ))}
                  </div>

                  <section className="mt-14 overflow-hidden rounded-[24px] bg-[#211812] px-7 py-9 sm:flex sm:items-center sm:justify-between sm:px-10">
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#D9B991]">
                        Still looking for inspiration?
                      </p>

                      <h2 className="mt-2 font-display text-2xl font-semibold text-white">
                        Discover your next look.
                      </h2>

                      <p className="mt-2 text-sm text-white/55">
                        Explore more salons, services and styles.
                      </p>
                    </div>

                    <Link
                      href="/salons"
                      className="mt-6 inline-flex items-center justify-center gap-3 rounded-xl bg-[#D9B991] px-6 py-3.5 text-sm font-semibold text-[#211812] transition-all hover:bg-white sm:mt-0"
                    >
                      Explore salons
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </section>
                </>
              ) : (
                <div className="overflow-hidden rounded-[28px] border border-[#E8DED1] bg-white shadow-[0_20px_70px_-35px_rgba(33,24,18,0.18)]">
                  <div className="relative px-6 py-20 text-center sm:px-12 sm:py-24">
                    <div className="pointer-events-none absolute left-1/2 top-0 h-64 w-64 -translate-x-1/2 rounded-full bg-[#D9B991]/15 blur-3xl" />

                    <div className="relative mx-auto mb-7 flex h-24 w-24 items-center justify-center rounded-[28px] border border-[#E8DED1] bg-[#F8F6F2]">
                      <Heart className="h-10 w-10 text-[#BDA58B]" />
                      <span className="absolute -right-2 -top-2 flex h-8 w-8 items-center justify-center rounded-full border-4 border-white bg-[#A16D3C] text-white">
                        <Sparkles className="h-3.5 w-3.5" />
                      </span>
                    </div>

                    <p className="mb-3 text-[10px] font-bold uppercase tracking-[0.25em] text-[#A16D3C]">
                      A little inspiration goes a long way
                    </p>

                    <h2 className="font-display text-2xl font-semibold text-[#211812] sm:text-3xl">
                      Your collection starts here.
                    </h2>

                    <p className="mx-auto mt-4 max-w-md text-sm leading-7 text-[#88796D]">
                      Found a hairstyle or salon service you love? Save it
                      to your wishlist and come back whenever you are ready.
                    </p>

                    <Link
                      href="/salons"
                      className="mt-9 inline-flex items-center gap-3 rounded-xl bg-[#211812] px-7 py-4 text-sm font-semibold text-white shadow-lg shadow-[#211812]/10 transition-all hover:-translate-y-0.5 hover:bg-[#A16D3C]"
                    >
                      Explore salons
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </main>

      {/* Show authentication popup immediately for guests */}
      <AuthRequiredModal
        isOpen={authModalOpen}
        onClose={() => {
          setAuthModalOpen(false);
          router.push('/');
        }}
        feature="your personal wishlist"
        description="Sign in or create your KrownBraids account to access your personal wishlist, save your favourite styles and services, and keep your beauty inspiration in one place."
        returnUrl="/wishlist"
      />

      <Footer />
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Wishlist card                                                       */
/* ------------------------------------------------------------------ */

function WishlistCard({
  item,
  onRemove,
  onBook,
}: {
  item: WishlistItem;
  onRemove: () => void;
  onBook: () => void;
}) {
  const [imageError, setImageError] = useState(false);

  const showImage = Boolean(item.image) && !imageError;

  const [referenceTime] = useState(Date.now);
  const savedAgo = (() => {
    const diffMs = Math.max(0, referenceTime - item.addedAt);
    const diffMin = Math.floor(diffMs / 60000);

    if (diffMin < 1) return 'Just saved';
    if (diffMin < 60) return `Saved ${diffMin}m ago`;

    const diffHours = Math.floor(diffMin / 60);

    if (diffHours < 24) return `Saved ${diffHours}h ago`;

    const diffDays = Math.floor(diffHours / 24);

    if (diffDays < 7) return `Saved ${diffDays}d ago`;

    return `Saved ${new Date(item.addedAt).toLocaleDateString('en-GB', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    })}`;
  })();

  return (
    <article className="group flex flex-col overflow-hidden rounded-[22px] border border-[#E8DED1] bg-white shadow-[0_8px_35px_-25px_rgba(33,24,18,0.22)] transition-all duration-300 hover:-translate-y-1 hover:border-[#D9B991] hover:shadow-[0_24px_50px_-25px_rgba(33,24,18,0.24)]">

      {/* Image */}
      <div className="relative aspect-[4/3] overflow-hidden bg-[#F0EBE5]">
        {showImage ? (
          <Image
            src={item.image!}
            alt={item.name}
            fill
            unoptimized
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            onError={() => setImageError(true)}
            className="object-cover transition-transform duration-700 group-hover:scale-105"
          />
        ) : (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 text-[#BDA58B]">
            <ImageOff className="h-9 w-9" />
            <span className="text-[10px] font-semibold uppercase tracking-[0.2em]">
              Image unavailable
            </span>
          </div>
        )}

        <div className="absolute inset-0 bg-gradient-to-t from-[#211812]/30 via-transparent to-[#211812]/5" />

        <span className="absolute left-4 top-4 rounded-full border border-white/20 bg-[#211812]/75 px-3 py-1.5 text-[9px] font-bold uppercase tracking-[0.18em] text-white backdrop-blur-md">
          {item.type === 'service' ? 'Salon service' : 'Saved style'}
        </span>

        <button
          type="button"
          onClick={onRemove}
          aria-label={`Remove ${item.name} from wishlist`}
          className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full border border-white/50 bg-white/90 text-[#211812] shadow-sm backdrop-blur-md transition-all hover:scale-105 hover:bg-red-50 hover:text-red-600"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="absolute bottom-4 left-4 flex items-center gap-2 text-white">
          <Heart className="h-3.5 w-3.5 fill-white" />
          <span className="text-[10px] font-semibold tracking-wide">
            In your collection
          </span>
        </div>
      </div>

      {/* Details */}
      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            {item.category && (
              <p className="mb-2 text-[9px] font-bold uppercase tracking-[0.2em] text-[#A16D3C]">
                {item.category}
              </p>
            )}

            <h3 className="truncate font-display text-lg font-semibold text-[#211812]">
              {item.name}
            </h3>
          </div>

          {item.price !== undefined && (
            <p className="shrink-0 font-display text-lg font-semibold text-[#211812]">
              £{item.price}
            </p>
          )}
        </div>

        {item.salonName && (
          <p className="mt-2 text-sm text-[#88796D]">
            At{' '}
            <span className="font-semibold text-[#514237]">
              {item.salonName}
            </span>
          </p>
        )}

        <div className="mt-5 flex items-center gap-2 text-[11px] text-[#9A8C80]">
          <CalendarDays className="h-3.5 w-3.5" />
          {savedAgo}
        </div>

        {/* Actions */}
        <div className="mt-auto flex items-center gap-2 border-t border-[#F0EBE5] pt-5">
          {item.type === 'service' && item.salonId ? (
            <button
              type="button"
              onClick={onBook}
              className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#211812] px-4 py-3 text-xs font-semibold text-white transition-all hover:bg-[#A16D3C]"
            >
              <BookOpen className="h-4 w-4" />
              Book appointment
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          ) : (
            <Link
              href="/salons"
              className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#211812] px-4 py-3 text-xs font-semibold text-white transition-all hover:bg-[#A16D3C]"
            >
              <Sparkles className="h-4 w-4" />
              Find a salon
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          )}

          <button
            type="button"
            onClick={onRemove}
            aria-label={`Delete ${item.name} from wishlist`}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#E8DED1] text-[#9A8C80] transition-all hover:border-red-200 hover:bg-red-50 hover:text-red-600"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </div>
    </article>
  );
}
