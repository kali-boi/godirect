import React from 'react';
import {
  Heart,
  BookOpen,
  Calendar,
  ChevronRight,
  ArrowRight,
  Lock,
  ShieldCheck,
  Search
} from 'lucide-react';
import { useAuth } from '../../../contexts/AuthContext';

export default function UserOverviewPage({
  wishlistProperties = [],
  bookingsCount = 0,
  inspections = [],
  onSelectProperty,
  setActiveNav,
  onReturnToPublic
}) {
  const { user, profile } = useAuth();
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
    <div className="space-y-6 sm:space-y-8">
      {/* Greeting Card */}
      <div className="bg-white rounded-2xl border border-neutral-200 overflow-hidden">
        {/* Photo banner */}
        <div className="relative h-36 sm:h-44">
          <img
            src="https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1200&q=80"
            alt=""
            className="absolute inset-0 w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/20 to-transparent" />

          <button
            type="button"
            onClick={onReturnToPublic}
            className="absolute top-3 right-3 inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white/95 hover:bg-white text-[#122525] text-xs font-semibold shadow-sm transition-colors"
          >
            <Search className="w-3.5 h-3.5" />
            <span>Browse homes</span>
          </button>

          <div className="absolute bottom-0 inset-x-0 p-4 sm:p-6 text-white">
            <p className="text-xs font-medium text-white/80">{greeting}</p>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">{displayName}</h1>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 divide-x divide-neutral-100">
          {summaryCards.map((card) => {
            const Icon = card.icon;
            return (
              <button
                key={card.label}
                type="button"
                onClick={() => setActiveNav(card.nav)}
                className="px-3 py-4 sm:px-5 sm:py-5 text-left hover:bg-neutral-50 transition-colors"
              >
                <div className="flex items-center gap-1.5 text-[11px] sm:text-xs font-medium text-neutral-500">
                  <Icon className="w-3.5 h-3.5 text-[#018F8B] shrink-0" />
                  <span className="truncate">{card.label}</span>
                </div>
                <div className="text-2xl sm:text-3xl font-bold text-[#122525] tracking-tight mt-1">
                  {card.value}
                </div>
              </button>
            );
          })}
        </div>
      </div>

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
