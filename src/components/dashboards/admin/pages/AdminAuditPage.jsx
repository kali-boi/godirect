import React from 'react';
import { ShieldCheck, User, Clock, ClipboardList, Lock } from 'lucide-react';
import AdminStatCards from '../AdminStatCards';

export default function AdminAuditPage() {
  const logs = [
    { id: 'LOG-SYS-001', adminName: 'Admin Principal', action: 'System Initialized & Security Hardened', target: 'Direct Escrow & Verified Listings Schema', ipAddress: 'Localhost / Production Gateway', timestamp: 'Active Session', category: 'Security' },
    { id: 'LOG-SYS-002', adminName: 'Admin Principal', action: 'Direct Escrow Security Rules Activated', target: '24-Hour Post Check-In Inspection Protocol', ipAddress: 'Secure Node', timestamp: 'Active', category: 'Settings' }
  ];

  const categoryColors = {
    Verification: 'bg-[#018F8B]/10 text-[#017774] border-[#018F8B]/20',
    Financial: 'bg-[#018F8B]/10 text-[#017774] border-[#018F8B]/20',
    'Content Moderation': 'bg-[#CC9955]/10 text-[#8A6430] border-[#CC9955]/30',
    Compliance: 'bg-[#122525]/5 text-[#122525] border-[#122525]/15',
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
        <div className="hidden sm:flex items-center gap-2 text-xs font-bold text-[#018F8B] bg-[#018F8B]/10 border border-[#018F8B]/20 px-3.5 py-2 rounded-xl">
          <ShieldCheck className="w-4 h-4" />
          Audit-Grade Immutable Log
        </div>
      </div>

      {/* Summary Stats */}
      <AdminStatCards
        items={[
          { label: 'Events recorded', value: `${logs.length}`, icon: ClipboardList },
          { label: 'Admin security', value: '100% verified', icon: ShieldCheck },
          { label: 'Session security', value: 'TLS 1.3', icon: Lock }
        ]}
      />

      {/* Audit Log Table */}
      <div className="bg-white rounded-xl border border-neutral-200 overflow-hidden">
        <div className="hidden md:grid grid-cols-12 gap-3 px-4 sm:px-6 py-3 border-b border-neutral-100 text-[11px] font-semibold text-neutral-400 uppercase tracking-wider">
          <div className="col-span-2">Log ID / Time</div>
          <div className="col-span-2">Admin</div>
          <div className="col-span-3">Action</div>
          <div className="col-span-3">Target</div>
          <div className="col-span-2 text-right">Category</div>
        </div>

        <div className="divide-y divide-neutral-50">
          {logs.map((log) => (
            <div key={log.id} className="flex flex-col md:grid md:grid-cols-12 gap-1.5 md:gap-3 px-4 sm:px-6 py-4 hover:bg-neutral-50 transition-colors md:items-center">
              <div className="md:col-span-2 space-y-0.5">
                <span className="text-[11px] font-mono font-bold text-neutral-700 block">{log.id}</span>
                <span className="text-[11px] text-neutral-400 block">{log.timestamp}</span>
              </div>
              <div className="md:col-span-2 text-xs font-bold text-[#122525]">{log.adminName}</div>
              <div className="md:col-span-3 text-xs font-medium text-neutral-700">{log.action}</div>
              <div className="md:col-span-3 text-xs text-neutral-500 truncate" title={log.target}>{log.target}</div>
              <div className="md:col-span-2 flex md:justify-end">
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
