import React from 'react';
import { Wallet, Percent, Building2, AlertTriangle } from 'lucide-react';
import AdminStatCards from '../AdminStatCards';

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
      <AdminStatCards
        items={[
          { label: 'Escrow volume', value: '₦0.00', icon: Wallet, hint: 'Active escrow volume' },
          { label: 'Platform commission', value: '₦0.00', icon: Percent, hint: '0% fee · direct landlord model' },
          { label: 'Active listings', value: `${properties.length}`, icon: Building2, hint: 'Title deeds verified' },
          { label: 'Active disputes', value: '0', icon: AlertTriangle, tone: 'danger', hint: '0.0% dispute rate' }
        ]}
      />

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
