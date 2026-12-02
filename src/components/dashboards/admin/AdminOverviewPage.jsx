import React from 'react';
import { DollarSign, Building2, ShieldCheck, Users } from 'lucide-react';

export default function AdminOverviewPage({
  properties = [],
  verifications = [],
  inspectionRequests = [],
  usersCount = 0,
  totalGMV = 0,
  handleApprove,
  setActiveNav
}) {
  const pendingCount = verifications.filter(
    (v) => v.status === 'pending' || v.verificationStatus === 'pending'
  ).length;

  const kpis = [
    {
      label: 'Platform GMV',
      value: `₦${Number(totalGMV || 0).toLocaleString()}`,
      hint: 'Total escrow volume',
      icon: DollarSign,
      nav: 'escrow'
    },
    {
      label: 'Active listings',
      value: properties.length,
      hint: 'Published properties',
      icon: Building2,
      nav: 'listings'
    },
    {
      label: 'Pending deeds',
      value: pendingCount,
      hint: 'Awaiting verification',
      icon: ShieldCheck,
      nav: 'verifications'
    },
    {
      label: 'Total users',
      value: usersCount,
      hint: 'Registered accounts',
      icon: Users,
      nav: 'users'
    }
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-[#122525] tracking-tight">
          Admin overview
        </h1>
        <p className="text-sm text-neutral-600 mt-1">
          Marketplace oversight, title deed reviews, and inspection dispatch.
        </p>
      </div>

      {/* 4 Clean KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map((k) => {
          const Icon = k.icon;
          return (
            <button
              key={k.label}
              type="button"
              onClick={() => setActiveNav(k.nav)}
              className="bg-white p-5 rounded-xl border border-neutral-200 hover:border-neutral-300 transition-colors text-left space-y-2.5"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-neutral-500">{k.label}</span>
                <Icon className="w-4 h-4 text-[#018F8B]" />
              </div>
              <div className="text-2xl font-bold text-[#122525] tracking-tight truncate">
                {k.value}
              </div>
              <p className="text-xs text-neutral-400">{k.hint}</p>
            </button>
          );
        })}
      </div>

      {/* Two-Column Operational Queues */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Pending Deed Verifications */}
        <div className="lg:col-span-7 bg-white rounded-xl p-5 sm:p-6 border border-neutral-200 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-neutral-100">
            <h2 className="font-semibold text-base text-[#122525]">Pending deed verifications</h2>
            <button
              type="button"
              onClick={() => setActiveNav('verifications')}
              className="text-xs font-semibold text-[#018F8B] hover:text-[#017774]"
            >
              View queue ({pendingCount})
            </button>
          </div>

          {verifications.length === 0 ? (
            <div className="py-10 text-center text-sm text-neutral-500">
              All property deeds are verified. No pending reviews.
            </div>
          ) : (
            <div className="divide-y divide-neutral-100">
              {verifications.slice(0, 5).map((v) => (
                <div
                  key={v.id}
                  className="py-3.5 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <h4 className="font-semibold text-sm text-[#122525] truncate">
                      {v.propertyTitle || v.title}
                    </h4>
                    <p className="text-xs text-neutral-500 truncate">
                      {v.landlordName || 'Landlord'} · {v.docType || 'Title Deed'}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleApprove(v.id)}
                    className="px-3.5 py-2 rounded-lg bg-[#122525] hover:bg-[#1c3737] text-white text-xs font-semibold shrink-0 self-start sm:self-auto"
                  >
                    Approve deed
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent Inspection Requests */}
        <div className="lg:col-span-5 bg-white rounded-xl p-5 sm:p-6 border border-neutral-200 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-neutral-100">
            <h2 className="font-semibold text-base text-[#122525]">Inspection requests</h2>
            <button
              type="button"
              onClick={() => setActiveNav('inspections')}
              className="text-xs font-semibold text-[#018F8B] hover:text-[#017774]"
            >
              Manage ({inspectionRequests.length})
            </button>
          </div>

          {inspectionRequests.length === 0 ? (
            <div className="py-10 text-center text-sm text-neutral-500">
              No inspection requests yet.
            </div>
          ) : (
            <div className="divide-y divide-neutral-100">
              {inspectionRequests.slice(0, 5).map((req) => (
                <div key={req.id} className="py-3 first:pt-0 last:pb-0 flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-[#122525] truncate">
                      {req.properties?.title || req.external_property_address || 'Property Inspection'}
                    </div>
                    <div className="text-xs text-neutral-500">
                      {req.client_name} · {req.preferred_date}
                    </div>
                  </div>
                  <span className="px-2 py-0.5 rounded-md bg-neutral-100 text-neutral-700 text-xs font-medium capitalize shrink-0">
                    {req.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
