import React from 'react';

export default function LandlordAnalyticsPage({ properties = [] }) {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-[#122525] tracking-tight">Analytics</h2>
        <p className="text-sm text-neutral-600 mt-0.5">
          Listing performance, escrow payouts, and portfolio overview.
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Active listings', value: `${properties.length}`, sub: 'Published properties' },
          { label: 'Total payouts', value: '₦0', sub: 'Settled escrow earnings' },
          { label: 'Active bookings', value: '0', sub: 'Current stays' },
          { label: 'Portfolio rating', value: '—', sub: 'From guest reviews' }
        ].map((k, i) => (
          <div key={i} className="bg-white p-5 rounded-xl border border-neutral-200 space-y-1.5">
            <span className="text-xs font-medium text-neutral-500">{k.label}</span>
            <div className="text-2xl font-bold text-[#122525]">{k.value}</div>
            <span className="text-xs text-neutral-400">{k.sub}</span>
          </div>
        ))}
      </div>

      {/* Property Breakdown */}
      <div className="bg-white rounded-xl p-5 sm:p-6 border border-neutral-200 space-y-4">
        <h3 className="font-semibold text-base text-[#122525]">Portfolio breakdown</h3>
        {properties.length === 0 ? (
          <div className="text-center py-10 text-sm text-neutral-500">
            No properties in your portfolio yet.
          </div>
        ) : (
          <div className="divide-y divide-neutral-100">
            {properties.map((p) => {
              const priceFormatted = p.isShortLet
                ? `₦${Number(p.pricePerNight || p.price || 0).toLocaleString()} / night`
                : `₦${Number(p.pricePerYear || p.price || 0).toLocaleString()} / year`;

              return (
                <div key={p.id} className="py-4 first:pt-0 last:pb-0 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h4 className="font-semibold text-sm text-[#122525]">{p.title}</h4>
                    <span className="text-xs font-medium text-[#018F8B] bg-[#018F8B]/10 px-2.5 py-0.5 rounded-md">
                      {p.status || 'Active'}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                    <div>
                      <span className="text-neutral-400 block">Rate</span>
                      <span className="font-semibold text-[#122525]">{priceFormatted}</span>
                    </div>
                    <div>
                      <span className="text-neutral-400 block">Type</span>
                      <span className="font-medium text-neutral-700 capitalize">
                        {p.type || (p.isShortLet ? 'Short-let' : 'Annual lease')}
                      </span>
                    </div>
                    <div>
                      <span className="text-neutral-400 block">Location</span>
                      <span className="font-medium text-neutral-700">{p.location || 'Nigeria'}</span>
                    </div>
                    <div>
                      <span className="text-neutral-400 block">Escrow</span>
                      <span className="font-medium text-[#018F8B]">24h protection</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
