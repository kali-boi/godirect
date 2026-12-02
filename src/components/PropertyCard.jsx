import React, { useState } from 'react';
import {
  Heart,
  MapPin,
  ShieldCheck,
  MessageSquare,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';

export default function PropertyCard({
  property,
  onSelectProperty,
  onToggleWishlist,
  isWishlisted,
  onOpenChatWithHost,
  onScheduleTour
}) {
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  if (!property) return null;

  const images =
    Array.isArray(property.images) && property.images.length > 0
      ? property.images
      : ['https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=800&q=80'];

  const nextImage = (e) => {
    e.stopPropagation();
    setCurrentImageIndex((prev) => (prev + 1) % images.length);
  };

  const prevImage = (e) => {
    e.stopPropagation();
    setCurrentImageIndex((prev) => (prev - 1 + images.length) % images.length);
  };

  const rawPrice =
    property.price ?? (property.isShortLet ? property.pricePerNight : property.pricePerYear) ?? 0;
  const displayPrice = Number(rawPrice).toLocaleString();
  const currencySymbol = property.currency === 'USD' ? '$' : '₦';
  const pricePeriod = property.pricePeriod || (property.isShortLet ? 'night' : 'year');
  const isVerified = Boolean(property.isVerified || property.verifiedDirectDeed);
  const beds = property.beds || 0;
  const baths = property.baths || 0;

  const typeLabel = property.isShortLet ? 'Short-let' : 'Annual lease';

  return (
    <article
      onClick={() => onSelectProperty && onSelectProperty(property)}
      className="group bg-white rounded-xl overflow-hidden border border-neutral-200 hover:border-neutral-300 hover:shadow-md transition-all duration-200 flex flex-col cursor-pointer"
    >
      {/* Photo */}
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-neutral-100">
        <img
          src={images[currentImageIndex] || images[0]}
          alt={property.title || 'Property'}
          loading="lazy"
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
        />

        {images.length > 1 && (
          <>
            <button
              type="button"
              onClick={prevImage}
              className="absolute left-2.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/95 hover:bg-white text-[#122525] flex items-center justify-center shadow-sm opacity-0 group-hover:opacity-100 transition-opacity"
              aria-label="Previous photo"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={nextImage}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/95 hover:bg-white text-[#122525] flex items-center justify-center shadow-sm opacity-0 group-hover:opacity-100 transition-opacity"
              aria-label="Next photo"
            >
              <ChevronRight className="w-4 h-4" />
            </button>

            <div className="absolute bottom-2.5 inset-x-0 flex items-center justify-center gap-1 pointer-events-none">
              {images.slice(0, 5).map((_, idx) => (
                <span
                  key={idx}
                  className={`h-1.5 rounded-full transition-all ${
                    idx === currentImageIndex ? 'w-4 bg-white' : 'w-1.5 bg-white/60'
                  }`}
                />
              ))}
            </div>
          </>
        )}

        <span
          className={`absolute top-3 left-3 px-2.5 py-1 rounded-md text-xs font-medium ${
            property.isShortLet
              ? 'bg-[#018F8B] text-white'
              : 'bg-[#122525]/90 text-white'
          }`}
        >
          {typeLabel}
        </span>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            if (onToggleWishlist) onToggleWishlist(property);
          }}
          className="absolute top-3 right-3 w-9 h-9 rounded-full bg-white/90 hover:bg-white text-[#122525] flex items-center justify-center transition-colors shadow-xs"
          title={isWishlisted ? 'Remove from saved' : 'Save property'}
          aria-label={isWishlisted ? 'Remove from saved' : 'Save property'}
        >
          <Heart
            className={`w-4 h-4 ${
              isWishlisted ? 'fill-red-500 text-red-500' : 'text-neutral-700'
            }`}
          />
        </button>
      </div>

      {/* Body */}
      <div className="p-4 flex-1 flex flex-col justify-between gap-3">
        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <div className="text-lg font-bold text-[#122525] tracking-tight">
              {currencySymbol}
              {displayPrice}
              <span className="text-xs font-normal text-neutral-500"> / {pricePeriod}</span>
            </div>
            {isVerified && (
              <span
                className="inline-flex items-center gap-1 text-xs font-medium text-[#018F8B] shrink-0"
                title="Verified owner"
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Verified</span>
              </span>
            )}
          </div>

          <h3 className="font-semibold text-sm text-[#122525] group-hover:text-[#018F8B] transition-colors line-clamp-1">
            {property.title}
          </h3>

          <div className="flex items-center gap-1 text-xs text-neutral-600">
            <MapPin className="w-3.5 h-3.5 text-neutral-400 shrink-0" />
            <span className="truncate">{property.address || property.location}</span>
          </div>

          <p className="text-xs text-neutral-500 pt-0.5">
            {beds} {beds === 1 ? 'bed' : 'beds'} · {baths} {baths === 1 ? 'bath' : 'baths'}
            {Number(property.sqft) > 0 ? ` · ${Number(property.sqft).toLocaleString()} sqft` : ''}
          </p>
        </div>

        {(onScheduleTour || onOpenChatWithHost) && (
          <div className="flex items-center gap-2 pt-3 border-t border-neutral-100">
            {onScheduleTour && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onScheduleTour(property);
                }}
                className="flex-1 h-10 inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#018F8B]/10 hover:bg-[#018F8B] text-[#018F8B] hover:text-white text-xs sm:text-sm font-medium transition-colors"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>Inspect</span>
              </button>
            )}
            {onOpenChatWithHost && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onOpenChatWithHost(property);
                }}
                className="flex-1 h-10 inline-flex items-center justify-center gap-1.5 rounded-lg border border-neutral-200 hover:border-[#122525] text-[#122525] text-xs sm:text-sm font-medium transition-colors"
              >
                <MessageSquare className="w-4 h-4" />
                <span>Message</span>
              </button>
            )}
          </div>
        )}
      </div>
    </article>
  );
}
