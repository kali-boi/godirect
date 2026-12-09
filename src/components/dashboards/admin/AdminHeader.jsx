import React from 'react';
import { Search, Bell, ArrowLeft, LogOut } from 'lucide-react';
import { useAuth } from '../../../contexts/AuthContext';

export default function AdminHeader({
  searchQuery,
  setSearchQuery,
  pendingCount = 0,
  setActiveNav,
  onReturnToPublic,
  onSelectPortal
}) {
  const { user, profile, signOut } = useAuth();

  const fullName =
    user?.user_metadata?.full_name ||
    profile?.full_name ||
    user?.email?.split('@')[0] ||
    'Admin';

  const initials =
    fullName
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2) || 'AD';

  const handleSignOut = async () => {
    await signOut();
    if (onReturnToPublic) onReturnToPublic();
  };

  return (
    <header className="sticky top-0 z-20 h-16 bg-white/95 backdrop-blur-md border-b border-neutral-200/80 px-4 sm:px-6 flex items-center justify-between gap-4">
      {/* Search */}
      <div className="flex-1 max-w-md relative">
        <Search className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          placeholder="Search listings, users, or escrows..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full h-10 bg-neutral-50 border border-neutral-200 rounded-lg pl-9 pr-3.5 text-sm text-[#122525] placeholder-neutral-400 focus:bg-white focus:border-[#018F8B] transition-colors outline-none"
        />
      </div>

      {/* Right Controls */}
      <div className="flex items-center gap-2.5">
        {onSelectPortal && (
          <div className="hidden lg:flex items-center gap-1 bg-neutral-100 p-1 rounded-lg border border-neutral-200">
            <button
              type="button"
              onClick={() => onSelectPortal('landlord')}
              className="px-2.5 py-1 rounded-md text-neutral-700 hover:bg-white text-xs font-medium transition-colors"
            >
              Host
            </button>
            <button
              type="button"
              onClick={() => onSelectPortal('user')}
              className="px-2.5 py-1 rounded-md text-neutral-700 hover:bg-white text-xs font-medium transition-colors"
            >
              Guest
            </button>
          </div>
        )}

        <button
          type="button"
          onClick={() => setActiveNav('verifications')}
          className="relative p-2 rounded-lg text-neutral-600 hover:text-[#122525] hover:bg-neutral-100 transition-colors"
          title="Pending verifications"
          aria-label="Pending verifications"
        >
          <Bell className="w-[18px] h-[18px]" />
          {pendingCount > 0 && (
            <span className="absolute top-1 right-1 min-w-[16px] h-4 px-1 rounded-full bg-[#018F8B] text-white text-[11px] font-semibold flex items-center justify-center">
              {pendingCount}
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={onReturnToPublic}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-neutral-200 bg-white hover:bg-neutral-50 text-xs font-medium text-[#122525] transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5 text-neutral-500" />
          <span>Browse site</span>
        </button>

        <div className="h-5 w-px bg-neutral-200 mx-0.5" />

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setActiveNav('profile')}
            className="flex items-center gap-2 hover:opacity-85 transition-opacity"
          >
            <div className="w-8 h-8 rounded-full bg-[#122525] text-white flex items-center justify-center font-semibold text-xs">
              {initials}
            </div>
            <span className="text-sm font-medium text-[#122525] hidden lg:inline truncate max-w-[120px]">
              {fullName}
            </span>
          </button>

          <button
            type="button"
            onClick={handleSignOut}
            className="p-2 rounded-lg text-neutral-400 hover:text-red-600 hover:bg-red-50 transition-colors"
            title="Sign out"
            aria-label="Sign out"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
}
