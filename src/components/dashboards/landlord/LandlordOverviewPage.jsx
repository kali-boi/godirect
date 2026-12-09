import React, { useEffect, useState } from 'react';
import { Building2, Wallet, CalendarCheck, Plus, ChevronRight, ShieldCheck, MapPin } from 'lucide-react';
import { useAuth } from '../../../contexts/AuthContext';
import { getUserWallet, getHostBookings } from '../../../services/supabaseService';

const FALLBACK_IMG =
  'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=600&q=80';

const compactNaira = (amount) =>
  `₦${new Intl.NumberFormat('en-NG', { notation: 'compact', maximumFractionDigits: 1 }).format(
    Number(amount || 0)
  )}`;

const formatDate = (value) => {
  if (!value) return '—';
  const d = new Date(`${value}T00:00:00`);
  return Number.isNaN(d.getTime())
    ? value
    : d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
};

export default function LandlordOverviewPage({
  properties = [],
  onSelectProperty,
  onOpenHostPortal,
  setActiveNav
}) {
  const { user, profile } = useAuth();
  const [walletBalance, setWalletBalance] = useState(null);
  const [bookings, setBookings] = useState([]);

  useEffect(() => {
    if (!user?.id) return;
    getUserWallet(user.id).then((w) => setWalletBalance(w ? Number(w.available_balance || 0) : 0));
    getHostBookings(user.id).then(setBookings);
  }, [user?.id]);

  const displayName =
    user?.user_metadata?.full_name?.split(' ')[0] ||
    profile?.full_name?.split(' ')[0] ||
    user?.email?.split('@')[0] ||
    'Host';

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

  const upcoming = bookings.filter((b) => ['confirmed', 'checked_in', 'pending_payment'].includes(b.status));
  const pendingVerification = properties.filter((p) => p.verificationStatus === 'pending').length;

  const stats = [
    { label: 'Listings', value: properties.length, icon: Building2, nav: 'properties' },
    {
      label: 'Wallet',
      value: walletBalance === null ? '—' : compactNaira(walletBalance),
      icon: Wallet,
      nav: 'earnings'
    },
    { label: 'Upcoming', value: upcoming.length, icon: CalendarCheck, nav: 'calendar' }
  ];

  return (
    <div className="space-y-5 sm:space-y-6">
      {/* Greeting + stats */}
      <div className="bg-white rounded-2xl border border-neutral-200 overflow-hidden">
        <div className="px-4 sm:px-5 pt-4 pb-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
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
          <button
            type="button"
            onClick={onOpenHostPortal}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#018F8B] hover:bg-[#017774] text-white text-xs font-semibold transition-colors shrink-0"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>List property</span>
          </button>
        </div>
        <div className="grid grid-cols-3 divide-x divide-neutral-100 border-t border-neutral-100">
          {stats.map((card) => {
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
                <div className="text-xl sm:text-2xl font-bold text-[#122525] tracking-tight mt-1 truncate">
                  {card.value}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Verification notice */}
      {pendingVerification > 0 && (
        <div className="flex items-start gap-3 p-4 rounded-xl bg-amber-50 border border-amber-200">
          <ShieldCheck className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
          <div className="text-sm text-amber-900">
            <span className="font-semibold">
              {pendingVerification} {pendingVerification === 1 ? 'listing is' : 'listings are'} awaiting deed verification.
            </span>{' '}
            They go fully live once our team approves the title documents.
          </div>
        </div>
      )}

      {/* Banner */}
      <button
        type="button"
        onClick={() => setActiveNav('earnings')}
        className="relative w-full h-32 sm:h-36 rounded-2xl bg-[#122525] overflow-hidden text-left"
      >
        <div className="absolute -right-10 top-1/2 -translate-y-1/2 w-44 h-44 rounded-full bg-[#018F8B]" />
        <img
          src={FALLBACK_IMG}
          alt=""
          className="absolute right-0 top-5 bottom-0 w-[40%] object-cover rounded-tl-2xl"
        />
        <div className="relative h-full w-[60%] p-4 sm:p-6 flex flex-col justify-center">
          <h2 className="text-base sm:text-xl font-bold text-white leading-tight uppercase tracking-tight">
            Zero agent fees
          </h2>
          <p className="text-[11px] sm:text-xs text-white/70 mt-2 leading-snug">
            Guests pay into escrow. You&apos;re paid 24 hours after check-in.
          </p>
        </div>
      </button>

      {/* Your listings carousel */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-[#122525]">Your listings</h2>
          {properties.length > 0 && (
            <button
              type="button"
              onClick={() => setActiveNav('properties')}
              className="text-xs font-semibold text-[#018F8B] hover:text-[#017774]"
            >
              Manage all
            </button>
          )}
        </div>

        {properties.length === 0 ? (
          <div className="bg-white rounded-xl border border-neutral-200 px-6 py-10 text-center space-y-3">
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
          <div className="-mx-4 px-4 scroll-px-4 sm:-mx-6 sm:px-6 sm:scroll-px-6 md:mx-0 md:px-0 md:scroll-px-0 flex gap-3 overflow-x-auto snap-x snap-mandatory pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {properties.map((prop) => {
              const price = prop.isShortLet ? prop.pricePerNight || prop.price : prop.pricePerYear || prop.price;
              const isPending = prop.verificationStatus === 'pending';
              return (
                <button
                  key={prop.id}
                  type="button"
                  onClick={() => onSelectProperty(prop)}
                  className="relative snap-start shrink-0 w-[72%] sm:w-64 h-48 rounded-2xl overflow-hidden text-left bg-neutral-100"
                >
                  <img
                    src={prop.images?.[0] || FALLBACK_IMG}
                    alt={prop.title}
                    className="absolute inset-0 w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
                  <span
                    className={`absolute top-3 left-3 px-2 py-0.5 rounded-md text-[11px] font-semibold ${
                      isPending ? 'bg-amber-100 text-amber-900' : 'bg-white text-[#017774]'
                    }`}
                  >
                    {isPending ? 'Pending review' : 'Live'}
                  </span>
                  <span className="absolute top-3 right-3 px-2.5 py-1 rounded-lg bg-white text-[#018F8B] text-sm font-bold">
                    {compactNaira(price)}
                    <span className="text-[11px] font-medium text-neutral-400">
                      {prop.isShortLet ? '/night' : '/year'}
                    </span>
                  </span>
                  <div className="absolute bottom-0 inset-x-0 p-3 text-white">
                    <h3 className="font-semibold text-sm leading-snug line-clamp-1 text-white">{prop.title}</h3>
                    <div className="flex items-center gap-1 text-xs text-white/80 mt-0.5">
                      <MapPin className="w-3.5 h-3.5 shrink-0" />
                      <span className="truncate">{prop.location}</span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Upcoming stays */}
      <div className="bg-white rounded-xl p-4 sm:p-5 border border-neutral-200 space-y-3">
        <div className="flex items-center justify-between pb-3 border-b border-neutral-100">
          <h2 className="font-semibold text-base text-[#122525]">Upcoming stays</h2>
          <button
            type="button"
            onClick={() => setActiveNav('earnings')}
            className="text-xs font-semibold text-[#018F8B] hover:text-[#017774]"
          >
            Wallet
          </button>
        </div>

        {upcoming.length === 0 ? (
          <div className="py-8 text-center space-y-1.5">
            <p className="text-sm text-neutral-500">No upcoming stays yet.</p>
            <p className="text-xs text-neutral-400">
              Confirmed bookings on your listings will appear here.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-neutral-100">
            {upcoming.slice(0, 5).map((b) => (
              <div key={b.id} className="py-3 first:pt-0 last:pb-0 flex items-center gap-3">
                <img
                  src={b.properties?.images?.[0] || FALLBACK_IMG}
                  alt=""
                  className="w-12 h-12 rounded-lg object-cover shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-semibold text-[#122525] truncate">
                    {b.properties?.title || 'Booking'}
                  </div>
                  <div className="text-xs text-neutral-500">
                    {formatDate(b.check_in_date)} – {formatDate(b.check_out_date)}
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <div className="text-sm font-bold text-[#122525]">
                    ₦{Number(b.net_host_amount || 0).toLocaleString()}
                  </div>
                  <div className="text-[11px] text-neutral-400">Your payout</div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Quick links */}
      <button
        type="button"
        onClick={() => setActiveNav('requests')}
        className="w-full flex items-center justify-between p-4 rounded-xl bg-white border border-neutral-200 hover:border-neutral-300 text-left transition-colors"
      >
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-[#018F8B]/10 text-[#018F8B] flex items-center justify-center shrink-0">
            <CalendarCheck className="w-4 h-4" />
          </div>
          <div>
            <div className="text-sm font-semibold text-[#122525]">Booking requests</div>
            <div className="text-xs text-neutral-500">Review and respond to guests</div>
          </div>
        </div>
        <ChevronRight className="w-4 h-4 text-neutral-400 shrink-0" />
      </button>
    </div>
  );
}
