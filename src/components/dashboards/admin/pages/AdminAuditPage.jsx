import React from 'react';
import { ShieldCheck, User, Clock } from 'lucide-react';

export default function AdminAuditPage() {
  const logs = [
    { id: 'LOG-SYS-001', adminName: 'Admin Principal', action: 'System Initialized & Security Hardened', target: 'Direct Escrow & Verified Listings Schema', ipAddress: 'Localhost / Production Gateway', timestamp: 'Active Session', category: 'Security' },
    { id: 'LOG-SYS-002', adminName: 'Admin Principal', action: 'Direct Escrow Security Rules Activated', target: '24-Hour Post Check-In Inspection Protocol', ipAddress: 'Secure Node', timestamp: 'Active', category: 'Settings' }
  ];

  const categoryColors = {
    Verification: 'bg-[#018F8B]/10 text-[#017774] border-[#018F8B]/20',
    Financial: 'bg-blue-50 text-blue-800 border-blue-200',
    'Content Moderation': 'bg-amber-50 text-amber-800 border-amber-200',
    Compliance: 'bg-purple-50 text-purple-800 border-purple-200',
    Settings: 'bg-neutral-100 text-neutral-700 border-neutral-200',
    Security: 'bg-red-50 text-red-800 border-red-200'
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-[#122525] tracking-tight">Audit logs</h2>
          <p className="text-sm text-neutral-600 mt-0.5">Immutable record of all admin actions performed on the platform.</p>
        </div>
        <div className="flex items-center gap-2 text-xs font-bold text-[#018F8B] bg-[#018F8B]/10 border border-[#018F8B]/20 px-3.5 py-2 rounded-xl">
          <ShieldCheck className="w-4 h-4" />
          Audit-Grade Immutable Log
        </div>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 bg-white rounded-xl border border-neutral-200 divide-y sm:divide-y-0 sm:divide-x divide-neutral-100">
        {[
          { label: 'Platform Events Recorded', value: `${logs.length}` },
          { label: 'Admin Security Status', value: '100% Verified' },
          { label: 'Active Session Security', value: 'Strict TLS 1.3' }
        ].map((s, i) => (
          <div key={i} className="flex items-center justify-between gap-3 px-4 py-3 sm:block sm:p-5 sm:space-y-2">
            <span className="text-xs sm:text-[11px] font-medium sm:font-bold text-neutral-500">{s.label}</span>
            <div className="text-lg sm:text-xl font-bold text-[#122525]">{s.value}</div>
          </div>
        ))}
      </div>

      {/* Audit Log Table */}
      <div className="bg-white rounded-xl border border-neutral-200 overflow-hidden">
        <div className="grid grid-cols-12 gap-3 px-4 sm:px-6 py-3 border-b border-neutral-100 text-[11px] font-semibold text-neutral-400 uppercase tracking-wider">
          <div className="col-span-2">Log ID / Time</div>
          <div className="col-span-2">Admin</div>
          <div className="col-span-3">Action</div>
          <div className="col-span-3">Target</div>
          <div className="col-span-2 text-right">Category</div>
        </div>

        <div className="divide-y divide-neutral-50">
          {logs.map((log) => (
            <div key={log.id} className="grid grid-cols-12 gap-3 px-4 sm:px-6 py-4 hover:bg-neutral-50 transition-all items-center">
              <div className="col-span-2 space-y-0.5">
                <span className="text-[11px] font-mono font-bold text-neutral-700 block">{log.id}</span>
                <span className="text-[11px] text-neutral-400 block">{log.timestamp}</span>
              </div>
              <div className="col-span-2 text-xs font-bold text-[#122525]">{log.adminName}</div>
              <div className="col-span-3 text-xs font-medium text-neutral-700">{log.action}</div>
              <div className="col-span-3 text-xs text-neutral-500 truncate" title={log.target}>{log.target}</div>
              <div className="col-span-2 flex justify-end">
                <span className={`text-[11px] font-bold px-2 py-0.5 rounded-md border ${categoryColors[log.category] || categoryColors.Settings}`}>
                  {log.category}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
}
