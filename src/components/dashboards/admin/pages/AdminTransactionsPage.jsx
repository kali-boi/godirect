import React, { useState, useEffect } from 'react';
import { CheckCircle2, Clock, XCircle, DollarSign, Download, RefreshCw, Percent, Lock } from 'lucide-react';
import AdminStatCards from '../AdminStatCards';
import { getAllEscrows } from '../../../../services/supabaseService';

export default function AdminTransactionsPage() {
  const [filterStatus, setFilterStatus] = useState('all');
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchTransactions = async () => {
    setLoading(true);
    try {
      const escrows = await getAllEscrows();
      setTransactions(escrows || []);
    } catch (err) {
      console.warn('Error loading transactions:', err);
      setTransactions([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTransactions();
  }, []);

  const totalVolume = transactions.reduce((acc, curr) => acc + Number(curr.amount || 0), 0);
  const platformCut = Math.round(totalVolume * 0.05);
  const inEscrow = transactions
    .filter(t => t.status === 'inspection_active' || t.status === 'vaulted' || t.status === 'held')
    .reduce((acc, curr) => acc + Number(curr.amount || 0), 0);
  const hostPayouts = transactions
    .filter(t => t.status === 'released')
    .reduce((acc, curr) => acc + Number(curr.amount || 0), 0);
  const totalRefunded = transactions
    .filter(t => t.status === 'refunded')
    .reduce((acc, curr) => acc + Number(curr.amount || 0), 0);

  const statusColors = {
    completed: 'bg-[#018F8B]/10 text-[#017774] border-[#018F8B]/20',
    released: 'bg-[#018F8B]/10 text-[#017774] border-[#018F8B]/20',
    held: 'bg-[#CC9955]/10 text-[#8A6430] border-[#CC9955]/30',
    inspection_active: 'bg-[#CC9955]/10 text-[#8A6430] border-[#CC9955]/30',
    vaulted: 'bg-[#018F8B]/10 text-[#017774] border-[#018F8B]/20',
    refunded: 'bg-red-50 text-red-800 border-red-200',
    pending: 'bg-neutral-100 text-neutral-700 border-neutral-200'
  };

  const statusIcons = {
    completed: <CheckCircle2 className="w-3.5 h-3.5 text-[#018F8B]" />,
    released: <CheckCircle2 className="w-3.5 h-3.5 text-[#018F8B]" />,
    held: <Clock className="w-3.5 h-3.5 text-[#CC9955]" />,
    inspection_active: <Clock className="w-3.5 h-3.5 text-[#CC9955]" />,
    vaulted: <Clock className="w-3.5 h-3.5 text-[#018F8B]" />,
    refunded: <XCircle className="w-3.5 h-3.5 text-red-500" />
  };

  const filtered = filterStatus === 'all' 
    ? transactions 
    : transactions.filter(t => t.status === filterStatus);

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-[#122525] tracking-tight">Transactions</h2>
          <p className="text-sm text-neutral-600 mt-0.5">Full audit trail of all platform escrow deposits, payouts, and refunds.</p>
        </div>
        <button 
          onClick={fetchTransactions}
          className="flex items-center gap-2 px-4 py-2 rounded-xl border border-neutral-200 bg-white hover:bg-neutral-50 text-xs font-bold text-neutral-700 transition-all shadow-xs"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      {/* Summary Cards */}
      <AdminStatCards
        items={[
          { label: 'Total volume', value: `₦${totalVolume.toLocaleString()}`, icon: DollarSign },
          { label: 'Platform cut (5%)', value: `₦${platformCut.toLocaleString()}`, icon: Percent },
          { label: 'In escrow', value: `₦${inEscrow.toLocaleString()}`, icon: Lock, tone: 'warning' },
          { label: 'Host payouts', value: `₦${hostPayouts.toLocaleString()}`, icon: CheckCircle2 },
          { label: 'Refunded', value: `₦${totalRefunded.toLocaleString()}`, icon: XCircle, tone: 'danger' }
        ]}
      />

      {/* Filter Pills */}
      <div className="flex items-center gap-2 overflow-x-auto -mx-4 px-4 sm:mx-0 sm:px-0 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {['all', 'inspection_active', 'vaulted', 'released', 'refunded'].map((f) => (
          <button
            key={f}
            onClick={() => setFilterStatus(f)}
            className={`shrink-0 whitespace-nowrap px-3.5 py-1.5 rounded-full text-xs font-semibold capitalize transition-all ${
              filterStatus === f ? 'bg-[#122525] text-white' : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200'
            }`}
          >
            {f === 'all' ? 'All Transactions' : f.replace('_', ' ')}
          </button>
        ))}
      </div>

      {/* Transactions Table */}
      <div className="bg-white rounded-xl border border-neutral-200 overflow-hidden">
        <div className="hidden md:grid grid-cols-12 gap-4 px-4 sm:px-6 py-3 border-b border-neutral-100 text-[11px] font-semibold text-neutral-400 uppercase tracking-wider">
          <div className="col-span-3">Txn ID / Code</div>
          <div className="col-span-2">Type</div>
          <div className="col-span-3">Property</div>
          <div className="col-span-2">Guest</div>
          <div className="col-span-1">Amount</div>
          <div className="col-span-1 text-right">Status</div>
        </div>

        <div className="divide-y divide-neutral-50">
          {filtered.length === 0 ? (
            <div className="p-12 text-center text-xs text-neutral-400">
              No transactions recorded in database yet. Live transactions will appear here as bookings are placed.
            </div>
          ) : (
            filtered.map((txn) => (
              <div key={txn.id} className="flex flex-col md:grid md:grid-cols-12 gap-1.5 md:gap-4 px-4 sm:px-6 py-4 hover:bg-neutral-50 transition-colors md:items-center">
                <div className="md:col-span-3 text-xs font-mono font-semibold text-[#122525] truncate">{txn.id}</div>
                <div className="hidden md:block md:col-span-2 text-xs font-medium text-neutral-700">Direct Escrow</div>
                <div className="md:col-span-3 text-xs text-neutral-700 font-medium truncate">{txn.property}</div>
                <div className="md:col-span-2 text-xs text-neutral-500 md:font-bold md:text-[#122525] truncate">{txn.guest}</div>
                <div className="flex items-center justify-between md:contents pt-1 md:pt-0">
                <div className="md:col-span-1 text-xs font-bold text-[#122525]">₦{Number(txn.amount || 0).toLocaleString()}</div>
                <div className="md:col-span-1 flex md:justify-end">
                  <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md border text-[11px] font-bold capitalize ${statusColors[txn.status] || statusColors.pending}`}>
                    {statusIcons[txn.status]}
                    {txn.status?.replace('_', ' ')}
                  </span>
                </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

    </div>
  );
}
