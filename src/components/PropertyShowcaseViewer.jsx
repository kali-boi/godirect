import React, { useState, useEffect, useRef } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Heart,
  Share2,
  Check,
  Play,
  Pause,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  MapPin,
  ExternalLink,
  Move,
  Film,
  Images,
  Compass,
  LayoutGrid,
  X,
  Volume2,
  VolumeX
} from 'lucide-react';
import House3DViewer from './House3DViewer';

const AREA_COORDS = {
  ikoyi: { lat: 6.4549, lng: 3.4346, label: 'Ikoyi, Lagos' },
  'victoria island': { lat: 6.4281, lng: 3.4219, label: 'Victoria Island, Lagos' },
  'banana island': { lat: 6.4667, lng: 3.4525, label: 'Banana Island, Lagos' },
  lekki: { lat: 6.4478, lng: 3.4723, label: 'Lekki Phase 1, Lagos' },
  maitama: { lat: 9.0882, lng: 7.4934, label: 'Maitama, Abuja' },
  guzape: { lat: 9.0124, lng: 7.5085, label: 'Guzape, Abuja' },
  wuse: { lat: 9.0765, lng: 7.476, label: 'Wuse 2, Abuja' },
  asokoro: { lat: 9.0479, lng: 7.5236, label: 'Asokoro, Abuja' },
  'port harcourt': { lat: 4.8156, lng: 7.0498, label: 'GRA, Port Harcourt' },
  abuja: { lat: 9.0765, lng: 7.3986, label: 'Abuja, FCT' },
  lagos: { lat: 6.4549, lng: 3.4246, label: 'Lagos, Nigeria' }
};

function resolveAreaCoords(property) {
  const haystack = `${property?.address || ''} ${property?.location || ''} ${property?.city || ''}`.toLowerCase();
  for (const [key, coords] of Object.entries(AREA_COORDS)) {
    if (haystack.includes(key)) return coords;
  }
  return AREA_COORDS.lagos;
}

const ROOM_LABELS = ['Living Room', 'Kitchen & Dining', 'Primary Suite', 'Bedroom & Balcony', 'Exterior'];

export default function PropertyShowcaseViewer({
  property,
  images = [],
  videoSrc = '/video/Initial_Scene_-_2026-08-22_202608230019.mp4',
  isWishlisted,
  onToggleWishlist,
  onClose
}) {
  const [mode, setMode] = useState('photos'); // 'photos' | 'tour3d' | 'floorplan' | 'video' | 'map'
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [copied, setCopied] = useState(false);

  // Interactive 3D Tour (drag-to-look + room stepping)
  const [zoom, setZoom] = useState(1.55);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [isStepping, setIsStepping] = useState(false);
  const dragStartRef = useRef({ x: 0, y: 0, panX: 0, panY: 0 });

  // Video state
  const videoRef = useRef(null);
  const [isVideoMuted, setIsVideoMuted] = useState(true);
  const [isVideoPlaying, setIsVideoPlaying] = useState(true);

  // Interactive Floor Plan room highlight state
  const [selectedRoom, setSelectedRoom] = useState('living');
  const [tour3DRoom, setTour3DRoom] = useState('dollhouse');

  const safeImages =
    images.length > 0
      ? images
      : ['https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1400&q=85'];

  // Auto-advance slideshow in Photos mode
  useEffect(() => {
    if (mode !== 'photos' || !isPlaying || safeImages.length <= 1) return;
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % safeImages.length);
    }, 4500);
    return () => clearInterval(timer);
  }, [mode, isPlaying, safeImages.length]);

  // Reset pan/zoom when switching mode or room
  useEffect(() => {
    setPan({ x: 0, y: 0 });
    setZoom(1.55);
  }, [activeIndex, mode]);

  // Ensure video plays smoothly when entering Video mode
  useEffect(() => {
    if (mode === 'video' && videoRef.current) {
      videoRef.current.muted = true;
      setIsVideoMuted(true);
      videoRef.current
        .play()
        .then(() => setIsVideoPlaying(true))
        .catch(() => setIsVideoPlaying(false));
    }
  }, [mode]);

  const handlePrev = () => {
    setIsPlaying(false);
    setActiveIndex((prev) => (prev - 1 + safeImages.length) % safeImages.length);
  };

  const handleNext = () => {
    setIsPlaying(false);
    setActiveIndex((prev) => (prev + 1) % safeImages.length);
  };

  const handleShare = () => {
    const shareText = `${property?.title || 'GoDirect Property'} — ${property?.location || ''}`;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href).catch(() => {});
    }
    if (navigator.share) {
      navigator.share({ title: shareText, url: window.location.href }).catch(() => {});
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Smooth step transition to another room in 3D Tour mode
  const stepToRoom = (nextIdx, targetPan = { x: 0, y: 0 }) => {
    setIsStepping(true);
    setZoom(1.85);
    setTimeout(() => {
      setActiveIndex(nextIdx % safeImages.length);
      setPan(targetPan);
      setZoom(1.55);
      setIsStepping(false);
    }, 220);
  };

  // Pointer drag handlers with pointer capture & touch-none support
  const handlePointerDown = (e) => {
    if (mode !== 'tour3d') return;
    if (e.target.closest('button')) return;
    e.currentTarget.setPointerCapture?.(e.pointerId);
    setIsDragging(true);
    dragStartRef.current = {
      x: e.clientX,
      y: e.clientY,
      panX: pan.x,
      panY: pan.y
    };
  };

  const handlePointerMove = (e) => {
    if (!isDragging || mode !== 'tour3d') return;
    const dx = e.clientX - dragStartRef.current.x;
    const dy = e.clientY - dragStartRef.current.y;
    const maxX = Math.max(120, (zoom - 1) * 520);
    const maxY = Math.max(60, (zoom - 1) * 240);
    setPan({
      x: Math.max(-maxX, Math.min(maxX, dragStartRef.current.panX + dx)),
      y: Math.max(-maxY, Math.min(maxY, dragStartRef.current.panY + dy))
    });
  };

  const handlePointerUp = (e) => {
    if (isDragging) {
      e.currentTarget.releasePointerCapture?.(e.pointerId);
      setIsDragging(false);
    }
  };

  const toggleVideoPlay = () => {
    if (!videoRef.current) return;
    if (videoRef.current.paused) {
      videoRef.current.play();
      setIsVideoPlaying(true);
    } else {
      videoRef.current.pause();
      setIsVideoPlaying(false);
    }
  };

  const toggleVideoMute = () => {
    if (!videoRef.current) return;
    videoRef.current.muted = !videoRef.current.muted;
    setIsVideoMuted(videoRef.current.muted);
  };

  const beds = Math.max(1, Number(property?.beds || 2));
  const baths = Math.max(1, Number(property?.baths || 2));
  const totalSqft = Number(property?.sqft) > 0 ? Number(property.sqft) : beds * 620;

  const floorRooms = [
    {
      id: 'living',
      name: 'Living & Dining',
      size: `${Math.round(totalSqft * 0.34)} sqft`,
      detail: 'Open-plan lounge with natural light & AC',
      photoIdx: 0
    },
    {
      id: 'kitchen',
      name: 'Kitchen',
      size: `${Math.round(totalSqft * 0.14)} sqft`,
      detail: 'Fitted cabinetry, island & modern appliances',
      photoIdx: Math.min(1, safeImages.length - 1)
    },
    {
      id: 'primary',
      name: 'Primary Suite',
      size: `${Math.round(totalSqft * 0.24)} sqft`,
      detail: 'En-suite bath, walk-in wardrobe & balcony access',
      photoIdx: Math.min(2, safeImages.length - 1)
    },
    {
      id: 'bedrooms',
      name: beds > 1 ? `Additional Bedrooms (${beds - 1})` : 'Guest Bath & Study',
      size: `${Math.round(totalSqft * 0.2)} sqft`,
      detail: `${baths} total ${baths === 1 ? 'bathroom' : 'bathrooms'} · fitted wardrobes`,
      photoIdx: Math.min(3, safeImages.length - 1)
    }
  ];

  const activeRoomObj = floorRooms.find((r) => r.id === selectedRoom) || floorRooms[0];
  const coords = resolveAreaCoords(property);
  const bboxPad = 0.018;
  const osmEmbedUrl = `https://www.openstreetmap.org/export/embed.html?bbox=${coords.lng - bboxPad}%2C${coords.lat - bboxPad}%2C${coords.lng + bboxPad}%2C${coords.lat + bboxPad}&layer=mapnik&marker=${coords.lat}%2C${coords.lng}`;
  const googleMapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    `${property?.address || ''} ${property?.location || coords.label}`.trim()
  )}`;

  const nextRoomIdx = (activeIndex + 1) % safeImages.length;
  const prevRoomIdx = (activeIndex - 1 + safeImages.length) % safeImages.length;
  const currentRoomLabel = ROOM_LABELS[activeIndex % ROOM_LABELS.length];

  const has360Scenes =
    Array.isArray(property?.tour360Scenes) && property.tour360Scenes.length > 0;
  const has3DTour = Boolean(property?.tour3dUrl || property?.tour_3d_url || has360Scenes);

  const modeTiles = [
    {
      id: 'photos',
      label: 'Photos',
      icon: Images,
      thumb: safeImages[0]
    },
    ...(has3DTour
      ? [
          {
            id: 'tour3d',
            label: has360Scenes ? '360° tour' : '3D tour',
            icon: Compass,
            thumb: safeImages[Math.min(1, safeImages.length - 1)]
          }
        ]
      : []),
    {
      id: 'floorplan',
      label: 'Floor plan',
      icon: LayoutGrid,
      thumb: null
    },
    {
      id: 'video',
      label: 'Video tour',
      icon: Film,
      thumb: safeImages[Math.min(2, safeImages.length - 1)]
    },
    {
      id: 'map',
      label: 'Map',
      icon: MapPin,
      thumb: null
    }
  ];

  return (
    <div className="relative w-full h-[380px] sm:h-[440px] lg:h-[480px] rounded-2xl overflow-hidden bg-[#122525] select-none">
      {/* ─── TOP OVERLAY CONTROLS ─── */}
      <div className="absolute top-3.5 left-3.5 right-3.5 z-30 flex items-center justify-between gap-2 pointer-events-none">
        <button
          type="button"
          onClick={onClose}
          className="pointer-events-auto w-9 h-9 rounded-full bg-white/95 hover:bg-white text-[#122525] shadow-md flex items-center justify-center transition-colors"
          aria-label="Close property viewer"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="pointer-events-auto flex items-center gap-1.5 bg-white/95 backdrop-blur-sm rounded-full px-2 py-1 shadow-md border border-black/5">
          <button
            type="button"
            onClick={() => onToggleWishlist && onToggleWishlist(property)}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full hover:bg-neutral-100 text-[#122525] text-xs font-semibold transition-colors"
          >
            <Heart
              className={`w-3.5 h-3.5 ${
                isWishlisted ? 'fill-red-500 text-red-500' : 'text-neutral-700'
              }`}
            />
            <span className="hidden sm:inline">{isWishlisted ? 'Saved' : 'Save'}</span>
          </button>

          <span className="w-px h-4 bg-neutral-200" />

          <button
            type="button"
            onClick={handleShare}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full hover:bg-neutral-100 text-[#122525] text-xs font-semibold transition-colors"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-[#018F8B]" />
                <span className="hidden sm:inline text-[#018F8B]">Copied</span>
              </>
            ) : (
              <>
                <Share2 className="w-3.5 h-3.5 text-neutral-700" />
                <span className="hidden sm:inline">Share</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* ─── MODE 1: INTERACTIVE PHOTO SHOWCASE ─── */}
      {mode === 'photos' && (
        <>
          <img
            src={safeImages[activeIndex]}
            alt={`${property?.title || 'Property'} photo ${activeIndex + 1}`}
            className="w-full h-full object-cover transition-all duration-500"
          />
          <div className="absolute inset-x-0 bottom-0 h-36 bg-gradient-to-t from-black/75 via-black/30 to-transparent pointer-events-none" />

          {safeImages.length > 1 && (
            <>
              <span className="sm:hidden absolute bottom-20 right-3 z-20 px-2.5 py-1 rounded-full bg-black/60 backdrop-blur-xs text-white text-[11px] font-mono">
                {activeIndex + 1}/{safeImages.length}
              </span>
              <button
                type="button"
                onClick={handlePrev}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-black/45 hover:bg-black/70 text-white backdrop-blur-xs flex items-center justify-center transition-colors"
                aria-label="Previous photo"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={handleNext}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-black/45 hover:bg-black/70 text-white backdrop-blur-xs flex items-center justify-center transition-colors"
                aria-label="Next photo"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </>
          )}
        </>
      )}

      {/* ─── MODE 2: REAL PHOTOREALISTIC 3D HOUSE WALKTHROUGH (MATTERPORT / 360° EMBED) ─── */}
      {mode === 'tour3d' && <House3DViewer property={property} />}

      {/* ─── MODE 3: INTERACTIVE ARCHITECTURAL FLOOR PLAN ─── */}
      {mode === 'floorplan' && (
        <div className="w-full h-full bg-[#F7F9F9] p-4 sm:p-6 pt-14 pb-24 flex flex-col justify-between overflow-y-auto">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 flex-1 items-center max-w-4xl mx-auto w-full">
            <div className="md:col-span-7 bg-white rounded-xl border border-neutral-200 p-4 shadow-2xs">
              <svg viewBox="0 0 420 240" className="w-full h-auto">
                <rect x="10" y="10" width="400" height="220" rx="6" fill="#FAFAFA" stroke="#122525" strokeWidth="3" />

                <g onClick={() => setSelectedRoom('living')} className="cursor-pointer">
                  <rect
                    x="14"
                    y="14"
                    width="220"
                    height="135"
                    fill={selectedRoom === 'living' ? '#018F8B' : '#FFFFFF'}
                    fillOpacity={selectedRoom === 'living' ? '0.14' : '1'}
                    stroke={selectedRoom === 'living' ? '#018F8B' : '#CBD5E1'}
                    strokeWidth={selectedRoom === 'living' ? '2.5' : '1.5'}
                  />
                  <text x="124" y="78" textAnchor="middle" fill="#122525" fontSize="13" fontWeight="700">
                    Living &amp; Dining
                  </text>
                  <text x="124" y="96" textAnchor="middle" fill="#64748B" fontSize="10">
                    {floorRooms[0].size}
                  </text>
                </g>

                <g onClick={() => setSelectedRoom('kitchen')} className="cursor-pointer">
                  <rect
                    x="14"
                    y="153"
                    width="150"
                    height="73"
                    fill={selectedRoom === 'kitchen' ? '#018F8B' : '#FFFFFF'}
                    fillOpacity={selectedRoom === 'kitchen' ? '0.14' : '1'}
                    stroke={selectedRoom === 'kitchen' ? '#018F8B' : '#CBD5E1'}
                    strokeWidth={selectedRoom === 'kitchen' ? '2.5' : '1.5'}
                  />
                  <text x="89" y="188" textAnchor="middle" fill="#122525" fontSize="12" fontWeight="700">
                    Kitchen
                  </text>
                  <text x="89" y="204" textAnchor="middle" fill="#64748B" fontSize="10">
                    {floorRooms[1].size}
                  </text>
                </g>

                <g onClick={() => setSelectedRoom('primary')} className="cursor-pointer">
                  <rect
                    x="238"
                    y="14"
                    width="168"
                    height="115"
                    fill={selectedRoom === 'primary' ? '#018F8B' : '#FFFFFF'}
                    fillOpacity={selectedRoom === 'primary' ? '0.14' : '1'}
                    stroke={selectedRoom === 'primary' ? '#018F8B' : '#CBD5E1'}
                    strokeWidth={selectedRoom === 'primary' ? '2.5' : '1.5'}
                  />
                  <text x="322" y="68" textAnchor="middle" fill="#122525" fontSize="12" fontWeight="700">
                    Primary Suite
                  </text>
                  <text x="322" y="85" textAnchor="middle" fill="#64748B" fontSize="10">
                    {floorRooms[2].size}
                  </text>
                </g>

                <g onClick={() => setSelectedRoom('bedrooms')} className="cursor-pointer">
                  <rect
                    x="168"
                    y="133"
                    width="238"
                    height="93"
                    fill={selectedRoom === 'bedrooms' ? '#018F8B' : '#FFFFFF'}
                    fillOpacity={selectedRoom === 'bedrooms' ? '0.14' : '1'}
                    stroke={selectedRoom === 'bedrooms' ? '#018F8B' : '#CBD5E1'}
                    strokeWidth={selectedRoom === 'bedrooms' ? '2.5' : '1.5'}
                  />
                  <text x="287" y="176" textAnchor="middle" fill="#122525" fontSize="12" fontWeight="700">
                    {beds > 1 ? `Bedrooms (${beds - 1}) & Baths` : 'Bath & Utility'}
                  </text>
                  <text x="287" y="193" textAnchor="middle" fill="#64748B" fontSize="10">
                    {floorRooms[3].size}
                  </text>
                </g>
              </svg>
            </div>

            <div className="md:col-span-5 bg-white rounded-xl border border-neutral-200 p-4 space-y-3">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-[#018F8B]">
                Interactive layout · {totalSqft.toLocaleString()} sqft est.
              </div>
              <div>
                <h4 className="font-bold text-base text-[#122525]">{activeRoomObj.name}</h4>
                <p className="text-xs text-neutral-500 mt-0.5">{activeRoomObj.size}</p>
              </div>
              <p className="text-xs text-neutral-600 leading-relaxed">{activeRoomObj.detail}</p>
              <button
                type="button"
                onClick={() => {
                  if (has3DTour) {
                    setMode('tour3d');
                  } else {
                    setActiveIndex(activeRoomObj.photoIdx);
                    setMode('photos');
                  }
                }}
                className="w-full py-2 rounded-lg bg-[#122525] hover:bg-[#1c3737] text-white text-xs font-semibold transition-colors"
              >
                {has3DTour ? 'Open 3D walkthrough' : 'View room photo'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ─── MODE 4: INLINE VIDEO WALKTHROUGH ─── */}
      {mode === 'video' && (
        <div className="relative w-full h-full bg-black flex items-center justify-center pb-24">
          <video
            ref={videoRef}
            src={videoSrc}
            autoPlay
            muted
            loop
            playsInline
            onClick={toggleVideoPlay}
            className="w-full h-full object-contain cursor-pointer"
          />

          {/* Clean Floating Video Controls */}
          <div className="absolute right-3.5 bottom-24 z-30 flex items-center gap-1.5 bg-black/65 backdrop-blur-sm p-1.5 rounded-full border border-white/15">
            <button
              type="button"
              onClick={toggleVideoPlay}
              className="w-8 h-8 rounded-full hover:bg-white/15 text-white flex items-center justify-center"
              aria-label={isVideoPlaying ? 'Pause video' : 'Play video'}
            >
              {isVideoPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            </button>
            <button
              type="button"
              onClick={toggleVideoMute}
              className="w-8 h-8 rounded-full hover:bg-white/15 text-white flex items-center justify-center"
              aria-label={isVideoMuted ? 'Unmute video' : 'Mute video'}
            >
              {isVideoMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>
          </div>
        </div>
      )}

      {/* ─── MODE 5: REAL INTERACTIVE LOCATION MAP (OPENSTREETMAP) ─── */}
      {mode === 'map' && (
        <div className="relative w-full h-full bg-neutral-100">
          <iframe
            title={`Map of ${property?.location || coords.label}`}
            src={osmEmbedUrl}
            className="w-full h-full border-0"
            loading="lazy"
          />
          <div className="absolute top-14 sm:top-4 left-1/2 -translate-x-1/2 z-20 bg-white/95 backdrop-blur-sm px-3.5 py-1.5 rounded-full shadow-md border border-neutral-200 flex items-center gap-2 text-xs">
            <MapPin className="w-3.5 h-3.5 text-[#018F8B] shrink-0" />
            <span className="font-semibold text-[#122525] truncate max-w-[200px]">
              {property?.location || coords.label}
            </span>
            <a
              href={googleMapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-[#018F8B] font-semibold hover:underline shrink-0"
            >
              <span>Directions</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        </div>
      )}

      {/* ─── BOTTOM FLOATING INTERACTIVE MODE SWITCHER + PROGRESS BAR ─── */}
      <div
        className={`absolute left-3 right-3 z-30 flex flex-col sm:flex-row sm:items-end justify-between gap-3 pointer-events-none ${
          mode === 'tour3d' && !has360Scenes ? 'bottom-14' : 'bottom-3'
        }`}
      >
        <div className="pointer-events-auto flex items-center gap-2 overflow-x-auto no-scrollbar py-0.5">
          {modeTiles.map((tile) => {
            const Icon = tile.icon;
            const isActive = mode === tile.id;
            return (
              <button
                key={tile.id}
                type="button"
                onClick={() => setMode(tile.id)}
                className="group flex flex-col items-center gap-1 shrink-0 focus:outline-none"
              >
                <div
                  className={`relative w-14 h-11 sm:w-16 sm:h-12 rounded-xl overflow-hidden border-2 transition-all flex items-center justify-center shadow-md ${
                    isActive
                      ? 'border-white scale-105 ring-2 ring-[#018F8B]'
                      : 'border-white/50 opacity-85 hover:opacity-100 hover:border-white'
                  } ${tile.thumb ? 'bg-[#122525]' : 'bg-white'}`}
                >
                  {tile.thumb ? (
                    <>
                      <img
                        src={tile.thumb}
                        alt={tile.label}
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute inset-0 bg-black/25 flex items-center justify-center">
                        <Icon className="w-4 h-4 text-white drop-shadow" />
                      </div>
                    </>
                  ) : tile.id === 'floorplan' ? (
                    <div className="w-full h-full bg-[#F4F8F8] flex items-center justify-center text-[#122525]">
                      <LayoutGrid className="w-5 h-5 text-[#018F8B]" />
                    </div>
                  ) : (
                    <div className="w-full h-full bg-[#E6F4F3] flex items-center justify-center text-[#018F8B]">
                      <MapPin className="w-5 h-5" />
                    </div>
                  )}
                </div>
                <span
                  className={`text-[11px] font-semibold drop-shadow-xs px-1.5 rounded ${
                    mode === 'floorplan'
                      ? isActive
                        ? 'text-[#018F8B]'
                        : 'text-[#122525]'
                      : 'text-white'
                  }`}
                >
                  {tile.label}
                </span>
              </button>
            );
          })}
        </div>

        {/* Bottom-right Play/Pause + Segmented Progress Bars (Photos mode) */}
        {mode === 'photos' && safeImages.length > 1 && (
          <div className="pointer-events-auto hidden sm:flex items-center gap-2.5 bg-black/45 backdrop-blur-sm px-3 py-2 rounded-full border border-white/15">
            <button
              type="button"
              onClick={() => setIsPlaying((p) => !p)}
              className="text-white hover:text-[#CC9955] transition-colors"
              aria-label={isPlaying ? 'Pause slideshow' : 'Play slideshow'}
            >
              {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            </button>
            <div className="flex items-center gap-1.5">
              {safeImages.slice(0, 6).map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => {
                    setIsPlaying(false);
                    setActiveIndex(idx);
                  }}
                  aria-label={`Go to photo ${idx + 1}`}
                  className={`h-1 rounded-full transition-all ${
                    idx === activeIndex
                      ? 'w-7 bg-white'
                      : 'w-4 bg-white/40 hover:bg-white/70'
                  }`}
                />
              ))}
            </div>
            <span className="text-[11px] font-mono text-white/80 pl-1">
              {activeIndex + 1}/{safeImages.length}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
