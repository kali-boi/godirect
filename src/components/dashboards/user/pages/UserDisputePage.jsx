import React, { useState } from 'react';
import { AlertCircle, ShieldCheck, Plus } from 'lucide-react';

export default function UserDisputePage() {
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ booking: '', type: '', description: '' });
  const [disputes, setDisputes] = useState([]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.booking || !form.type || !form.description) return;
    const newDispute = {
      id: `DSP-${Date.now().toString().slice(-6)}`,
      booking: form.booking,
      type: form.type,
      description: form.description,
      submittedDate: 'Today',
      status: 'open'
    };
    setDisputes([newDispute, ...disputes]);
    setShowForm(false);
    setForm({ booking: '', type: '', description: '' });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold text-[#122525] tracking-tight">Disputes</h2>
          <p className="text-sm text-neutral-600 mt-0.5">
            Report an issue within 24 hours of check-in to pause escrow release.
          </p>
        </div>
        {!showForm && (
          <button
            type="button"
            onClick={() => setShowForm(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#122525] hover:bg-[#1c3737] text-white text-xs font-semibold transition-colors self-start sm:self-auto shrink-0"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Open a dispute</span>
          </button>
        )}
      </div>

      {/* Info Banner */}
      <div className="bg-neutral-100/80 border border-neutral-200 rounded-xl p-4 flex items-start gap-3 text-xs text-neutral-700">
        <AlertCircle className="w-4 h-4 text-[#018F8B] shrink-0 mt-0.5" />
        <p className="leading-relaxed">
          If a property doesn&apos;t match its listing or has critical power/water issues on arrival, file a claim within 24 hours of check-in. Escrow funds remain held until our team resolves it.
        </p>
      </div>

      {/* Form */}
      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="bg-white rounded-xl border border-neutral-200 p-5 sm:p-6 space-y-4"
        >
          <h3 className="font-semibold text-base text-[#122525]">File a dispute</h3>

          <div className="space-y-3 text-sm">
            <div>
              <label className="text-xs font-semibold text-neutral-700 block mb-1">
                Booking reference
              </label>
              <input
                type="text"
                required
                placeholder="e.g. BKG-482910"
                value={form.booking}
                onChange={(e) => setForm({ ...form, booking: e.target.value })}
                className="w-full h-10 px-3 rounded-lg border border-neutral-200 bg-neutral-50 focus:bg-white focus:border-[#018F8B] text-sm outline-none"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-neutral-700 block mb-1">Reason</label>
              <select
                required
                value={form.type}
                onChange={(e) => setForm({ ...form, type: e.target.value })}
                className="w-full h-10 px-3 rounded-lg border border-neutral-200 bg-neutral-50 focus:bg-white focus:border-[#018F8B] text-sm outline-none"
              >
                <option value="">Select a reason...</option>
                <option value="Property Misrepresentation">Property does not match listing</option>
                <option value="Power / Utility Outage">Power, generator, or water failure</option>
                <option value="Access / Check-in Denied">Check-in or access issue</option>
                <option value="Billing Issue">Billing or unauthorized charge</option>
              </select>
            </div>

            <div>
              <label className="text-xs font-semibold text-neutral-700 block mb-1">Details</label>
              <textarea
                rows={4}
                required
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="Describe what happened..."
                className="w-full p-3 rounded-lg border border-neutral-200 bg-neutral-50 focus:bg-white focus:border-[#018F8B] text-sm outline-none resize-none"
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
                Submit dispute
              </button>
            </div>
          </div>
        </form>
      )}

      {/* List */}
      <div className="space-y-3">
        {disputes.length === 0 ? (
          <div className="bg-white rounded-xl border border-neutral-200 p-12 text-center space-y-2">
            <ShieldCheck className="w-7 h-7 text-[#018F8B] mx-auto" />
            <p className="text-sm font-semibold text-[#122525]">No open disputes</p>
            <p className="text-xs text-neutral-500">
              All of your bookings are in good standing.
            </p>
          </div>
        ) : (
          disputes.map((d) => (
            <div key={d.id} className="bg-white rounded-xl border border-neutral-200 p-5 space-y-3">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="text-xs font-mono text-neutral-400">
                    {d.id} · {d.submittedDate}
                  </span>
                  <h4 className="font-semibold text-sm text-[#122525] mt-0.5">{d.type}</h4>
                  <p className="text-xs text-neutral-500">Booking: {d.booking}</p>
                </div>
                <span className="text-xs font-medium px-2.5 py-0.5 rounded-md bg-amber-50 text-amber-800 capitalize">
                  {d.status}
                </span>
              </div>
              <p className="text-sm text-neutral-600 leading-relaxed">{d.description}</p>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
