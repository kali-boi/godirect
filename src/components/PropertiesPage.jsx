import React, { useState, useMemo } from 'react';
import {
  Building2,
  Search,
  SlidersHorizontal,
  X,
  ChevronDown
} from 'lucide-react';
import PropertyCard from './PropertyCard';

const PRIME_LOCATIONS = [
  'all',
  'Ikoyi, Lagos',
  'Victoria Island, Lagos',
  'Banana Island, Lagos',
  'Lekki Phase 1, Lagos',
  'Maitama, Abuja',
  'Guzape, Abuja',
  'Wuse 2, Abuja'
];

const PROPERTY_TYPES = [
  { id: 'all', label: 'Any type' },
  { id: 'apartment', label: 'Apartments' },
  { id: 'duplex', label: 'Duplexes' },
  { id: 'penthouse', label: 'Penthouses' },
  { id: 'villa', label: 'Villas' }
];

export default function PropertiesPage({
  properties = [],
  wishlist = [],
  onToggleWishlist,
  onSelectProperty,
  onOpenChatWithHost,
  onScheduleTour,
  mode = 'all' // 'all' | 'short-lets' | 'rentals'
}) {
  const isShortLetPage = mode === 'short-lets';
  const isRentalsPage = mode === 'rentals';

  const defaultMaxPrice = isShortLetPage ? 1000000 : 100000000;
  const minSliderPrice = isShortLetPage ? 25000 : 1000000;
  const sliderStep = isShortLetPage ? 25000 : 500000;

  const [stayType, setStayType] = useState(
    isShortLetPage ? 'short-let' : isRentalsPage ? 'rentals' : 'all'
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedLocation, setSelectedLocation] = useState('all');
  const [selectedType, setSelectedType] = useState('all');
  const [minBedrooms, setMinBedrooms] = useState(0);
  const [minGuests, setMinGuests] = useState(0);
  const [maxPrice, setMaxPrice] = useState(defaultMaxPrice);
  const [sortBy, setSortBy] = useState('featured');
  const [showFiltersModal, setShowFiltersModal] = useState(false);

  const scopedProperties = useMemo(() => {
    if (isShortLetPage) return properties.filter((p) => p.isShortLet);
    if (isRentalsPage) return properties.filter((p) => !p.isShortLet);
    return properties;
  }, [properties, isShortLetPage, isRentalsPage]);

  const filteredProperties = useMemo(() => {
    const list = scopedProperties.filter((p) => {
      if (mode === 'all') {
        if (stayType === 'short-let' && !p.isShortLet) return false;
        if (stayType === 'rentals' && p.isShortLet) return false;
      }

      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesTitle = (p.title || '').toLowerCase().includes(q);
        const matchesLoc = (p.location || '').toLowerCase().includes(q);
        const matchesAddr = (p.address || '').toLowerCase().includes(q);
        const matchesDesc = (p.description || '').toLowerCase().includes(q);
        if (!matchesTitle && !matchesLoc && !matchesAddr && !matchesDesc) return false;
      }

      if (selectedLocation !== 'all') {
        const locName = selectedLocation.split(',')[0].toLowerCase();
        if (
          !p.location?.toLowerCase().includes(locName) &&
          !p.address?.toLowerCase().includes(locName)
        ) {
          return false;
        }
      }

      if (selectedType !== 'all' && p.type !== selectedType) {
        return false;
      }

      if (minBedrooms > 0 && (p.beds || 0) < minBedrooms) {
        return false;
      }

      if (isShortLetPage && minGuests > 0 && (p.maxGuests || 2) < minGuests) {
        return false;
      }

      if (maxPrice < defaultMaxPrice && (p.price || 0) > maxPrice) {
        return false;
      }

      return true;
    });

    if (sortBy === 'price-asc') {
      list.sort((a, b) => (a.price || 0) - (b.price || 0));
    } else if (sortBy === 'price-desc') {
      list.sort((a, b) => (b.price || 0) - (a.price || 0));
    } else if (sortBy === 'rating') {
      list.sort((a, b) => (b.rating || 5) - (a.rating || 5));
    }

    return list;
  }, [
    scopedProperties,
    mode,
    stayType,
    searchQuery,
    selectedLocation,
    selectedType,
    minBedrooms,
    minGuests,
    isShortLetPage,
    maxPrice,
    defaultMaxPrice,
    sortBy
  ]);

  const shortletCount = properties.filter((p) => p.isShortLet).length;
  const rentalCount = properties.filter((p) => !p.isShortLet).length;

  const hasActiveFilters =
    selectedLocation !== 'all' ||
    selectedType !== 'all' ||
    minBedrooms > 0 ||
    minGuests > 0 ||
    maxPrice < defaultMaxPrice ||
    Boolean(searchQuery.trim());

  const resetFilters = () => {
    if (mode === 'all') setStayType('all');
    setSearchQuery('');
    setSelectedLocation('all');
    setSelectedType('all');
    setMinBedrooms(0);
    setMinGuests(0);
    setMaxPrice(defaultMaxPrice);
    setSortBy('featured');
  };

  const pageHeading = isShortLetPage
    ? 'Short-lets'
    : isRentalsPage
    ? 'Annual rentals'
    : 'All verified properties';

  const pageSubtitle = isShortLetPage
    ? 'Verified daily and weekly stays with 24-hour check-in escrow.'
    : isRentalsPage
    ? 'Direct annual leases from verified landlords — 0% agency commission.'
    : 'Short-lets and annual leases directly from verified owners across Nigeria.';

  return (
    <div className="min-h-screen bg-[#FAFAFA] text-[#122525] pt-16 pb-20">
      {/* Compact Sticky Filter Toolbar */}
      <div className="bg-white border-b border-neutral-200/90 sticky top-16 z-30">
        <div className="container py-3.5 space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            {/* Search Input */}
            <div className="w-full sm:w-auto sm:flex-1 sm:min-w-[220px] flex items-center gap-2 px-3 h-10 bg-neutral-50 rounded-lg border border-neutral-200 focus-within:bg-white focus-within:border-[#018F8B] transition-colors">
              <Search className="w-4 h-4 text-neutral-400 shrink-0" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={
                  isShortLetPage
                    ? 'Search short-lets in Ikoyi, Lekki, VI, Maitama...'
                    : isRentalsPage
                    ? 'Search annual rentals by neighborhood or estate...'
                    : 'Address, neighborhood, or city...'
                }
                className="w-full text-xs sm:text-sm text-[#122525] placeholder-neutral-400 outline-none bg-transparent"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="p-0.5 hover:bg-neutral-200/70 rounded-full"
                  aria-label="Clear search"
                >
                  <X className="w-3.5 h-3.5 text-neutral-500" />
                </button>
              )}
            </div>

            {/* Stay Type Select (only on Browse All page) */}
            {mode === 'all' && (
              <div className="relative">
                <select
                  value={stayType}
                  onChange={(e) => setStayType(e.target.value)}
                  className="appearance-none h-10 pl-3.5 pr-8 rounded-lg border border-neutral-200 bg-white text-xs font-semibold text-[#122525] outline-none hover:border-neutral-300 cursor-pointer"
                  aria-label="Listing type"
                >
                  <option value="all">All ({properties.length})</option>
                  <option value="short-let">Short-lets ({shortletCount})</option>
                  <option value="rentals">Annual rentals ({rentalCount})</option>
                </select>
                <ChevronDown className="w-3.5 h-3.5 text-neutral-400 pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2" />
              </div>
            )}

            {/* Area Select */}
            <div className="relative hidden md:block">
              <select
                value={selectedLocation}
                onChange={(e) => setSelectedLocation(e.target.value)}
                className="appearance-none h-10 pl-3.5 pr-8 rounded-lg border border-neutral-200 bg-white text-xs font-medium text-[#122525] outline-none hover:border-neutral-300 cursor-pointer"
                aria-label="Area"
              >
                {PRIME_LOCATIONS.map((loc) => (
                  <option key={loc} value={loc}>
                    {loc === 'all' ? 'All areas' : loc}
                  </option>
                ))}
              </select>
              <ChevronDown className="w-3.5 h-3.5 text-neutral-400 pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2" />
            </div>

            {/* Guests Select (Short-Lets dedicated page) */}
            {isShortLetPage && (
              <div className="relative hidden sm:block">
                <select
                  value={minGuests}
                  onChange={(e) => setMinGuests(Number(e.target.value))}
                  className="appearance-none h-10 pl-3.5 pr-8 rounded-lg border border-neutral-200 bg-white text-xs font-medium text-[#122525] outline-none hover:border-neutral-300 cursor-pointer"
                  aria-label="Guests"
                >
                  <option value={0}>Any guests</option>
                  <option value={2}>2+ guests</option>
                  <option value={4}>4+ guests</option>
                  <option value={6}>6+ guests</option>
                </select>
                <ChevronDown className="w-3.5 h-3.5 text-neutral-400 pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2" />
              </div>
            )}

            {/* Bedrooms Select */}
            <div className="relative hidden sm:block">
              <select
                value={minBedrooms}
                onChange={(e) => setMinBedrooms(Number(e.target.value))}
                className="appearance-none h-10 pl-3.5 pr-8 rounded-lg border border-neutral-200 bg-white text-xs font-medium text-[#122525] outline-none hover:border-neutral-300 cursor-pointer"
                aria-label="Bedrooms"
              >
                <option value={0}>Any beds</option>
                <option value={1}>1+ beds</option>
                <option value={2}>2+ beds</option>
                <option value={3}>3+ beds</option>
                <option value={4}>4+ beds</option>
                <option value={5}>5+ beds</option>
              </select>
              <ChevronDown className="w-3.5 h-3.5 text-neutral-400 pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2" />
            </div>

            {/* Home Type Select */}
            <div className="relative hidden lg:block">
              <select
                value={selectedType}
                onChange={(e) => setSelectedType(e.target.value)}
                className="appearance-none h-10 pl-3.5 pr-8 rounded-lg border border-neutral-200 bg-white text-xs font-medium text-[#122525] outline-none hover:border-neutral-300 cursor-pointer"
                aria-label="Property type"
              >
                {PROPERTY_TYPES.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.label}
                  </option>
                ))}
              </select>
              <ChevronDown className="w-3.5 h-3.5 text-neutral-400 pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2" />
            </div>

            {/* More Filters Trigger */}
            <button
              type="button"
              onClick={() => setShowFiltersModal(true)}
              className="h-10 inline-flex items-center gap-1.5 px-3.5 rounded-lg border border-neutral-200 hover:border-[#122525] bg-white text-[#122525] text-xs font-semibold transition-colors shrink-0"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>Filters</span>
            </button>
          </div>

          {/* Active Filter Chips */}
          {hasActiveFilters && (
            <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
              {selectedLocation !== 'all' && (
                <button
                  type="button"
                  onClick={() => setSelectedLocation('all')}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#122525] text-white text-xs font-medium"
                >
                  <span>{selectedLocation}</span>
                  <X className="w-3 h-3" />
                </button>
              )}
              {minGuests > 0 && (
                <button
                  type="button"
                  onClick={() => setMinGuests(0)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#122525] text-white text-xs font-medium"
                >
                  <span>{minGuests}+ guests</span>
                  <X className="w-3 h-3" />
                </button>
              )}
              {minBedrooms > 0 && (
                <button
                  type="button"
                  onClick={() => setMinBedrooms(0)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#122525] text-white text-xs font-medium"
                >
                  <span>{minBedrooms}+ beds</span>
                  <X className="w-3 h-3" />
                </button>
              )}
              {selectedType !== 'all' && (
                <button
                  type="button"
                  onClick={() => setSelectedType('all')}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#122525] text-white text-xs font-medium capitalize"
                >
                  <span>{selectedType}</span>
                  <X className="w-3 h-3" />
                </button>
              )}
              {maxPrice < defaultMaxPrice && (
                <button
                  type="button"
                  onClick={() => setMaxPrice(defaultMaxPrice)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#122525] text-white text-xs font-medium"
                >
                  <span>
                    Under ₦{Number(maxPrice).toLocaleString()}
                    {isShortLetPage ? '/night' : '/yr'}
                  </span>
                  <X className="w-3 h-3" />
                </button>
              )}
              <button
                type="button"
                onClick={resetFilters}
                className="text-xs font-semibold text-[#018F8B] hover:text-[#017774] ml-1"
              >
                Reset all
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Results Header & Grid */}
      <div className="container py-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-[#122525] tracking-tight">
              {pageHeading}
            </h1>
            <p className="text-sm text-neutral-600 mt-1">
              {pageSubtitle}
            </p>
            <p className="text-xs text-neutral-500 mt-1.5">
              Showing <strong className="text-[#122525] font-semibold">{filteredProperties.length}</strong>{' '}
              {filteredProperties.length === 1 ? 'listing' : 'listings'}
              {selectedLocation !== 'all' ? ` in ${selectedLocation}` : ''}
            </p>
          </div>

          <div className="flex items-center gap-2 self-start sm:self-auto shrink-0">
            <span className="text-xs text-neutral-500">Sort:</span>
            <div className="relative">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="appearance-none h-9 pl-3 pr-8 rounded-lg border border-neutral-200 bg-white text-xs font-semibold text-[#122525] outline-none hover:border-neutral-300 cursor-pointer"
              >
                <option value="featured">Recommended</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="rating">Highest Rated</option>
              </select>
              <ChevronDown className="w-3.5 h-3.5 text-neutral-400 pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2" />
            </div>
          </div>
        </div>

        {filteredProperties.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {filteredProperties.map((property) => (
              <PropertyCard
                key={property.id}
                property={property}
                onSelectProperty={onSelectProperty}
                onOpenChatWithHost={onOpenChatWithHost}
                isWishlisted={wishlist.includes(property.id)}
                onToggleWishlist={onToggleWishlist}
                onScheduleTour={onScheduleTour}
              />
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-neutral-200 p-14 text-center max-w-lg mx-auto space-y-4">
            <div className="w-12 h-12 rounded-full bg-neutral-100 flex items-center justify-center mx-auto text-neutral-400">
              <Building2 className="w-6 h-6" />
            </div>
            <div className="space-y-1">
              <h3 className="font-bold text-base text-[#122525]">No matching properties</h3>
              <p className="text-xs text-neutral-500">
                Try broadening your area, bedrooms, or budget filter to see more listings.
              </p>
            </div>
            <button
              type="button"
              onClick={resetFilters}
              className="px-5 py-2.5 rounded-xl bg-[#122525] text-white text-xs font-semibold hover:bg-[#1c3737] transition-colors"
            >
              Reset filters
            </button>
          </div>
        )}
      </div>

      {/* Filters Modal */}
      {showFiltersModal && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/50 backdrop-blur-xs">
          <div className="bg-white rounded-t-3xl sm:rounded-2xl p-5 sm:p-6 max-w-md w-full shadow-xl border border-neutral-200 space-y-5 max-h-[90dvh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-neutral-100 pb-3.5">
              <div className="flex items-center gap-2 font-bold text-base text-[#122525]">
                <SlidersHorizontal className="w-4 h-4 text-[#018F8B]" />
                <span>Filters</span>
              </div>
              <button
                type="button"
                onClick={() => setShowFiltersModal(false)}
                className="p-1.5 hover:bg-neutral-100 rounded-lg"
                aria-label="Close filters"
              >
                <X className="w-4 h-4 text-neutral-500" />
              </button>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-neutral-700 block">Area</label>
              <select
                value={selectedLocation}
                onChange={(e) => setSelectedLocation(e.target.value)}
                className="w-full h-10 px-3 rounded-lg bg-neutral-50 border border-neutral-200 text-xs font-medium text-[#122525] outline-none focus:border-[#018F8B]"
              >
                {PRIME_LOCATIONS.map((loc) => (
                  <option key={loc} value={loc}>
                    {loc === 'all' ? 'All areas' : loc}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-semibold text-neutral-700 block">Property type</label>
              <div className="grid grid-cols-2 gap-2">
                {PROPERTY_TYPES.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setSelectedType(t.id)}
                    className={`p-2.5 rounded-lg text-xs font-medium border transition-colors text-left ${
                      selectedType === t.id
                        ? 'bg-[#122525] text-white border-[#122525]'
                        : 'bg-neutral-50 text-neutral-700 border-neutral-200 hover:border-neutral-300'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-semibold text-neutral-700 block">Minimum bedrooms</label>
              <div className="flex items-center gap-2">
                {[0, 1, 2, 3, 4, 5].map((num) => (
                  <button
                    key={num}
                    type="button"
                    onClick={() => setMinBedrooms(num)}
                    className={`flex-1 py-2 rounded-lg text-xs font-semibold border transition-colors ${
                      minBedrooms === num
                        ? 'bg-[#018F8B] text-white border-[#018F8B]'
                        : 'bg-neutral-50 text-neutral-700 border-neutral-200 hover:border-neutral-300'
                    }`}
                  >
                    {num === 0 ? 'Any' : `${num}+`}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-neutral-700">
                  {isShortLetPage ? 'Maximum nightly rate' : 'Maximum annual rent'}
                </span>
                <span className="font-bold text-[#122525]">
                  ₦{Number(maxPrice).toLocaleString()}
                </span>
              </div>
              <input
                type="range"
                min={minSliderPrice}
                max={defaultMaxPrice}
                step={sliderStep}
                value={maxPrice}
                onChange={(e) => setMaxPrice(Number(e.target.value))}
                className="w-full accent-[#018F8B]"
              />
              <div className="flex items-center justify-between text-[11px] text-neutral-400">
                <span>₦{minSliderPrice.toLocaleString()}</span>
                <span>₦{defaultMaxPrice.toLocaleString()}+</span>
              </div>
            </div>

            <div className="flex items-center gap-3 pt-4 border-t border-neutral-100">
              <button
                type="button"
                onClick={resetFilters}
                className="flex-1 py-2.5 rounded-lg border border-neutral-200 text-neutral-700 font-semibold text-xs hover:bg-neutral-50"
              >
                Reset
              </button>
              <button
                type="button"
                onClick={() => setShowFiltersModal(false)}
                className="flex-1 py-2.5 rounded-lg bg-[#122525] text-white font-semibold text-xs hover:bg-[#1c3737]"
              >
                Show {filteredProperties.length} listings
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
