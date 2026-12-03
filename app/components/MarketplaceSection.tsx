
"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  Heart,
  Star,
  Sparkles,
  ShoppingBag,
  ChevronRight,
  ArrowUpRight,
  ArrowRight,
} from "lucide-react";
import toast from "react-hot-toast";

interface Product {
  id: string;
  name: string;
  category: string;
  price: number;
  description: string;
  image: string;
  rating: number | null;
  reviews: number | null;
  isNew: boolean;
  isTrending: boolean;
}

const proxyImageUrl = (url: string | null | undefined): string => {
  if (!url) return "/assets/img/placeholder.jpg";
  if (url.startsWith("blob:") || url.startsWith("data:")) return url;
  if (url.startsWith("/api/uploads/")) return url;
  if (url.startsWith("http://") || url.startsWith("https://")) return url;

  const prefixed = url.match(
    /(?:products|suppliers)\/([^/]+)\/([^/]+\.(?:jpe?g|png|webp|gif|avif|svg))$/i
  );

  if (prefixed) {
    const [, supplierId, filename] = prefixed;
    return `/api/uploads/${supplierId}/${filename}`;
  }

  const bare = url.match(
    /^\/([^/]+)\/([^/]+\.(?:jpe?g|png|webp|gif|avif|svg))$/i
  );

  if (bare) {
    const [, supplierId, filename] = bare;
    return `/api/uploads/${supplierId}/${filename}`;
  }

  return "/assets/img/placeholder.jpg";
};

function extractItems(payload: any): any[] {
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.data)) return payload.data;
  if (Array.isArray(payload?.data?.content)) return payload.data.content;
  if (Array.isArray(payload?.content)) return payload.content;
  if (Array.isArray(payload?.products)) return payload.products;
  return [];
}

function toNumberOrNull(val: unknown): number | null {
  if (val === null || val === undefined || val === "") return null;
  const n = typeof val === "number" ? val : Number(val);
  return Number.isFinite(n) ? n : null;
}

function normalizeProduct(raw: any): Product {
  return {
    id: String(raw.id ?? raw.productId ?? Math.random()),
    name: raw.name ?? raw.title ?? "Untitled",
    category: (raw.category ?? raw.categoryName ?? "").toString().trim(),
    price: Number(raw.price ?? raw.unitPrice ?? 0),
    description: raw.description ?? raw.shortDescription ?? "",
    image: proxyImageUrl(raw.imageUrl ?? raw.image),
    rating: toNumberOrNull(
      raw.rating ?? raw.averageRating ?? raw.avgRating
    ),
    reviews: toNumberOrNull(
      raw.reviewCount ?? raw.reviews ?? raw.totalReviews
    ),
    isNew: Boolean(raw.isNew ?? raw.newArrival ?? false),
    isTrending: Boolean(raw.isTrending ?? raw.featured ?? false),
  };
}

export default function MarketplaceSection() {
  const router = useRouter();

  const [items, setItems] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [likedItems, setLikedItems] = useState<Set<string>>(new Set());

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      try {
        const res = await fetch(
          "/api/auth/marketplace/products?size=4",
          { cache: "no-store" }
        );

        if (!res.ok) throw new Error("Failed to load products");

        const payload = await res.json();
        const rawItems = extractItems(payload);

        if (!cancelled) {
          setItems(rawItems.slice(0, 4).map(normalizeProduct));
        }
      } catch (err) {
        console.error("Failed to load marketplace items:", err);

        if (!cancelled) {
          toast.error("Could not load marketplace items.");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    load();

    return () => {
      cancelled = true;
    };
  }, []);

  const toggleLike = (id: string) => {
    setLikedItems((previous) => {
      const next = new Set(previous);

      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }

      return next;
    });
  };

  const goToMarketplace = () => {
    router.push("/marketplace");
  };

  return (
    <section className="relative overflow-hidden bg-[#F8F6F2] py-20 sm:py-24 lg:py-28">
      {/* Background decoration */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div className="absolute -top-40 -right-40 h-[500px] w-[500px] rounded-full bg-[#D9B991]/10 blur-[120px]" />

        <div className="absolute bottom-0 -left-40 h-[400px] w-[400px] rounded-full bg-[#A16D3C]/[0.06] blur-[110px]" />
      </div>

      <div className="container-custom relative z-10">
        {/* Section heading */}
        <div className="mb-12 flex flex-col gap-7 lg:mb-14 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#D9B991]/40 bg-[#D9B991]/10 px-4 py-2 text-[10px] font-bold uppercase tracking-[0.2em] text-[#91643B]">
              <ShoppingBag className="h-3.5 w-3.5" />
              The KrownBraids Collection
            </div>

            <h2 className="font-display text-3xl font-semibold leading-[1.15] tracking-tight text-[#211812] sm:text-4xl md:text-5xl">
              Beauty essentials,
              <br />
              <span className="italic font-medium text-[#A16D3C]">
                thoughtfully selected.
              </span>
            </h2>

            <p className="mt-5 max-w-xl text-sm leading-7 text-[#76685C] sm:text-base">
              Discover wigs, hair accessories and beauty essentials selected
              to complement every style, occasion and crown.
            </p>
          </div>

          <button
            type="button"
            onClick={goToMarketplace}
            className="group inline-flex w-fit items-center gap-3 rounded-xl border border-[#D9D0C5] bg-white px-5 py-3.5 text-sm font-semibold text-[#211812] shadow-sm transition-all duration-300 hover:border-[#A16D3C] hover:bg-[#211812] hover:text-white"
          >
            Explore marketplace

            <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </button>
        </div>

        {/* Product loading */}
        {loading ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {[1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className="overflow-hidden rounded-[24px] border border-[#E8E0D7] bg-white"
              >
                <div className="aspect-[4/4.5] animate-pulse bg-[#EDE7DF]" />

                <div className="space-y-3 p-5">
                  <div className="h-3 w-1/3 animate-pulse rounded bg-[#EDE7DF]" />
                  <div className="h-5 w-3/4 animate-pulse rounded bg-[#EDE7DF]" />
                  <div className="h-4 w-1/2 animate-pulse rounded bg-[#EDE7DF]" />
                  <div className="h-10 w-full animate-pulse rounded-xl bg-[#EDE7DF]" />
                </div>
              </div>
            ))}
          </div>
        ) : items.length === 0 ? (
          <div className="rounded-[28px] border border-[#E8E0D7] bg-white px-6 py-20 text-center">
            <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-[#F3EDE5]">
              <ShoppingBag className="h-7 w-7 text-[#A16D3C]" />
            </div>

            <h3 className="font-display text-xl font-semibold text-[#211812]">
              Something beautiful is coming.
            </h3>

            <p className="mt-2 text-sm text-[#76685C]">
              Our marketplace collection is being updated. Please check back
              soon.
            </p>
          </div>
        ) : (
          <>
            {/* Product grid */}
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4 lg:gap-5">
              {items.map((item, index) => (
                <article
                  key={item.id}
                  className="group relative flex flex-col overflow-hidden rounded-[24px] border border-[#E8E0D7] bg-white transition-all duration-500 hover:-translate-y-2 hover:border-[#D9B991] hover:shadow-[0_24px_55px_-25px_rgba(33,24,18,0.22)]"
                  style={{
                    animationDelay: `${index * 80}ms`,
                  }}
                >
                  {/* Product image */}
                  <div className="relative aspect-[4/4.5] overflow-hidden bg-[#F1ECE5]">
                    <Image
                      src={item.image}
                      alt={item.name}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                      className="object-cover transition-transform duration-700 ease-out group-hover:scale-110"
                      unoptimized
                    />

                    {/* Image overlay */}
                    <div className="absolute inset-0 bg-gradient-to-t from-[#211812]/25 via-transparent to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" />

                    {/* Product badges */}
                    <div className="absolute left-4 top-4 flex flex-wrap gap-2">
                      {item.isNew && (
                        <span className="rounded-full bg-[#211812] px-3 py-1.5 text-[9px] font-bold uppercase tracking-[0.15em] text-white shadow-md">
                          New arrival
                        </span>
                      )}

                      {item.isTrending && (
                        <span className="inline-flex items-center gap-1 rounded-full border border-white/70 bg-white/95 px-3 py-1.5 text-[9px] font-bold uppercase tracking-[0.12em] text-[#91643B] shadow-md backdrop-blur-sm">
                          <Sparkles className="h-3 w-3" />
                          Trending
                        </span>
                      )}
                    </div>

                    {/* Wishlist */}
                    <button
                      type="button"
                      onClick={() => toggleLike(item.id)}
                      aria-label={
                        likedItems.has(item.id)
                          ? "Remove from wishlist"
                          : "Add to wishlist"
                      }
                      aria-pressed={likedItems.has(item.id)}
                      className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full border border-white/70 bg-white/90 text-[#76685C] shadow-md backdrop-blur-md transition-all duration-300 hover:scale-110 hover:bg-white"
                    >
                      <Heart
                        className={`h-[17px] w-[17px] transition-colors ${
                          likedItems.has(item.id)
                            ? "fill-[#A16D3C] text-[#A16D3C]"
                            : "text-[#76685C]"
                        }`}
                      />
                    </button>

                    {/* Quick action on hover */}
                    <button
                      type="button"
                      onClick={goToMarketplace}
                      className="absolute bottom-4 left-4 right-4 flex translate-y-3 items-center justify-center gap-2 rounded-xl bg-white/95 px-4 py-3 text-xs font-bold text-[#211812] opacity-0 shadow-lg backdrop-blur-md transition-all duration-300 hover:bg-[#D9B991] group-hover:translate-y-0 group-hover:opacity-100"
                    >
                      Discover product
                      <ArrowUpRight className="h-4 w-4" />
                    </button>
                  </div>

                  {/* Product details */}
                  <div className="flex flex-1 flex-col p-5">
                    <div className="mb-3 flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        {item.category && (
                          <p className="mb-2 truncate text-[9px] font-bold uppercase tracking-[0.19em] text-[#A16D3C]">
                            {item.category}
                          </p>
                        )}

                        <h3 className="line-clamp-2 font-display text-base font-semibold leading-snug text-[#211812] transition-colors group-hover:text-[#A16D3C]">
                          {item.name}
                        </h3>
                      </div>

                      <p className="shrink-0 font-display text-lg font-bold text-[#211812]">
                        {new Intl.NumberFormat("en-GB", {
                          style: "currency",
                          currency: "GBP",
                        }).format(item.price)}
                      </p>
                    </div>

                    <p className="mb-4 line-clamp-2 min-h-[42px] text-xs leading-[1.8] text-[#76685C]">
                      {item.description || "Discover this beauty essential in our marketplace."}
                    </p>

                    {/* Ratings */}
                    <div className="mb-5 min-h-[18px]">
                      {(item.rating !== null || item.reviews !== null) && (
                        <div className="flex items-center gap-2 text-[11px] text-[#948679]">
                          {item.rating !== null && (
                            <span className="inline-flex items-center gap-1 font-semibold text-[#211812]">
                              <Star className="h-3.5 w-3.5 fill-[#B78A55] text-[#B78A55]" />
                              {item.rating.toFixed(1)}
                            </span>
                          )}

                          {item.rating !== null && item.reviews !== null && (
                            <span className="h-3 w-px bg-[#E8E0D7]" />
                          )}

                          {item.reviews !== null && (
                            <span>
                              {item.reviews}{" "}
                              {item.reviews === 1 ? "review" : "reviews"}
                            </span>
                          )}
                        </div>
                      )}
                    </div>

                    {/* CTA */}
                    <button
                      type="button"
                      onClick={goToMarketplace}
                      className="mt-auto flex w-full items-center justify-center gap-2 rounded-xl border border-[#E8E0D7] bg-[#F8F6F2] px-4 py-3 text-xs font-bold text-[#211812] transition-all duration-300 hover:border-[#211812] hover:bg-[#211812] hover:text-white"
                    >
                      <ShoppingBag className="h-4 w-4" />
                      View in marketplace
                      <ArrowRight className="ml-auto h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                    </button>
                  </div>
                </article>
              ))}
            </div>

            {/* Bottom marketplace banner */}
            <div className="mt-14 flex flex-col items-center justify-between gap-6 rounded-[26px] border border-[#D9B991]/30 bg-gradient-to-r from-[#F1E9DF] via-[#F8F6F2] to-[#EFE5D9] px-7 py-8 sm:flex-row sm:px-10">
              <div className="flex items-center gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#211812] text-[#D9B991]">
                  <Sparkles className="h-5 w-5" />
                </div>

                <div>
                  <h3 className="font-display text-lg font-semibold text-[#211812]">
                    Find something made for your crown.
                  </h3>

                  <p className="mt-1 text-xs leading-5 text-[#76685C]">
                    Explore our complete collection of beauty essentials.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={goToMarketplace}
                className="group inline-flex w-full shrink-0 items-center justify-center gap-3 rounded-xl bg-[#211812] px-6 py-3.5 text-xs font-bold text-white transition-all duration-300 hover:bg-[#A16D3C] sm:w-auto"
              >
                Shop all products

                <ChevronRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </button>
            </div>
          </>
        )}
      </div>
    </section>
  );
}
