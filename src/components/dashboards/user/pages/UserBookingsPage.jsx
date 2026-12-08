import React, { useState, useEffect } from 'react';
import { MapPin, MessageSquare, CalendarDays, Lock, CheckCircle2, BookOpen } from 'lucide-react';
import { useAuth } from '../../../../contexts/AuthContext';
import { getUserBookings } from '../../../../services/supabaseService';

const formatDate = (value, withYear = false) => {
  if (!value) return '—';
  const d = new Date(`${value}T00:00:00`);
  if (Number.isNaN(d.getTime())) return value;
  return d.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    ...(withYear ? { year: 'numeric' } : {})
  });
};

const nightsBetween = (from, to) => {
  const a = new Date(`${from}T00:00:00`);
  const b = new Date(`${to}T00:00:00`);
  const n = Math.round((b - a) / 86400000);
  return Number.isFinite(n) && n > 0 ? n : null;
};

const STATUS_META = {
  upcoming: { label: 'Upcoming', className: 'bg-[#018F8B]/10 text-[#018F8B]' },
  confirmed: { label: 'Confirmed', className: 'bg-[#018F8B]/10 text-[#018F8B]' },
  checked_in: { label: 'Checked in', className: 'bg-[#122525] text-white' },
  pending_payment: { label: 'Awaiting payment', className: 'bg-amber-50 text-amber-800' },
  completed: { label: 'Completed', className: 'bg-neutral-100 text-neutral-700' },
  cancelled: { label: 'Cancelled', className: 'bg-red-50 text-red-700' }
};

const ESCROW_META = {
  held: { label: 'Payment held in escrow', icon: Lock, className: 'text-amber-700' },
  inspection_active: { label: 'Payment held in escrow', icon: Lock, className: 'text-amber-700' },
  released: { label: 'Paid to host', icon: CheckCircle2, className: 'text-[#018F8B]' },
  refunded: { label: 'Refunded to you', icon: CheckCircle2, className: 'text-neutral-600' }
};

export default function UserBookingsPage({ onOpenChatWithHost }) {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('upcoming');
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user?.id) {
      getUserBookings(user.id).then((data) => {
        setBookings(data || []);
        setLoading(false);
      });
    } else {
      setBookings([]);
      setLoading(false);
    }
  }, [user]);

  const isUpcoming = (status) =>
    ['upcoming', 'confirmed', 'checked_in', 'pending_payment'].includes(status);

  const tabs = [
    { id: 'upcoming', label: 'Upcoming', count: bookings.filter((b) => isUpcoming(b.status)).length },
    { id: 'completed', label: 'Completed', count: bookings.filter((b) => b.status === 'completed').length },
    { id: 'cancelled', label: 'Cancelled', count: bookings.filter((b) => b.status === 'cancelled').length }
  ];

  const filtered = bookings.filter((b) =>
    activeTab === 'upcoming' ? isUpcoming(b.status) : b.status === activeTab
  );

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-2xl font-bold text-[#122525] tracking-tight">Bookings</h2>
        <p className="text-sm text-neutral-600 mt-0.5">
          Your stays, payment status and check-in details.
        </p>
      </div>

      {/* Tabs — full width on mobile */}
      <div className="flex w-full sm:w-auto sm:inline-flex items-center gap-1 bg-neutral-100 p-1 rounded-xl">
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`flex-1 sm:flex-none px-3.5 py-2 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors ${
                isActive ? 'bg-white text-[#122525] shadow-xs' : 'text-neutral-500 hover:text-[#122525]'
              }`}
            >
              <span>{tab.label}</span>
              {tab.count > 0 && (
                <span
                  className={`min-w-[18px] h-[18px] px-1 rounded-full text-[10px] font-bold flex items-center justify-center ${
                    isActive ? 'bg-[#018F8B] text-white' : 'bg-neutral-200 text-neutral-600'
                  }`}
                >
                  {tab.count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Bookings List */}
      <div className="space-y-3">
        {loading ? (
          [0, 1].map((i) => (
            <div key={i} className="bg-white rounded-xl border border-neutral-200 p-3 flex gap-3 animate-pulse">
              <div className="w-24 h-24 rounded-lg bg-neutral-100 shrink-0" />
              <div className="flex-1 space-y-2 py-1">
                <div className="h-3 w-1/3 bg-neutral-100 rounded" />
                <div className="h-4 w-3/4 bg-neutral-100 rounded" />
                <div className="h-3 w-1/2 bg-neutral-100 rounded" />
              </div>
            </div>
          ))
        ) : filtered.length === 0 ? (
          <div className="bg-white rounded-xl border border-neutral-200 px-6 py-12 text-center space-y-2">
            <div className="w-11 h-11 mx-auto rounded-full bg-neutral-100 flex items-center justify-center">
              <BookOpen className="w-5 h-5 text-neutral-400" />
            </div>
            <p className="text-sm font-medium text-[#122525]">No {activeTab} bookings</p>
            <p className="text-xs text-neutral-500">
              {activeTab === 'upcoming'
                ? 'When you book a stay, it will show up here.'
                : `Your ${activeTab} bookings will be listed here.`}
            </p>
          </div>
        ) : (
          filtered.map((b) => {
            const currency = b.currency === 'USD' ? '$' : '₦';
            const status = STATUS_META[b.status] || STATUS_META.upcoming;
            const escrow = ESCROW_META[b.escrowStatus] || ESCROW_META.held;
            const EscrowIcon = escrow.icon;
            const nights = nightsBetween(b.checkIn, b.checkOut);

            return (
              <div key={b.id} className="bg-white rounded-xl border border-neutral-200 overflow-hidden">
                <div className="flex gap-3 sm:gap-4 p-3 sm:p-4">
                  <img
                    src={b.image}
                    alt={b.property}
                    className="w-24 h-24 sm:w-32 sm:h-28 rounded-lg object-cover shrink-0"
                  />

                  <div className="flex-1 min-w-0 flex flex-col">
                    <span
                      className={`self-start text-[11px] font-semibold px-2 py-0.5 rounded-md ${status.className}`}
                    >
                      {status.label}
                    </span>

                    <h3 className="font-semibold text-sm sm:text-base text-[#122525] leading-snug line-clamp-2 mt-1.5">
                      {b.property}
                    </h3>

                    <div className="flex items-center gap-1 text-xs text-neutral-500 mt-0.5">
                      <MapPin className="w-3.5 h-3.5 text-neutral-400 shrink-0" />
                      <span className="truncate">{b.location}</span>
                    </div>

                    <div className="flex items-center gap-1 text-xs text-neutral-700 mt-1">
                      <CalendarDays className="w-3.5 h-3.5 text-neutral-400 shrink-0" />
                      <span className="truncate">
                        {formatDate(b.checkIn)} – {formatDate(b.checkOut, true)}
                        {nights ? ` · ${nights} night${nights > 1 ? 's' : ''}` : ''}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Price + escrow */}
                <div className="mx-3 sm:mx-4 py-2.5 border-t border-neutral-100 flex items-center justify-between gap-3">
                  <div className={`flex items-center gap-1.5 text-xs font-medium min-w-0 ${escrow.className}`}>
                    <EscrowIcon className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">{escrow.label}</span>
                  </div>
                  <span className="font-bold text-base text-[#122525] shrink-0">
                    {currency}
                    {Number(b.total || 0).toLocaleString()}
                  </span>
                </div>

                {/* Footer */}
                <div className="px-3 sm:px-4 py-2.5 bg-neutral-50/80 border-t border-neutral-100 flex items-center justify-between gap-3">
                  <span className="text-[11px] font-mono text-neutral-400 truncate">
                    {b.confirmationCode}
                  </span>
                  {onOpenChatWithHost && (
                    <button
                      type="button"
                      onClick={() => onOpenChatWithHost(b)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-neutral-200 bg-white hover:border-[#122525] text-[#122525] text-xs font-semibold transition-colors shrink-0"
                    >
                      <MessageSquare className="w-3.5 h-3.5" />
                      <span>Message host</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
