import React, { useState, useEffect } from 'react';
import { XCircle, DollarSign, CheckCircle2, Clock, RefreshCw } from 'lucide-react';
import { getAllEscrows } from '../../../../services/supabaseService';
import { supabase } from '../../../../lib/supabaseClient';

export default function AdminRefundsPage() {
  const [refunds, setRefunds] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchRefunds = async () => {
    setLoading(true);
    try {
      const data = await getAllEscrows();
      setRefunds((data || []).filter(e => e.status === 'refunded' || e.status === 'refund_requested'));
    } catch (err) {
      console.warn('Error fetching refunds:', err);
      setRefunds([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRefunds();
  }, []);

  const statusColors = {
    pending: 'bg-amber-50 text-amber-800 border-amber-200',
    refund_requested: 'bg-amber-50 text-amber-800 border-amber-200',
    approved: 'bg-[#018F8B]/10 text-[#017774] border-[#018F8B]/20',
    refunded: 'bg-[#018F8B]/10 text-[#017774] border-[#018F8B]/20',
    rejected: 'bg-red-50 text-red-800 border-red-200'
  };

  const approveRefund = async (id) => {
    try {
      await supabase.from('escrows').update({ status: 'refunded' }).eq('id', id);
      setRefunds(refunds.map(r => r.id === id ? { ...r, status: 'refunded' } : r));
    } catch (err) {
      console.error('Failed to approve refund:', err);
    }
  };

  const rejectRefund = async (id) => {
    try {
      await supabase.from('escrows').update({ status: 'vaulted' }).eq('id', id);
      setRefunds(refunds.filter(r => r.id !== id));
    } catch (err) {
      console.error('Failed to reject refund:', err);
    }
  };

  const totalRefundedValue = refunds
    .filter(r => r.status === 'refunded' || r.status === 'approved')
    .reduce((acc, r) => acc + Number(r.amount || 0), 0);

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-[#122525] tracking-tight">Refunds</h2>
          <p className="text-sm text-neutral-600 mt-0.5">Review, approve, and process guest refund requests. All refunds release from Escrow vault.</p>
        </div>
        <button 
          onClick={fetchRefunds}
          className="flex items-center gap-2 px-4 py-2 rounded-xl border border-neutral-200 bg-white hover:bg-neutral-50 text-xs font-bold text-neutral-700 shadow-xs"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-3 bg-white rounded-xl border border-neutral-200 divide-y sm:divide-y-0 sm:divide-x divide-neutral-100">
        {[
          { label: 'Pending Refund Requests', value: refunds.filter(r => r.status === 'pending' || r.status === 'refund_requested').length, color: 'text-amber-600', icon: Clock },
          { label: 'Approved & Settled', value: refunds.filter(r => r.status === 'refunded' || r.status === 'approved').length, color: 'text-[#018F8B]', icon: CheckCircle2 },
          { label: 'Total Refunded Value', value: `₦${totalRefundedValue.toLocaleString()}`, color: 'text-[#122525]', icon: DollarSign }
        ].map((s, i) => {
          const Icon = s.icon;
          return (
            <div key={i} className="flex items-center justify-between gap-3 px-4 py-3 sm:block sm:p-5 sm:space-y-2">
              <div className="flex items-center gap-2 sm:justify-between">
                <span className="text-xs sm:text-[11px] font-medium sm:font-bold text-neutral-500">{s.label}</span>
                <Icon className={`w-4 h-4 ${s.color}`} />
              </div>
              <div className={`text-lg sm:text-2xl font-bold ${s.color}`}>{s.value}</div>
            </div>
          );
        })}
      </div>

      {/* Refund Queue */}
      <div className="space-y-4">
        {refunds.length === 0 ? (
          <div className="bg-white rounded-xl border border-neutral-200 p-12 text-center text-xs text-neutral-400">
            No refund requests in the queue. All escrow disbursements are current.
          </div>
        ) : (
          refunds.map((r) => (
            <div key={r.id} className="bg-white p-5 rounded-xl border border-neutral-200 space-y-3">
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2">
                    <h4 className="font-semibold text-sm text-[#122525]">{r.guest || 'Guest'}</h4>
                    <span className="font-mono text-[11px] text-neutral-400">#{r.id}</span>
                  </div>
                  <p className="text-xs text-neutral-500">Property: {r.property}</p>
                </div>
                <div className="flex flex-col items-end gap-1.5">
                  <span className={`text-[11px] font-bold px-2.5 py-1 rounded-md border capitalize ${statusColors[r.status] || statusColors.pending}`}>
                    {r.status?.replace('_', ' ')}
                  </span>
                  <span className="font-bold text-lg text-[#122525]">₦{Number(r.amount || 0).toLocaleString()}</span>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-neutral-100">
                {(r.status === 'pending' || r.status === 'refund_requested') && (
                  <>
                    <button onClick={() => rejectRefund(r.id)} className="px-3.5 py-1.5 rounded-xl border border-red-200 text-red-700 text-xs font-bold hover:bg-red-50">
                      Reject
                    </button>
                    <button onClick={() => approveRefund(r.id)} className="px-4 py-1.5 rounded-xl bg-[#122525] text-white text-xs font-bold">
                      Approve & Refund Escrow
                    </button>
                  </>
                )}
              </div>
            </div>
          ))
        )}
      </div>

    </div>
  );
}
