import React, { useState, useEffect } from 'react';
import UserSidebar from './UserSidebar';
import UserHeader from './UserHeader';
import UserOverviewPage from './UserOverviewPage';
import UserBookingsPage from './pages/UserBookingsPage';
import UserEscrowPage from './pages/UserEscrowPage';
import UserReviewsPage from './pages/UserReviewsPage';
import UserDisputePage from './pages/UserDisputePage';
import UserDocumentsPage from './pages/UserDocumentsPage';
import UserSupportPage from './pages/UserSupportPage';
import UserVerificationPage from './pages/UserVerificationPage';
import UserProfileSettingsPage from '../common/UserProfileSettingsPage';
import { useAuth } from '../../../contexts/AuthContext';
import {
  getUserScheduledTours,
  getUserInspectionRequests,
  getUserBookings
} from '../../../services/supabaseService';

export default function UserDashboard({
  wishlistProperties = [],
  properties = [],
  wishlistIds = [],
  onToggleWishlist,
  onSearch,
  onSelectProperty,
  onOpenChatWithHost,
  onReturnToPublic,
  onSelectPortal
}) {
  const { user } = useAuth();
  const [activeNav, setActiveNav] = useState('dashboard');
  const [searchQuery, setSearchQuery] = useState('');

  const [appointments, setAppointments] = useState([]);
  const [bookingsCount, setBookingsCount] = useState(0);
  const [notificationsList] = useState([]);

  useEffect(() => {
    if (!user?.id) return;

    Promise.all([
      getUserInspectionRequests(user.id),
      getUserScheduledTours(user.id),
      getUserBookings(user.id)
    ])
      .then(([inspections, tours, bookings]) => {
        const mappedInspections = (inspections || []).map((req) => ({
          id: req.id,
          code: req.request_code,
          propertyName: req.properties?.title || req.external_property_address || 'Property Inspection',
          location: req.properties
            ? `${req.properties.city}, ${req.properties.state}`
            : req.external_property_city || 'Nigeria',
          formatLabel:
            req.service_tier === 'live_video_walkthrough'
              ? 'Live video & photo walkthrough'
              : 'In-person walkthrough',
          date: req.preferred_date,
          time: req.preferred_time,
          status: req.status || 'pending',
          image:
            req.properties?.images?.[0] ||
            'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=300&q=80'
        }));

        const mappedTours = (tours || []).map((t) => ({
          id: t.id,
          code: t.security_checkin_code,
          propertyName: t.properties?.title || 'Verified Property',
          location: t.properties ? `${t.properties.city}, ${t.properties.state}` : 'Nigeria',
          formatLabel: t.tour_type === 'video_tour' ? 'Live video walkthrough' : 'In-person walkthrough',
          date: t.tour_date,
          time: t.tour_time,
          status: t.status || 'confirmed',
          image:
            t.properties?.images?.[0] ||
            'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=300&q=80'
        }));

        setAppointments([...mappedInspections, ...mappedTours]);
        setBookingsCount((bookings || []).length);
      })
      .catch((err) => console.warn('Error loading dashboard data:', err));
  }, [user]);

  return (
    <div className="min-h-screen bg-[#FAFAFA] text-[#122525] flex flex-col md:flex-row pb-16 md:pb-0">
      {/* Sidebar */}
      <UserSidebar
        activeNav={activeNav}
        setActiveNav={setActiveNav}
        wishlistCount={wishlistProperties.length}
        inspectionsCount={appointments.length}
        onReturnToPublic={onReturnToPublic}
      />

      {/* Main Column */}
      <div className="flex-1 min-w-0 flex flex-col min-h-screen">
        {/* Desktop Header */}
        <div className="hidden md:block">
          <UserHeader
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
            setActiveNav={setActiveNav}
            onReturnToPublic={onReturnToPublic}
            onSelectPortal={onSelectPortal}
            onSearch={onSearch}
          />
        </div>

        {/* Page Body */}
        <main className="px-4 sm:px-6 lg:px-8 pt-20 md:pt-6 lg:pt-8 pb-24 md:pb-10 space-y-6 max-w-6xl mx-auto w-full">
          {activeNav === 'dashboard' && (
            <UserOverviewPage
              wishlistProperties={wishlistProperties}
              properties={properties}
              wishlistIds={wishlistIds}
              onToggleWishlist={onToggleWishlist}
              onSearch={onSearch}
              bookingsCount={bookingsCount}
              inspections={appointments}
              onSelectProperty={onSelectProperty}
              setActiveNav={setActiveNav}
              onReturnToPublic={onReturnToPublic}
            />
          )}

          {activeNav === 'saved' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="text-2xl font-bold text-[#122525]">
                    Saved homes ({wishlistProperties.length})
                  </h2>
                  <p className="text-sm text-neutral-600 mt-0.5">
                    Properties you bookmarked to inspect or book later.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onReturnToPublic}
                  className="text-sm font-semibold text-[#018F8B] hover:text-[#017774] self-start sm:self-auto"
                >
                  Browse more
                </button>
              </div>

              {wishlistProperties.length === 0 ? (
                <div className="bg-white rounded-xl border border-neutral-200 p-12 text-center space-y-3">
                  <p className="text-neutral-500 text-sm">You haven&apos;t saved any properties yet.</p>
                  <button
                    type="button"
                    onClick={onReturnToPublic}
                    className="px-5 py-2.5 rounded-lg bg-[#122525] text-white text-sm font-medium hover:bg-[#1c3737]"
                  >
                    Browse listings
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                  {wishlistProperties.map((prop) => (
                    <div
                      key={prop.id}
                      className="bg-white rounded-xl border border-neutral-200 overflow-hidden flex flex-col"
                    >
                      <div className="relative aspect-[4/3] bg-neutral-100">
                        <img
                          src={prop.images?.[0]}
                          alt={prop.title}
                          className="w-full h-full object-cover"
                        />
                        <span
                          className={`absolute top-3 left-3 text-xs font-medium px-2.5 py-1 rounded-md text-white ${
                            prop.isShortLet ? 'bg-[#018F8B]' : 'bg-[#122525]/90'
                          }`}
                        >
                          {prop.isShortLet ? 'Short-let' : 'Annual lease'}
                        </span>
                      </div>
                      <div className="p-4 space-y-2 flex-1 flex flex-col justify-between">
                        <div>
                          <div className="text-base font-bold text-[#122525]">
                            {prop.isShortLet
                              ? `₦${Number(prop.pricePerNight || prop.price || 0).toLocaleString()} / night`
                              : `₦${Number(prop.pricePerYear || prop.price || 0).toLocaleString()} / year`}
                          </div>
                          <h3 className="font-semibold text-sm text-[#122525] line-clamp-1 mt-1">
                            {prop.title}
                          </h3>
                          <p className="text-xs text-neutral-500 mt-0.5">{prop.location}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => onSelectProperty(prop)}
                          className="w-full mt-2 py-2.5 rounded-lg bg-[#122525] hover:bg-[#1c3737] text-white text-xs font-semibold transition-colors"
                        >
                          View details
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeNav === 'appointments' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="text-2xl font-bold text-[#122525]">Inspections</h2>
                  <p className="text-sm text-neutral-600 mt-0.5">
                    Your scheduled in-person and live video property walkthroughs.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onReturnToPublic}
                  className="px-4 py-2 rounded-lg bg-[#122525] hover:bg-[#1c3737] text-white text-xs font-semibold self-start sm:self-auto"
                >
                  Book an inspection
                </button>
              </div>

              {appointments.length === 0 ? (
                <div className="bg-white rounded-xl border border-neutral-200 p-12 text-center space-y-3">
                  <p className="text-sm text-neutral-500">
                    No inspections scheduled yet. Open any property listing and tap Inspect to book a walkthrough.
                  </p>
                  <button
                    type="button"
                    onClick={onReturnToPublic}
                    className="px-5 py-2.5 rounded-lg bg-[#122525] text-white text-sm font-medium hover:bg-[#1c3737]"
                  >
                    Browse listings
                  </button>
                </div>
              ) : (
                <div className="space-y-3">
                  {appointments.map((app) => (
                    <div
                      key={app.id}
                      className="p-4 sm:p-5 rounded-xl bg-white border border-neutral-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
                    >
                      <div className="flex items-center gap-4 min-w-0">
                        <img
                          src={app.image}
                          alt={app.propertyName}
                          className="w-16 h-14 rounded-lg object-cover shrink-0"
                        />
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="px-2 py-0.5 rounded-md bg-[#018F8B]/10 text-[#018F8B] text-xs font-medium capitalize">
                              {app.status}
                            </span>
                            {app.code && (
                              <span className="text-xs font-mono text-neutral-400">
                                {app.code}
                              </span>
                            )}
                          </div>
                          <h4 className="font-semibold text-sm text-[#122525] mt-1 truncate">
                            {app.propertyName}
                          </h4>
                          <p className="text-xs text-neutral-500">
                            {app.date} · {app.time} · {app.formatLabel}
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => onOpenChatWithHost(app)}
                        className="px-4 py-2 rounded-lg border border-neutral-200 hover:border-[#122525] text-[#122525] text-xs font-semibold transition-colors shrink-0"
                      >
                        Message host
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeNav === 'messages' && (
            <div className="space-y-5">
              <div>
                <h2 className="text-2xl font-bold text-[#122525]">Messages</h2>
                <p className="text-sm text-neutral-600 mt-0.5">
                  Direct conversations with landlords and hosts.
                </p>
              </div>
              <div className="bg-white rounded-xl border border-neutral-200 p-12 text-center space-y-3">
                <p className="text-sm text-neutral-500">
                  No message threads yet. Tap Message on any property listing to contact the owner directly.
                </p>
                <button
                  type="button"
                  onClick={onReturnToPublic}
                  className="px-5 py-2.5 rounded-lg bg-[#122525] text-white text-sm font-medium hover:bg-[#1c3737]"
                >
                  Browse listings
                </button>
              </div>
            </div>
          )}

          {activeNav === 'notifications' && (
            <div className="space-y-5">
              <div>
                <h2 className="text-2xl font-bold text-[#122525]">Notifications</h2>
                <p className="text-sm text-neutral-600 mt-0.5">
                  Updates on your bookings, escrow status, and scheduled inspections.
                </p>
              </div>
              {notificationsList.length === 0 ? (
                <div className="bg-white rounded-xl border border-neutral-200 p-12 text-center text-sm text-neutral-500">
                  You&apos;re all caught up. Updates will appear here when your bookings or inspections change.
                </div>
              ) : null}
            </div>
          )}

          {activeNav === 'profile' && <UserProfileSettingsPage portalType="user" />}
          {activeNav === 'bookings' && <UserBookingsPage onOpenChatWithHost={onOpenChatWithHost} />}
          {(activeNav === 'escrow' || activeNav === 'payments') && <UserEscrowPage />}
          {activeNav === 'reviews' && <UserReviewsPage />}
          {activeNav === 'disputes' && <UserDisputePage />}
          {activeNav === 'documents' && <UserDocumentsPage />}
          {activeNav === 'support' && <UserSupportPage />}
          {activeNav === 'verification' && <UserVerificationPage />}
        </main>
      </div>
    </div>
  );
}
