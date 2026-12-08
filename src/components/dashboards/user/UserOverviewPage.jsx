import React, { useState } from 'react';
import {
  Heart,
  BookOpen,
  Calendar,
  ChevronRight,
  ArrowRight,
  Lock,
  ShieldCheck,
  Search,
  SlidersHorizontal,
  MapPin
} from 'lucide-react';
import { useAuth } from '../../../contexts/AuthContext';

export default function UserOverviewPage({
  wishlistProperties = [],
  properties = [],
  wishlistIds = [],
  onToggleWishlist,
  onSearch,
  bookingsCount = 0,
  inspections = [],
  onSelectProperty,
  setActiveNav,
  onReturnToPublic
}) {
  const { user, profile } = useAuth();
  const [query, setQuery] = useState('');

  const handleSearch = (e) => {
    e.preventDefault();
    if (onSearch) onSearch(query.trim());
    else if (onReturnToPublic) onReturnToPublic();
  };

  const compactPrice = (prop) => {
    const amount = prop.isShortLet ? prop.pricePerNight || prop.price : prop.pricePerYear || prop.price;
    const formatted = new Intl.NumberFormat('en-NG', {
      notation: 'compact',
      maximumFractionDigits: 1
    }).format(Number(amount || 0));
    return { amount: `₦${formatted}`, period: prop.isShortLet ? '/night' : '/year' };
  };

  const recommended = properties.slice(0, 8);
  const displayName =
    user?.user_metadata?.full_name?.split(' ')[0] ||
    profile?.full_name?.split(' ')[0] ||
    user?.email?.split('@')[0] ||
    'there';

  const summaryCards = [
    {
      label: 'Bookings',
      value: bookingsCount,
      hint: 'Confirmed short-lets & leases',
      icon: BookOpen,
      nav: 'bookings'
    },
    {
      label: 'Inspections',
      value: inspections.length,
      hint: 'On-site & live video walkthroughs',
      icon: Calendar,
      nav: 'appointments'
    },
    {
      label: 'Saved',
      value: wishlistProperties.length,
      hint: 'Properties you bookmarked',
      icon: Heart,
      nav: 'saved'
    }
  ];

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

  return (
    <div className="space-y-5 sm:space-y-6">
      {/* Greeting + stats */}
      <div className="bg-white rounded-2xl border border-neutral-200 overflow-hidden">
        <div className="px-4 sm:px-5 pt-4 pb-3 flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-[#122525] text-white flex items-center justify-center text-sm font-semibold shrink-0">
            {displayName.charAt(0).toUpperCase()}
          </div>
          <div className="min-w-0">
            <p className="text-xs text-neutral-500">{greeting},</p>
            <h1 className="text-lg sm:text-xl font-bold text-[#122525] tracking-tight truncate">
              {displayName}
            </h1>
          </div>
        </div>
        <div className="grid grid-cols-3 divide-x divide-neutral-100 border-t border-neutral-100">
          {summaryCards.map((card) => {
            const Icon = card.icon;
            return (
              <button
                key={card.label}
                type="button"
                onClick={() => setActiveNav(card.nav)}
                className="px-3 py-3 sm:px-5 sm:py-4 text-left hover:bg-neutral-50 transition-colors"
              >
                <div className="flex items-center gap-1.5 text-[11px] sm:text-xs font-medium text-neutral-500">
                  <Icon className="w-3.5 h-3.5 text-[#018F8B] shrink-0 max-[359px]:hidden" />
                  <span className="truncate">{card.label}</span>
                </div>
                <div className="text-xl sm:text-2xl font-bold text-[#122525] tracking-tight mt-1">
                  {card.value}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Search */}
      <form
        onSubmit={handleSearch}
        className="md:hidden flex items-center gap-3 h-12 pl-4 pr-1.5 rounded-2xl bg-white border border-neutral-200 focus-within:border-[#018F8B] transition-colors"
      >
        <Search className="w-5 h-5 text-[#018F8B] shrink-0" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search by area, city or property"
          className="flex-1 min-w-0 bg-transparent text-sm text-[#122525] placeholder-neutral-400 outline-none"
        />
        <button
          type="button"
          onClick={onReturnToPublic}
          className="w-9 h-9 rounded-xl flex items-center justify-center text-[#018F8B] hover:bg-[#018F8B]/10 transition-colors shrink-0"
          aria-label="Filters"
        >
          <SlidersHorizontal className="w-[18px] h-[18px]" />
        </button>
      </form>

      {/* Promo banner */}
      <button
        type="button"
        onClick={() => setActiveNav('escrow')}
        className="relative w-full h-36 sm:h-40 rounded-2xl bg-[#122525] overflow-hidden text-left"
      >
        <div className="absolute -right-10 top-1/2 -translate-y-1/2 w-48 h-48 rounded-full bg-[#018F8B]" />
        <img
          src="https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=600&q=80"
          alt=""
          className="absolute right-0 top-5 bottom-0 w-[40%] object-cover rounded-tl-2xl"
        />
        <div className="relative h-full w-[60%] p-4 sm:p-6 flex flex-col justify-center">
          <h2 className="text-base sm:text-xl font-bold text-white leading-tight uppercase tracking-tight">
            Inspect before
            <br />
            you pay
          </h2>
          <p className="text-[11px] sm:text-xs text-white/70 mt-2 leading-snug">
            Your money stays in escrow until you check in.
          </p>
        </div>
      </button>

      {/* Recommended */}
      {recommended.length > 0 && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-[#122525]">Recommended</h2>
            <button
              type="button"
              onClick={onReturnToPublic}
              className="text-xs font-semibold text-[#018F8B] hover:text-[#017774]"
            >
              See all
            </button>
          </div>

          <div className="-mx-4 px-4 scroll-px-4 sm:-mx-6 sm:px-6 sm:scroll-px-6 md:mx-0 md:px-0 md:scroll-px-0 flex gap-3 overflow-x-auto snap-x snap-mandatory pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {recommended.map((prop) => {
              const price = compactPrice(prop);
              const isSaved = wishlistIds.includes(prop.id);
              return (
                <div
                  key={prop.id}
                  role="button"
                  tabIndex={0}
                  onClick={() => onSelectProperty(prop)}
                  onKeyDown={(e) => e.key === 'Enter' && onSelectProperty(prop)}
                  className="relative snap-start shrink-0 w-[72%] sm:w-64 h-52 rounded-2xl overflow-hidden cursor-pointer bg-neutral-100"
                >
                  <img
                    src={
                      prop.images?.[0] ||
                      'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=600&q=80'
                    }
                    alt={prop.title}
                    className="absolute inset-0 w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />

                  <span className="absolute top-3 right-3 px-2.5 py-1 rounded-lg bg-white text-[#018F8B] text-sm font-bold shadow-sm">
                    {price.amount}
                    <span className="text-[11px] font-medium text-neutral-400">{price.period}</span>
                  </span>

                  <div className="absolute bottom-0 inset-x-0 p-3 pr-12 text-white">
                    <h3 className="font-semibold text-sm leading-snug line-clamp-1 text-white">{prop.title}</h3>
                    <div className="flex items-center gap-1 text-xs text-white/80 mt-0.5">
                      <MapPin className="w-3.5 h-3.5 shrink-0" />
                      <span className="truncate">{prop.location}</span>
                    </div>
                  </div>

                  {onToggleWishlist && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleWishlist(prop);
                      }}
                      className="absolute bottom-3 right-3 w-8 h-8 rounded-full bg-white flex items-center justify-center shadow-sm"
                      aria-label={isSaved ? 'Remove from saved' : 'Save home'}
                    >
                      <Heart
                        className={`w-4 h-4 ${isSaved ? 'fill-red-500 text-red-500' : 'text-neutral-500'}`}
                      />
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Quick Shortcuts */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => setActiveNav('escrow')}
          className="flex items-center justify-between p-4 rounded-xl bg-white border border-neutral-200 hover:border-neutral-300 text-left transition-colors"
        >
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-[#018F8B]/10 text-[#018F8B] flex items-center justify-center shrink-0">
              <Lock className="w-4 h-4" />
            </div>
            <div>
              <div className="text-sm font-semibold text-[#122525]">Escrow &amp; payments</div>
              <div className="text-xs text-neutral-500">Track 24-hour check-in protection</div>
            </div>
          </div>
          <ChevronRight className="w-4 h-4 text-neutral-400 shrink-0" />
        </button>

        <button
          type="button"
          onClick={() => setActiveNav('verification')}
          className="flex items-center justify-between p-4 rounded-xl bg-white border border-neutral-200 hover:border-neutral-300 text-left transition-colors"
        >
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-[#122525]/8 text-[#122525] flex items-center justify-center shrink-0">
              <ShieldCheck className="w-4 h-4" />
            </div>
            <div>
              <div className="text-sm font-semibold text-[#122525]">ID verification</div>
              <div className="text-xs text-neutral-500">Speed up landlord approvals</div>
            </div>
          </div>
          <ChevronRight className="w-4 h-4 text-neutral-400 shrink-0" />
        </button>
      </div>

      {/* Two-Column Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Saved Homes */}
        <div className="lg:col-span-7 bg-white rounded-xl p-5 sm:p-6 border border-neutral-200 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-neutral-100">
            <h2 className="font-semibold text-base text-[#122525]">Saved homes</h2>
            <button
              type="button"
              onClick={() => setActiveNav('saved')}
              className="text-xs font-semibold text-[#018F8B] hover:text-[#017774]"
            >
              View all
            </button>
          </div>

          {wishlistProperties.length > 0 ? (
            <div className="divide-y divide-neutral-100">
              {wishlistProperties.slice(0, 4).map((prop) => {
                const rawPrice =
                  prop.price ?? (prop.isShortLet ? prop.pricePerNight : prop.pricePerYear) ?? 0;
                const period = prop.isShortLet ? 'night' : 'year';
                return (
                  <button
                    key={prop.id}
                    type="button"
                    onClick={() => onSelectProperty(prop)}
                    className="w-full py-3 first:pt-0 last:pb-0 flex items-center gap-3.5 text-left hover:bg-neutral-50 -mx-2 px-2 rounded-lg transition-colors"
                  >
                    <img
                      src={
                        prop.images?.[0] ||
                        'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=300&q=80'
                      }
                      alt={prop.title}
                      className="w-16 h-14 rounded-lg object-cover shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="font-semibold text-sm text-[#122525] truncate">
                        {prop.title}
                      </div>
                      <div className="text-xs text-neutral-500 truncate mt-0.5">
                        {prop.location}
                      </div>
                      <div className="text-xs font-semibold text-[#018F8B] mt-0.5">
                        ₦{Number(rawPrice).toLocaleString()} / {period}
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-neutral-400 shrink-0" />
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="py-10 text-center space-y-3">
              <p className="text-sm text-neutral-500">
                No saved homes yet. Tap the heart on any property to keep it here.
              </p>
              <button
                type="button"
                onClick={onReturnToPublic}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#018F8B] hover:text-[#017774]"
              >
                <span>Explore listings</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>

        {/* Upcoming Inspections */}
        <div className="lg:col-span-5 bg-white rounded-xl p-5 sm:p-6 border border-neutral-200 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-neutral-100">
            <h2 className="font-semibold text-base text-[#122525]">Upcoming inspections</h2>
            <button
              type="button"
              onClick={() => setActiveNav('appointments')}
              className="text-xs font-semibold text-[#018F8B] hover:text-[#017774]"
            >
              View all
            </button>
          </div>

          {inspections.length > 0 ? (
            <div className="divide-y divide-neutral-100">
              {inspections.slice(0, 4).map((item) => (
                <div key={item.id} className="py-3 first:pt-0 last:pb-0 flex items-start justify-between gap-3">
                  <div className="min-w-0 space-y-0.5">
                    <div className="text-sm font-semibold text-[#122525] truncate">
                      {item.propertyName}
                    </div>
                    <div className="text-xs text-neutral-500">
                      {item.date} · {item.time}
                    </div>
                    <div className="text-xs text-neutral-400">{item.formatLabel}</div>
                  </div>
                  <span className="px-2 py-0.5 rounded-md bg-neutral-100 text-neutral-700 text-xs font-medium capitalize shrink-0">
                    {item.status}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <div className="py-10 text-center space-y-2">
              <p className="text-sm text-neutral-500">No inspections scheduled yet.</p>
              <p className="text-xs text-neutral-400">
                Open any listing and tap Inspect to book an on-site or live video walkthrough.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
