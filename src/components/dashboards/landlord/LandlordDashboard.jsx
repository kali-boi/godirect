import React, { useState, useMemo } from 'react';
import LandlordSidebar from './LandlordSidebar';
import LandlordHeader from './LandlordHeader';
import LandlordOverviewPage from './LandlordOverviewPage';
import LandlordAnalyticsPage from './pages/LandlordAnalyticsPage';
import LandlordReviewsPage from './pages/LandlordReviewsPage';
import LandlordGuestsPage from './pages/LandlordGuestsPage';
import LandlordMaintenancePage from './pages/LandlordMaintenancePage';
import LandlordDocumentsPage from './pages/LandlordDocumentsPage';
import LandlordWalletPage from './pages/LandlordWalletPage';
import LandlordTaxPage from './pages/LandlordTaxPage';
import UserProfileSettingsPage from '../common/UserProfileSettingsPage';
import { Plus, ChevronLeft, ChevronRight, CheckCheck } from 'lucide-react';

export default function LandlordDashboard({
  properties = [],
  onOpenHostPortal,
  onSelectProperty,
  onReturnToPublic,
  onSelectPortal
}) {
  const [activeNav, setActiveNav] = useState('dashboard');
  const [searchQuery, setSearchQuery] = useState('');

  const [requests, setRequests] = useState([]);
  const handleApproveRequest = (reqId) =>
    setRequests(requests.map((r) => (r.id === reqId ? { ...r, status: 'approved' } : r)));
  const handleDeclineRequest = (reqId) =>
    setRequests(requests.map((r) => (r.id === reqId ? { ...r, status: 'declined' } : r)));
  const pendingRequestsCount = requests.filter((r) => r.status === 'pending').length;

  const today = new Date();
  const [calMonth, setCalMonth] = useState(today.getMonth());
  const [calYear, setCalYear] = useState(today.getFullYear());
  const [selectedDay, setSelectedDay] = useState(null);

  const bookedDays = [];
  const blockedDays = [];

  const calDays = useMemo(() => {
    const firstDay = new Date(calYear, calMonth, 1).getDay();
    const daysInMonth = new Date(calYear, calMonth + 1, 0).getDate();
    return { firstDay, daysInMonth };
  }, [calMonth, calYear]);

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  const prevMonth = () => {
    if (calMonth === 0) {
      setCalMonth(11);
      setCalYear((y) => y - 1);
    } else {
      setCalMonth((m) => m - 1);
    }
  };

  const nextMonth = () => {
    if (calMonth === 11) {
      setCalMonth(0);
      setCalYear((y) => y + 1);
    } else {
      setCalMonth((m) => m + 1);
    }
  };

  const getDayClass = (day) => {
    const isToday =
      calYear === today.getFullYear() &&
      calMonth === today.getMonth() &&
      day === today.getDate();
    if (isToday) return 'bg-[#018F8B] text-white font-semibold';
    if (bookedDays.includes(day)) return 'bg-[#122525] text-white font-semibold';
    if (blockedDays.includes(day)) return 'bg-neutral-200 text-neutral-500';
    return 'hover:bg-neutral-100 text-[#122525]';
  };

  const [hostNotifs, setHostNotifs] = useState([]);
  const markAllRead = () => setHostNotifs((n) => n.map((x) => ({ ...x, unread: false })));

  return (
    <div className="min-h-screen bg-[#FAFAFA] text-[#122525] flex flex-col md:flex-row">
      <LandlordSidebar
        activeNav={activeNav}
        setActiveNav={setActiveNav}
        propertiesCount={properties.length}
        pendingRequestsCount={pendingRequestsCount}
        onOpenHostPortal={onOpenHostPortal}
        onReturnToPublic={onReturnToPublic}
        onSelectPortal={onSelectPortal}
      />

      <div className="flex-1 min-w-0 flex flex-col min-h-screen">
        <div className="hidden md:block">
          <LandlordHeader
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
            setActiveNav={setActiveNav}
            onReturnToPublic={onReturnToPublic}
            onSelectPortal={onSelectPortal}
          />
        </div>

        <main className="px-4 sm:px-6 lg:px-8 pb-8 pt-20 md:pt-6 lg:pt-8 space-y-6 max-w-6xl mx-auto w-full">
          {activeNav === 'dashboard' && (
            <LandlordOverviewPage
              properties={properties}
              onSelectProperty={onSelectProperty}
              onOpenHostPortal={onOpenHostPortal}
              setActiveNav={setActiveNav}
            />
          )}

          {activeNav === 'properties' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="text-2xl font-bold text-[#122525] tracking-tight">My listings</h2>
                  <p className="text-sm text-neutral-600 mt-0.5">
                    {properties.length} {properties.length === 1 ? 'property' : 'properties'} in your portfolio.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onOpenHostPortal}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#018F8B] hover:bg-[#017774] text-white font-medium text-sm self-start sm:self-auto shrink-0 transition-colors"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add listing</span>
                </button>
              </div>

              {properties.length === 0 ? (
                <div className="bg-white rounded-xl border border-neutral-200 p-12 text-center space-y-3">
                  <p className="text-neutral-500 text-sm">No properties listed yet.</p>
                  <button
                    type="button"
                    onClick={onOpenHostPortal}
                    className="px-5 py-2.5 rounded-lg bg-[#122525] text-white text-sm font-medium hover:bg-[#1c3737]"
                  >
                    List your first property
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                  {properties.map((prop) => (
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
                          className={`absolute top-3 left-3 text-xs font-medium px-2.5 py-0.5 rounded-md capitalize ${
                            prop.status === 'active'
                              ? 'bg-[#018F8B] text-white'
                              : 'bg-white/95 text-[#122525]'
                          }`}
                        >
                          {prop.status || 'active'}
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
                          <p className="text-xs text-neutral-500 mt-0.5">
                            {prop.location} · {prop.beds || 0} beds · {prop.baths || 0} baths
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => onSelectProperty(prop)}
                          className="w-full mt-2 py-2.5 rounded-lg bg-[#122525] hover:bg-[#1c3737] text-white text-xs font-semibold transition-colors"
                        >
                          View listing
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeNav === 'requests' && (
            <div className="space-y-6">
              <div>
                <h2 className="text-2xl font-bold text-[#122525] tracking-tight">
                  Booking requests
                </h2>
                <p className="text-sm text-neutral-600 mt-0.5">
                  Review, approve, or decline reservation requests from guests.
                </p>
              </div>

              <div className="space-y-4">
                {requests.length === 0 ? (
                  <div className="p-12 text-center text-sm text-neutral-500 bg-white rounded-xl border border-neutral-200">
                    No booking requests yet. Incoming reservation requests will appear here.
                  </div>
                ) : (
                  requests.map((req) => (
                    <div
                      key={req.id}
                      className="p-4 sm:p-5 rounded-xl bg-white border border-neutral-200 space-y-4"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                          <img
                            src={req.guestAvatar}
                            alt={req.guestName}
                            className="w-11 h-11 rounded-full object-cover shrink-0"
                          />
                          <div className="min-w-0">
                            <h4 className="font-semibold text-sm text-[#122525] truncate">
                              {req.guestName}
                            </h4>
                            <p className="text-xs text-neutral-500 truncate">
                              {req.propertyName} · {req.dates}
                            </p>
                          </div>
                        </div>
                        <div className="sm:text-right">
                          <span className="text-lg font-bold text-[#122525]">
                            ₦{Number(req.totalAmount || 0).toLocaleString()}
                          </span>
                          <span className="block text-xs text-neutral-400">Escrow total</span>
                        </div>
                      </div>

                      <div className="flex items-center justify-end gap-2 pt-3 border-t border-neutral-100">
                        {req.status === 'pending' ? (
                          <>
                            <button
                              type="button"
                              onClick={() => handleDeclineRequest(req.id)}
                              className="px-4 py-2 rounded-lg border border-neutral-200 text-neutral-700 text-xs font-semibold hover:bg-neutral-50"
                            >
                              Decline
                            </button>
                            <button
                              type="button"
                              onClick={() => handleApproveRequest(req.id)}
                              className="px-4 py-2 rounded-lg bg-[#122525] hover:bg-[#1c3737] text-white text-xs font-semibold"
                            >
                              Approve
                            </button>
                          </>
                        ) : (
                          <span className="px-2.5 py-1 rounded-md bg-neutral-100 text-neutral-700 text-xs font-medium capitalize">
                            {req.status}
                          </span>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {activeNav === 'earnings' && <LandlordWalletPage />}

          {activeNav === 'calendar' && (
            <div className="space-y-5 max-w-2xl">
              <div>
                <h2 className="text-2xl font-bold text-[#122525] tracking-tight">Calendar</h2>
                <p className="text-sm text-neutral-600 mt-0.5">
                  View availability and booked dates across your properties.
                </p>
              </div>

              <div className="bg-white rounded-xl border border-neutral-200 p-5 sm:p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <button
                    type="button"
                    onClick={prevMonth}
                    className="p-2 rounded-lg hover:bg-neutral-100 transition-colors"
                    aria-label="Previous month"
                  >
                    <ChevronLeft className="w-4 h-4 text-neutral-600" />
                  </button>
                  <h3 className="font-semibold text-base text-[#122525]">
                    {monthNames[calMonth]} {calYear}
                  </h3>
                  <button
                    type="button"
                    onClick={nextMonth}
                    className="p-2 rounded-lg hover:bg-neutral-100 transition-colors"
                    aria-label="Next month"
                  >
                    <ChevronRight className="w-4 h-4 text-neutral-600" />
                  </button>
                </div>

                <div className="grid grid-cols-7 text-center">
                  {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
                    <div key={d} className="text-xs font-medium text-neutral-400 py-1.5">
                      {d}
                    </div>
                  ))}
                </div>

                <div className="grid grid-cols-7 gap-1">
                  {Array(calDays.firstDay)
                    .fill(null)
                    .map((_, i) => (
                      <div key={`e-${i}`} />
                    ))}
                  {Array(calDays.daysInMonth)
                    .fill(null)
                    .map((_, i) => {
                      const day = i + 1;
                      return (
                        <button
                          key={day}
                          type="button"
                          onClick={() => setSelectedDay(selectedDay === day ? null : day)}
                          className={`aspect-square rounded-lg text-xs transition-colors flex items-center justify-center ${
                            selectedDay === day ? 'ring-2 ring-[#018F8B] ring-offset-1 ' : ''
                          }${getDayClass(day)}`}
                        >
                          {day}
                        </button>
                      );
                    })}
                </div>

                <div className="flex flex-wrap gap-4 pt-3 border-t border-neutral-100 text-xs text-neutral-500">
                  {[
                    { color: 'bg-[#018F8B]', label: 'Today' },
                    { color: 'bg-[#122525]', label: 'Booked' },
                    { color: 'bg-neutral-200', label: 'Blocked' },
                    { color: 'bg-white border border-neutral-300', label: 'Available' }
                  ].map((l) => (
                    <div key={l.label} className="flex items-center gap-1.5">
                      <div className={`w-2.5 h-2.5 rounded-full ${l.color}`} />
                      <span>{l.label}</span>
                    </div>
                  ))}
                </div>
              </div>

              {selectedDay && (
                <div className="bg-white rounded-xl border border-neutral-200 p-4 space-y-1">
                  <h4 className="font-semibold text-sm text-[#122525]">
                    {monthNames[calMonth]} {selectedDay}, {calYear}
                  </h4>
                  <p className="text-xs text-[#018F8B] font-medium">
                    Available for bookings
                  </p>
                </div>
              )}
            </div>
          )}

          {activeNav === 'messages' && (
            <div className="space-y-5">
              <div>
                <h2 className="text-2xl font-bold text-[#122525] tracking-tight">Messages</h2>
                <p className="text-sm text-neutral-600 mt-0.5">
                  Direct inquiries from renters and short-let guests.
                </p>
              </div>
              <div className="bg-white rounded-xl border border-neutral-200 p-12 text-center text-sm text-neutral-500">
                No active messages yet. Guest inquiries will appear here.
              </div>
            </div>
          )}

          {activeNav === 'notifications' && (
            <div className="space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="text-2xl font-bold text-[#122525] tracking-tight">Notifications</h2>
                  <p className="text-sm text-neutral-600 mt-0.5">
                    Escrow deposits, booking requests, and inspection updates.
                  </p>
                </div>
                {hostNotifs.length > 0 && (
                  <button
                    type="button"
                    onClick={markAllRead}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-neutral-100 hover:bg-neutral-200 text-[#122525] text-xs font-medium self-start sm:self-auto"
                  >
                    <CheckCheck className="w-3.5 h-3.5" />
                    <span>Mark all read</span>
                  </button>
                )}
              </div>
              <div className="bg-white rounded-xl border border-neutral-200 p-12 text-center text-sm text-neutral-500">
                No new notifications.
              </div>
            </div>
          )}

          {activeNav === 'profile' && <UserProfileSettingsPage portalType="landlord" />}
          {activeNav === 'analytics' && <LandlordAnalyticsPage properties={properties} />}
          {activeNav === 'reviews' && <LandlordReviewsPage />}
          {activeNav === 'guests' && <LandlordGuestsPage />}
          {activeNav === 'maintenance' && <LandlordMaintenancePage />}
          {activeNav === 'documents' && <LandlordDocumentsPage properties={properties} />}
          {activeNav === 'tax' && <LandlordTaxPage />}
        </main>
      </div>
    </div>
  );
}
