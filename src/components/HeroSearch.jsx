import React from 'react';
import { Search, MapPin } from 'lucide-react';

export default function HeroSearch({
  searchQuery,
  setSearchQuery,
  stayTypeFilter,
  setStayTypeFilter,
  onPerformSearch
}) {
  const handleSearchSubmit = (e) => {
    if (e) e.preventDefault();
    onPerformSearch();
  };

  return (
    <section className="relative pt-24 pb-12 sm:pt-28 sm:pb-16 bg-[#122525] text-white overflow-hidden">
      {/* Subtle Background Photo */}
      <div className="absolute inset-0 z-0 pointer-events-none">
        <img
          src="https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1800&q=80"
          alt=""
          aria-hidden="true"
          className="w-full h-full object-cover opacity-25"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#122525]/80 via-[#122525]/75 to-[#122525]" />
      </div>

      <div className="container relative z-10 max-w-4xl">
        <div className="space-y-3 text-center sm:text-left">
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold text-white leading-tight tracking-tight">
            Find your next home directly from the owner.
          </h1>
          <p className="text-sm sm:text-base text-white/80 max-w-2xl leading-relaxed">
            Verified short-lets and annual rentals in Lagos, Abuja, and Port Harcourt — zero agency fees, with 24-hour check-in escrow.
          </p>
        </div>

        {/* Simple Search Bar */}
        <div className="mt-7 bg-white text-[#122525] rounded-2xl p-3 sm:p-4 shadow-xl">
          <div className="flex flex-wrap items-center gap-1.5 mb-3">
            {[
              { id: 'all', label: 'All' },
              { id: 'short-let', label: 'Short-lets' },
              { id: 'rentals', label: 'Annual rentals' }
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setStayTypeFilter(tab.id)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  stayTypeFilter === tab.id
                    ? 'bg-[#122525] text-white'
                    : 'text-neutral-600 hover:bg-neutral-100 hover:text-[#122525]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <form
            onSubmit={handleSearchSubmit}
            className="flex flex-col sm:flex-row items-stretch gap-2.5"
          >
            <div className="flex-1 flex items-center gap-2.5 px-3.5 h-12 rounded-xl bg-neutral-50 border border-neutral-200 focus-within:bg-white focus-within:border-[#018F8B] transition-colors">
              <MapPin className="w-4 h-4 text-neutral-400 shrink-0" />
              <label htmlFor="hero-search-input" className="sr-only">
                Search by neighborhood, city, or property name
              </label>
              <input
                id="hero-search-input"
                type="text"
                placeholder="Search Ikoyi, Lekki, Maitama, Victoria Island..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-transparent text-sm text-[#122525] placeholder-neutral-500 outline-none"
              />
            </div>

            <button
              type="submit"
              className="h-12 px-7 rounded-xl bg-[#018F8B] hover:bg-[#017774] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors shrink-0"
            >
              <Search className="w-4 h-4" />
              <span>Search</span>
            </button>
          </form>
        </div>

        {/* Quiet Trust Line */}
        <p className="mt-4 text-xs sm:text-sm text-white/65 text-center sm:text-left">
          0% broker fee · Verified owners · Book an on-site or live video inspection on any listing
        </p>
      </div>
    </section>
  );
}
