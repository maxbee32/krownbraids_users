
'use client';

import { Search, X, Sparkles, MapPin } from 'lucide-react';

interface SearchBarProps {
  searchTerm: string;
  onSearch: (term: string) => void;
}

export default function SearchBar({
  searchTerm,
  onSearch,
}: SearchBarProps) {
  return (
    <section className="w-full bg-[#F8F6F2] px-4 py-8 sm:py-10">
      <div className="max-w-3xl mx-auto">
        {/* Intro */}
        <div className="text-center mb-6">
          <div className="inline-flex items-center gap-2 text-[#A16D3C] mb-3">
            <Sparkles className="w-3.5 h-3.5" />
            <span className="text-[10px] font-bold uppercase tracking-[0.22em]">
              Find your next favourite
            </span>
            <Sparkles className="w-3.5 h-3.5" />
          </div>

          <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#241912]">
            Your perfect salon starts here.
          </h2>

          <p className="text-sm text-[#8D8075] mt-2">
            Discover salons and beauty professionals near you.
          </p>
        </div>

        {/* Search field */}
        <div className="relative group">
          <div className="absolute -inset-1 rounded-[22px] bg-gradient-to-r from-[#D9B991]/30 via-[#E9DCCB]/40 to-[#D9B991]/30 blur-lg opacity-0 group-focus-within:opacity-100 transition-opacity duration-500" />

          <div className="relative flex items-center bg-white rounded-[20px] border border-[#E9E0D7] shadow-[0_12px_35px_-22px_rgba(42,34,31,0.25)] group-focus-within:border-[#C7A47D] group-focus-within:shadow-[0_15px_40px_-20px_rgba(161,109,60,0.2)] transition-all duration-300">
            {/* Search icon */}
            <div className="pl-5 sm:pl-6 flex items-center justify-center">
              <Search className="w-5 h-5 text-[#A88B70] group-focus-within:text-[#A16D3C] transition-colors" />
            </div>

            {/* Input */}
            <input
              type="text"
              placeholder="Search salons, towns or postcodes..."
              value={searchTerm}
              onChange={(e) => onSearch(e.target.value)}
              aria-label="Search salons by name, town or postcode"
              className="w-full min-w-0 bg-transparent outline-none border-0 px-4 py-5 text-sm sm:text-base text-[#241912] placeholder:text-[#B3A79B] focus:ring-0"
            />

            {/* Clear */}
            {searchTerm && (
              <button
                type="button"
                onClick={() => onSearch('')}
                aria-label="Clear search"
                className="mr-3 shrink-0 w-9 h-9 rounded-full flex items-center justify-center text-[#9B8B7E] hover:bg-[#F5EFE8] hover:text-[#241912] transition-all"
              >
                <X className="w-4 h-4" />
              </button>
            )}

            {/* Search indicator */}
            <div className="hidden sm:flex items-center gap-2 mr-4 pl-4 border-l border-[#EEE6DD] text-[#A99A8D]">
              <MapPin className="w-4 h-4" />
              <span className="text-[10px] font-semibold uppercase tracking-wider whitespace-nowrap">
                Discover
              </span>
            </div>
          </div>
        </div>

        {/* Supporting text */}
        <div className="flex justify-center mt-4">
          <p className="text-[11px] text-[#A09286]">
            Search by salon name, location or postcode
          </p>
        </div>
      </div>
    </section>
  );
}
