import React, { useState } from 'react';
import {
  Home,
  Heart,
  Calendar,
  MessageSquare,
  User,
  ArrowLeft,
  X,
  MoreHorizontal,
  BookOpen,
  Lock,
  Star,
  AlertCircle,
  FileText,
  Headphones,
  ShieldCheck,
  Bell,
  LogOut
} from 'lucide-react';
import { useAuth } from '../../../contexts/AuthContext';

export default function UserSidebar({
  activeNav,
  setActiveNav,
  wishlistCount = 0,
  inspectionsCount = 0,
  onReturnToPublic
}) {
  const [moreOpen, setMoreOpen] = useState(false);
  const { signOut } = useAuth();

  const handleSignOut = async () => {
    setMoreOpen(false);
    await signOut();
    if (onReturnToPublic) onReturnToPublic();
  };

  const bottomBarItems = [
    { id: 'dashboard', label: 'Home', icon: Home },
    { id: 'bookings', label: 'Bookings', icon: BookOpen },
    {
      id: 'appointments',
      label: 'Inspections',
      icon: Calendar,
      badge: inspectionsCount > 0 ? inspectionsCount : undefined
    },
    { id: 'messages', label: 'Messages', icon: MessageSquare }
  ];

  const navSections = [
    {
      label: 'Main',
      items: [
        { id: 'dashboard', label: 'Overview', icon: Home },
        { id: 'bookings', label: 'Bookings', icon: BookOpen },
        {
          id: 'appointments',
          label: 'Inspections',
          icon: Calendar,
          badge: inspectionsCount > 0 ? inspectionsCount : undefined
        },
        {
          id: 'saved',
          label: 'Saved homes',
          icon: Heart,
          badge: wishlistCount > 0 ? wishlistCount : undefined
        },
        { id: 'messages', label: 'Messages', icon: MessageSquare }
      ]
    },
    {
      label: 'Payments & Records',
      items: [
        { id: 'escrow', label: 'Escrow & payments', icon: Lock },
        { id: 'documents', label: 'Leases & receipts', icon: FileText },
        { id: 'reviews', label: 'My reviews', icon: Star },
        { id: 'disputes', label: 'Disputes', icon: AlertCircle }
      ]
    },
    {
      label: 'Account',
      items: [
        { id: 'verification', label: 'ID verification', icon: ShieldCheck },
        { id: 'support', label: 'Help & support', icon: Headphones },
        { id: 'profile', label: 'Profile settings', icon: User }
      ]
    }
  ];

  const bottomBarIds = bottomBarItems.map((i) => i.id);
  const allItems = navSections.flatMap((s) => s.items);
  const isMoreActive = allItems
    .filter((i) => !bottomBarIds.includes(i.id))
    .some((i) => i.id === activeNav);

  const handleNavClick = (id) => {
    setActiveNav(id);
    setMoreOpen(false);
  };

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex w-60 bg-white text-[#122525] flex-col shrink-0 border-r border-neutral-200 h-screen sticky top-0 z-30">
        <div className="h-16 px-5 flex items-center border-b border-neutral-200/80 shrink-0">
          <button
            type="button"
            onClick={onReturnToPublic}
            className="flex items-center hover:opacity-85 transition-opacity"
          >
            <img src="/images/logo.png" alt="GoDirect" className="h-7 w-auto object-contain" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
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
                      onClick={() => handleNavClick(item.id)}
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

        <div className="p-3 border-t border-neutral-200/80 shrink-0">
          <button
            type="button"
            onClick={onReturnToPublic}
            className="w-full flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm font-medium text-neutral-700 hover:bg-neutral-100 hover:text-[#122525] transition-colors"
          >
            <ArrowLeft className="w-4 h-4 text-neutral-500" />
            <span>Back to listings</span>
          </button>
        </div>
      </aside>

      {/* Mobile Top Bar */}
      <div className="md:hidden fixed top-0 inset-x-0 z-50 h-14 bg-white/95 backdrop-blur-md border-b border-neutral-200 px-4 flex items-center justify-between gap-2">
        <button
          type="button"
          className="flex items-center shrink-0"
          onClick={onReturnToPublic}
          aria-label="Back to listings"
        >
          <img src="/images/logo.png" alt="GoDirect" className="h-6 w-auto object-contain" />
        </button>

        <span className="text-sm font-semibold text-[#122525] truncate">
          {activeNav === 'notifications'
            ? 'Notifications'
            : allItems.find((i) => i.id === activeNav)?.label || 'Overview'}
        </span>

        <button
          type="button"
          onClick={() => handleNavClick('notifications')}
          className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 transition-colors ${
            activeNav === 'notifications'
              ? 'text-[#018F8B] bg-[#018F8B]/10'
              : 'text-[#122525] hover:bg-neutral-100'
          }`}
          aria-label="Notifications"
        >
          <Bell className="w-5 h-5" />
        </button>
      </div>

      {/* Mobile Clean Bottom Tab Bar */}
      <nav
        className="md:hidden fixed bottom-0 inset-x-0 z-50 bg-white border-t border-neutral-200/80 shadow-[0_-4px_20px_rgba(18,37,37,0.06)] px-1 pt-1.5 grid grid-cols-5"
        style={{ paddingBottom: 'max(0.5rem, env(safe-area-inset-bottom))' }}
      >
        {[
          ...bottomBarItems.map((item) => ({
            ...item,
            isActive: activeNav === item.id,
            onClick: () => handleNavClick(item.id)
          })),
          {
            id: 'more',
            label: 'More',
            icon: moreOpen ? X : MoreHorizontal,
            isActive: moreOpen || isMoreActive,
            onClick: () => setMoreOpen(!moreOpen)
          }
        ].map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              type="button"
              onClick={item.onClick}
              aria-current={item.isActive ? 'page' : undefined}
              className="group flex flex-col items-center justify-center gap-1 min-h-[52px] active:scale-95 transition-transform"
            >
              <span
                className={`relative flex items-center justify-center w-14 h-8 transition-colors duration-200 ${
                  item.isActive
                    ? 'text-[#018F8B]'
                    : 'text-neutral-500 group-hover:text-[#122525]'
                }`}
              >
                <Icon className="w-[22px] h-[22px]" strokeWidth={item.isActive ? 2.25 : 1.75} />
                {item.badge !== undefined && item.badge > 0 && (
                  <span className="absolute top-0 right-2.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#E5484D] ring-2 ring-white text-white text-[10px] font-bold flex items-center justify-center">
                    {item.badge}
                  </span>
                )}
              </span>
              <span
                className={`text-[11px] leading-none ${
                  item.isActive ? 'font-semibold text-[#122525]' : 'font-medium text-neutral-500'
                }`}
              >
                {item.label}
              </span>
            </button>
          );
        })}
      </nav>

      {/* Mobile Slide-Up Sheet */}
      {moreOpen && (
        <div
          className="md:hidden fixed inset-0 z-40 bg-black/40 backdrop-blur-xs"
          onClick={() => setMoreOpen(false)}
        />
      )}

      <div
        className={`md:hidden fixed bottom-[80px] inset-x-3 z-50 bg-white rounded-2xl shadow-xl border border-neutral-200 overflow-hidden transition-all duration-200 ${
          moreOpen ? 'translate-y-0 opacity-100' : 'translate-y-6 opacity-0 pointer-events-none'
        }`}
      >
        <div className="flex items-center justify-between px-4 py-3 border-b border-neutral-100">
          <span className="text-sm font-semibold text-[#122525]">More options</span>
          <button
            type="button"
            onClick={() => setMoreOpen(false)}
            className="p-1 rounded-lg hover:bg-neutral-100 text-neutral-500"
            aria-label="Close menu"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-3 max-h-[60vh] overflow-y-auto space-y-4">
          {navSections
            .filter((s) => s.items.some((i) => !bottomBarIds.includes(i.id)))
            .map((section) => {
              const itemsInSec = section.items.filter((i) => !bottomBarIds.includes(i.id));
              return (
                <div key={section.label} className="space-y-1">
                  <div className="px-2 text-[11px] font-semibold uppercase tracking-wider text-neutral-400">
                    {section.label}
                  </div>
                  {itemsInSec.map((item) => {
                    const Icon = item.icon;
                    const isActive = activeNav === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => handleNavClick(item.id)}
                        className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                          isActive
                            ? 'bg-[#122525] text-white'
                            : 'text-neutral-700 hover:bg-neutral-100'
                        }`}
                      >
                        <Icon className="w-4 h-4 shrink-0" />
                        <span className="flex-1 text-left">{item.label}</span>
                        {item.badge !== undefined && item.badge > 0 && (
                          <span
                            className={`px-1.5 py-0.5 rounded-md text-[11px] font-semibold shrink-0 ${
                              isActive ? 'bg-white/20 text-white' : 'bg-[#018F8B]/10 text-[#018F8B]'
                            }`}
                          >
                            {item.badge}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              );
            })}

          <div className="pt-2 border-t border-neutral-100">
            <button
              type="button"
              onClick={() => {
                onReturnToPublic();
                setMoreOpen(false);
              }}
              className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium text-neutral-700 hover:bg-neutral-100"
            >
              <ArrowLeft className="w-4 h-4 text-neutral-500" />
              <span>Back to listings</span>
            </button>
            <button
              type="button"
              onClick={handleSignOut}
              className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium text-red-600 hover:bg-red-50"
            >
              <LogOut className="w-4 h-4" />
              <span>Sign out</span>
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
