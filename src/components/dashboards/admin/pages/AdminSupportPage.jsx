import React, { useState } from 'react';
import { MessageSquare, CheckCircle2, Clock } from 'lucide-react';

export default function AdminSupportPage() {
  const [tickets, setTickets] = useState([]);

  const priorityColors = { High: 'text-red-600 bg-red-50', Medium: 'text-amber-600 bg-amber-50', Low: 'text-neutral-600 bg-neutral-100' };
  const statusColors = {
    open: 'bg-red-50 text-red-800 border-red-200',
    in_progress: 'bg-amber-50 text-amber-800 border-amber-200',
    resolved: 'bg-[#018F8B]/10 text-[#017774] border-[#018F8B]/20'
  };

  const resolve = (id) => setTickets(tickets.map(t => t.id === id ? { ...t, status: 'resolved' } : t));
  const progress = (id) => setTickets(tickets.map(t => t.id === id ? { ...t, status: 'in_progress' } : t));

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h2 className="text-2xl font-bold text-[#122525] tracking-tight">Support</h2>
        <p className="text-sm text-neutral-600 mt-0.5">Manage incoming help requests, technical inquiries, and user support tickets.</p>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-3 bg-white rounded-xl border border-neutral-200 divide-y sm:divide-y-0 sm:divide-x divide-neutral-100">
        {[
          { label: 'Open Tickets', value: tickets.filter(t => t.status === 'open').length, color: 'text-red-600', icon: Clock },
          { label: 'In Progress', value: tickets.filter(t => t.status === 'in_progress').length, color: 'text-amber-600', icon: MessageSquare },
          { label: 'Resolved This Month', value: tickets.filter(t => t.status === 'resolved').length, color: 'text-[#018F8B]', icon: CheckCircle2 }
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

      {/* Tickets List */}
      <div className="space-y-4">
        {tickets.length === 0 ? (
          <div className="bg-white rounded-xl border border-neutral-200 p-12 text-center text-xs text-neutral-400">
            No pending support tickets. Direct support requests submitted by renters or landlords will appear here.
          </div>
        ) : (
          tickets.map((t) => (
            <div key={t.id} className="bg-white p-4 sm:p-6 rounded-xl border border-neutral-200 space-y-4">
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <h4 className="font-semibold text-sm text-[#122525]">{t.subject}</h4>
                    <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${priorityColors[t.priority]}`}>
                      {t.priority}
                    </span>
                  </div>
                  <p className="text-xs text-neutral-500">{t.user} ({t.email}) • Created {t.createdDate} • Ticket #{t.id}</p>
                </div>
                <span className={`text-[11px] font-bold px-2.5 py-1 rounded-md border shrink-0 ${statusColors[t.status]}`}>
                  {t.status.replace('_', ' ')}
                </span>
              </div>

              <p className="text-xs text-neutral-600 bg-neutral-50 p-3 rounded-xl border border-neutral-100 leading-relaxed">
                "{t.lastMessage}"
              </p>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-neutral-100">
                {t.status === 'open' && (
                  <button onClick={() => progress(t.id)} className="px-3.5 py-1.5 rounded-xl border border-neutral-200 text-neutral-700 text-xs font-bold hover:bg-neutral-50">
                    Take Ticket
                  </button>
                )}
                {t.status !== 'resolved' && (
                  <button onClick={() => resolve(t.id)} className="px-4 py-1.5 rounded-xl bg-[#122525] text-white text-xs font-bold">
                    Mark Resolved
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>

    </div>
  );
}
