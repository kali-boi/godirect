-- ==============================================================================
-- GODIRECT MIGRATION: ON-DEMAND PROPERTY INSPECTION SERVICES
-- Safe to run standalone on an existing GoDirect Supabase database.
-- ==============================================================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. Create inspection_requests table
CREATE TABLE IF NOT EXISTS public.inspection_requests (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    request_code TEXT UNIQUE NOT NULL,
    user_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    property_id UUID REFERENCES public.properties(id) ON DELETE SET NULL,
    property_source TEXT NOT NULL DEFAULT 'external', -- 'platform' | 'external'
    service_tier TEXT NOT NULL DEFAULT 'live_video_walkthrough', -- 'live_video_walkthrough' | 'physical_escort'
    external_property_address TEXT,
    external_property_city TEXT,
    listing_url TEXT,
    site_contact_name TEXT,
    site_contact_phone TEXT,
    client_name TEXT NOT NULL,
    client_email TEXT NOT NULL,
    client_phone TEXT NOT NULL,
    preferred_date DATE NOT NULL,
    preferred_time TEXT NOT NULL,
    notes TEXT,
    fee_amount NUMERIC(15, 2) NOT NULL DEFAULT 25000.00,
    currency TEXT NOT NULL DEFAULT 'NGN',
    assigned_inspector_name TEXT DEFAULT 'Pending Assignment',
    report_summary TEXT,
    status TEXT NOT NULL DEFAULT 'pending', -- 'pending' | 'confirmed' | 'completed' | 'cancelled'
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Helpful indexes
CREATE INDEX IF NOT EXISTS idx_inspection_requests_user_id ON public.inspection_requests(user_id);
CREATE INDEX IF NOT EXISTS idx_inspection_requests_status ON public.inspection_requests(status);
CREATE INDEX IF NOT EXISTS idx_inspection_requests_preferred_date ON public.inspection_requests(preferred_date);

-- 3. Enable Row Level Security
ALTER TABLE public.inspection_requests ENABLE ROW LEVEL SECURITY;

-- 4. Idempotent RLS Policies (re-runnable without conflicts)
DROP POLICY IF EXISTS "Anyone can submit an inspection request" ON public.inspection_requests;
CREATE POLICY "Anyone can submit an inspection request"
ON public.inspection_requests
FOR INSERT
WITH CHECK (true);

DROP POLICY IF EXISTS "Users and Admins can view own inspection requests" ON public.inspection_requests;
CREATE POLICY "Users and Admins can view own inspection requests"
ON public.inspection_requests
FOR SELECT
TO authenticated
USING (auth.uid() = user_id OR public.is_admin());

DROP POLICY IF EXISTS "Admins can manage all inspection requests" ON public.inspection_requests;
CREATE POLICY "Admins can manage all inspection requests"
ON public.inspection_requests
FOR UPDATE
TO authenticated
USING (public.is_admin());
