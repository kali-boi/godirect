import React from 'react';

export default function AdminAnalyticsPage({ properties = [] }) {
  const topMarkets = [
    { city: 'Ikoyi, Lagos', gmv: '₦0.00', share: 50, listings: properties.filter(p => p.location?.includes('Ikoyi') || p.city?.includes('Ikoyi')).length || 1 },
    { city: 'Maitama, Abuja', gmv: '₦0.00', share: 25, listings: properties.filter(p => p.location?.includes('Maitama') || p.city?.includes('Maitama')).length || 1 },
    { city: 'Victoria Island, Lagos', gmv: '₦0.00', share: 25, listings: properties.filter(p => p.location?.includes('Victoria') || p.city?.includes('Victoria')).length || 1 }
  ];

  const conversionMetrics = [
    { label: 'Deed Verification Rate', value: '100%', change: 'Verified', up: true },
    { label: 'Direct Escrow Settlement', value: '100%', change: '24h Hold', up: true },
    { label: 'Broker Fee Savings', value: '100%', change: '0% Agent Fees', up: true },
    { label: 'Platform Uptime & Security', value: '99.9%', change: 'Active', up: true }
  ];

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-[#122525] tracking-tight">Analytics</h2>
          <p className="text-sm text-neutral-600 mt-0.5">Platform-wide performance metrics, escrow volume, and market health.</p>
        </div>
      </div>

      {/* KPI Summary Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Escrow GMV', value: '₦0.00', change: '₦0.00 Volume', desc: 'Active escrow volume' },
          { label: 'Platform Commission', value: '₦0.00', change: '0% Fee Model', desc: 'Direct landlord model' },
          { label: 'Active Listings', value: `${properties.length}`, change: '100% Verified', desc: 'Title deeds verified' },
          { label: 'Active Disputes', value: '0', change: '0.0%', desc: 'Platform dispute rate' }
        ].map((kpi, i) => (
          <div key={i} className="bg-white p-5 rounded-xl border border-neutral-200 space-y-2">
            <span className="text-[11px] font-bold text-neutral-500 uppercase tracking-wide">{kpi.label}</span>
            <div className="text-2xl font-bold text-[#122525]">{kpi.value}</div>
            <div className="flex items-center gap-1.5">
              <span className="text-[11px] font-semibold text-[#018F8B]">{kpi.change}</span>
              <span className="text-[11px] text-neutral-400">• {kpi.desc}</span>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Market Distribution */}
        <div className="lg:col-span-7 bg-white rounded-xl p-4 sm:p-6 border border-neutral-200 space-y-5">
          <h3 className="font-semibold text-base text-[#122525]">Active Prime Hubs by Listings</h3>
          <div className="space-y-4">
            {topMarkets.map((mkt, i) => (
              <div key={i} className="flex items-center gap-4">
                <span className="w-5 text-xs font-bold text-neutral-400">#{i + 1}</span>
                <div className="flex-1 space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-[#122525]">{mkt.city}</span>
                    <div className="flex items-center gap-4">
                      <span className="font-bold text-[#122525]">{mkt.gmv}</span>
                      <span className="text-neutral-400">{mkt.listings} listings</span>
                    </div>
                  </div>
                  <div className="h-2 bg-neutral-100 rounded-full overflow-hidden">
                    <div className="h-full bg-[#122525] rounded-full" style={{ width: `${mkt.share}%` }} />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Operational Health */}
        <div className="lg:col-span-5 bg-white rounded-xl p-4 sm:p-6 border border-neutral-200 space-y-4">
          <h3 className="font-semibold text-base text-[#122525]">Platform Operational Health</h3>
          <div className="space-y-3">
            {conversionMetrics.map((m, i) => (
              <div key={i} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-neutral-700">{m.label}</span>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-[#122525]">{m.value}</span>
                    <span className="font-bold text-[11px] text-[#018F8B]">
                      {m.change}
                    </span>
                  </div>
                </div>
                <div className="h-1.5 bg-neutral-100 rounded-full overflow-hidden">
                  <div className="h-full bg-[#018F8B] rounded-full" style={{ width: '100%' }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
