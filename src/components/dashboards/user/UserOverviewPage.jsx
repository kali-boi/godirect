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
      label: 'Active bookings',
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
      label: 'Saved homes',
      value: wishlistProperties.length,
      hint: 'Properties you bookmarked',
      icon: Heart,
      nav: 'saved'
    }
  ];

  return (
    <div className="space-y-8">
      {/* Greeting Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#122525] tracking-tight">
            Hi, {displayName}
          </h1>
          <p className="text-sm text-neutral-600 mt-1">
            Manage your bookings, scheduled inspections, and saved homes in one place.
          </p>
        </div>

        <button
          type="button"
          onClick={onReturnToPublic}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#122525] hover:bg-[#1c3737] text-white text-sm font-medium transition-colors self-start sm:self-auto shrink-0"
        >
          <Search className="w-4 h-4" />
          <span>Browse homes</span>
        </button>
      </div>

      {/* 3 Clean Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {summaryCards.map((card) => {
          const Icon = card.icon;
          return (
            <button
              key={card.label}
              type="button"
              onClick={() => setActiveNav(card.nav)}
              className="bg-white p-5 rounded-xl border border-neutral-200 hover:border-neutral-300 hover:shadow-xs transition-all text-left space-y-3"
            >
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-neutral-600">{card.label}</span>
                <Icon className="w-4 h-4 text-[#018F8B]" />
              </div>
              <div className="text-3xl font-bold text-[#122525] tracking-tight">
                {card.value}
              </div>
              <p className="text-xs text-neutral-500">{card.hint}</p>
            </button>
          );
        })}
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
