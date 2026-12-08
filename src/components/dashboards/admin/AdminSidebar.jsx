import React, { useState } from 'react';
import {
  Home,
  ShieldCheck,
  Building2,
  Users,
  Lock,
  Settings,
  ArrowLeft,
  X,
  Menu,
  BarChart3,
  DollarSign,
  MessageSquare,
  Bell,
  Flag,
  Headphones,
  ClipboardList,
  Shield,
  RefreshCw,
  Map,
  Tag,
  User,
  Calendar,
  LogOut
} from 'lucide-react';
import { useAuth } from '../../../contexts/AuthContext';

export default function AdminSidebar({
  activeNav,
  setActiveNav,
  pendingVerificationsCount = 0,
  pendingInspectionsCount = 0,
  propertiesCount = 0,
  onReturnToPublic,
  onSelectPortal
}) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { signOut } = useAuth();

  const handleSignOut = async () => {
    setMobileOpen(false);
    await signOut();
    if (onReturnToPublic) onReturnToPublic();
  };

  const navSections = [
    {
      label: 'Overview',
      items: [
        { id: 'dashboard', label: 'Overview', icon: Home },
        { id: 'analytics', label: 'Analytics', icon: BarChart3 }
      ]
    },
    {
      label: 'Listings & Inspections',
      items: [
        { id: 'verifications', label: 'Deed verifications', icon: ShieldCheck, badge: pendingVerificationsCount },
        { id: 'inspections', label: 'Inspections', icon: Calendar, badge: pendingInspectionsCount },
        { id: 'listings', label: 'All listings', icon: Building2, badge: propertiesCount },
        { id: 'content', label: 'Moderation', icon: Flag }
      ]
    },
    {
      label: 'Users & Compliance',
      items: [
        { id: 'users', label: 'Users', icon: Users },
        { id: 'kyc', label: 'KYC review', icon: Shield }
      ]
    },
    {
      label: 'Financials',
      items: [
        { id: 'transactions', label: 'Transactions', icon: DollarSign },
        { id: 'escrow', label: 'Escrow vault', icon: Lock },
        { id: 'refunds', label: 'Refunds', icon: RefreshCw }
      ]
    },
    {
      label: 'Operations',
      items: [
        { id: 'disputes', label: 'Disputes', icon: MessageSquare },
        { id: 'support', label: 'Support', icon: Headphones },
        { id: 'notifications', label: 'Announcements', icon: Bell },
        { id: 'audit', label: 'Audit logs', icon: ClipboardList }
      ]
    },
    {
      label: 'Portals',
      items: [
        { id: 'switch_landlord', label: 'Host dashboard', icon: Building2, isPortalSwitch: true, portalTarget: 'landlord' },
        { id: 'switch_user', label: 'Guest dashboard', icon: User, isPortalSwitch: true, portalTarget: 'user' }
      ]
    },
    {
      label: 'Platform',
      items: [
        { id: 'regions', label: 'Regions', icon: Map },
        { id: 'promotions', label: 'Promotions', icon: Tag },
        { id: 'settings', label: 'Settings', icon: Settings },
        { id: 'profile', label: 'Profile', icon: User }
      ]
    }
  ];

  const allItems = navSections.flatMap((s) => s.items);

  const handleNavClick = (item) => {
    if (item.isPortalSwitch && onSelectPortal) {
      onSelectPortal(item.portalTarget);
      setMobileOpen(false);
      return;
    }
    setActiveNav(item.id);
    setMobileOpen(false);
  };

  const renderNav = () => (
    <div className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
      {navSections.map((section) => (
        <div key={section.label} className="space-y-1">
          <div className="px-3 pb-1 text-[11px] font-semibold uppercase tracking-wider text-neutral-400">
            {section.label}
          </div>
          <nav className="space-y-0.5">
            {section.items.map((item) => {
              const Icon = item.icon;
              const isActive = activeNav === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavClick(item)}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-[#122525] text-white'
                      : 'text-neutral-600 hover:bg-neutral-100 hover:text-[#122525]'
                  }`}
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <Icon
                      className={`w-4 h-4 shrink-0 ${
                        isActive ? 'text-white' : 'text-neutral-400'
                      }`}
                    />
                    <span className="truncate">{item.label}</span>
                  </span>
                  {item.badge !== undefined && item.badge > 0 && (
                    <span
                      className={`px-1.5 py-0.5 rounded-md text-[11px] font-semibold shrink-0 ${
                        isActive
                          ? 'bg-white/20 text-white'
                          : 'bg-[#018F8B]/10 text-[#018F8B]'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>
      ))}
    </div>
  );

  const renderFooter = () => (
    <div className="p-3 border-t border-neutral-200/80 shrink-0 bg-white">
      <button
        type="button"
        onClick={() => {
          onReturnToPublic();
          setMobileOpen(false);
        }}
        className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium text-neutral-700 hover:bg-neutral-100 transition-colors"
      >
        <ArrowLeft className="w-4 h-4 text-neutral-500" />
        <span>Back to site</span>
      </button>
      <button
        type="button"
        onClick={handleSignOut}
        className="md:hidden w-full flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm font-medium text-red-600 hover:bg-red-50 transition-colors"
      >
        <LogOut className="w-4 h-4" />
        <span>Sign out</span>
      </button>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex w-60 bg-white text-[#122525] flex-col shrink-0 border-r border-neutral-200 h-screen sticky top-0 z-30">
        <div className="h-16 px-5 flex items-center justify-between border-b border-neutral-200/80 shrink-0">
          <button
            type="button"
            onClick={onReturnToPublic}
            className="flex items-center hover:opacity-85 transition-opacity"
          >
            <img src="/images/logo.png" alt="GoDirect" className="h-7 w-auto object-contain" />
          </button>
          <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-[#122525] text-white">
            Admin
          </span>
        </div>
        {renderNav()}
        {renderFooter()}
      </aside>

      {/* Mobile Top Bar */}
      <div className="md:hidden fixed top-0 inset-x-0 z-50 h-14 bg-white/95 backdrop-blur-md border-b border-neutral-200 px-4 flex items-center justify-between gap-2">
        <button
          type="button"
          className="flex items-center gap-2 shrink-0"
          onClick={onReturnToPublic}
        >
          <img src="/images/logo.png" alt="GoDirect" className="h-6 w-auto object-contain" />
          <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-[#122525] text-white">
            Admin
          </span>
        </button>

        <span className="text-sm font-semibold text-[#122525] truncate">
          {allItems.find((i) => i.id === activeNav)?.label || 'Overview'}
        </span>

        <button
          type="button"
          onClick={() => setMobileOpen(true)}
          className="w-9 h-9 rounded-lg hover:bg-neutral-100 flex items-center justify-center text-[#122525] shrink-0"
          aria-label="Open admin menu"
        >
          <Menu className="w-5 h-5" />
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div
          className="md:hidden fixed inset-0 z-[60] bg-black/40 backdrop-blur-xs"
          onClick={() => setMobileOpen(false)}
        />
      )}

      <div
        className={`md:hidden fixed top-0 left-0 bottom-0 z-[70] w-72 bg-white shadow-2xl transform transition-transform duration-200 flex flex-col ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="h-14 flex items-center justify-between px-4 border-b border-neutral-200 shrink-0">
          <span className="text-sm font-semibold text-[#122525]">Admin menu</span>
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="p-1.5 rounded-lg hover:bg-neutral-100 text-neutral-600"
            aria-label="Close admin menu"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        {renderNav()}
        {renderFooter()}
      </div>
    </>
  );
}
