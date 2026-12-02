import React, { useState } from 'react';
import { Lock, Calendar, CreditCard, ShieldCheck, Plus } from 'lucide-react';

export default function UserSupportPage() {
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ subject: '', category: '', message: '' });
  const [tickets, setTickets] = useState([]);

  const quickTopics = [
    { label: 'Escrow & payments', category: 'Escrow & Payments', icon: Lock },
    { label: 'Inspections', category: 'Property Inspections', icon: Calendar },
    { label: 'Bookings', category: 'Booking Confirmation', icon: CreditCard },
    { label: 'ID verification', category: 'Identity & KYC', icon: ShieldCheck }
  ];

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.subject || !form.category || !form.message) return;
    const newTicket = {
      id: `TKT-${Date.now().toString().slice(-6)}`,
      subject: form.subject,
      category: form.category,
      message: form.message,
      submittedDate: 'Today',
      status: 'open'
    };
    setTickets([newTicket, ...tickets]);
    setShowForm(false);
    setForm({ subject: '', category: '', message: '' });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold text-[#122525] tracking-tight">Help &amp; support</h2>
          <p className="text-sm text-neutral-600 mt-0.5">
            Get help with escrow payments, inspections, or bookings.
          </p>
        </div>
        {!showForm && (
          <button
            type="button"
            onClick={() => setShowForm(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#122525] hover:bg-[#1c3737] text-white text-xs font-semibold transition-colors self-start sm:self-auto shrink-0"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>New request</span>
          </button>
        )}
      </div>

      {/* Quick Topic Shortcuts */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {quickTopics.map((topic) => {
          const Icon = topic.icon;
          return (
            <button
              key={topic.label}
              type="button"
              onClick={() => {
                setForm((prev) => ({ ...prev, category: topic.category }));
                setShowForm(true);
              }}
              className="bg-white p-4 rounded-xl border border-neutral-200 hover:border-neutral-300 transition-colors flex items-center gap-2.5 text-left"
            >
              <Icon className="w-4 h-4 text-[#018F8B] shrink-0" />
              <span className="font-medium text-xs sm:text-sm text-[#122525]">{topic.label}</span>
            </button>
          );
        })}
      </div>

      {/* Form */}
      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="bg-white rounded-xl border border-neutral-200 p-5 sm:p-6 space-y-4"
        >
          <h3 className="font-semibold text-base text-[#122525]">Contact support</h3>
          <div className="space-y-3">
            <div>
              <label className="text-xs font-semibold text-neutral-700 block mb-1">Subject</label>
              <input
                type="text"
                required
                placeholder="Brief summary of your question..."
                value={form.subject}
                onChange={(e) => setForm({ ...form, subject: e.target.value })}
                className="w-full h-10 px-3 border border-neutral-200 rounded-lg bg-neutral-50 focus:bg-white focus:border-[#018F8B] text-sm outline-none"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-neutral-700 block mb-1">Topic</label>
              <select
                required
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="w-full h-10 px-3 border border-neutral-200 rounded-lg bg-neutral-50 focus:bg-white focus:border-[#018F8B] text-sm outline-none"
              >
                <option value="">Select a topic...</option>
                <option>Escrow &amp; Payments</option>
                <option>Property Inspections</option>
                <option>Booking Confirmation</option>
                <option>Identity &amp; KYC</option>
                <option>Other</option>
              </select>
            </div>
            <div>
              <label className="text-xs font-semibold text-neutral-700 block mb-1">Message</label>
              <textarea
                rows={4}
                required
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
                placeholder="Tell us how we can help..."
                className="w-full p-3 border border-neutral-200 rounded-lg bg-neutral-50 focus:bg-white focus:border-[#018F8B] text-sm resize-none outline-none"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="px-4 py-2 rounded-lg border border-neutral-200 text-xs font-semibold text-neutral-700 hover:bg-neutral-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-lg bg-[#122525] hover:bg-[#1c3737] text-white text-xs font-semibold"
              >
                Send message
              </button>
            </div>
          </div>
        </form>
      )}

      {/* Tickets */}
      <div className="space-y-3">
        {tickets.length === 0 ? (
          <div className="bg-white rounded-xl border border-neutral-200 p-12 text-center space-y-2">
            <p className="text-sm font-semibold text-[#122525]">No support requests</p>
            <p className="text-xs text-neutral-500">
              Select a topic above or click New request if you need help.
            </p>
          </div>
        ) : (
          tickets.map((t) => (
            <div key={t.id} className="bg-white p-5 rounded-xl border border-neutral-200 space-y-2.5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="text-xs font-mono text-neutral-400">
                    {t.id} · {t.submittedDate}
                  </span>
                  <h4 className="font-semibold text-sm text-[#122525] mt-0.5">{t.subject}</h4>
                  <span className="text-xs text-neutral-500">{t.category}</span>
                </div>
                <span className="text-xs font-medium px-2.5 py-0.5 rounded-md bg-amber-50 text-amber-800 capitalize">
                  {t.status}
                </span>
              </div>
              <p className="text-sm text-neutral-600 leading-relaxed">{t.message}</p>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
