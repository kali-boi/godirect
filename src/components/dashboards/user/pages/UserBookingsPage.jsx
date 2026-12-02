import React, { useState, useEffect } from 'react';
import { MapPin, MessageSquare } from 'lucide-react';
import { useAuth } from '../../../../contexts/AuthContext';
import { getUserBookings } from '../../../../services/supabaseService';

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

  const escrowBadge = (status) => {
    if (status === 'released') return 'bg-[#018F8B]/10 text-[#018F8B]';
    if (status === 'held' || status === 'inspection_active') return 'bg-amber-50 text-amber-800';
    return 'bg-neutral-100 text-neutral-700';
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-[#122525] tracking-tight">Bookings</h2>
        <p className="text-sm text-neutral-600 mt-0.5">
          Upcoming stays, past reservations, and check-in details.
        </p>
      </div>

      {/* Tabs */}
      <div className="inline-flex items-center gap-1 bg-neutral-100 p-1 rounded-lg border border-neutral-200/80">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`px-3.5 py-1.5 rounded-md text-xs font-semibold flex items-center gap-1.5 transition-colors ${
              activeTab === tab.id
                ? 'bg-white text-[#122525] shadow-2xs'
                : 'text-neutral-600 hover:text-[#122525]'
            }`}
          >
            <span>{tab.label}</span>
            {tab.count > 0 && (
              <span className="px-1.5 py-0.5 rounded bg-neutral-100 text-[#122525] text-[10px] font-semibold">
                {tab.count}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Bookings List */}
      <div className="space-y-4">
        {loading ? (
          <div className="bg-white rounded-xl border border-neutral-200 p-10 text-center text-sm text-neutral-500">
            Loading bookings...
          </div>
        ) : filtered.length === 0 ? (
          <div className="bg-white rounded-xl border border-neutral-200 p-12 text-center text-sm text-neutral-500">
            No {activeTab} bookings yet.
          </div>
        ) : (
          filtered.map((b) => {
            const currency = b.currency === 'USD' ? '$' : '₦';
            return (
              <div
                key={b.id}
                className="bg-white rounded-xl border border-neutral-200 overflow-hidden"
              >
                <div className="flex flex-col sm:flex-row gap-4 p-4 sm:p-5">
                  <img
                    src={b.image}
                    alt={b.property}
                    className="w-full sm:w-32 h-36 sm:h-24 rounded-lg object-cover shrink-0"
                  />
                  <div className="flex-1 min-w-0 space-y-1.5">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <h3 className="font-semibold text-base text-[#122525] truncate">
                        {b.property}
                      </h3>
                      <span
                        className={`text-xs font-medium px-2.5 py-0.5 rounded-md capitalize shrink-0 ${escrowBadge(
                          b.escrowStatus
                        )}`}
                      >
                        Escrow: {b.escrowStatus || 'held'}
                      </span>
                    </div>

                    <div className="flex items-center gap-1 text-xs text-neutral-500">
                      <MapPin className="w-3.5 h-3.5 text-neutral-400 shrink-0" />
                      <span className="truncate">{b.location}</span>
                    </div>

                    <p className="text-xs text-neutral-600">
                      {b.checkIn} → {b.checkOut}
                    </p>

                    <div className="flex items-center justify-between pt-1">
                      <span className="font-bold text-base text-[#122525]">
                        {currency}
                        {Number(b.total || 0).toLocaleString()}
                      </span>
                      <span className="text-xs font-mono text-neutral-400">
                        {b.confirmationCode}
                      </span>
                    </div>
                  </div>
                </div>

                {onOpenChatWithHost && (
                  <div className="border-t border-neutral-100 bg-neutral-50/70 px-4 sm:px-5 py-3 flex items-center justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => onOpenChatWithHost(b)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#122525] hover:bg-[#1c3737] text-white text-xs font-semibold transition-colors"
                    >
                      <MessageSquare className="w-3.5 h-3.5" />
                      <span>Message host</span>
                    </button>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
