import React, { useState } from 'react';
import {
  MapPin,
  Bed,
  Bath,
  Maximize2,
  ShieldCheck,
  MessageSquare,
  Calendar,
  Check,
  Info
} from 'lucide-react';
import PropertyShowcaseViewer from './PropertyShowcaseViewer';

export default function PropertyDetailModal({
  property,
  onClose,
  onOpenChatWithHost,
  onStartBooking,
  isWishlisted,
  onToggleWishlist,
  onScheduleTour
}) {
  const [stayNights, setStayNights] = useState(3);

  if (!property) return null;

  const images =
    Array.isArray(property.images) && property.images.length > 0
      ? property.images
      : ['https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1200&q=85'];

  const rawPrice =
    property.price ?? (property.isShortLet ? property.pricePerNight : property.pricePerYear) ?? 0;
  const nightlyRate = Number(rawPrice);
  const currencySymbol = property.currency === 'USD' ? '$' : '₦';
  const pricePeriod = property.pricePeriod || (property.isShortLet ? 'night' : 'year');
  const totalBase = nightlyRate * (property.isShortLet ? stayNights : 1);
  const serviceFee = Math.round(totalBase * 0.05);
  const grandTotal = totalBase + serviceFee;

  const hostName = property.hostName || property.host?.name || 'Verified Direct Owner';
  const hostAvatar = property.hostAvatar || property.host?.avatar || null;
  const amenitiesList = Array.isArray(property.amenities) ? property.amenities : [];
  const isVerified = Boolean(property.isVerified || property.verifiedDirectDeed);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 md:p-6 overflow-y-auto bg-black/70 backdrop-blur-xs animate-fade-in"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-5xl bg-white rounded-t-3xl sm:rounded-2xl overflow-hidden shadow-2xl border border-neutral-200 max-h-[95dvh] sm:max-h-[92vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Scrollable Body */}
        <div className="overflow-y-auto p-3 sm:p-5 space-y-6">
          {/* Interactive Showcase Media Viewer (Photos · 360° Pan · Floor Plan · Video · Map) */}
          <PropertyShowcaseViewer
            property={property}
            images={images}
            isWishlisted={isWishlisted}
            onToggleWishlist={onToggleWishlist}
            onClose={onClose}
          />

          {/* 2-Column Content & Action Rail */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start px-1 sm:px-2 pb-2">
            {/* Left Details Column */}
            <div className="lg:col-span-7 space-y-6">
              {/* Price, Title & Specs Summary */}
              <div className="space-y-2 pb-5 border-b border-neutral-200">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`px-2.5 py-0.5 rounded-md text-xs font-semibold ${
                      property.isShortLet ? 'bg-[#018F8B] text-white' : 'bg-[#122525] text-white'
                    }`}
                  >
                    {property.isShortLet ? 'Short-let' : 'Annual lease'}
                  </span>
                  {isVerified && (
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-[#018F8B]">
                      <ShieldCheck className="w-3.5 h-3.5" />
                      <span>Verified owner</span>
                    </span>
                  )}
                </div>

                <div className="flex flex-wrap items-baseline justify-between gap-2 pt-1">
                  <div className="text-2xl sm:text-3xl font-bold text-[#122525] tracking-tight">
                    {currencySymbol}
                    {nightlyRate.toLocaleString()}
                    <span className="text-sm font-normal text-neutral-500"> /{pricePeriod}</span>
                  </div>
                  <div className="flex items-center gap-3 text-sm text-neutral-700 font-medium">
                    <span className="inline-flex items-center gap-1">
                      <Bed className="w-4 h-4 text-neutral-400" />
                      <strong className="font-semibold text-[#122525]">{property.beds || 0}</strong> beds
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Bath className="w-4 h-4 text-neutral-400" />
                      <strong className="font-semibold text-[#122525]">{property.baths || 0}</strong> baths
                    </span>
                    {Number(property.sqft) > 0 && (
                      <span className="inline-flex items-center gap-1">
                        <Maximize2 className="w-4 h-4 text-neutral-400" />
                        <strong className="font-semibold text-[#122525]">
                          {Number(property.sqft).toLocaleString()}
                        </strong>{' '}
                        sqft
                      </span>
                    )}
                  </div>
                </div>

                <h2 className="text-lg sm:text-xl font-bold text-[#122525]">
                  {property.title}
                </h2>
                <p className="text-xs sm:text-sm text-neutral-500 flex items-center gap-1.5">
                  <MapPin className="w-4 h-4 text-neutral-400 shrink-0" />
                  <span>{property.address || property.location}</span>
                </p>
              </div>

              {/* Overview */}
              <div className="space-y-2">
                <h3 className="text-base font-bold text-[#122525]">Overview</h3>
                <p className="text-sm text-neutral-600 leading-relaxed">
                  {property.description || 'No description provided for this listing.'}
                </p>
              </div>

              {/* Amenities */}
              {amenitiesList.length > 0 && (
                <div className="space-y-3">
                  <h3 className="text-base font-bold text-[#122525]">Amenities &amp; Features</h3>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {amenitiesList.map((amenity, idx) => (
                      <div
                        key={idx}
                        className="flex items-center gap-2 px-3 py-2 rounded-lg bg-neutral-50 border border-neutral-200/80 text-xs font-medium text-[#122525]"
                      >
                        <Check className="w-3.5 h-3.5 text-[#018F8B] shrink-0" />
                        <span className="truncate">{amenity}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Direct Owner Card */}
              <div className="p-4 sm:p-5 rounded-xl bg-neutral-50 border border-neutral-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-3 min-w-0">
                  {hostAvatar ? (
                    <img
                      src={hostAvatar}
                      alt={hostName}
                      className="w-11 h-11 rounded-full object-cover border border-neutral-200 shrink-0"
                    />
                  ) : (
                    <div className="w-11 h-11 rounded-full bg-[#122525] text-white flex items-center justify-center text-sm font-semibold shrink-0">
                      {hostName[0]?.toUpperCase() || 'H'}
                    </div>
                  )}
                  <div className="min-w-0">
                    <div className="font-semibold text-sm text-[#122525] truncate">{hostName}</div>
                    <div className="text-xs text-neutral-500">Direct property owner · 0% agency fee</div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    if (onOpenChatWithHost) onOpenChatWithHost(property);
                  }}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border border-neutral-300 hover:border-[#122525] bg-white text-[#122525] text-xs font-semibold transition-colors shrink-0"
                >
                  <MessageSquare className="w-4 h-4" />
                  <span>Message owner</span>
                </button>
              </div>
            </div>

            {/* Right Sticky Action Rail */}
            <div className="lg:col-span-5">
              <div className="lg:sticky lg:top-4 p-5 rounded-xl bg-neutral-50 border border-neutral-200 space-y-5">
                {property.isShortLet ? (
                  <div className="space-y-2.5 p-3.5 rounded-lg bg-white border border-neutral-200">
                    <div className="flex items-center justify-between text-xs font-semibold text-neutral-600">
                      <span>Stay duration</span>
                      <span className="text-[#122525]">{stayNights} nights</span>
                    </div>
                    <input
                      type="range"
                      min="1"
                      max="14"
                      value={stayNights}
                      onChange={(e) => setStayNights(parseInt(e.target.value, 10))}
                      className="w-full accent-[#018F8B]"
                    />
                  </div>
                ) : (
                  <div className="p-3.5 rounded-lg bg-white border border-neutral-200 text-xs text-neutral-600 flex items-center gap-2">
                    <Info className="w-4 h-4 text-[#018F8B] shrink-0" />
                    <span>Direct annual lease · No 10% agent commission</span>
                  </div>
                )}

                {/* Transparent Breakdown */}
                <div className="space-y-2 text-xs sm:text-sm text-neutral-600">
                  <div className="flex justify-between">
                    <span>
                      {currencySymbol}
                      {nightlyRate.toLocaleString()} ×{' '}
                      {property.isShortLet ? `${stayNights} nights` : '1 year'}
                    </span>
                    <span className="font-medium text-[#122525]">
                      {currencySymbol}
                      {totalBase.toLocaleString()}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>Escrow protection fee (5%)</span>
                    <span className="font-medium text-[#122525]">
                      {currencySymbol}
                      {serviceFee.toLocaleString()}
                    </span>
                  </div>
                  <div className="flex justify-between font-bold text-base text-[#122525] pt-2.5 border-t border-neutral-200">
                    <span>Total</span>
                    <span className="text-[#018F8B]">
                      {currencySymbol}
                      {grandTotal.toLocaleString()}
                    </span>
                  </div>
                </div>

                {/* Primary & Inspection Actions */}
                <div className="space-y-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      if (onStartBooking) {
                        onStartBooking(property, { stayNights, totalBase, serviceFee, grandTotal });
                      }
                    }}
                    className="w-full h-11 px-4 rounded-lg bg-[#122525] hover:bg-[#1c3737] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors"
                  >
                    <Calendar className="w-4 h-4 text-[#CC9955]" />
                    <span>Reserve via 24h Escrow</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      if (onScheduleTour) onScheduleTour(property);
                    }}
                    className="w-full h-11 px-4 rounded-lg bg-[#018F8B] hover:bg-[#017774] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors"
                  >
                    <ShieldCheck className="w-4 h-4" />
                    <span>Book Inspection (On-site or Live Video)</span>
                  </button>
                </div>

                <p className="text-center text-xs text-neutral-500">
                  Funds stay in escrow until 24 hours after check-in.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
