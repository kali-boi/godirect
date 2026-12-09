import React, { useState } from 'react';
import { Eye, Flag, CheckCircle2, XCircle, Building2, ShieldCheck } from 'lucide-react';

export default function AdminContentPage() {
  const [items, setItems] = useState([]);

  const statusColors = {
    pending_review: 'bg-amber-50 text-amber-800 border-amber-200',
    cleared: 'bg-[#018F8B]/10 text-[#017774] border-[#018F8B]/20',
    removed: 'bg-red-50 text-red-800 border-red-200'
  };

  const clearItem = (id) => setItems(items.map(i => i.id === id ? { ...i, status: 'cleared' } : i));
  const removeItem = (id) => setItems(items.map(i => i.id === id ? { ...i, status: 'removed' } : i));

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h2 className="text-2xl font-bold text-[#122525] tracking-tight">Content moderation</h2>
        <p className="text-sm text-neutral-600 mt-0.5">Review flagged listings, reported property media, and fraud prevention alerts.</p>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-3 bg-white rounded-xl border border-neutral-200 divide-y sm:divide-y-0 sm:divide-x divide-neutral-100">
        {[
          { label: 'Pending Moderation', value: items.filter(i => i.status === 'pending_review').length, color: 'text-amber-600' },
          { label: 'Cleared Listings', value: items.filter(i => i.status === 'cleared').length, color: 'text-[#018F8B]' },
          { label: 'Removed Listings', value: items.filter(i => i.status === 'removed').length, color: 'text-red-500' }
        ].map((s, i) => (
          <div key={i} className="flex items-center justify-between gap-3 px-4 py-3 sm:block sm:p-5 sm:space-y-2">
            <span className="text-xs sm:text-[11px] font-medium sm:font-bold text-neutral-500">{s.label}</span>
            <div className={`text-lg sm:text-2xl font-bold ${s.color}`}>{s.value}</div>
          </div>
        ))}
      </div>

      {/* Flagged Listings */}
      <div className="space-y-4">
        {items.length === 0 ? (
          <div className="bg-white rounded-xl border border-neutral-200 p-12 text-center text-xs text-neutral-400 space-y-2">
            <ShieldCheck className="w-8 h-8 text-[#018F8B] mx-auto mb-2" />
            <p className="font-bold text-neutral-700">No Flagged Listings in Queue</p>
            <p>All active marketplace listings comply with title deed verification and authentic photo standards.</p>
          </div>
        ) : (
          items.map((item) => (
            <div key={item.id} className="bg-white p-5 rounded-xl border border-neutral-200">
              <div className="flex gap-4">
                <img src={item.image} alt={item.listingTitle} className="w-20 h-20 rounded-xl object-cover shrink-0" />
                <div className="flex-1 space-y-2">
                  <div className="flex items-start justify-between">
                    <div>
                      <h4 className="font-semibold text-sm text-[#122525]">{item.listingTitle}</h4>
                      <p className="text-xs text-neutral-500">Host: {item.listingHost} • Reported by: {item.reportedBy}</p>
                      <p className="text-xs text-neutral-400">{item.reportedDate} • Report #{item.id}</p>
                    </div>
                    <span className={`text-[11px] font-bold px-2.5 py-0.5 rounded-md border shrink-0 ${statusColors[item.status]}`}>
                      {item.status.replace('_', ' ')}
                    </span>
                  </div>

                  <div className="p-2.5 rounded-xl bg-red-50 border border-red-100 text-xs text-red-800 leading-relaxed">
                    <Flag className="w-3 h-3 inline mr-1" />
                    {item.flaggedReason}
                  </div>

                  {item.status === 'pending_review' && (
                    <div className="flex items-center gap-2 pt-1">
                      <button onClick={() => clearItem(item.id)} className="px-3.5 py-1.5 rounded-xl border border-[#018F8B]/20 text-[#017774] text-xs font-bold hover:bg-[#018F8B]/10">
                        Clear — Listing OK
                      </button>
                      <button onClick={() => removeItem(item.id)} className="px-4 py-1.5 rounded-xl bg-red-600 text-white text-xs font-bold hover:bg-red-700">
                        Remove Listing
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))
        )}
      </div>

    </div>
  );
}
