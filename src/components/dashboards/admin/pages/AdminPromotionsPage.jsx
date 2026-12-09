import React, { useState } from 'react';
import { Tag, Star, Megaphone, Plus, Eye, Clock } from 'lucide-react';
import AdminStatCards from '../AdminStatCards';

export default function AdminPromotionsPage() {
  const [promos, setPromos] = useState([]);

  const statusColors = {
    active: 'bg-[#018F8B]/10 text-[#017774] border-[#018F8B]/20',
    scheduled: 'bg-[#018F8B]/10 text-[#017774] border-[#018F8B]/20',
    expired: 'bg-neutral-100 text-neutral-600 border-neutral-200',
    paused: 'bg-[#CC9955]/10 text-[#8A6430] border-[#CC9955]/30'
  };

  const typeColors = {
    'Featured Listing': 'bg-[#CC9955]/10 text-[#8A6430]',
    'Discount Code': 'bg-[#018F8B]/10 text-[#017774]',
    'Sponsored Listing': 'bg-[#122525]/5 text-[#122525]'
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-[#122525] tracking-tight">Promotions</h2>
          <p className="text-sm text-neutral-600 mt-0.5">Manage homepage features, discount codes, and sponsored listing placements.</p>
        </div>
        <button className="flex items-center gap-2 px-4 py-2 rounded-xl bg-[#018F8B] hover:bg-[#017774] text-white text-xs font-semibold transition-colors">
          <Plus className="w-4 h-4" />
          Create Promotion
        </button>
      </div>

      {/* Summary */}
      <AdminStatCards
        items={[
          { label: 'Active campaigns', value: promos.filter(p => p.status === 'active').length, icon: Megaphone },
          { label: 'Scheduled', value: promos.filter(p => p.status === 'scheduled').length, icon: Clock, tone: 'warning' },
          { label: 'Total impressions', value: promos.reduce((acc, p) => acc + (p.impressions || 0), 0).toLocaleString(), icon: Eye }
        ]}
      />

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
