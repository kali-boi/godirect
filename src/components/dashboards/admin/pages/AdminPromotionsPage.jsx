import React, { useState } from 'react';
import { Tag, Star, Megaphone, Plus } from 'lucide-react';

export default function AdminPromotionsPage() {
  const [promos, setPromos] = useState([]);

  const statusColors = {
    active: 'bg-[#018F8B]/10 text-[#017774] border-[#018F8B]/20',
    scheduled: 'bg-blue-50 text-blue-800 border-blue-200',
    expired: 'bg-neutral-100 text-neutral-600 border-neutral-200',
    paused: 'bg-amber-50 text-amber-800 border-amber-200'
  };

  const typeColors = {
    'Featured Listing': 'bg-amber-50 text-amber-800',
    'Discount Code': 'bg-blue-50 text-blue-800',
    'Sponsored Listing': 'bg-purple-50 text-purple-800'
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-[#122525] tracking-tight">Promotions</h2>
          <p className="text-sm text-neutral-600 mt-0.5">Manage homepage features, discount codes, and sponsored listing placements.</p>
        </div>
        <button className="flex items-center gap-2 px-4 py-2 rounded-xl bg-amber-500 text-neutral-950 text-xs font-bold">
          <Plus className="w-4 h-4" />
          Create Promotion
        </button>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-3 bg-white rounded-xl border border-neutral-200 divide-y sm:divide-y-0 sm:divide-x divide-neutral-100">
        {[
          { label: 'Active Campaigns', value: promos.filter(p => p.status === 'active').length, color: 'text-[#018F8B]' },
          { label: 'Scheduled', value: promos.filter(p => p.status === 'scheduled').length, color: 'text-blue-600' },
          { label: 'Total Impressions', value: promos.reduce((acc, p) => acc + (p.impressions || 0), 0).toLocaleString(), color: 'text-[#122525]' }
        ].map((s, i) => (
          <div key={i} className="flex items-center justify-between gap-3 px-4 py-3 sm:block sm:p-5 sm:space-y-2">
            <span className="text-xs sm:text-[11px] font-medium sm:font-bold text-neutral-500">{s.label}</span>
            <div className={`text-lg sm:text-2xl font-bold ${s.color}`}>{s.value}</div>
          </div>
        ))}
      </div>

      {/* Promo Cards */}
      <div className="space-y-4">
        {promos.length === 0 ? (
          <div className="bg-white rounded-xl border border-neutral-200 p-12 text-center text-xs text-neutral-400">
            No active promotions or discount campaigns configured.
          </div>
        ) : (
          promos.map((p) => (
            <div key={p.id} className="bg-white p-5 rounded-xl border border-neutral-200 space-y-3">
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${typeColors[p.type] || 'bg-neutral-100'}`}>
                      {p.type}
                    </span>
                    <h4 className="font-semibold text-sm text-[#122525]">{p.title}</h4>
                  </div>
                  <p className="text-xs text-neutral-500">Placement: {p.placement} • Schedule: {p.startDate} - {p.endDate}</p>
                </div>
                <span className={`text-[11px] font-bold px-2.5 py-1 rounded-md border ${statusColors[p.status]}`}>
                  {p.status}
                </span>
              </div>
            </div>
          ))
        )}
      </div>

    </div>
  );
}
