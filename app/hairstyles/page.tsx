
'use client';

import { useMemo, useState } from 'react';
import Image from 'next/image';
import {
  Search,
  Sparkles,
  ArrowRight,
  X,
  SlidersHorizontal,
  Heart,
  WandSparkles,
} from 'lucide-react';

import AITryOn from '../components/AITryOn';
import type { Style } from '../types';

const hairstyles: Style[] = [
  {
    id: 1001,
    name: 'Classic Box Braids',
    category: 'Box Braids',
    subcategory: 'Classic',
    length: 'Long',
    price: 0,
    duration: '',
    rating: 0,
    reviews: 0,
    image: '/assets/img/style-1.jpg',
    popularity: 98,
    isTrending: true,
    description: 'A timeless protective style with beautifully defined individual braids.',
  },
  {
    id: 1002,
    name: 'Elegant Knotless Braids',
    category: 'Knotless Braids',
    subcategory: 'Knotless',
    length: 'Long',
    price: 0,
    duration: '',
    rating: 0,
    reviews: 0,
    image: '/assets/img/style-5.jpg',
    popularity: 97,
    isTrending: true,
    description: 'A lightweight, natural-looking braided style with a seamless finish.',
  },
  {
    id: 1003,
    name: 'Goddess Braids',
    category: 'Goddess Braids',
    subcategory: 'Bohemian',
    length: 'Long',
    price: 0,
    duration: '',
    rating: 0,
    reviews: 0,
    image: '/assets/img/style-11.jpg',
    popularity: 95,
    isNew: true,
    description: 'Soft, flowing curls combined with beautiful protective braids.',
  },
  {
    id: 1004,
    name: 'Faux Locs',
    category: 'Locs',
    subcategory: 'Protective',
    length: 'Long',
    price: 0,
    duration: '',
    rating: 0,
    reviews: 0,
    image: '/assets/img/style-12.jpg',
    popularity: 94,
    description: 'A textured loc-inspired look with a distinctive finish.',
  },
  {
    id: 1005,
    name: 'Short Bob Braids',
    category: 'Box Braids',
    subcategory: 'Bob',
    length: 'Short',
    price: 0,
    duration: '',
    rating: 0,
    reviews: 0,
    image: '/assets/img/style-1.jpg',
    popularity: 90,
    description: 'A chic, shorter braided look with a modern silhouette.',
  },
  {
    id: 1006,
    name: 'Bohemian Knotless',
    category: 'Knotless Braids',
    subcategory: 'Bohemian',
    length: 'Extra Long',
    price: 0,
    duration: '',
    rating: 0,
    reviews: 0,
    image: '/assets/img/style-5.jpg',
    popularity: 93,
    isTrending: true,
    description: 'A relaxed braided look with soft, curly accents.',
  },
  {
    id: 1007,
    name: 'Tribal Braids',
    category: 'Tribal Braids',
    subcategory: 'Traditional',
    length: 'Medium',
    price: 0,
    duration: '',
    rating: 0,
    reviews: 0,
    image: '/assets/img/style-11.jpg',
    popularity: 89,
    description: 'A striking style inspired by traditional braided patterns.',
  },
  {
    id: 1008,
    name: 'Butterfly Locs',
    category: 'Locs',
    subcategory: 'Butterfly',
    length: 'Long',
    price: 0,
    duration: '',
    rating: 0,
    reviews: 0,
    image: '/assets/img/style-12.jpg',
    popularity: 91,
    isNew: true,
    description: 'A soft, textured loc-inspired style with a distinctive finish.',
  },
];

const categories = [
  'All styles',
  'Box Braids',
  'Knotless Braids',
  'Goddess Braids',
  'Locs',
  'Tribal Braids',
];

export default function HairstylesPage() {
  const [activeCategory, setActiveCategory] = useState('All styles');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStyle, setSelectedStyle] = useState<Style | undefined>();
  const [showTryOn, setShowTryOn] = useState(false);
  const [favorites, setFavorites] = useState<number[]>([]);

  const filteredStyles = useMemo(() => {
    return hairstyles.filter((style) => {
      const matchesCategory =
        activeCategory === 'All styles' ||
        style.category === activeCategory;

      const search = searchTerm.trim().toLowerCase();

      const matchesSearch =
        !search ||
        style.name.toLowerCase().includes(search) ||
        style.category.toLowerCase().includes(search) ||
        style.description?.toLowerCase().includes(search);

      return matchesCategory && matchesSearch;
    });
  }, [activeCategory, searchTerm]);

  const openTryOn = (style: Style) => {
    setSelectedStyle(style);
    setShowTryOn(true);
  };

  const toggleFavorite = (id: number) => {
    setFavorites((current) =>
      current.includes(id)
        ? current.filter((item) => item !== id)
        : [...current, id]
    );
  };

  return (
    <main className="min-h-screen bg-[#F8F6F2] text-[#241912]">
      {/* Hero */}
      <section className="relative overflow-hidden bg-[#241912]">
        <div className="absolute inset-0 opacity-20">
          <div className="absolute -right-32 -top-40 h-[420px] w-[420px] rounded-full bg-[#B58A61] blur-[120px]" />
          <div className="absolute -bottom-48 -left-20 h-[400px] w-[400px] rounded-full bg-[#805A3D] blur-[120px]" />
        </div>

        <div className="relative mx-auto max-w-7xl px-5 py-20 sm:px-8 sm:py-28">
          <div className="max-w-3xl">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/5 px-4 py-2 text-xs font-medium uppercase tracking-[0.2em] text-[#D9B991]">
              <Sparkles size={14} />
              Your style, your imagination
            </div>

            <h1 className="font-display text-4xl font-semibold leading-tight tracking-tight text-white sm:text-5xl lg:text-6xl">
              Find the look
              <br />
              <span className="text-[#D9B991]">that feels like you.</span>
            </h1>

            <p className="mt-6 max-w-xl text-sm leading-7 text-white/65 sm:text-base">
              Explore beautiful hairstyle inspiration and discover your next
              look. Then use AI Style Studio to preview a hairstyle on yourself.
            </p>

            <button
              onClick={() => {
                const firstStyle = hairstyles[0];
                openTryOn(firstStyle);
              }}
              className="mt-9 inline-flex items-center gap-3 rounded-full bg-[#D9B991] px-7 py-4 text-sm font-semibold text-[#241912] transition hover:bg-[#E8CEAC]"
            >
              <WandSparkles size={18} />
              Try a hairstyle on yourself
              <ArrowRight size={17} />
            </button>

            <div className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-3 text-xs text-white/45">
              <span className="flex items-center gap-2">
                <Sparkles size={14} className="text-[#D9B991]" />
                AI-powered inspiration
              </span>
              <span className="flex items-center gap-2">
                <Heart size={14} className="text-[#D9B991]" />
                Discover your favourites
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Gallery */}
      <section className="mx-auto max-w-7xl px-5 py-14 sm:px-8 sm:py-20">
        <div className="mb-9 flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.22em] text-[#A16D3C]">
              The inspiration gallery
            </p>

            <h2 className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">
              Explore hairstyles
            </h2>

            <p className="mt-3 max-w-xl text-sm leading-6 text-[#756B62]">
              From timeless classics to modern protective styles, find
              inspiration for your next transformation.
            </p>
          </div>

          <div className="flex w-full items-center gap-3 rounded-xl border border-[#E9E2D9] bg-white px-4 py-3 md:max-w-sm">
            <Search size={18} className="shrink-0 text-[#A16D3C]" />
            <input
              type="search"
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
              placeholder="Search hairstyles..."
              className="w-full bg-transparent text-sm outline-none placeholder:text-[#A69B91]"
            />
            <SlidersHorizontal size={17} className="shrink-0 text-[#A69B91]" />
          </div>
        </div>

        {/* Category filters */}
        <div className="mb-9 flex gap-2 overflow-x-auto pb-3">
          {categories.map((category) => {
            const active = activeCategory === category;

            return (
              <button
                key={category}
                onClick={() => setActiveCategory(category)}
                className={`shrink-0 rounded-full px-5 py-3 text-xs font-medium transition ${
                  active
                    ? 'bg-[#241912] text-white'
                    : 'border border-[#E6DED4] bg-white text-[#756B62] hover:border-[#B58A61] hover:text-[#241912]'
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>

        {/* Results count */}
        <div className="mb-5 flex items-center justify-between">
          <p className="text-sm text-[#756B62]">
            Showing <span className="font-semibold text-[#241912]">{filteredStyles.length}</span>{' '}
            hairstyles
          </p>
          <p className="hidden text-xs text-[#A69B91] sm:block">
            AI-generated hairstyle inspiration
          </p>
        </div>

        {/* Hairstyle cards */}
        {filteredStyles.length > 0 ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filteredStyles.map((style) => (
              <article
                key={style.id}
                className="group overflow-hidden rounded-2xl border border-[#ECE5DC] bg-white shadow-[0_5px_25px_rgba(36,25,18,0.035)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_18px_45px_rgba(36,25,18,0.10)]"
              >
                <div className="relative aspect-[4/5] overflow-hidden bg-[#EDE6DD]">
                  <Image
                    src={style.image}
                    alt={style.name}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                    className="object-cover transition duration-700 group-hover:scale-105"
                  />

                  <div className="absolute left-4 top-4 flex flex-wrap gap-2">
                    {style.isTrending && (
                      <span className="rounded-full bg-[#241912]/85 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-white backdrop-blur">
                        Trending
                      </span>
                    )}

                    {style.isNew && (
                      <span className="rounded-full bg-[#D9B991] px-3 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-[#241912]">
                        New look
                      </span>
                    )}
                  </div>

                  <button
                    onClick={() => toggleFavorite(style.id)}
                    aria-label={
                      favorites.includes(style.id)
                        ? 'Remove from favourites'
                        : 'Add to favourites'
                    }
                    className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-[#241912] shadow-sm backdrop-blur transition hover:bg-white"
                  >
                    <Heart
                      size={18}
                      fill={favorites.includes(style.id) ? 'currentColor' : 'none'}
                      className={
                        favorites.includes(style.id) ? 'text-[#A16D3C]' : ''
                      }
                    />
                  </button>

                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/65 via-black/10 to-transparent p-5 pt-16">
                    <span className="text-[10px] font-medium uppercase tracking-[0.18em] text-white/75">
                      {style.category}
                    </span>
                  </div>
                </div>

                <div className="p-5">
                  <div className="mb-4">
                    <h3 className="font-display text-lg font-semibold text-[#241912]">
                      {style.name}
                    </h3>
                    <p className="mt-2 line-clamp-2 min-h-10 text-xs leading-5 text-[#81766D]">
                      {style.description}
                    </p>
                  </div>

                  <button
                    onClick={() => openTryOn(style)}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#241912] px-4 py-3.5 text-xs font-semibold text-white transition hover:bg-[#493426]"
                  >
                    <WandSparkles size={15} />
                    Try this look
                    <ArrowRight size={15} />
                  </button>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-[#DCCFC0] bg-white px-6 py-20 text-center">
            <Search size={30} className="mx-auto text-[#B58A61]" />
            <h3 className="mt-4 font-display text-xl font-semibold">
              No hairstyles found
            </h3>
            <p className="mt-2 text-sm text-[#81766D]">
              Try another search or select a different category.
            </p>
            <button
              onClick={() => {
                setSearchTerm('');
                setActiveCategory('All styles');
              }}
              className="mt-5 text-sm font-semibold text-[#A16D3C] hover:underline"
            >
              Clear filters
            </button>
          </div>
        )}
      </section>

      {/* AI Try-On introduction */}
      <section className="mx-auto max-w-7xl px-5 pb-20 sm:px-8">
        <div className="relative overflow-hidden rounded-3xl bg-[#EDE4D8] px-7 py-12 sm:px-12 sm:py-16">
          <div className="absolute -right-20 -top-24 h-72 w-72 rounded-full bg-[#D4B99A]/40 blur-3xl" />

          <div className="relative max-w-2xl">
            <div className="mb-5 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#95643C]">
              <Sparkles size={15} />
              AI Style Studio
            </div>

            <h2 className="font-display text-3xl font-semibold leading-tight sm:text-4xl">
              Imagine it.
              <br />
              <span className="text-[#95643C]">See it on yourself.</span>
            </h2>

            <p className="mt-5 max-w-xl text-sm leading-7 text-[#756B62]">
              Choose a hairstyle, upload a photo or use your camera, and let
              AI Style Studio create a personalised preview.
            </p>

            <button
              onClick={() => openTryOn(hairstyles[0])}
              className="mt-8 inline-flex items-center gap-3 rounded-full bg-[#241912] px-7 py-4 text-sm font-semibold text-white transition hover:bg-[#493426]"
            >
              Open AI Style Studio
              <ArrowRight size={17} />
            </button>
          </div>
        </div>
      </section>

      {/* Try-on modal */}
      {showTryOn && (
        <div className="fixed inset-0 z-[100] overflow-y-auto bg-black/70 p-3 backdrop-blur-sm sm:p-6">
          <div className="relative mx-auto my-4 min-h-[80vh] w-full max-w-6xl overflow-hidden rounded-2xl bg-white shadow-2xl sm:my-8">
            <button
              onClick={() => setShowTryOn(false)}
              aria-label="Close AI Style Studio"
              className="absolute right-4 top-4 z-[110] flex h-10 w-10 items-center justify-center rounded-full border border-[#E9E2D9] bg-white text-[#241912] shadow-sm transition hover:bg-[#F8F6F2]"
            >
              <X size={20} />
            </button>

            <AITryOn
              selectedStyle={selectedStyle}
              styles={hairstyles}
              onClose={() => setShowTryOn(false)}
              onStyleSelect={setSelectedStyle}
            />
          </div>
        </div>
      )}
    </main>
  );
}
