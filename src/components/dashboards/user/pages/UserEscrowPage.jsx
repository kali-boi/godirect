import React, { useState, useEffect } from 'react';
import { Lock, CheckCircle2, Clock, ShieldCheck } from 'lucide-react';
import { useAuth } from '../../../../contexts/AuthContext';
import { getEscrowTransactions } from '../../../../services/supabaseService';

export default function UserEscrowPage() {
  const { user } = useAuth();
  const [escrows, setEscrows] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user?.id) {
      getEscrowTransactions(user.id).then((data) => {
        setEscrows(data || []);
        setLoading(false);
      });
    } else {
      setEscrows([]);
      setLoading(false);
    }
  }, [user]);

  const statusStyles = {
    held: { bg: 'bg-amber-50 text-amber-800', icon: Lock, label: 'Held in escrow' },
    vaulted: { bg: 'bg-amber-50 text-amber-800', icon: Lock, label: 'Held in escrow' },
    inspection_active: { bg: 'bg-amber-50 text-amber-800', icon: Lock, label: '24h check-in window' },
    released: { bg: 'bg-[#018F8B]/10 text-[#018F8B]', icon: CheckCircle2, label: 'Released to host' },
    pending: { bg: 'bg-neutral-100 text-neutral-700', icon: Clock, label: 'Pending' }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-[#122525] tracking-tight">Escrow &amp; payments</h2>
        <p className="text-sm text-neutral-600 mt-0.5">
          Track protected payments. Funds stay in escrow until 24 hours after check-in.
        </p>
      </div>

      {/* How it works */}
      <div className="bg-[#122525] text-white rounded-xl p-5 sm:p-6 space-y-4">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-[#CC9955]" />
          <h3 className="font-semibold text-sm text-white">How 24-hour check-in escrow works</h3>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
          {[
            { step: '1', title: 'Payment held', desc: 'Your payment is stored securely in escrow rather than sent straight to the landlord.' },
            { step: '2', title: '24h check-in window', desc: 'Confirm the property matches the listing, power, and amenities on arrival.' },
            { step: '3', title: 'Host payout', desc: 'After 24 hours with no dispute, funds are released automatically to the owner.' }
          ].map((s) => (
            <div key={s.step} className="flex items-start gap-2.5">
              <span className="w-5 h-5 rounded-full bg-white/15 text-[#CC9955] text-[11px] font-semibold flex items-center justify-center shrink-0">
                {s.step}
              </span>
              <div>
                <p className="font-semibold text-white">{s.title}</p>
                <p className="text-white/70 leading-relaxed mt-0.5">{s.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Escrow Transactions */}
      <div className="space-y-4">
        {loading ? (
          <div className="bg-white rounded-xl border border-neutral-200 p-10 text-center text-sm text-neutral-500">
            Loading escrow records...
          </div>
        ) : escrows.length === 0 ? (
          <div className="bg-white rounded-xl border border-neutral-200 p-12 text-center space-y-2">
            <p className="text-sm font-semibold text-[#122525]">No escrow transactions yet</p>
            <p className="text-xs text-neutral-500">
              When you reserve a short-let or lease through GoDirect, your escrow status and timeline will appear here.
            </p>
          </div>
        ) : (
          escrows.map((e) => {
            const style = statusStyles[e.status] || statusStyles.held;
            const StatusIcon = style.icon;
            return (
              <div
                key={e.id}
                className="bg-white rounded-xl border border-neutral-200 p-5 sm:p-6 space-y-4"
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div>
                    <h4 className="font-semibold text-base text-[#122525]">{e.property}</h4>
                    <p className="text-xs text-neutral-500 mt-0.5">
                      Ref: <span className="font-mono">{e.id}</span> · {e.depositedDate}
                    </p>
                  </div>

                  <div className="flex flex-col sm:items-end gap-1.5">
                    <span
                      className={`text-xs font-medium px-2.5 py-1 rounded-md inline-flex items-center gap-1.5 self-start sm:self-auto ${style.bg}`}
                    >
                      <StatusIcon className="w-3.5 h-3.5" />
                      {style.label}
                    </span>
                    <span className="text-xl font-bold text-[#122525]">
                      ₦{Number(e.amount || 0).toLocaleString('en-NG')}
                    </span>
                  </div>
                </div>

                {Array.isArray(e.timeline) && e.timeline.length > 0 && (
                  <div className="space-y-2 pt-3 border-t border-neutral-100">
                    {e.timeline.map((step, i) => (
                      <div key={i} className="flex items-center justify-between gap-3 text-xs">
                        <div className="flex items-center gap-2.5">
                          <span
                            className={`w-2 h-2 rounded-full shrink-0 ${
                              step.done ? 'bg-[#018F8B]' : 'bg-neutral-300'
                            }`}
                          />
                          <span className={step.done ? 'font-medium text-[#122525]' : 'text-neutral-400'}>
                            {step.label}
                          </span>
                        </div>
                        <span className="text-neutral-400 shrink-0">{step.date}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
