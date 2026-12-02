import React, { useState } from 'react';
import { Wrench, Plus } from 'lucide-react';

export default function LandlordMaintenancePage() {
  const [tasks, setTasks] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ title: '', property: '', notes: '' });

  const handleAdd = (e) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    setTasks([
      {
        id: `mnt-${Date.now()}`,
        title: form.title.trim(),
        property: form.property.trim() || 'General',
        notes: form.notes.trim(),
        status: 'pending',
        date: new Date().toLocaleDateString('en-GB')
      },
      ...tasks
    ]);
    setForm({ title: '', property: '', notes: '' });
    setShowForm(false);
  };

  const complete = (id) =>
    setTasks(tasks.map((t) => (t.id === id ? { ...t, status: 'completed' } : t)));

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold text-[#122525] tracking-tight">Maintenance</h2>
          <p className="text-sm text-neutral-600 mt-0.5">
            Track repair logs, servicing, and post-stay upkeep for your properties.
          </p>
        </div>
        {!showForm && (
          <button
            type="button"
            onClick={() => setShowForm(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#122525] hover:bg-[#1c3737] text-white text-xs font-semibold transition-colors self-start sm:self-auto shrink-0"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Log task</span>
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          { label: 'Pending', value: tasks.filter((t) => t.status === 'pending').length },
          { label: 'Completed', value: tasks.filter((t) => t.status === 'completed').length },
          { label: 'Total logged', value: tasks.length }
        ].map((s, i) => (
          <div key={i} className="bg-white p-5 rounded-xl border border-neutral-200 space-y-1">
            <span className="text-xs font-medium text-neutral-500">{s.label}</span>
            <div className="text-2xl font-bold text-[#122525]">{s.value}</div>
          </div>
        ))}
      </div>

      {showForm && (
        <form
          onSubmit={handleAdd}
          className="bg-white rounded-xl border border-neutral-200 p-5 space-y-3"
        >
          <h3 className="font-semibold text-sm text-[#122525]">Log maintenance task</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="text"
              required
              placeholder="Task (e.g. Service standby generator)"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="h-10 px-3 rounded-lg border border-neutral-200 bg-neutral-50 focus:bg-white focus:border-[#018F8B] text-sm outline-none"
            />
            <input
              type="text"
              placeholder="Property name"
              value={form.property}
              onChange={(e) => setForm({ ...form, property: e.target.value })}
              className="h-10 px-3 rounded-lg border border-neutral-200 bg-neutral-50 focus:bg-white focus:border-[#018F8B] text-sm outline-none"
            />
          </div>
          <textarea
            rows={2}
            placeholder="Notes or contractor details (optional)"
            value={form.notes}
            onChange={(e) => setForm({ ...form, notes: e.target.value })}
            className="w-full p-3 rounded-lg border border-neutral-200 bg-neutral-50 focus:bg-white focus:border-[#018F8B] text-sm outline-none resize-none"
          />
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="px-4 py-2 rounded-lg border border-neutral-200 text-xs font-semibold text-neutral-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-[#122525] text-white text-xs font-semibold"
            >
              Save task
            </button>
          </div>
        </form>
      )}

      <div className="space-y-3">
        {tasks.length === 0 ? (
          <div className="bg-white rounded-xl border border-neutral-200 p-12 text-center space-y-2">
            <Wrench className="w-7 h-7 text-neutral-300 mx-auto" />
            <p className="text-sm font-semibold text-[#122525]">No maintenance tasks</p>
            <p className="text-xs text-neutral-500">
              Log generator servicing, AC checks, or plumbing repairs to keep track here.
            </p>
          </div>
        ) : (
          tasks.map((t) => (
            <div
              key={t.id}
              className="bg-white p-4 sm:p-5 rounded-xl border border-neutral-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div className="space-y-0.5 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <h4 className="font-semibold text-sm text-[#122525]">{t.title}</h4>
                  <span
                    className={`text-xs font-medium px-2 py-0.5 rounded-md capitalize ${
                      t.status === 'completed'
                        ? 'bg-[#018F8B]/10 text-[#018F8B]'
                        : 'bg-amber-50 text-amber-800'
                    }`}
                  >
                    {t.status}
                  </span>
                </div>
                <p className="text-xs text-neutral-500">
                  {t.property} · Logged {t.date}
                </p>
                {t.notes && <p className="text-xs text-neutral-600 pt-1">{t.notes}</p>}
              </div>

              {t.status !== 'completed' && (
                <button
                  type="button"
                  onClick={() => complete(t.id)}
                  className="px-3.5 py-2 rounded-lg bg-[#122525] hover:bg-[#1c3737] text-white text-xs font-semibold shrink-0 self-start sm:self-auto"
                >
                  Mark done
                </button>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
