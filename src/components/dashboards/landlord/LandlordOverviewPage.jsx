import React from 'react';
import { Building2, Wallet, Clock, Plus, ChevronRight } from 'lucide-react';
import { useAuth } from '../../../contexts/AuthContext';

export default function LandlordOverviewPage({
  properties = [],
  onSelectProperty,
  onOpenHostPortal,
  setActiveNav
}) {
  const { user, profile } = useAuth();
  const displayName =
    user?.user_metadata?.full_name?.split(' ')[0] ||
    profile?.full_name?.split(' ')[0] ||
    user?.email?.split('@')[0] ||
    'Host';

  const summaryCards = [
    {
      label: 'Active listings',
      value: properties.length,
      hint: 'Published properties',
      icon: Building2,
      nav: 'properties'
    },
    {
      label: 'Wallet balance',
      value: '₦0',
      hint: 'Available for payout',
      icon: Wallet,
      nav: 'earnings'
    },
    {
      label: 'Pending requests',
      value: 0,
      hint: 'Awaiting your review',
      icon: Clock,
      nav: 'requests'
    }
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#122525] tracking-tight">
            Hi, {displayName}
          </h1>
          <p className="text-sm text-neutral-600 mt-1">
            Manage your listings, booking requests, and Naira payouts.
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenHostPortal}
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-lg bg-[#018F8B] hover:bg-[#017774] text-white text-sm font-medium transition-colors self-start sm:self-auto shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>List property</span>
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
              <div className="text-3xl font-bold text-[#122525] tracking-tight">{card.value}</div>
              <p className="text-xs text-neutral-500">{card.hint}</p>
            </button>
          );
        })}
      </div>

      {/* Lower Two-Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Listings */}
        <div className="lg:col-span-7 bg-white rounded-xl p-5 sm:p-6 border border-neutral-200 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-neutral-100">
            <h2 className="font-semibold text-base text-[#122525]">Your listings</h2>
            <button
              type="button"
              onClick={() => setActiveNav('properties')}
              className="text-xs font-semibold text-[#018F8B] hover:text-[#017774]"
            >
              Manage all
            </button>
          </div>

          {properties.length === 0 ? (
            <div className="py-10 text-center space-y-3">
              <p className="text-sm text-neutral-500">
                No properties listed yet. Publish your first listing in a few minutes.
              </p>
              <button
                type="button"
                onClick={onOpenHostPortal}
                className="px-4 py-2 rounded-lg bg-[#122525] text-white text-xs font-semibold hover:bg-[#1c3737]"
              >
                List your first property
              </button>
            </div>
          ) : (
            <div className="divide-y divide-neutral-100">
              {properties.slice(0, 5).map((prop) => {
                const img =
                  Array.isArray(prop.images) && prop.images.length > 0
                    ? prop.images[0]
                    : 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=300&q=80';
                const priceFormatted = prop.isShortLet
                  ? `₦${Number(prop.pricePerNight || prop.price || 0).toLocaleString()} / night`
                  : `₦${Number(prop.pricePerYear || prop.price || 0).toLocaleString()} / year`;

                return (
                  <button
                    key={prop.id}
                    type="button"
                    onClick={() => onSelectProperty(prop)}
                    className="w-full py-3 first:pt-0 last:pb-0 flex items-center gap-3.5 text-left hover:bg-neutral-50 -mx-2 px-2 rounded-lg transition-colors"
                  >
                    <img
                      src={img}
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
                        {priceFormatted}
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-neutral-400 shrink-0" />
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Payout & Activity Summary */}
        <div className="lg:col-span-5 bg-white rounded-xl p-5 sm:p-6 border border-neutral-200 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-neutral-100">
            <h2 className="font-semibold text-base text-[#122525]">Recent activity</h2>
            <button
              type="button"
              onClick={() => setActiveNav('earnings')}
              className="text-xs font-semibold text-[#018F8B] hover:text-[#017774]"
            >
              Wallet
            </button>
          </div>

          <div className="py-10 text-center space-y-2">
            <p className="text-sm text-neutral-500">No recent activity yet.</p>
            <p className="text-xs text-neutral-400">
              New booking requests, scheduled inspections, and escrow payouts will appear here.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
