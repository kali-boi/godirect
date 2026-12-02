import React from 'react';
import { SlidersHorizontal } from 'lucide-react';
import { CATEGORIES, SHORTLET_CATEGORIES, RENTAL_CATEGORIES } from '../data/mockData';

export default function FilterBar({
  selectedCategory,
  setSelectedCategory,
  stayTypeFilter = 'all',
  onOpenFilterDrawer,
  totalResultsCount
}) {
  const currentCategories =
    stayTypeFilter === 'short-let'
      ? SHORTLET_CATEGORIES
      : stayTypeFilter === 'rentals'
      ? RENTAL_CATEGORIES
      : CATEGORIES;

  return (
    <div className="bg-white border-y border-neutral-200/80 py-3 sticky top-16 z-30">
      <div className="container flex items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5">
          {currentCategories.map((cat) => {
            const isSelected = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-4 h-9 rounded-lg text-sm font-medium transition-colors whitespace-nowrap border ${
                  isSelected
                    ? 'bg-[#122525] text-white border-[#122525]'
                    : 'bg-white text-neutral-700 border-neutral-200 hover:border-neutral-300 hover:bg-neutral-50'
                }`}
              >
                {cat.name}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <span className="text-sm text-neutral-600 hidden md:inline">
            <strong className="font-semibold text-[#122525]">{totalResultsCount}</strong>{' '}
            {totalResultsCount === 1 ? 'listing' : 'listings'}
          </span>

          {onOpenFilterDrawer && (
            <button
              type="button"
              onClick={onOpenFilterDrawer}
              className="inline-flex items-center gap-1.5 px-3.5 h-9 rounded-lg bg-white hover:bg-neutral-50 text-[#122525] border border-neutral-200 text-sm font-medium transition-colors"
            >
              <SlidersHorizontal className="w-4 h-4 text-neutral-500" />
              <span>Filters</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
