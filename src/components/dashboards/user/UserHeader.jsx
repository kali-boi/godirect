import React from 'react';
import { Search, Bell, ArrowLeft, LogOut } from 'lucide-react';
import { useAuth } from '../../../contexts/AuthContext';

export default function UserHeader({
  searchQuery,
  setSearchQuery,
  setActiveNav,
  onReturnToPublic,
  onSelectPortal,
  onSearch
}) {
  const { user, profile, role, signOut } = useAuth();

  const fullName =
    user?.user_metadata?.full_name ||
    profile?.full_name ||
    user?.email?.split('@')[0] ||
    'Member';

  const initials =
    fullName
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2) || 'M';

  const handleSignOut = async () => {
    await signOut();
    if (onReturnToPublic) onReturnToPublic();
  };

  return (
    <header className="sticky top-0 z-20 h-16 bg-white/95 backdrop-blur-md border-b border-neutral-200/80 px-6 flex items-center justify-between gap-4">
      {/* Search */}
      <form
        className="flex-1 max-w-md relative"
        onSubmit={(e) => {
          e.preventDefault();
          if (onSearch) onSearch(searchQuery.trim());
        }}
      >
        <Search className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          placeholder="Search homes by area, city or property..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full h-10 bg-neutral-50 border border-neutral-200 rounded-lg pl-9 pr-3.5 text-sm text-[#122525] placeholder-neutral-400 focus:bg-white focus:border-[#018F8B] transition-colors outline-none"
        />
      </form>

      {/* Right Controls */}
      <div className="flex items-center gap-2.5">
        {(role === 'admin' || user?.role === 'admin') && onSelectPortal && (
          <div className="hidden lg:flex items-center gap-1 bg-neutral-100 p-1 rounded-lg border border-neutral-200">
            <button
              type="button"
              onClick={() => onSelectPortal('admin')}
              className="px-2.5 py-1 rounded-md bg-[#122525] text-white text-xs font-medium"
            >
              Admin
            </button>
            <button
              type="button"
              onClick={() => onSelectPortal('landlord')}
              className="px-2.5 py-1 rounded-md text-neutral-700 hover:bg-white text-xs font-medium"
            >
              Host
            </button>
          </div>
        )}

        <button
          type="button"
          onClick={() => setActiveNav('notifications')}
          className="p-2 rounded-lg text-neutral-600 hover:text-[#122525] hover:bg-neutral-100 transition-colors"
          title="Notifications"
          aria-label="Notifications"
        >
          <Bell className="w-[18px] h-[18px]" />
        </button>

        <button
          type="button"
          onClick={onReturnToPublic}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-neutral-200 bg-white hover:bg-neutral-50 text-xs font-medium text-[#122525] transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5 text-neutral-500" />
          <span>Browse homes</span>
        </button>

        <div className="h-5 w-px bg-neutral-200 mx-0.5" />

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setActiveNav('profile')}
            className="flex items-center gap-2 hover:opacity-85 transition-opacity"
          >
            {user?.avatar_url ? (
              <img
                src={user.avatar_url}
                alt={fullName}
                className="w-8 h-8 rounded-full object-cover border border-neutral-200"
              />
            ) : (
              <div className="w-8 h-8 rounded-full bg-[#122525] text-white flex items-center justify-center font-semibold text-xs">
                {initials}
              </div>
            )}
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
