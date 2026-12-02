import React from 'react';

export default function AdminRegionsPage({ properties = [] }) {
  const countCity = (keyword) =>
    properties.filter(
      (p) =>
        (p.city || '').toLowerCase().includes(keyword) ||
        (p.state || '').toLowerCase().includes(keyword) ||
        (p.location || '').toLowerCase().includes(keyword)
    ).length;

  const regions = [
    {
      name: 'Lagos State',
      areas: 'Ikoyi, Victoria Island, Lekki Phase 1, Banana Island, Ikeja',
      currency: 'NGN (₦)',
      vat: '7.5%',
      listings: countCity('lagos'),
      status: 'active'
    },
    {
      name: 'Abuja (FCT)',
      areas: 'Maitama, Wuse 2, Guzape, Asokoro, Jabi',
      currency: 'NGN (₦)',
      vat: '7.5%',
      listings: countCity('abuja'),
      status: 'active'
    },
    {
      name: 'Rivers State',
      areas: 'Old GRA, New GRA, Peter Odili Road, Port Harcourt',
      currency: 'NGN (₦)',
      vat: '7.5%',
      listings: countCity('rivers') + countCity('port harcourt'),
      status: 'active'
    }
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-[#122525] tracking-tight">Operating regions</h2>
        <p className="text-sm text-neutral-600 mt-0.5">
          Active Nigerian markets, currency settings, and regional listing coverage.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          { label: 'Active markets', value: regions.length },
          { label: 'Currency', value: 'NGN (₦)' },
          { label: 'Total listings', value: properties.length }
        ].map((s, i) => (
          <div key={i} className="bg-white p-5 rounded-xl border border-neutral-200 space-y-1">
            <span className="text-xs font-medium text-neutral-500">{s.label}</span>
            <div className="text-2xl font-bold text-[#122525]">{s.value}</div>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-xl border border-neutral-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50 text-neutral-500 font-semibold">
                <th className="py-3 px-4">Region</th>
                <th className="py-3 px-4">Covered areas</th>
                <th className="py-3 px-4">Currency</th>
                <th className="py-3 px-4">Listings</th>
                <th className="py-3 px-4 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {regions.map((r) => (
                <tr key={r.name} className="hover:bg-neutral-50">
                  <td className="py-3.5 px-4 font-semibold text-[#122525] whitespace-nowrap">
                    {r.name}
                  </td>
                  <td className="py-3.5 px-4 text-neutral-600">{r.areas}</td>
                  <td className="py-3.5 px-4 text-neutral-700 whitespace-nowrap">{r.currency}</td>
                  <td className="py-3.5 px-4 font-semibold text-[#122525]">{r.listings}</td>
                  <td className="py-3.5 px-4 text-right">
                    <span className="text-xs font-medium px-2 py-0.5 rounded-md bg-[#018F8B]/10 text-[#018F8B] capitalize">
                      {r.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
