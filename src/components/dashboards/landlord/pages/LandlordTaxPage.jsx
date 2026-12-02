import React, { useState } from 'react';
import { Download, Receipt } from 'lucide-react';

export default function LandlordTaxPage() {
  const [incomeStatements] = useState([]);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-[#122525] tracking-tight">Statements</h2>
        <p className="text-sm text-neutral-600 mt-0.5">
          Monthly and annual payout summaries for your records and tax filings.
        </p>
      </div>

      <div className="bg-neutral-100/80 border border-neutral-200 rounded-xl p-4 text-xs text-neutral-700 leading-relaxed">
        <strong className="text-[#122525]">Tax note:</strong> Statements reflect your rental payouts through GoDirect. Hosts are responsible for reporting rental income to FIRS or their applicable State Internal Revenue Service.
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          { label: 'Gross income (YTD)', value: '₦0' },
          { label: 'Platform fees', value: '₦0' },
          { label: 'Net payouts (YTD)', value: '₦0' }
        ].map((s, i) => (
          <div key={i} className="bg-white p-5 rounded-xl border border-neutral-200 space-y-1">
            <span className="text-xs font-medium text-neutral-500">{s.label}</span>
            <div className="text-2xl font-bold text-[#122525]">{s.value}</div>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-xl border border-neutral-200 overflow-hidden">
        {incomeStatements.length === 0 ? (
          <div className="p-12 text-center space-y-2">
            <Receipt className="w-7 h-7 text-neutral-300 mx-auto" />
            <p className="text-sm font-semibold text-[#122525]">No statements yet</p>
            <p className="text-xs text-neutral-500">
              Payout statements will be compiled automatically as bookings settle.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-neutral-200 bg-neutral-50 text-neutral-500 font-semibold">
                  <th className="py-3 px-4">Period</th>
                  <th className="py-3 px-4">Gross</th>
                  <th className="py-3 px-4">Net</th>
                  <th className="py-3 px-4 text-right">Receipt</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {incomeStatements.map((s, i) => (
                  <tr key={i} className="hover:bg-neutral-50">
                    <td className="py-3.5 px-4 font-semibold text-[#122525]">{s.period}</td>
                    <td className="py-3.5 px-4 text-neutral-700">{s.grossIncome}</td>
                    <td className="py-3.5 px-4 font-semibold text-[#018F8B]">{s.netIncome}</td>
                    <td className="py-3.5 px-4 text-right">
                      <button type="button" className="p-1.5 rounded-lg hover:bg-neutral-100 text-neutral-600">
                        <Download className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
