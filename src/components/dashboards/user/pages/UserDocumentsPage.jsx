import React, { useState } from 'react';
import { FileText, Download } from 'lucide-react';

export default function UserDocumentsPage() {
  const [documents] = useState([]);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-[#122525] tracking-tight">Leases &amp; receipts</h2>
        <p className="text-sm text-neutral-600 mt-0.5">
          Download tenancy agreements, escrow receipts, and inspection summaries.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          { label: 'All documents', value: documents.length },
          { label: 'Lease agreements', value: documents.filter((d) => d.type === 'Lease Agreement').length },
          { label: 'Escrow receipts', value: documents.filter((d) => d.type === 'Receipt').length }
        ].map((s, i) => (
          <div key={i} className="bg-white p-5 rounded-xl border border-neutral-200 space-y-1">
            <span className="text-xs font-medium text-neutral-500">{s.label}</span>
            <div className="text-2xl font-bold text-[#122525]">{s.value}</div>
          </div>
        ))}
      </div>

      <div className="space-y-3">
        {documents.length === 0 ? (
          <div className="bg-white rounded-xl border border-neutral-200 p-12 text-center space-y-2">
            <FileText className="w-7 h-7 text-neutral-300 mx-auto" />
            <p className="text-sm font-semibold text-[#122525]">No documents yet</p>
            <p className="text-xs text-neutral-500 max-w-md mx-auto">
              Digital lease agreements and payment receipts will appear here automatically after you complete a booking.
            </p>
          </div>
        ) : (
          documents.map((doc) => (
            <div
              key={doc.id}
              className="bg-white p-4 rounded-xl border border-neutral-200 flex items-center justify-between gap-4"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-lg bg-neutral-100 flex items-center justify-center text-[#122525] shrink-0">
                  <FileText className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <h4 className="font-semibold text-sm text-[#122525] truncate">{doc.name}</h4>
                  <p className="text-xs text-neutral-500 truncate">
                    {doc.property} · {doc.generatedDate}
                  </p>
                </div>
              </div>
              <button
                type="button"
                className="p-2 rounded-lg hover:bg-neutral-100 text-neutral-600 shrink-0"
                aria-label="Download document"
              >
                <Download className="w-4 h-4" />
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
