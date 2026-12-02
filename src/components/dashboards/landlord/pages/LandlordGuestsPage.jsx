import React, { useState } from 'react';
import { Users, ShieldCheck } from 'lucide-react';

export default function LandlordGuestsPage() {
  const [guests] = useState([]);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-[#122525] tracking-tight">Guests</h2>
        <p className="text-sm text-neutral-600 mt-0.5">
          History of verified guests and tenants who have booked your properties.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          { label: 'Total guests', value: guests.length },
          { label: 'Repeat guests', value: guests.filter((g) => g.staysCount > 1).length },
          { label: 'Verified IDs', value: guests.filter((g) => g.verified).length }
        ].map((s, i) => (
          <div key={i} className="bg-white p-5 rounded-xl border border-neutral-200 space-y-1">
            <span className="text-xs font-medium text-neutral-500">{s.label}</span>
            <div className="text-2xl font-bold text-[#122525]">{s.value}</div>
          </div>
        ))}
      </div>

      <div className="space-y-3">
        {guests.length === 0 ? (
          <div className="bg-white rounded-xl border border-neutral-200 p-12 text-center space-y-2">
            <Users className="w-7 h-7 text-neutral-300 mx-auto" />
            <p className="text-sm font-semibold text-[#122525]">No guests yet</p>
            <p className="text-xs text-neutral-500">
              Verified guests who book your listings will appear here.
            </p>
          </div>
        ) : (
          guests.map((g) => (
            <div
              key={g.id}
              className="bg-white p-4 sm:p-5 rounded-xl border border-neutral-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <img src={g.avatar} alt={g.name} className="w-11 h-11 rounded-full object-cover shrink-0" />
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <h4 className="font-semibold text-sm text-[#122525] truncate">{g.name}</h4>
                    {g.verified && (
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-[#018F8B]">
                        <ShieldCheck className="w-3.5 h-3.5" /> Verified
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-neutral-500">
                    {g.staysCount} stays · Last stay: {g.lastStay}
                  </p>
                </div>
              </div>
              <div className="sm:text-right">
                <span className="text-sm font-bold text-[#122525] block">{g.totalSpent}</span>
                <span className="text-xs text-neutral-400">Total paid</span>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
