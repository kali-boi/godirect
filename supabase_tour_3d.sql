-- ==============================================================================
-- GODIRECT MIGRATION: MULTI-ROOM 360° WALKTHROUGH + 3D TOUR URL + TEST LISTING
-- Safe to run standalone on an existing GoDirect Supabase database.
-- ==============================================================================

-- 1. Add tour_3d_url and tour_360_scenes columns to properties (idempotent)
ALTER TABLE public.properties
ADD COLUMN IF NOT EXISTS tour_3d_url TEXT;

ALTER TABLE public.properties
ADD COLUMN IF NOT EXISTS tour_360_scenes JSONB DEFAULT '[]'::jsonb;

-- 2. Insert or update a test property with a real 3-room 360° walkthrough + 3D scan
INSERT INTO public.properties (
    host_id,
    title,
    slug,
    description,
    type,
    is_short_let,
    price_per_night,
    price_per_year,
    currency,
    address,
    city,
    state,
    country,
    beds,
    baths,
    max_guests,
    sqft,
    amenities,
    images,
    tour_3d_url,
    tour_360_scenes,
    verification_status,
    status
)
SELECT
    p.id,
    'Bourdillon 4-Bed Contemporary Residence (360° Tour)',
    'bourdillon-4-bed-contemporary-residence-3d',
    'Architect-designed 4-bedroom residence in Old Ikoyi featuring an open-plan living and dining lounge, fitted chef kitchen, private terrace, 24/7 power with inverter backup, and full interactive 360° multi-room walkthrough.',
    'duplex',
    TRUE,
    240000.00,
    28000000.00,
    'NGN',
    '14 Bourdillon Road, Old Ikoyi',
    'Ikoyi',
    'Lagos',
    'Nigeria',
    4,
    4.5,
    8,
    3600,
    ARRAY[
        '24/7 Power & Inverter Backup',
        'High-Speed Starlink Wi-Fi',
        'Fitted Chef Kitchen',
        'Swimming Pool',
        '24/7 Estate Security',
        'Private Parking'
    ],
    ARRAY[
        'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1400&q=85',
        'https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?auto=format&fit=crop&w=1400&q=85',
        'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1400&q=85',
        'https://images.unsplash.com/photo-1600585154526-990dced4db0d?auto=format&fit=crop&w=1400&q=85'
    ],
    'https://my.matterport.com/show/?m=BRHLpn3H8NA&play=1&qs=1&title=0&brand=0&dh=1&mls=1',
    '[
      {
        "id": "room-1",
        "name": "Living Room",
        "imageUrl": "https://dl.polyhaven.org/file/ph-assets/HDRIs/extra/Tonemapped%20JPG/lebombo.jpg"
      },
      {
        "id": "room-2",
        "name": "Main Lounge",
        "imageUrl": "https://dl.polyhaven.org/file/ph-assets/HDRIs/extra/Tonemapped%20JPG/lythwood_lounge.jpg"
      },
      {
        "id": "room-3",
        "name": "Dining & Suite",
        "imageUrl": "https://dl.polyhaven.org/file/ph-assets/HDRIs/extra/Tonemapped%20JPG/anniversary_lounge.jpg"
      }
    ]'::jsonb,
    'verified',
    'active'
FROM public.profiles p
ORDER BY p.created_at ASC
LIMIT 1
ON CONFLICT (slug) DO UPDATE SET
    title = EXCLUDED.title,
    tour_3d_url = EXCLUDED.tour_3d_url,
    tour_360_scenes = EXCLUDED.tour_360_scenes,
    images = EXCLUDED.images,
    status = 'active';
