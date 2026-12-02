import React, { useState } from 'react';
import { FileText, Download } from 'lucide-react';

export default function LandlordDocumentsPage() {
  const [documents] = useState([]);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-[#122525] tracking-tight">Documents</h2>
        <p className="text-sm text-neutral-600 mt-0.5">
          Title deeds, ownership records, and verification files for your listings.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          { label: 'Total documents', value: documents.length },
          { label: 'Verified', value: documents.filter((d) => d.status === 'verified').length },
          { label: 'Pending review', value: documents.filter((d) => d.status === 'pending').length }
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
            <p className="text-sm font-semibold text-[#122525]">No documents uploaded yet</p>
            <p className="text-xs text-neutral-500 max-w-md mx-auto">
              Title deeds and verification records uploaded when listing a property will appear here.
            </p>
          </div>
        ) : (
          documents.map((d) => (
            <div
              key={d.id}
              className="bg-white p-4 rounded-xl border border-neutral-200 flex items-center justify-between gap-4"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-9 h-9 rounded-lg bg-neutral-100 flex items-center justify-center text-[#122525] shrink-0">
                  <FileText className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <h4 className="font-semibold text-sm text-[#122525] truncate">{d.name}</h4>
                  <p className="text-xs text-neutral-500 truncate">{d.uploadedDate}</p>
                </div>
              </div>
              <button
                type="button"
                className="p-2 rounded-lg hover:bg-neutral-100 text-neutral-600 shrink-0"
                aria-label="Download"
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
