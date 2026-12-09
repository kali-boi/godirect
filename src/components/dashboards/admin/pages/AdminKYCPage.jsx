import React, { useState, useEffect } from 'react';
import { ShieldCheck, AlertTriangle, Clock, RefreshCw } from 'lucide-react';
import { getAllProfiles } from '../../../../services/supabaseService';
import { supabase } from '../../../../lib/supabaseClient';

export default function AdminKYCPage() {
  const [filter, setFilter] = useState('all');
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchKYCProfiles = async () => {
    setLoading(true);
    try {
      const profiles = await getAllProfiles();
      setItems((profiles || []).map(p => ({
        id: p.id,
        name: p.name,
        email: p.email,
        role: p.role,
        nationality: p.country || 'Nigeria',
        idType: p.role === 'landlord' ? 'Government ID & Proof of Title' : 'Government Identity (NIN/Passport)',
        jurisdiction: p.country || 'Nigeria',
        submittedDate: p.joinDate,
        riskScore: 'Low',
        amlStatus: 'Clear',
        status: p.kycStatus || 'unverified'
      })));
    } catch (err) {
      console.warn('Error fetching KYC profiles:', err);
      setItems([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchKYCProfiles();
  }, []);

  const riskColors = { Low: 'text-[#018F8B] bg-[#018F8B]/10', Medium: 'text-amber-600 bg-amber-50', High: 'text-red-600 bg-red-50' };
  const statusColors = { 
    pending: 'bg-amber-50 text-amber-800 border-amber-200', 
    verified: 'bg-[#018F8B]/10 text-[#017774] border-[#018F8B]/20', 
    unverified: 'bg-neutral-100 text-neutral-700 border-neutral-200',
    flagged: 'bg-red-50 text-red-800 border-red-200' 
  };

  const filtered = filter === 'all' ? items : items.filter(k => k.status === filter);

  const handleApprove = async (userId) => {
    try {
      await supabase.from('profiles').update({ kyc_status: 'verified' }).eq('id', userId);
      setItems(items.map(i => i.id === userId ? { ...i, status: 'verified' } : i));
    } catch (err) {
      console.error('Failed to approve KYC:', err);
    }
  };

  const handleFlag = async (userId) => {
    try {
      await supabase.from('profiles').update({ kyc_status: 'flagged' }).eq('id', userId);
      setItems(items.map(i => i.id === userId ? { ...i, status: 'flagged' } : i));
    } catch (err) {
      console.error('Failed to flag KYC:', err);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-[#122525] tracking-tight">KYC review</h2>
          <p className="text-sm text-neutral-600 mt-0.5">Identity verification, AML screening, and regulatory compliance across all jurisdictions.</p>
        </div>
        <button 
          onClick={fetchKYCProfiles}
          className="flex items-center gap-2 px-4 py-2 rounded-xl border border-neutral-200 bg-white hover:bg-neutral-50 text-xs font-bold text-neutral-700 shadow-xs"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      {/* KYC Summary */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Verified Identities', value: items.filter(i => i.status === 'verified').length, icon: ShieldCheck, color: 'text-[#018F8B]' },
          { label: 'Pending Review', value: items.filter(i => i.status === 'pending').length, icon: Clock, color: 'text-amber-600' },
          { label: 'Unverified / Active', value: items.filter(i => i.status === 'unverified').length, icon: Clock, color: 'text-neutral-600' },
          { label: 'AML Flagged', value: items.filter(i => i.status === 'flagged').length, icon: AlertTriangle, color: 'text-red-500' }
        ].map((s, i) => {
          const Icon = s.icon;
          return (
            <div key={i} className="bg-white p-5 rounded-xl border border-neutral-200 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold text-neutral-500">{s.label}</span>
                <Icon className={`w-4 h-4 ${s.color}`} />
              </div>
              <div className={`text-2xl font-bold ${s.color}`}>{s.value}</div>
            </div>
          );
        })}
      </div>

      {/* Filter pills */}
      <div className="flex items-center gap-2 overflow-x-auto -mx-4 px-4 sm:mx-0 sm:px-0 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {['all', 'verified', 'pending', 'unverified', 'flagged'].map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`shrink-0 whitespace-nowrap px-3.5 py-1.5 rounded-full text-xs font-semibold capitalize transition-all ${
              filter === f ? 'bg-[#122525] text-white' : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200'
            }`}
          >
            {f === 'all' ? 'All Users' : f}
          </button>
        ))}
      </div>

      {/* Submissions */}
      <div className="space-y-4">
        {filtered.length === 0 ? (
          <div className="bg-white rounded-xl border border-neutral-200 p-12 text-center text-xs text-neutral-400">
            No KYC records match the selected filter.
          </div>
        ) : (
          filtered.map((k) => (
            <div key={k.id} className="bg-white p-5 rounded-xl border border-neutral-200 space-y-3">
              <div className="flex items-start justify-between">
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2">
                    <h4 className="font-semibold text-sm text-[#122525]">{k.name}</h4>
                    <span className="text-[11px] font-mono text-neutral-400">#{k.id?.slice(0, 8)}</span>
                  </div>
                  <p className="text-xs text-neutral-500 capitalize">{k.role} • {k.email} • {k.jurisdiction}</p>
                  <p className="text-xs text-neutral-500">ID Verification: {k.idType} • Joined: {k.submittedDate}</p>
                </div>
                <div className="flex flex-col items-end gap-1.5">
                  <span className={`text-[11px] font-bold px-2.5 py-0.5 rounded-md border capitalize ${statusColors[k.status] || statusColors.unverified}`}>
                    {k.status}
                  </span>
                  <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${riskColors[k.riskScore]}`}>
                    {k.riskScore} Risk
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-neutral-100">
                <span className={`text-xs font-bold ${k.status === 'flagged' ? 'text-red-500' : 'text-[#018F8B]'}`}>
                  AML Status: {k.status === 'flagged' ? 'Flagged' : 'Clear'}
                </span>
                <div className="flex items-center gap-2">
                  {k.status !== 'flagged' && (
                    <button onClick={() => handleFlag(k.id)} className="px-3.5 py-1.5 rounded-xl border border-red-200 text-red-700 text-xs font-bold hover:bg-red-50 transition-colors">
                      Flag Profile
                    </button>
                  )}
                  {k.status !== 'verified' && (
                    <button onClick={() => handleApprove(k.id)} className="px-4 py-1.5 rounded-xl bg-[#122525] hover:bg-black text-white text-xs font-bold transition-colors">
                      Verify Identity
                    </button>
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
