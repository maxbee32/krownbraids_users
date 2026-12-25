
"use client";

import { signedSalonPhoto, customerProfilePhoto } from "./customerSalonPhoto";
import { resolveImageUrl } from "../../lib/imageUrl";
import { useState as useStyleState, useEffect as useStyleEffect } from "react";
import { useEffect, useMemo, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  Camera,
  CheckCircle2,
  MapPin,
  Search,
  Scissors,
} from "lucide-react";

import { Salon } from "../../lib/types";
import SalonCard from "../components/SalonCard";
import MarketplaceSection from "../components/MarketplaceSection";
import AuthRequiredModal from "./AuthRequiredModal";

type HomePhotos = {
  profileImageUrl?: string;
  coverImageUrl?: string;
};

function usableHomePhoto(value: unknown) {
  if (typeof value !== "string" || !value.trim() || /^\/?salons\/\d+\/images\//.test(value.trim())) return undefined;
  return signedSalonPhoto(value) ?? (resolveImageUrl(value) ? value : undefined);
}

function readHomePhotos(payload: unknown, id: string): HomePhotos {
  if (!payload || typeof payload !== "object") return {};
  const root = payload as Record<string, unknown>;
  const data = root.data ?? root;
  if (!data || typeof data !== "object") return {};
  const record = data as Record<string, unknown>;
  const salon = (record.salon ?? record) as Record<string, unknown>;
  if (String(salon.id ?? salon.salonId) !== id) return {};
  return {
    coverImageUrl: usableHomePhoto(salon.coverImageUrl),
    profileImageUrl: usableHomePhoto(salon.profileImageUrl) ?? usableHomePhoto(salon.logoUrl),
  };
}

function HomeSalonCard({ salon }: { salon: Salon }) {
  const id = String(salon.id);
  const cover = usableHomePhoto(salon.coverImageUrl);
  const profile = usableHomePhoto(customerProfilePhoto(salon));
  const [photos, setPhotos] = useState<HomePhotos>({});

  useEffect(() => {
    if ((cover && profile) || !/^\d+$/.test(id)) return;
    const controller = new AbortController();
    async function loadPhotos() {
      try {
        const response = await fetch("/api/auth/salons/public/" + id, {
          cache: "no-store",
          signal: controller.signal,
        });
        if (!response.ok) return;
        const result = readHomePhotos(await response.json(), id);
        if (!controller.signal.aborted) setPhotos(result);
      } catch {
        // Keep the listing photos or initials when details are unavailable.
      }
    }
    void loadPhotos();
    return () => controller.abort();
  }, [id, cover, profile]);

  const displaySalon = {
    ...salon,
    coverImageUrl: cover ?? photos.coverImageUrl ?? salon.coverImageUrl,
    profileImageUrl: profile ?? photos.profileImageUrl ?? salon.logoUrl,
  };
  return <SalonCard salon={displaySalon} />;
}

const HAIRSTYLES = [
  {
    name: "Knotless Braids",
    category: "TIMELESS CLASSIC",
    image: "/assets/img/hero-2.jpg",
    description: "A beautifully versatile protective style.",
  },
  {
    name: "Boho Braids",
    category: "EFFORTLESS ELEGANCE",
    image: "/assets/img/hero-3.jpg",
    description: "Soft texture with a distinctive finish.",
  },
  {
    name: "Goddess Braids",
    category: "STATEMENT STYLE",
    image: "/assets/img/hero-4.jpg",
    description: "A sophisticated look with natural movement.",
  },
  {
    name: "Braided Looks",
    category: "YOUR NEXT INSPIRATION",
    image: "/assets/img/hero-1.jpg",
    description: "Explore styles that express your individuality.",
  },
];

const homepageStylePhotos: string[] = [
  "/assets/img/style-1.jpg",
  "/assets/img/style-10.jpg",
  "/assets/img/style-11.jpg",
  "/assets/img/style-12.jpg",
  "/assets/img/style-13.jpg",
  "/assets/img/style-14.jpg",
  "/assets/img/style-15.jpg",
  "/assets/img/style-16.jpg",
  "/assets/img/style-2.jpg",
  "/assets/img/style-3.jpg",
  "/assets/img/style-4.jpg",
  "/assets/img/style-5.jpg",
  "/assets/img/style-6.jpg",
  "/assets/img/style-7.jpg",
  "/assets/img/style-8.jpg",
  "/assets/img/style-9.jpg"
];

function useHomepageHairstyles() {
  const [cards, setCards] = useStyleState(HAIRSTYLES);
  useStyleEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      const pool = [...homepageStylePhotos];
      const next = HAIRSTYLES.map(card => {
        if (!pool.length) return card;
        const index = Math.floor(Math.random() * pool.length);
        const [image] = pool.splice(index, 1);
        return { ...card, image: image ?? card.image };
      });
      setCards(next);
    });
    return () => window.cancelAnimationFrame(frame);
  }, []);
  return cards;
}


export default function HomeContent() {
  const HAIRSTYLES = useHomepageHairstyles();
  const router = useRouter();

  const [salons, setSalons] = useState<Salon[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [showAuthModal, setShowAuthModal] = useState(false);

  // Centralised authentication check for AI Try-On.
  const handleTryOnClick = () => {
    const token = localStorage.getItem("authToken");

    if (token) {
      router.push("/try-on");
      return;
    }

    setShowAuthModal(true);
  };

  useEffect(() => {
    const controller = new AbortController();

    const fetchSalons = async () => {
      try {
        const response = await fetch("/api/auth/salons", {
          cache: "no-store",
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error("Unable to load salons");
        }

        const data = await response.json();

        const activeSalons = Array.isArray(data)
          ? data.filter((salon) => salon.status === "ACTIVE")
          : [];

        setSalons(activeSalons);
      } catch (error) {
        if (error instanceof Error && error.name !== "AbortError") {
          console.error("Error fetching salons:", error);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchSalons();

    return () => controller.abort();
  }, []);

  const filteredSalons = useMemo(() => {
    const term = searchTerm.toLowerCase().trim();

    if (!term) return salons;

    return salons.filter((salon) => {
      const searchableText = [
        salon.name,
        salon.city,
        salon.country,
        salon.postalCode,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      return searchableText.includes(term);
    });
  }, [salons, searchTerm]);

  const handleSalonSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const query = searchTerm.trim();

    router.push(
      query ? `/salons?q=${encodeURIComponent(query)}` : "/salons"
    );
  };

  return (
    <main className="overflow-hidden bg-[#F8F6F2] text-[#211812]">

      {/* HERO */}
      <section className="relative mx-auto max-w-[1600px] px-5 pb-16 pt-10 sm:px-8 lg:px-14 lg:pb-24 lg:pt-16">
        <div className="grid items-center gap-12 lg:grid-cols-[0.92fr_1.08fr] lg:gap-16">

          <div className="max-w-2xl">
            <div className="mb-7 flex items-center gap-3">
              <span className="h-px w-9 bg-[#B47B42]" />
              <span className="text-[10px] font-semibold tracking-[0.24em] text-[#A16D3C] sm:text-xs">
                YOUR BRAIDING DESTINATION
              </span>
            </div>

            <h1 className="text-[clamp(2.8rem,5.5vw,5.6rem)] font-semibold leading-[1.08] tracking-[-0.065em] text-[#211812]">
              Find your next
              <span className="block font-medium italic text-[#A16D3C]">
                signature look.
              </span>
            </h1>

            <p className="mt-7 max-w-lg text-base leading-8 text-[#756B62] sm:text-lg">
              Discover talented braiders, explore beautiful hairstyles and
              preview your next look before you book your appointment.
            </p>

            <div className="mt-9 flex flex-wrap gap-3">
              <Link
                href="/salons"
                className="group inline-flex min-h-13 items-center justify-center gap-3 rounded-xl bg-[#211812] px-7 py-4 text-sm font-semibold text-white transition-all duration-300 hover:bg-[#493323] hover:shadow-xl hover:shadow-[#211812]/10"
              >
                Find a salon
                <ArrowUpRight
                  size={17}
                  className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                />
              </Link>

              <button
                type="button"
                onClick={handleTryOnClick}
                className="inline-flex min-h-13 items-center justify-center gap-3 rounded-xl border border-[#D9D0C5] bg-transparent px-7 py-4 text-sm font-semibold text-[#211812] transition-all duration-300 hover:border-[#B47B42] hover:bg-[#F0EBE4]"
              >
                <Camera size={17} strokeWidth={1.8} />
                Try a hairstyle
              </button>
            </div>

            <div className="mt-12 grid max-w-lg grid-cols-3 gap-5 border-t border-[#E4DDD4] pt-7">
              <div>
                <div className="mb-2 flex items-center gap-2 text-[#A16D3C]">
                  <Search size={17} />
                  <span className="text-[10px] font-semibold tracking-wider">
                    DISCOVER
                  </span>
                </div>
                <p className="text-xs leading-5 text-[#756B62]">
                  Find talented braiders
                </p>
              </div>

              <div>
                <div className="mb-2 flex items-center gap-2 text-[#A16D3C]">
                  <Camera size={17} />
                  <span className="text-[10px] font-semibold tracking-wider">
                    VISUALISE
                  </span>
                </div>
                <p className="text-xs leading-5 text-[#756B62]">
                  Preview your style
                </p>
              </div>

              <div>
                <div className="mb-2 flex items-center gap-2 text-[#A16D3C]">
                  <CalendarDays size={17} />
                  <span className="text-[10px] font-semibold tracking-wider">
                    BOOK
                  </span>
                </div>
                <p className="text-xs leading-5 text-[#756B62]">
                  Arrange your visit
                </p>
              </div>
            </div>
          </div>

          <div className="relative">
            <div className="relative aspect-[4/4.3] overflow-hidden rounded-[28px] bg-[#E7DED3] sm:aspect-[5/4.5] lg:aspect-[1/1.02]">
              <Image
                src="/assets/img/hero-1.jpg"
                alt="Beautiful braided hairstyle inspiration"
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 55vw"
                className="object-cover transition-transform duration-1000 hover:scale-[1.035]"
              />

              <div className="absolute inset-0 bg-gradient-to-t from-black/25 via-transparent to-transparent" />

              <div className="absolute bottom-6 left-6 right-6 flex items-end justify-between text-white sm:bottom-8 sm:left-8 sm:right-8">
                <div>
                  <p className="text-[10px] font-semibold tracking-[0.2em] text-white/80">
                    EXPLORE YOUR STYLE
                  </p>
                  <p className="mt-2 text-xl font-medium sm:text-2xl">
                    Beauty, your way.
                  </p>
                </div>

                <div className="flex h-11 w-11 items-center justify-center rounded-full border border-white/50 bg-white/10 backdrop-blur-md">
                  <ArrowUpRight size={19} />
                </div>
              </div>
            </div>

            <div className="absolute -bottom-5 -left-3 -z-0 h-24 w-24 rounded-full border border-[#D8C7B3] sm:-left-6 sm:h-32 sm:w-32" />
          </div>
        </div>
      </section>

      {/* AI TRY-ON */}
      <section className="bg-[#211812] py-20 text-white sm:py-24 lg:py-28">
        <div className="mx-auto grid max-w-[1400px] items-center gap-14 px-5 sm:px-8 lg:grid-cols-2 lg:gap-20 lg:px-14">

          <div className="relative order-2 lg:order-1">
            <div className="relative aspect-[5/4] overflow-hidden rounded-[24px] bg-[#49382D]">
              <Image
                src="/assets/img/hero-3.jpg"
                alt="Braided hairstyle inspiration"
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />

              <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent" />

              <div className="absolute bottom-5 left-5 flex items-center gap-3 rounded-xl border border-white/20 bg-black/35 px-4 py-3 backdrop-blur-lg">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#D49A55] text-[#211812]">
                  <Camera size={18} />
                </div>

                <div>
                  <p className="text-xs font-semibold">
                    AI hairstyle preview
                  </p>
                  <p className="mt-1 text-[10px] text-white/65">
                    Explore your next look
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="order-1 max-w-xl lg:order-2">
            <div className="mb-7 flex items-center gap-3">
              <span className="h-px w-9 bg-[#D49A55]" />
              <span className="text-[10px] font-semibold tracking-[0.24em] text-[#D49A55] sm:text-xs">
                A NEW WAY TO EXPLORE
              </span>
            </div>

            <h2 className="text-4xl font-semibold leading-[1.15] tracking-[-0.05em] sm:text-5xl lg:text-6xl">
              See the style.
              <span className="mt-2 block font-medium italic text-[#D49A55]">
                Before the appointment.
              </span>
            </h2>

            <p className="mt-7 max-w-lg text-sm leading-8 text-white/65 sm:text-base">
              Not sure which hairstyle suits your vision? Explore our AI
              hairstyle preview experience and discover new looks before
              choosing your next style.
            </p>

            <div className="mt-8 space-y-4">
              {[
                "Explore different braided hairstyles",
                "Discover inspiration for your next appointment",
                "Make more confident style choices",
              ].map((item) => (
                <div key={item} className="flex items-center gap-3">
                  <CheckCircle2
                    size={18}
                    className="shrink-0 text-[#D49A55]"
                  />
                  <span className="text-sm text-white/80">{item}</span>
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={handleTryOnClick}
              className="group mt-10 inline-flex items-center gap-4 rounded-xl bg-[#D49A55] px-7 py-4 text-sm font-semibold text-[#211812] transition-all duration-300 hover:bg-[#E2AE70]"
            >
              Explore AI Try-On
              <ArrowRight
                size={17}
                className="transition-transform group-hover:translate-x-1"
              />
            </button>
          </div>
        </div>
      </section>

      {/* HAIRSTYLE INSPIRATION */}
      <section className="py-20 sm:py-24 lg:py-28">
        <div className="mx-auto max-w-[1400px] px-5 sm:px-8 lg:px-14">
          <div className="mb-12 flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
            <div>
              <div className="mb-5 flex items-center gap-3">
                <span className="h-px w-9 bg-[#B47B42]" />
                <span className="text-[10px] font-semibold tracking-[0.24em] text-[#A16D3C]">
                  STYLE INSPIRATION
                </span>
              </div>

              <h2 className="max-w-2xl text-3xl font-semibold tracking-[-0.05em] sm:text-5xl">
                A style for every expression.
              </h2>

              <p className="mt-4 max-w-lg text-sm leading-7 text-[#756B62]">
                Explore different looks and find inspiration for your next
                appointment.
              </p>
            </div>

            <Link
              href="/hairstyles"
              className="group inline-flex items-center gap-2 text-sm font-semibold text-[#A16D3C] transition-colors hover:text-[#211812]"
            >
              Explore hairstyles
              <ArrowUpRight
                size={17}
                className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
              />
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {HAIRSTYLES.map((style, index) => (
              <Link
                href="/hairstyles"
                key={style.name}
                className="group"
              >
                <div className="relative aspect-[3/4] overflow-hidden rounded-[20px] bg-[#E8DED2]">
                  <Image
                    src={style.image}
                    alt={style.name}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                    className="object-cover transition-transform duration-700 group-hover:scale-105"
                  />

                  <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/5 to-transparent opacity-90" />

                  <div className="absolute bottom-0 left-0 right-0 p-5 text-white sm:p-6">
                    <p className="mb-3 text-[9px] font-semibold tracking-[0.2em] text-[#E4B77F]">
                      {style.category}
                    </p>

                    <div className="flex items-end justify-between gap-3">
                      <div>
                        <h3 className="text-xl font-semibold tracking-tight">
                          {style.name}
                        </h3>

                        <p className="mt-2 text-xs leading-5 text-white/70">
                          {style.description}
                        </p>
                      </div>

                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/40 transition-all group-hover:border-[#D49A55] group-hover:bg-[#D49A55] group-hover:text-[#211812]">
                        <ArrowUpRight size={16} />
                      </div>
                    </div>
                  </div>

                  <span className="absolute right-5 top-5 text-xs font-medium text-white/80">
                    0{index + 1}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="border-y border-[#E7E0D7] bg-[#F1ECE5] py-20 sm:py-24">
        <div className="mx-auto max-w-[1400px] px-5 sm:px-8 lg:px-14">
          <div className="mx-auto mb-14 max-w-2xl text-center">
            <div className="mb-5 flex items-center justify-center gap-3">
              <span className="h-px w-8 bg-[#B47B42]" />
              <span className="text-[10px] font-semibold tracking-[0.24em] text-[#A16D3C]">
                SIMPLE BY DESIGN
              </span>
              <span className="h-px w-8 bg-[#B47B42]" />
            </div>

            <h2 className="text-3xl font-semibold tracking-[-0.05em] sm:text-5xl">
              Your next appointment, made easier.
            </h2>

            <p className="mt-5 text-sm leading-7 text-[#756B62]">
              Everything you need to discover, plan and book your next
              braiding experience in one place.
            </p>
          </div>

          <div className="grid gap-10 md:grid-cols-3 md:gap-8">
            {[
              {
                number: "01",
                icon: Search,
                title: "Discover",
                description:
                  "Explore salons and talented braiders offering styles and services that match your preferences.",
              },
              {
                number: "02",
                icon: Camera,
                title: "Visualise",
                description:
                  "Use the AI hairstyle preview experience to explore ideas and find your next look.",
              },
              {
                number: "03",
                icon: CalendarDays,
                title: "Book",
                description:
                  "Choose your preferred salon, browse available services and arrange your appointment.",
              },
            ].map((step) => {
              const Icon = step.icon;

              return (
                <div
                  key={step.number}
                  className="group border-t border-[#D8CEC1] pt-7 transition-colors duration-300 hover:border-[#B47B42]"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold tracking-widest text-[#A16D3C]">
                      {step.number}
                    </span>

                    <Icon
                      size={22}
                      strokeWidth={1.5}
                      className="text-[#A16D3C] transition-transform duration-300 group-hover:-translate-y-1"
                    />
                  </div>

                  <h3 className="mt-8 text-2xl font-semibold tracking-tight">
                    {step.title}
                  </h3>

                  <p className="mt-4 max-w-sm text-sm leading-7 text-[#756B62]">
                    {step.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* SALON DISCOVERY */}
      <section className="py-20 sm:py-24 lg:py-28">
        <div className="mx-auto max-w-[1400px] px-5 sm:px-8 lg:px-14">
          <div className="mb-10 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div>
              <div className="mb-5 flex items-center gap-3">
                <span className="h-px w-9 bg-[#B47B42]" />
                <span className="text-[10px] font-semibold tracking-[0.24em] text-[#A16D3C]">
                  FIND YOUR BRAIDER
                </span>
              </div>

              <h2 className="text-3xl font-semibold tracking-[-0.05em] sm:text-5xl">
                Discover salons near you.
              </h2>

              <p className="mt-4 text-sm leading-7 text-[#756B62]">
                Find your next favourite salon and explore the services
                available.
              </p>
            </div>

            <Link
              href="/salons"
              className="group inline-flex items-center gap-2 text-sm font-semibold text-[#A16D3C] transition-colors hover:text-[#211812]"
            >
              View all salons
              <ArrowUpRight
                size={17}
                className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
              />
            </Link>
          </div>

          <form
            onSubmit={handleSalonSearch}
            className="mb-12 flex flex-col gap-3 rounded-2xl border border-[#E4DDD4] bg-white p-3 shadow-sm sm:flex-row sm:items-center"
          >
            <div className="flex flex-1 items-center gap-3 px-3">
              <MapPin size={19} className="shrink-0 text-[#A16D3C]" />

              <input
                type="text"
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
                placeholder="Enter a city, location or postcode"
                className="h-12 w-full bg-transparent text-sm text-[#211812] outline-none placeholder:text-[#A49A90]"
              />
            </div>

            <button
              type="submit"
              className="flex h-12 items-center justify-center gap-2 rounded-xl bg-[#211812] px-7 text-sm font-semibold text-white transition-colors hover:bg-[#493323]"
            >
              <Search size={17} />
              Search salons
            </button>
          </form>

          {loading ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {[1, 2, 3].map((item) => (
                <div
                  key={item}
                  className="animate-pulse overflow-hidden rounded-2xl bg-white"
                >
                  <div className="aspect-[5/4] bg-[#EAE3DA]" />

                  <div className="space-y-3 p-5">
                    <div className="h-4 w-2/3 rounded bg-[#EAE3DA]" />
                    <div className="h-3 w-1/2 rounded bg-[#EAE3DA]" />
                    <div className="h-3 w-full rounded bg-[#EAE3DA]" />
                  </div>
                </div>
              ))}
            </div>
          ) : filteredSalons.length > 0 ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {filteredSalons.slice(0, 3).map((salon) => (
                <HomeSalonCard key={salon.id} salon={salon} />
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-[#D8CEC1] bg-white px-6 py-16 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#F1ECE5] text-[#A16D3C]">
                <Scissors size={23} />
              </div>

              <h3 className="mt-5 text-xl font-semibold">
                No salons found
              </h3>

              <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[#756B62]">
                We couldn&apos;t find any salons matching your search. Try another
                location or explore all available salons.
              </p>

              <Link
                href="/salons"
                className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#211812] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#493323]"
              >
                Explore salons
                <ArrowRight size={16} />
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* MARKETPLACE */}
      <section className="border-t border-[#E7E0D7]">
        <MarketplaceSection />
      </section>

      {/* FINAL CTA */}
      <section className="px-5 pb-20 pt-10 sm:px-8 sm:pb-28 lg:px-14">
        <div className="relative mx-auto max-w-[1400px] overflow-hidden rounded-[28px] bg-[#211812] px-6 py-16 text-center text-white sm:px-12 sm:py-24">
          <div className="pointer-events-none absolute -right-20 -top-32 h-80 w-80 rounded-full border border-white/10" />
          <div className="pointer-events-none absolute -bottom-40 -left-20 h-96 w-96 rounded-full border border-white/10" />

          <div className="relative mx-auto max-w-2xl">
            <div className="mb-6 flex items-center justify-center gap-3">
              <span className="h-px w-8 bg-[#D49A55]" />
              <span className="text-[10px] font-semibold tracking-[0.24em] text-[#D49A55]">
                YOUR NEXT CHAPTER STARTS HERE
              </span>
              <span className="h-px w-8 bg-[#D49A55]" />
            </div>

            <h2 className="text-4xl font-semibold leading-tight tracking-[-0.05em] sm:text-6xl">
              Your hair.
              <span className="block font-medium italic text-[#D49A55]">
                Your style. Your crown.
              </span>
            </h2>

            <p className="mx-auto mt-6 max-w-lg text-sm leading-7 text-white/60 sm:text-base">
              Discover your next look, connect with talented braiders and
              make your next appointment with KrownBraids.
            </p>

            <div className="mt-9 flex flex-wrap justify-center gap-3">
              <Link
                href="/salons"
                className="group inline-flex items-center gap-3 rounded-xl bg-[#D49A55] px-7 py-4 text-sm font-semibold text-[#211812] transition-all hover:bg-[#E2AE70]"
              >
                Explore salons
                <ArrowUpRight
                  size={17}
                  className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                />
              </Link>

              <button
                type="button"
                onClick={handleTryOnClick}
                className="inline-flex items-center gap-3 rounded-xl border border-white/25 px-7 py-4 text-sm font-semibold text-white transition-all hover:border-white/60 hover:bg-white/5"
              >
                <Camera size={17} />
                Try AI hairstyle
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* AUTHENTICATION REQUIRED MODAL */}
      <AuthRequiredModal
        isOpen={showAuthModal}
        onClose={() => setShowAuthModal(false)}
        feature="AI Hairstyle Try-On"
        description="Sign in to upload your photo, explore different hairstyles and preview your next look with KrownBraids."
        returnUrl="/try-on"
      />
    </main>
  );
}
