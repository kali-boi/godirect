import React, { useState } from 'react';
import {
  X,
  MapPin,
  Bed,
  Bath,
  Maximize2,
  ShieldCheck,
  MessageSquare,
  Calendar,
  Check,
  Heart,
  ChevronLeft,
  ChevronRight,
  Info,
  Film
} from 'lucide-react';

export default function PropertyDetailModal({
  property,
  onClose,
  onOpenChatWithHost,
  onStartBooking,
  isWishlisted,
  onToggleWishlist,
  onOpenVideoTour,
  onScheduleTour
}) {
  const [activeImageIndex, setActiveImageIndex] = useState(0);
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
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 md:p-6 overflow-y-auto bg-black/70 backdrop-blur-xs animate-fade-in">
      <div className="relative w-full max-w-5xl bg-white rounded-t-3xl sm:rounded-2xl overflow-hidden shadow-2xl border border-neutral-200 max-h-[95dvh] sm:max-h-[92vh] flex flex-col">
        {/* Sticky Top Bar */}
        <div className="sticky top-0 z-20 flex items-center justify-between gap-2 px-4 sm:px-6 py-3.5 bg-white/95 backdrop-blur-md border-b border-neutral-200">
          <div className="flex items-center gap-2 min-w-0">
            <span
              className={`px-2.5 py-1 rounded-md text-xs font-semibold shrink-0 ${
                property.isShortLet ? 'bg-[#018F8B] text-white' : 'bg-[#122525] text-white'
              }`}
            >
              {property.isShortLet ? 'Short-let' : 'Annual lease'}
            </span>
            {isVerified && (
              <span className="inline-flex items-center gap-1 text-xs font-medium text-[#018F8B] truncate">
                <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                <span className="hidden sm:inline">Direct owner verified</span>
              </span>
            )}
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {onOpenVideoTour && (
              <button
                type="button"
                onClick={onOpenVideoTour}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-neutral-200 hover:border-[#122525] text-[#122525] text-xs font-semibold transition-colors"
              >
                <Film className="w-3.5 h-3.5 text-[#018F8B]" />
                <span className="hidden sm:inline">Video walkthrough</span>
                <span className="sm:hidden">Video</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => onToggleWishlist && onToggleWishlist(property)}
              className="p-2 rounded-lg border border-neutral-200 hover:border-neutral-300 text-neutral-700 transition-colors"
              aria-label="Save property"
            >
              <Heart
                className={`w-4 h-4 ${isWishlisted ? 'fill-red-500 text-red-500' : ''}`}
              />
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-lg bg-neutral-100 hover:bg-neutral-200 text-[#122525] transition-colors"
              aria-label="Close details"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Scrollable Body */}
        <div className="overflow-y-auto p-4 sm:p-6 space-y-6">
          {/* Editorial Photo Gallery: Mosaic on desktop when 3+ photos, clean carousel on mobile */}
          <div className="space-y-3">
            {images.length >= 3 ? (
              <div className="hidden md:grid grid-cols-12 gap-2.5 h-[360px] rounded-xl overflow-hidden">
                <div className="col-span-7 relative bg-neutral-100 overflow-hidden">
                  <img
                    src={images[activeImageIndex] || images[0]}
                    alt={property.title}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="col-span-5 grid grid-cols-2 gap-2.5">
                  {images.slice(0, 4).map((img, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setActiveImageIndex(idx)}
                      className={`relative overflow-hidden bg-neutral-100 transition-opacity ${
                        activeImageIndex === idx ? 'ring-2 ring-inset ring-[#018F8B]' : 'opacity-85 hover:opacity-100'
                      }`}
                    >
                      <img src={img} alt={`Photo ${idx + 1}`} className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              </div>
            ) : null}

            {/* Mobile (or < 3 photos on desktop) Main Photo Carousel */}
            <div
              className={`relative aspect-[16/10] w-full rounded-xl overflow-hidden bg-neutral-100 ${
                images.length >= 3 ? 'md:hidden' : ''
              }`}
            >
              <img
                src={images[activeImageIndex] || images[0]}
                alt={property.title || 'Property'}
                className="w-full h-full object-cover"
              />
              {images.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      setActiveImageIndex((prev) => (prev - 1 + images.length) % images.length)
                    }
                    className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/90 hover:bg-white text-[#122525] flex items-center justify-center shadow-sm"
                    aria-label="Previous photo"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveImageIndex((prev) => (prev + 1) % images.length)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/90 hover:bg-white text-[#122525] flex items-center justify-center shadow-sm"
                    aria-label="Next photo"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                  <div className="absolute bottom-3 right-3 px-2.5 py-1 rounded-md bg-black/65 text-white text-[11px] font-medium">
                    {activeImageIndex + 1} / {images.length}
                  </div>
                </>
              )}
            </div>
          </div>

          {/* 2-Column Content & Action Rail */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
            {/* Left Details Column */}
            <div className="lg:col-span-7 space-y-6">
              {/* Price, Title & Specs Summary */}
              <div className="space-y-2 pb-5 border-b border-neutral-200">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <div className="text-2xl sm:text-3xl font-bold text-[#122525] tracking-tight">
                    {currencySymbol}
                    {nightlyRate.toLocaleString()}
                    <span className="text-sm font-normal text-neutral-500"> /{pricePeriod}</span>
                  </div>
                  <div className="flex items-center gap-3 text-sm text-neutral-700 font-medium">
                    <span className="inline-flex items-center gap-1">
                      <Bed className="w-4 h-4 text-neutral-400" />
                      <strong className="font-semibold text-[#122525]">{property.beds || 0}</strong> bd
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Bath className="w-4 h-4 text-neutral-400" />
                      <strong className="font-semibold text-[#122525]">{property.baths || 0}</strong> ba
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
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-neutral-300 hover:border-[#122525] bg-white text-[#122525] text-xs font-semibold transition-colors shrink-0"
                >
                  <MessageSquare className="w-4 h-4" />
                  <span>Message owner</span>
                </button>
              </div>
            </div>

            {/* Right Sticky Action Rail */}
            <div className="lg:col-span-5">
              <div className="lg:sticky lg:top-20 p-5 rounded-2xl bg-neutral-50 border border-neutral-200 space-y-5">
                {property.isShortLet ? (
                  <div className="space-y-2.5 p-3.5 rounded-xl bg-white border border-neutral-200">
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
                  <div className="p-3.5 rounded-xl bg-white border border-neutral-200 text-xs text-neutral-600 flex items-center gap-2">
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
                    className="w-full py-3 px-4 rounded-xl bg-[#122525] hover:bg-[#1c3737] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors"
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
                    className="w-full py-3 px-4 rounded-xl bg-[#018F8B] hover:bg-[#017774] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors"
                  >
                    <ShieldCheck className="w-4 h-4" />
                    <span>Book Inspection (On-site or Live Video)</span>
                  </button>
                </div>

                <p className="text-center text-[11px] text-neutral-500">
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
