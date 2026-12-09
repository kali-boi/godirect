import React, { useState, useMemo, useEffect } from 'react';
import AdminSidebar from './AdminSidebar';
import AdminHeader from './AdminHeader';
import AdminOverviewPage from './AdminOverviewPage';
import AdminAnalyticsPage from './pages/AdminAnalyticsPage';
import AdminTransactionsPage from './pages/AdminTransactionsPage';
import AdminKYCPage from './pages/AdminKYCPage';
import AdminDisputesPage from './pages/AdminDisputesPage';
import AdminContentPage from './pages/AdminContentPage';
import AdminSupportPage from './pages/AdminSupportPage';
import AdminAuditPage from './pages/AdminAuditPage';
import AdminRefundsPage from './pages/AdminRefundsPage';
import AdminRegionsPage from './pages/AdminRegionsPage';
import AdminPromotionsPage from './pages/AdminPromotionsPage';
import UserProfileSettingsPage from '../common/UserProfileSettingsPage';
import {
  getAllProfiles,
  getAllEscrows,
  getAdminPlatformStats,
  getAllInspectionRequests,
  updateInspectionRequestStatus
} from '../../../services/supabaseService';
import { supabase } from '../../../lib/supabaseClient';
import { Search, Ban, Eye, Check, X, Edit2, ToggleLeft, ToggleRight, Save, RefreshCw } from 'lucide-react';

export default function AdminDashboard({ 
  properties = [], 
  onReturnToPublic,
  onSelectPortal 
}) {
  const [activeNav, setActiveNav] = useState('dashboard');
  const [searchQuery, setSearchQuery] = useState('');

  // Live state from Supabase
  const [userDirectory, setUserDirectory] = useState([]);
  const [escrowRecords, setEscrowRecords] = useState([]);
  const [inspectionRequests, setInspectionRequests] = useState([]);
  const [platformStats, setPlatformStats] = useState({
    totalUsers: 0,
    verifiedListings: properties.length,
    pendingDeeds: 0,
    totalGMV: 0,
    activeEscrowsCount: 0,
    systemUptime: '100%'
  });
  const [isLoadingData, setIsLoadingData] = useState(true);

  // Fetch live admin data from Supabase
  const loadAdminData = async () => {
    setIsLoadingData(true);
    try {
      const [users, escrows, stats, inspections] = await Promise.all([
        getAllProfiles(),
        getAllEscrows(),
        getAdminPlatformStats(),
        getAllInspectionRequests()
      ]);
      setUserDirectory(users || []);
      setEscrowRecords(escrows || []);
      setInspectionRequests(inspections || []);
      setPlatformStats(stats || {
        totalUsers: (users || []).length,
        verifiedListings: properties.length,
        pendingDeeds: properties.filter(p => p.verificationStatus === 'pending').length,
        totalGMV: 0,
        activeEscrowsCount: 0,
        systemUptime: '100%'
      });
    } catch (err) {
      console.warn('Error loading admin data:', err);
    } finally {
      setIsLoadingData(false);
    }
  };

  useEffect(() => {
    loadAdminData();
  }, [properties]);

  // Deed Verifications: dynamically derived from real properties
  const verifications = useMemo(() => {
    return properties
      .filter(p => p.verificationStatus === 'pending')
      .map(p => ({
        id: p.id,
        landlordName: p.hostName || 'Verified Host',
        email: p.hostId || 'Direct Host',
        docType: 'Title Deed & Government ID',
        submittedDate: 'Pending Review',
        status: 'pending',
        propertyTitle: p.title
      }));
  }, [properties]);

  const handleApprove = async (propertyId) => {
    try {
      await supabase
        .from('properties')
        .update({ verification_status: 'verified' })
        .eq('id', propertyId);
      loadAdminData();
    } catch (err) {
      console.error('Failed to approve deed:', err);
    }
  };

  const pendingCount = verifications.length;

  // ── USER DIRECTORY STATE ──
  const [userSearch, setUserSearch] = useState('');
  const [userRoleFilter, setUserRoleFilter] = useState('all');
  const [userStatusFilter, setUserStatusFilter] = useState('all');
  const [bannedUsers, setBannedUsers] = useState([]);

  const filteredUsers = useMemo(() => {
    return userDirectory.filter(u => {
      const matchSearch = !userSearch || u.name.toLowerCase().includes(userSearch.toLowerCase()) || u.email.toLowerCase().includes(userSearch.toLowerCase());
      const matchRole = userRoleFilter === 'all' || u.role === userRoleFilter;
      const matchStatus = userStatusFilter === 'all' || u.kycStatus === userStatusFilter;
      return matchSearch && matchRole && matchStatus;
    });
  }, [userSearch, userRoleFilter, userStatusFilter, userDirectory, bannedUsers]);

  const getInitials = (name) => (name || 'GD').split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  const avatarColors = ['bg-[#018F8B]', 'bg-indigo-500', 'bg-amber-500', 'bg-red-500', 'bg-violet-500', 'bg-[#018F8B]'];

  const escrowStatusMeta = {
    vaulted:           { label: 'Vaulted',           className: 'bg-blue-50 text-blue-800 border-blue-200' },
    inspection_active: { label: 'Inspection Active', className: 'bg-amber-50 text-amber-800 border-amber-200' },
    released:          { label: 'Released',          className: 'bg-[#018F8B]/10 text-[#017774] border-[#018F8B]/20' },
    refunded:          { label: 'Refunded',          className: 'bg-neutral-50 text-neutral-600 border-neutral-200' },
    frozen_dispute:    { label: 'Frozen – Dispute',  className: 'bg-red-50 text-red-800 border-red-200' }
  };

  const escrowKPIs = [
    { label: 'Total GMV Vault',       value: `₦${Number(platformStats.totalGMV || 0).toLocaleString()}`, color: 'text-[#122525]',   sub: 'All time gross value' },
    { label: 'Active Escrows',        value: String(platformStats.activeEscrowsCount || 0),              color: 'text-amber-600',   sub: 'Vaulted or in inspection' },
    { label: 'Released Today',        value: '₦0.00',                                                   color: 'text-[#018F8B]', sub: 'Paid out to host' },
    { label: 'Frozen (Disputes)',     value: '0',                                                       color: 'text-red-600',    sub: 'Pending admin resolution' },
    { label: 'Platform Fee Earned',   value: `₦${Math.round(Number(platformStats.totalGMV || 0) * 0.05).toLocaleString()}`, color: 'text-[#017774]', sub: '5% of disbursed amounts' }
  ];

  // ── SYSTEM SETTINGS STATE ──
  const [settings, setSettings] = useState({
    platformFee: '5',
    escrowWindow: '24',
    deedRequired: true,
    kycRequired: true,
    maintenanceMode: false,
    autoRelease: true
  });
  const [editingField, setEditingField] = useState(null);
  const [settingsSaved, setSettingsSaved] = useState(false);

  const handleSaveSettings = () => {
    setEditingField(null);
    setSettingsSaved(true);
    setTimeout(() => setSettingsSaved(false), 2500);
  };

  const notificationsList = [];

  const pendingInspectionsCount = inspectionRequests.filter((r) => r.status === 'pending').length;

  const handleUpdateInspection = async (id, status) => {
    await updateInspectionRequestStatus(id, { status });
    setInspectionRequests((prev) =>
      prev.map((r) => (r.id === id ? { ...r, status } : r))
    );
  };

  return (
    <div className="min-h-screen bg-[#FAFAFA] text-[#122525] flex flex-col md:flex-row">
      
      {/* SIDEBAR */}
      <AdminSidebar 
        activeNav={activeNav} 
        setActiveNav={setActiveNav} 
        pendingVerificationsCount={pendingCount} 
        pendingInspectionsCount={pendingInspectionsCount}
        propertiesCount={properties.length} 
        onReturnToPublic={onReturnToPublic}
        onSelectPortal={onSelectPortal} 
      />

      {/* MAIN CONTENT */}
      <div className="flex-1 min-w-0 flex flex-col min-h-screen">
        
        {/* HEADER — desktop only (mobile uses sidebar top bar) */}
        <div className="hidden md:block">
          <AdminHeader 
            searchQuery={searchQuery} 
            setSearchQuery={setSearchQuery} 
            pendingCount={pendingCount} 
            setActiveNav={setActiveNav} 
            onReturnToPublic={onReturnToPublic}
            onSelectPortal={onSelectPortal} 
          />
        </div>

        {/* PAGE BODY — pt-20 on mobile clears the fixed top bar across all < md widths */}
        <main className="px-4 sm:px-6 lg:px-8 pb-8 pt-20 md:pt-6 lg:pt-8 space-y-6 max-w-6xl mx-auto w-full">
          
          {/* OVERVIEW */}
          {activeNav === 'dashboard' && (
            <AdminOverviewPage 
              properties={properties} 
              verifications={verifications} 
              inspectionRequests={inspectionRequests}
              usersCount={platformStats.totalUsers || userDirectory.length}
              totalGMV={platformStats.totalGMV || 0}
              handleApprove={handleApprove} 
              setActiveNav={setActiveNav}
            />
          )}

          {/* INSPECTIONS QUEUE */}
          {activeNav === 'inspections' && (
            <div className="space-y-6">
              <div>
                <h2 className="text-2xl font-bold text-[#122525] tracking-tight">Inspection requests</h2>
                <p className="text-sm text-neutral-600 mt-0.5">
                  Assign field inspectors and track in-person or live video walkthroughs.
                </p>
              </div>

              {inspectionRequests.length === 0 ? (
                <div className="bg-white rounded-xl border border-neutral-200 p-12 text-center text-sm text-neutral-500">
                  No property inspection requests yet.
                </div>
              ) : (
                <div className="space-y-3">
                  {inspectionRequests.map((req) => (
                    <div
                      key={req.id}
                      className="p-4 sm:p-5 rounded-xl bg-white border border-neutral-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <div className="space-y-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-xs font-mono font-semibold text-[#122525]">
                            {req.request_code}
                          </span>
                          <span className="text-xs font-medium px-2 py-0.5 rounded-md bg-[#018F8B]/10 text-[#018F8B] capitalize">
                            {req.status}
                          </span>
                          <span className="text-xs text-neutral-500">
                            {req.service_tier === 'live_video_walkthrough'
                              ? 'Live video & photo'
                              : 'In-person walkthrough'}
                          </span>
                        </div>
                        <h4 className="font-semibold text-sm text-[#122525] truncate">
                          {req.properties?.title || req.external_property_address || 'Property Inspection'}
                        </h4>
                        <p className="text-xs text-neutral-500">
                          {req.client_name} · {req.client_phone} · {req.preferred_date} ({req.preferred_time})
                        </p>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        {req.status === 'pending' && (
                          <button
                            type="button"
                            onClick={() => handleUpdateInspection(req.id, 'confirmed')}
                            className="px-3.5 py-2 rounded-lg bg-[#018F8B] hover:bg-[#017774] text-white text-xs font-semibold"
                          >
                            Confirm
                          </button>
                        )}
                        {req.status !== 'completed' && (
                          <button
                            type="button"
                            onClick={() => handleUpdateInspection(req.id, 'completed')}
                            className="px-3.5 py-2 rounded-lg bg-[#122525] hover:bg-[#1c3737] text-white text-xs font-semibold"
                          >
                            Mark completed
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ANALYTICS */}
          {activeNav === 'analytics' && <AdminAnalyticsPage properties={properties} />}

          {/* DEED VERIFICATIONS */}
          {activeNav === 'verifications' && (
            <div className="space-y-6 animate-fade-in">
              <h2 className="text-2xl font-bold text-[#122525] tracking-tight">Deed verifications</h2>
              <p className="text-sm text-neutral-600 -mt-4">Review title deeds and IDs before a listing goes live.</p>
              <div className="space-y-3">
                {verifications.length === 0 && (
                  <div className="bg-white rounded-xl border border-neutral-200 p-12 text-center text-sm text-neutral-500">
                    No deeds waiting for review. New host submissions will appear here.
                  </div>
                )}
                {verifications.map((v) => (
                  <div key={v.id} className="p-4 sm:p-5 rounded-xl bg-white border border-neutral-200 space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <h4 className="font-semibold text-base text-[#122525]">{v.landlordName}</h4>
                        <p className="text-xs text-neutral-500">{v.email} • Property: {v.propertyTitle}</p>
                        <p className="text-xs text-neutral-400">Doc: {v.docType} • Submitted: {v.submittedDate}</p>
                      </div>
                      <span className="text-xs font-mono text-neutral-400 truncate max-w-[90px] shrink-0">#{String(v.id).slice(0, 8)}</span>
                    </div>
                    <div className="flex justify-end pt-2 border-t border-neutral-100">
                      {v.status === 'pending' ? (
                        <button type="button" onClick={() => handleApprove(v.id)} className="px-4 py-2 rounded-lg bg-[#122525] hover:bg-[#1c3737] text-white font-semibold text-xs transition-colors">
                          Approve & publish
                        </button>
                      ) : (
                        <span className="px-3 py-1 rounded-full bg-[#018F8B]/10 text-[#017774] border border-[#018F8B]/20 text-xs font-bold">
                          ✓ Verified & Active
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ALL LISTINGS */}
          {activeNav === 'listings' && (
            <div className="space-y-6 animate-fade-in">
              <h2 className="text-2xl font-bold text-[#122525] tracking-tight">All listings ({properties.length})</h2>
              <p className="text-sm text-neutral-600 -mt-4">Every property on the marketplace.</p>
              {properties.length === 0 ? (
                <div className="bg-white rounded-xl border border-neutral-200 p-12 text-center text-neutral-400 text-sm">No listings yet.</div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {properties.map((prop) => (
                    <div key={prop.id} className="bg-white rounded-xl p-4 border border-neutral-200 space-y-3">
                      <img src={prop.images?.[0]} alt={prop.title} className="w-full h-44 rounded-xl object-cover" />
                      <h3 className="font-bold text-base text-[#122525]">{prop.title}</h3>
                      <p className="text-xs text-neutral-500">
                        {prop.location} •{' '}
                        {prop.isShortLet
                          ? `₦${Number(prop.pricePerNight).toLocaleString()}/night`
                          : `₦${Number(prop.pricePerYear).toLocaleString()}/year`}
                      </p>
                      <span className="text-[11px] font-bold text-[#018F8B] block">✓ Verified & Active</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* CONTENT MODERATION */}
          {activeNav === 'content' && <AdminContentPage />}

          {/* USER DIRECTORY */}
          {activeNav === 'users' && (
            <div className="space-y-5 animate-fade-in">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="text-2xl font-bold text-[#122525] tracking-tight">Users</h2>
                  <p className="text-sm text-neutral-600 mt-0.5">{filteredUsers.length} of {userDirectory.length} users shown</p>
                </div>
              </div>

              {/* Filters */}
              <div className="flex flex-wrap gap-3 items-center">
                <div className="relative flex-1 min-w-[180px]">
                  <Search className="w-3.5 h-3.5 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    placeholder="Search name or email..."
                    value={userSearch}
                    onChange={e => setUserSearch(e.target.value)}
                    className="w-full pl-8 pr-4 py-2 rounded-xl border border-neutral-200 text-xs text-neutral-800 outline-none focus:border-[#018F8B] bg-white"
                  />
                </div>
                <select value={userRoleFilter} onChange={e => setUserRoleFilter(e.target.value)} className="px-3 py-2 rounded-xl border border-neutral-200 text-xs text-neutral-700 bg-white outline-none focus:border-[#018F8B]">
                  <option value="all">All Roles</option>
                  <option value="user">Renter / User</option>
                  <option value="landlord">Landlord / Host</option>
                  <option value="admin">Admin</option>
                </select>
                <select value={userStatusFilter} onChange={e => setUserStatusFilter(e.target.value)} className="px-3 py-2 rounded-xl border border-neutral-200 text-xs text-neutral-700 bg-white outline-none focus:border-[#018F8B]">
                  <option value="all">All KYC Status</option>
                  <option value="verified">Verified</option>
                  <option value="pending">Pending</option>
                  <option value="rejected">Rejected</option>
                </select>
              </div>

              {/* Table */}
              <div className="bg-white rounded-xl border border-neutral-200 overflow-hidden">
                <div className="hidden md:grid grid-cols-12 gap-4 px-4 sm:px-6 py-3 border-b border-neutral-100 text-[11px] font-semibold text-neutral-400 uppercase tracking-wider">
                  <div className="col-span-4">User</div>
                  <div className="col-span-2">Role</div>
                  <div className="col-span-2">KYC Status</div>
                  <div className="col-span-2">Joined</div>
                  <div className="col-span-2 text-right">Actions</div>
                </div>
                <div className="divide-y divide-neutral-50">
                  {filteredUsers.length === 0 && (
                    <div className="px-4 sm:px-6 py-10 text-center text-xs text-neutral-400">No users match your filters.</div>
                  )}
                  {filteredUsers.map((u, i) => {
                    const isBanned = bannedUsers.includes(u.id);
                    return (
                      <div key={u.id} className={`flex flex-col md:grid md:grid-cols-12 gap-3 md:gap-4 px-4 sm:px-6 py-4 md:items-center transition-colors ${isBanned ? 'opacity-50 bg-red-50/40' : 'hover:bg-neutral-50/80'}`}>
                        {/* Avatar + name */}
                        <div className="md:col-span-4 flex items-center gap-3 min-w-0">
                          <div className={`w-9 h-9 rounded-full ${avatarColors[i % avatarColors.length]} flex items-center justify-center text-white text-xs font-bold shrink-0`}>
                            {getInitials(u.name)}
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="text-xs font-bold text-[#122525] truncate">{u.name}</p>
                            <p className="text-[11px] text-neutral-400 truncate">{u.email}</p>
                          </div>
                        </div>
                        {/* Mobile metadata row / Desktop grid columns */}
                        <div className="flex flex-wrap items-center gap-2 md:contents">
                          <div className="md:col-span-2">
                            <span className={`text-[11px] font-bold px-2 py-0.5 rounded-md border capitalize ${
                              u.role === 'admin' ? 'bg-violet-50 text-violet-800 border-violet-200'
                              : u.role === 'landlord' ? 'bg-blue-50 text-blue-800 border-blue-200'
                              : 'bg-neutral-100 text-neutral-700 border-neutral-200'
                            }`}>{u.role}</span>
                          </div>
                          <div className="md:col-span-2">
                            <span className={`text-[11px] font-bold px-2 py-0.5 rounded-md border ${
                              u.kycStatus === 'verified' ? 'bg-[#018F8B]/10 text-[#017774] border-[#018F8B]/20'
                              : u.kycStatus === 'rejected' ? 'bg-red-50 text-red-800 border-red-200'
                              : 'bg-amber-50 text-amber-800 border-amber-200'
                            }`}>{u.kycStatus}</span>
                          </div>
                          <div className="md:col-span-2 text-xs text-neutral-500">{u.joinDate}</div>
                          <div className="md:col-span-2 flex items-center justify-end gap-1.5 ml-auto md:ml-0">
                            <button title="View Profile" className="p-1.5 rounded-lg bg-neutral-100 hover:bg-neutral-200 text-neutral-600 transition-colors">
                              <Eye className="w-3.5 h-3.5" />
                            </button>
                            <button
                              title={isBanned ? 'Unban User' : 'Ban User'}
                              onClick={() => setBannedUsers(prev => isBanned ? prev.filter(id => id !== u.id) : [...prev, u.id])}
                              className={`p-1.5 rounded-lg transition-colors ${
                                isBanned ? 'bg-[#018F8B]/15 hover:bg-[#018F8B]/25 text-[#017774]' : 'bg-red-100 hover:bg-red-200 text-red-700'
                              }`}>
                              {isBanned ? <Check className="w-3.5 h-3.5" /> : <Ban className="w-3.5 h-3.5" />}
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* KYC */}
          {activeNav === 'kyc' && <AdminKYCPage />}

          {/* TRANSACTIONS */}
          {activeNav === 'transactions' && <AdminTransactionsPage />}

          {/* ESCROW VAULT */}
          {activeNav === 'escrow' && (
            <div className="space-y-6 animate-fade-in">
              <h2 className="text-2xl font-bold text-[#122525] tracking-tight">Escrow vault</h2>
              <p className="text-sm text-neutral-600 -mt-4">Guest payments held until check-in is confirmed.</p>

              {/* 5-stat KPI strip */}
              <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                {escrowKPIs.map((kpi, i) => (
                  <div key={i} className="bg-white rounded-xl border border-neutral-200 p-4 space-y-1">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-neutral-400">{kpi.label}</span>
                    <div className={`text-xl font-bold ${kpi.color}`}>{kpi.value}</div>
                    <p className="text-[11px] text-neutral-400">{kpi.sub}</p>
                  </div>
                ))}
              </div>

              {/* Escrow Table */}
              <div className="bg-white rounded-xl border border-neutral-200 overflow-hidden">
                <div className="hidden md:grid grid-cols-12 gap-3 px-4 sm:px-6 py-3 border-b border-neutral-100 text-[11px] font-semibold text-neutral-400 uppercase tracking-wider">
                  <div className="col-span-3">Escrow ID</div>
                  <div className="col-span-3">Property</div>
                  <div className="col-span-2">Guest</div>
                  <div className="col-span-2">Amount</div>
                  <div className="col-span-1">Age</div>
                  <div className="col-span-1 text-right">Status</div>
                </div>
                <div className="divide-y divide-neutral-50">
                  {escrowRecords.length === 0 ? (
                    <div className="p-12 text-center text-xs text-neutral-400">
                      No escrow holds in vault yet. Escrow deposits will appear here as bookings are placed.
                    </div>
                  ) : (
                    escrowRecords.map(e => {
                      const meta = escrowStatusMeta[e.status] || escrowStatusMeta.vaulted;
                      return (
                        <div key={e.id} className="flex flex-col md:grid md:grid-cols-12 gap-2 md:gap-3 px-4 sm:px-6 py-4 md:items-center hover:bg-neutral-50 transition-colors">
                          <div className="md:col-span-3 min-w-0">
                            <p className="text-xs font-mono font-semibold text-[#122525] truncate">{e.id}</p>
                            <p className="text-[11px] text-neutral-400">{e.booking}</p>
                          </div>
                          <div className="md:col-span-3 text-xs text-neutral-700 font-medium truncate">{e.property}</div>
                          <div className="md:col-span-2 text-xs text-neutral-500 truncate">{e.guest}</div>
                          <div className="flex items-center justify-between md:contents pt-1 md:pt-0">
                            <div className="md:col-span-2 text-xs font-bold text-[#122525]">₦{Number(e.amount || 0).toLocaleString()}</div>
                            <div className="md:col-span-1 text-xs text-neutral-400">{e.age}</div>
                            <div className="md:col-span-1 flex md:justify-end">
                              <span className={`text-[11px] font-medium px-2 py-0.5 rounded-md border whitespace-nowrap ${meta.className}`}>{meta.label}</span>
                            </div>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            </div>
          )}

          {/* REFUNDS */}
          {activeNav === 'refunds' && <AdminRefundsPage />}

          {/* DISPUTES */}
          {activeNav === 'disputes' && <AdminDisputesPage />}

          {/* SUPPORT */}
          {activeNav === 'support' && <AdminSupportPage />}

          {/* ANNOUNCEMENTS / NOTIFICATIONS */}
          {activeNav === 'notifications' && (
            <div className="space-y-6 animate-fade-in">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-bold text-[#122525] tracking-tight">Announcements</h2>
                  <p className="text-sm text-neutral-600 mt-0.5">Broadcast system-wide notices or SMS/Email alerts to users and hosts.</p>
                </div>
                <button className="px-4 py-2 rounded-lg bg-[#122525] hover:bg-[#1c3737] text-white text-xs font-semibold shrink-0">
                  + New announcement
                </button>
              </div>
              <div className="space-y-4">
                {notificationsList.length === 0 ? (
                  <div className="bg-white rounded-xl border border-neutral-200 p-12 text-center text-xs text-neutral-400">
                    No active announcements broadcasted yet. Create a notice to notify all registered landlords and renters.
                  </div>
                ) : (
                  notificationsList.map((n) => (
                    <div key={n.id} className="bg-white p-5 rounded-xl border border-neutral-200 space-y-2">
                      <div className="flex items-center justify-between">
                        <h4 className="font-semibold text-sm text-[#122525]">{n.title}</h4>
                        <span className={`text-[11px] font-bold px-2.5 py-0.5 rounded-md border ${
                          n.status === 'sent' ? 'bg-[#018F8B]/10 text-[#017774] border-[#018F8B]/20' : 'bg-amber-50 text-amber-800 border-amber-200'
                        }`}>
                          {n.status}
                        </span>
                      </div>
                      <p className="text-xs text-neutral-600 leading-relaxed">{n.body}</p>
                      <p className="text-[11px] text-neutral-400">Sent to: {n.sentTo} • {n.date}</p>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* AUDIT LOGS */}
          {activeNav === 'audit' && <AdminAuditPage />}

          {/* REGIONS */}
          {activeNav === 'regions' && <AdminRegionsPage properties={properties} />}

          {/* PROMOTIONS */}
          {activeNav === 'promotions' && <AdminPromotionsPage />}

          {/* SETTINGS */}
          {activeNav === 'settings' && (
            <div className="space-y-6 max-w-2xl animate-fade-in">
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold text-[#122525] tracking-tight">Settings</h2>
                {settingsSaved && (
                  <span className="text-xs font-bold text-[#017774] bg-[#018F8B]/10 border border-[#018F8B]/20 px-3 py-1.5 rounded-xl animate-fade-in">✓ Settings saved</span>
                )}
              </div>

              <div className="bg-white rounded-xl border border-neutral-200 divide-y divide-neutral-100 overflow-hidden">
                {/* Numeric / text editable fields */}
                {[
                  { key: 'platformFee',   label: 'Platform Commission Fee (%)',    suffix: '%',      hint: 'Percentage deducted from each disbursement to the host.' },
                  { key: 'escrowWindow',  label: 'Escrow Inspection Window (hrs)', suffix: ' hrs',   hint: 'Hours after check-in before funds are auto-released to host.' }
                ].map(field => (
                  <div key={field.key} className="flex items-center justify-between px-4 sm:px-6 py-4 gap-4">
                    <div>
                      <p className="text-xs font-bold text-neutral-800">{field.label}</p>
                      <p className="text-[11px] text-neutral-400 mt-0.5">{field.hint}</p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      {editingField === field.key ? (
                        <input
                          type="number"
                          value={settings[field.key]}
                          onChange={e => setSettings(s => ({ ...s, [field.key]: e.target.value }))}
                          className="w-20 text-center px-2 py-1.5 rounded-lg border border-[#018F8B] text-xs font-bold outline-none"
                          autoFocus
                        />
                      ) : (
                        <span className="text-xs font-mono font-bold text-neutral-700 bg-neutral-50 border border-neutral-200 px-3 py-1.5 rounded-lg">
                          {settings[field.key]}{field.suffix}
                        </span>
                      )}
                      <button
                        onClick={() => editingField === field.key ? handleSaveSettings() : setEditingField(field.key)}
                        className="p-1.5 rounded-lg bg-neutral-100 hover:bg-neutral-200 text-neutral-600 transition-colors"
                        title={editingField === field.key ? 'Save' : 'Edit'}
                      >
                        {editingField === field.key ? <Save className="w-3.5 h-3.5" /> : <Edit2 className="w-3.5 h-3.5" />}
                      </button>
                    </div>
                  </div>
                ))}

                {/* Toggle fields */}
                {[
                  { key: 'deedRequired',     label: 'Deed Verification Required',  hint: 'Hosts must upload a title deed before listing.' },
                  { key: 'kycRequired',      label: 'KYC Required for All Hosts',  hint: 'Full KYC + AML check mandatory before first payout.' },
                  { key: 'autoRelease',      label: 'Auto-Release After Window',   hint: 'Automatically release escrow when inspection window expires.' },
                  { key: 'maintenanceMode',  label: 'Maintenance Mode',            hint: 'Disables new bookings and shows a maintenance banner.' }
                ].map(toggle => (
                  <div key={toggle.key} className="flex items-center justify-between px-4 sm:px-6 py-4 gap-4">
                    <div>
                      <p className="text-xs font-bold text-neutral-800">{toggle.label}</p>
                      <p className="text-[11px] text-neutral-400 mt-0.5">{toggle.hint}</p>
                    </div>
                    <button
                      onClick={() => { setSettings(s => ({ ...s, [toggle.key]: !s[toggle.key] })); setSettingsSaved(false); }}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border transition-all ${
                        settings[toggle.key]
                          ? 'bg-[#018F8B]/10 text-[#017774] border-[#018F8B]/20'
                          : 'bg-neutral-100 text-neutral-600 border-neutral-200'
                      }`}
                    >
                      {settings[toggle.key]
                        ? <><ToggleRight className="w-4 h-4" /> ON</>
                        : <><ToggleLeft className="w-4 h-4" /> OFF</>}
                    </button>
                  </div>
                ))}

                {/* Static info */}
                <div className="flex items-center justify-between px-4 sm:px-6 py-4">
                  <p className="text-xs font-bold text-neutral-800">Platform Version</p>
                  <span className="text-xs font-mono text-neutral-400">v2.0.1-alpha</span>
                </div>
              </div>

              <button
                onClick={handleSaveSettings}
                className="px-5 py-2.5 rounded-lg bg-[#122525] text-white text-xs font-semibold hover:bg-[#1c3737] transition-colors"
              >
                Save settings
              </button>
            </div>
          )}

          {/* ── LIVE ADMIN PROFILE (CONNECTED TO SUPABASE) ── */}
          {activeNav === 'profile' && (
            <UserProfileSettingsPage portalType="admin" />
          )}

        </main>

      </div>

    </div>
  );
}
