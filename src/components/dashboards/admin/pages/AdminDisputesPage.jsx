import React, { useState, useEffect } from 'react';
import { AlertTriangle, CheckCircle2, XCircle, MessageSquare, RefreshCw } from 'lucide-react';
import { getAllDisputes } from '../../../../services/supabaseService';
import { supabase } from '../../../../lib/supabaseClient';

export default function AdminDisputesPage() {
  const [disputes, setDisputes] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchDisputes = async () => {
    setLoading(true);
    try {
      const data = await getAllDisputes();
      setDisputes(data || []);
    } catch (err) {
      console.warn('Error fetching disputes:', err);
      setDisputes([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDisputes();
  }, []);

  const priorityColors = { High: 'text-red-600 bg-red-50', Medium: 'text-amber-600 bg-amber-50', Low: 'text-neutral-600 bg-neutral-100' };
  const statusColors = {
    open: 'bg-red-50 text-red-800 border-red-200',
    under_review: 'bg-amber-50 text-amber-800 border-amber-200',
    resolved: 'bg-[#018F8B]/10 text-[#017774] border-[#018F8B]/20'
  };

  const resolveDispute = async (id) => {
    try {
      await supabase.from('disputes').update({ status: 'resolved' }).eq('id', id);
      setDisputes(disputes.map(d => d.id === id ? { ...d, status: 'resolved' } : d));
    } catch (err) {
      console.error('Failed to resolve dispute:', err);
    }
  };

  const escalate = async (id) => {
    try {
      await supabase.from('disputes').update({ status: 'under_review' }).eq('id', id);
      setDisputes(disputes.map(d => d.id === id ? { ...d, status: 'under_review', priority: 'High' } : d));
    } catch (err) {
      console.error('Failed to escalate dispute:', err);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-[#122525] tracking-tight">Disputes</h2>
          <p className="text-sm text-neutral-600 mt-0.5">Mediate guest-host disputes, manage escrow release decisions, and log resolutions.</p>
        </div>
        <button 
          onClick={fetchDisputes}
          className="flex items-center gap-2 px-4 py-2 rounded-xl border border-neutral-200 bg-white hover:bg-neutral-50 text-xs font-bold text-neutral-700 shadow-xs"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
        {[
          { label: 'Open Disputes', value: disputes.filter(d => d.status === 'open').length, color: 'text-red-600', icon: AlertTriangle },
          { label: 'Under Review', value: disputes.filter(d => d.status === 'under_review').length, color: 'text-amber-600', icon: MessageSquare },
          { label: 'Resolved', value: disputes.filter(d => d.status === 'resolved').length, color: 'text-[#018F8B]', icon: CheckCircle2 }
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

      {/* Disputes List */}
      <div className="space-y-4">
        {disputes.length === 0 ? (
          <div className="bg-white rounded-xl border border-neutral-200 p-12 text-center text-xs text-neutral-400">
            Zero active disputes. All transactions, check-ins, and escrow holds are running smoothly without flags.
          </div>
        ) : (
          disputes.map((d) => (
            <div key={d.id} className="bg-white p-4 sm:p-6 rounded-xl border border-neutral-200 space-y-4">
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <h4 className="font-semibold text-sm text-[#122525]">{d.type || 'Escrow Dispute'}</h4>
                    <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${priorityColors[d.priority || 'Medium']}`}>
                      {d.priority || 'Standard'} Priority
                    </span>
                  </div>
                  <p className="text-xs text-neutral-500">{d.property || d.bookings?.properties?.title} • Dispute #{d.id?.slice(0, 8)}</p>
                </div>
                <span className={`text-[11px] font-bold px-2.5 py-1 rounded-md border shrink-0 ${statusColors[d.status] || statusColors.open}`}>
                  {d.status?.replace('_', ' ')}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-4 text-xs">
                <div className="p-3 rounded-xl bg-neutral-50 border border-neutral-100">
                  <span className="text-[11px] font-semibold text-neutral-400 uppercase block mb-0.5">Raised By</span>
                  <span className="font-bold text-[#122525]">{d.raisedBy || d.raised_by || 'Guest'}</span>
                </div>
                <div className="p-3 rounded-xl bg-neutral-50 border border-neutral-100">
                  <span className="text-[11px] font-semibold text-neutral-400 uppercase block mb-0.5">Against</span>
                  <span className="font-bold text-[#122525]">{d.against || 'Host'}</span>
                </div>
              </div>

              <p className="text-xs text-neutral-600 bg-neutral-50 p-3 rounded-xl border border-neutral-100 leading-relaxed">
                "{d.description || d.reason || 'No description provided.'}"
              </p>

              <div className="flex items-center justify-between pt-2 border-t border-neutral-100">
                <span className="text-xs font-bold text-[#122525]">Escrow at Risk: ₦{Number(d.amount || 0).toLocaleString()}</span>
                {d.status !== 'resolved' && (
                  <div className="flex items-center gap-2">
                    {d.status === 'open' && (
                      <button onClick={() => escalate(d.id)} className="px-3.5 py-1.5 rounded-xl border border-amber-300 text-amber-700 text-xs font-bold">
                        Escalate
                      </button>
                    )}
                    <button onClick={() => resolveDispute(d.id)} className="px-4 py-1.5 rounded-xl bg-[#122525] text-white text-xs font-bold">
                      Mark Resolved
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))
        )}
      </div>

    </div>
  );
}
