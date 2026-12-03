
'use client';

import { useState, useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import {
  ArrowRight,
  ArrowUpRight,
  Search,
  SlidersHorizontal,
  Sparkles,
  MapPin,
  X,
  Store,
  Heart,
  ChevronDown,
} from 'lucide-react';

import Header from '../components/Header';
import Footer from '../components/Footer';
import SalonCard from '../components/SalonCard';
import SearchBar from '../components/SearchBar';
import { Salon } from '../../lib/types';

const QUICK_FILTERS = [
  'Box braids',
  'Knotless',
  'Cornrows',
  'Twists',
  'Dreads',
];

export default function SalonsPage() {
  const router = useRouter();

  const [salons, setSalons] = useState<Salon[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    const load = async () => {
      try {
        const res = await fetch('/api/auth/salons', {
          cache: 'no-store',
        });

        if (!res.ok) {
          setSalons([]);
          return;
        }

        const data = await res.json();
        const list = Array.isArray(data) ? data : data.data ?? [];

        setSalons(
          list.filter((salon: Salon) => salon.status === 'ACTIVE')
        );
      } catch (err) {
        console.error('Failed to load salons:', err);
        setSalons([]);
      } finally {
        setLoading(false);
      }
    };

    load();
  }, []);

  const filteredSalons = useMemo(() => {
    const term = searchTerm.toLowerCase().trim();

    if (!term) return salons;

    return salons.filter((salon) => {
      return (
        salon.name?.toLowerCase().includes(term) ||
        salon.city?.toLowerCase().includes(term) ||
        salon.country?.toLowerCase().includes(term) ||
        salon.postalCode?.toLowerCase().includes(term)
      );
    });
  }, [salons, searchTerm]);

  const isFilterActive = (category: string) =>
    searchTerm.toLowerCase() === category.toLowerCase();

  return (
    <>
      <Header />

      <main className="min-h-screen bg-[#FAF8F5] text-[#241A15]">

        {/* HERO */}
        <section className="relative overflow-hidden bg-[#241A15]">
          {/* Decorative background */}
          <div className="pointer-events-none absolute inset-0 overflow-hidden">
            <div className="absolute -right-32 -top-40 h-[550px] w-[550px] rounded-full bg-[#A17A55]/15 blur-[100px]" />
            <div className="absolute -bottom-48 -left-24 h-[450px] w-[450px] rounded-full bg-[#D8BE9D]/10 blur-[100px]" />
            <div className="absolute inset-0 opacity-[0.045] [background-image:radial-gradient(#ffffff_0.7px,transparent_0.7px)] [background-size:18px_18px]" />
          </div>

          <div className="container-custom relative mx-auto px-4 pb-28 pt-16 sm:px-6 sm:pb-36 sm:pt-24 lg:pt-28">
            <div className="mx-auto max-w-3xl text-center">

              <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.07] px-4 py-2 backdrop-blur-sm">
                <Sparkles className="h-3.5 w-3.5 text-[#D6B58F]" />
                <span className="text-[10px] font-bold uppercase tracking-[0.23em] text-[#E5CEB3]">
                  Your beauty journey starts here
                </span>
              </div>

              <h1 className="font-display text-4xl font-bold leading-[1.12] tracking-tight text-white sm:text-5xl md:text-6xl lg:text-[68px]">
                Find your next
                <span className="mt-1 block font-normal italic text-[#D5B48E]">
                  favourite stylist.
                </span>
              </h1>

              <p className="mx-auto mt-6 max-w-xl text-sm leading-7 text-white/65 sm:text-base sm:leading-8">
                Discover talented braiders and beauty professionals.
                Explore salons, find your style and make your next
                appointment with confidence.
              </p>

              <div className="mt-9 flex flex-wrap items-center justify-center gap-x-7 gap-y-3 text-xs text-white/55">
                <span className="flex items-center gap-2">
                  <Store className="h-4 w-4 text-[#D5B48E]" />
                  Independent salons
                </span>
                <span className="flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-[#D5B48E]" />
                  Across the UK
                </span>
                <span className="flex items-center gap-2">
                  <Heart className="h-4 w-4 text-[#D5B48E]" />
                  Styles you will love
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* SEARCH PANEL */}
        <section className="container-custom relative z-10 mx-auto -mt-10 px-4 sm:-mt-12 sm:px-6">
          <div className="mx-auto max-w-5xl overflow-hidden rounded-[24px] border border-[#EAE0D6] bg-white shadow-[0_25px_70px_-25px_rgba(36,26,21,0.25)] sm:rounded-[28px]">

            <div className="p-4 sm:p-6">
              <div className="mb-3 flex items-center gap-2 px-1">
                <Search className="h-4 w-4 text-[#A17A55]" />
                <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#8F7965]">
                  Discover your salon
                </span>
              </div>

              <SearchBar
                searchTerm={searchTerm}
                onSearch={setSearchTerm}
              />
            </div>

            {/* Quick filters */}
            <div className="border-t border-[#F0E9E1] bg-[#FDFBF8] px-4 py-4 sm:px-6">
              <div className="flex items-center gap-3 overflow-x-auto scrollbar-hide">
                <div className="flex shrink-0 items-center gap-2 text-[10px] font-bold uppercase tracking-[0.15em] text-[#9A8877]">
                  <SlidersHorizontal className="h-3.5 w-3.5" />
                  Popular styles
                </div>

                <div className="h-5 w-px shrink-0 bg-[#E8DDD1]" />

                {QUICK_FILTERS.map((category) => {
                  const active = isFilterActive(category);

                  return (
                    <button
                      key={category}
                      type="button"
                      onClick={() =>
                        setSearchTerm(active ? '' : category)
                      }
                      className={`shrink-0 rounded-full border px-4 py-2 text-xs font-semibold transition-all duration-200 ${
                        active
                          ? 'border-[#2B2019] bg-[#2B2019] text-white shadow-sm'
                          : 'border-[#E8DED3] bg-white text-[#766656] hover:border-[#B99570] hover:bg-[#F5EFE7] hover:text-[#5B422F]'
                      }`}
                    >
                      {category}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* SALON RESULTS */}
        <section className="container-custom mx-auto px-4 pb-24 pt-14 sm:px-6 sm:pt-20">

          {/* Results heading */}
          <div className="mb-8 flex flex-col justify-between gap-5 border-b border-[#EAE1D8] pb-6 sm:flex-row sm:items-end">
            <div>
              <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.2em] text-[#A17A55]">
                Explore the collection
              </p>

              <h2 className="font-display text-3xl font-bold tracking-tight text-[#241A15] sm:text-4xl">
                {searchTerm ? 'Your search results' : 'Discover salons'}
              </h2>

              <p className="mt-2 text-sm text-[#8B7C70]">
                {loading
                  ? 'Finding beautiful salons for you...'
                  : `${filteredSalons.length} ${
                      filteredSalons.length === 1 ? 'salon' : 'salons'
                    } ${
                      searchTerm
                        ? `matching "${searchTerm}"`
                        : 'available to explore'
                    }`}
              </p>
            </div>

            <div className="flex items-center gap-3">
              {searchTerm && (
                <button
                  type="button"
                  onClick={() => setSearchTerm('')}
                  className="inline-flex items-center gap-2 rounded-full border border-[#E6DACE] bg-white px-4 py-2.5 text-xs font-semibold text-[#806D5D] transition-colors hover:border-[#B99570] hover:text-[#38291F]"
                >
                  <X className="h-3.5 w-3.5" />
                  Clear search
                </button>
              )}

              {!loading && (
                <span className="hidden items-center gap-2 rounded-full bg-[#F1EBE3] px-4 py-2.5 text-[10px] font-bold uppercase tracking-[0.12em] text-[#80664D] sm:inline-flex">
                  <Store className="h-3.5 w-3.5" />
                  {filteredSalons.length} results
                </span>
              )}
            </div>
          </div>

          {/* Loading skeletons */}
          {loading ? (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:gap-7">
              {[1, 2, 3, 4, 5, 6].map((item) => (
                <div
                  key={item}
                  className="overflow-hidden rounded-[24px] border border-[#EAE0D6] bg-white"
                >
                  <div className="aspect-[4/4.2] animate-pulse bg-[#EEE7DE]" />
                  <div className="space-y-3 p-5">
                    <div className="h-5 w-3/4 animate-pulse rounded-full bg-[#EEE7DE]" />
                    <div className="h-3 w-1/2 animate-pulse rounded-full bg-[#F1EBE3]" />
                    <div className="h-3 w-2/3 animate-pulse rounded-full bg-[#F1EBE3]" />
                  </div>
                </div>
              ))}
            </div>
          ) : filteredSalons.length === 0 ? (
            /* Empty state */
            <div className="mx-auto max-w-xl rounded-[28px] border border-[#EAE0D6] bg-white px-6 py-16 text-center shadow-[0_12px_40px_-30px_rgba(36,26,21,0.25)] sm:px-12">
              <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-[#F5EFE7] text-[#98734F]">
                {searchTerm ? (
                  <Search className="h-8 w-8" strokeWidth={1.5} />
                ) : (
                  <Store className="h-8 w-8" strokeWidth={1.5} />
                )}
              </div>

              <p className="mb-3 text-[10px] font-bold uppercase tracking-[0.2em] text-[#A17A55]">
                {searchTerm ? 'No matches found' : 'Coming soon'}
              </p>

              <h3 className="font-display text-2xl font-bold text-[#2B2019]">
                {searchTerm
                  ? 'No salons found just yet.'
                  : 'New salons are on their way.'}
              </h3>

              <p className="mx-auto mt-3 max-w-sm text-sm leading-7 text-[#8B7C70]">
                {searchTerm
                  ? `We couldn't find a salon matching "${searchTerm}". Try another salon name, town, or postcode.`
                  : 'We are looking forward to welcoming more talented beauty professionals to KrownBraids.'}
              </p>

              {searchTerm && (
                <button
                  type="button"
                  onClick={() => setSearchTerm('')}
                  className="mt-7 inline-flex items-center gap-2 rounded-xl bg-[#2B2019] px-6 py-3.5 text-xs font-bold uppercase tracking-[0.12em] text-white transition-colors hover:bg-[#493629]"
                >
                  Clear search
                  <ArrowRight className="h-4 w-4" />
                </button>
              )}
            </div>
          ) : (
            /* Salon grid */
            <>
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:gap-8">
                {filteredSalons.map((salon) => (
                  <SalonCard key={salon.id} salon={salon} />
                ))}
              </div>

              {/* Bottom discovery banner */}
              <div className="mt-16 overflow-hidden rounded-[26px] bg-[#2B2019]">
                <div className="relative flex flex-col justify-between gap-7 overflow-hidden px-7 py-9 sm:flex-row sm:items-center sm:px-10 sm:py-11">
                  <div className="pointer-events-none absolute -right-16 -top-32 h-72 w-72 rounded-full bg-[#C39C73]/15 blur-3xl" />

                  <div className="relative max-w-xl">
                    <div className="mb-3 flex items-center gap-2 text-[#D6B58F]">
                      <Sparkles className="h-4 w-4" />
                      <span className="text-[10px] font-bold uppercase tracking-[0.2em]">
                        Your next look awaits
                      </span>
                    </div>

                    <h3 className="font-display text-2xl font-bold text-white sm:text-3xl">
                      A new style.
                      <span className="ml-2 font-normal italic text-[#D6B58F]">
                        A new you.
                      </span>
                    </h3>

                    <p className="mt-2 text-sm leading-7 text-white/60">
                      Keep exploring and find the salon that brings your
                      vision to life.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => router.push('/')}
                    className="relative inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-[#D6B58F] px-6 py-3.5 text-xs font-bold uppercase tracking-[0.12em] text-[#2B2019] transition-all hover:bg-[#E5CCAD]"
                  >
                    Explore KrownBraids
                    <ArrowUpRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </>
          )}
        </section>
      </main>

      <Footer />
    </>
  );
}
