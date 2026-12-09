-- ==============================================================================
-- GoDirect security fix — run once in Supabase → SQL Editor.
-- Safe to re-run: every step drops and recreates what it changes.
--
-- Closes:
--   1. Signing up with role "admin" (role came from browser-controlled metadata)
--   2. Users editing their own role / KYC status
--   3. Anyone inserting arbitrary profile rows
--   4. Hosts marking their own listings "verified"
--   5. Users creating wallets with any balance
--   6. Users marking their own withdrawals "completed" / editing amounts
--   7. Dispute parties resolving their own disputes
--   8. Guests/hosts editing booking amounts after creation
-- Also adds the missing admin rule for escrow refunds and a checked rule for
-- guests creating the escrow hold of their own booking.
-- ==============================================================================

BEGIN;

-- ------------------------------------------------------------------------------
-- 0. Harden is_admin(): pin search_path (SECURITY DEFINER best practice)
-- ------------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
    RETURN EXISTS (
        SELECT 1 FROM public.profiles
        WHERE id = auth.uid() AND role = 'admin'
    );
END;
$$;

-- True when the statement is NOT coming from a signed-in app user:
-- SQL editor, service-role key, or internal triggers. Those stay unrestricted.
CREATE OR REPLACE FUNCTION public.is_trusted_context()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
AS $$
    -- Signed-in users and anonymous visitors carry role 'authenticated' / 'anon'
    -- in their JWT. Anything else (service_role, SQL editor, auth triggers) is trusted.
    SELECT COALESCE(auth.jwt() ->> 'role', '') NOT IN ('anon', 'authenticated');
$$;

-- ------------------------------------------------------------------------------
-- 1. Signup trigger: never trust "admin" from signup metadata
-- ------------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
    INSERT INTO public.profiles (id, email, full_name, role, phone, avatar_url)
    VALUES (
        NEW.id,
        NEW.email,
        COALESCE(NEW.raw_user_meta_data->>'full_name', split_part(NEW.email, '@', 1)),
        -- Only "landlord" may be self-selected. Admins are promoted manually.
        CASE
            WHEN NEW.raw_user_meta_data->>'role' = 'landlord' THEN 'landlord'::user_role
            ELSE 'user'::user_role
        END,
        NEW.raw_user_meta_data->>'phone',
        NEW.raw_user_meta_data->>'avatar_url'
    )
    ON CONFLICT (id) DO UPDATE SET
        full_name = EXCLUDED.full_name,
        phone = EXCLUDED.phone;          -- role is NOT overwritten any more

    INSERT INTO public.wallets (user_id, currency, available_balance, escrow_locked_balance, total_withdrawn)
    VALUES (NEW.id, 'NGN', 0.00, 0.00, 0.00)
    ON CONFLICT (user_id) DO NOTHING;

    RETURN NEW;
EXCEPTION
    WHEN OTHERS THEN
        RETURN NEW;
END;
$$;

-- ------------------------------------------------------------------------------
-- 2 & 3. Profiles: own row only, privileged columns locked
-- ------------------------------------------------------------------------------
DROP POLICY IF EXISTS "Users can insert their own profile" ON public.profiles;
CREATE POLICY "Users can insert their own profile"
ON public.profiles FOR INSERT TO authenticated
WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "Users can update their own profile" ON public.profiles;
CREATE POLICY "Users can update their own profile"
ON public.profiles FOR UPDATE TO authenticated
USING (auth.uid() = id)
WITH CHECK (auth.uid() = id);

CREATE OR REPLACE FUNCTION public.guard_profile_columns()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
    IF public.is_trusted_context() OR public.is_admin() THEN
        RETURN NEW;
    END IF;

    IF TG_OP = 'INSERT' THEN
        -- Self-created profiles: user or landlord only, never pre-verified.
        IF NEW.role NOT IN ('user', 'landlord') THEN
            NEW.role := 'user';
        END IF;
        NEW.kyc_status := 'pending';
        NEW.bvn_verified := FALSE;
        NEW.nin_verified := FALSE;
        RETURN NEW;
    END IF;

    -- UPDATE by a normal user
    IF NEW.role IS DISTINCT FROM OLD.role
       OR NEW.kyc_status IS DISTINCT FROM OLD.kyc_status
       OR NEW.bvn_verified IS DISTINCT FROM OLD.bvn_verified
       OR NEW.nin_verified IS DISTINCT FROM OLD.nin_verified
       OR NEW.id IS DISTINCT FROM OLD.id
       OR NEW.email IS DISTINCT FROM OLD.email THEN
        RAISE EXCEPTION 'Not allowed to change role, verification or email fields'
            USING ERRCODE = '42501';
    END IF;

    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS guard_profile_columns ON public.profiles;
CREATE TRIGGER guard_profile_columns
    BEFORE INSERT OR UPDATE ON public.profiles
    FOR EACH ROW EXECUTE FUNCTION public.guard_profile_columns();

-- ------------------------------------------------------------------------------
-- 4. Properties: only admins set verification; host can't be reassigned
-- ------------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.guard_property_columns()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
    IF public.is_trusted_context() OR public.is_admin() THEN
        RETURN NEW;
    END IF;

    IF TG_OP = 'INSERT' THEN
        NEW.verification_status := 'pending';
        RETURN NEW;
    END IF;

    IF NEW.verification_status IS DISTINCT FROM OLD.verification_status
       OR NEW.host_id IS DISTINCT FROM OLD.host_id THEN
        RAISE EXCEPTION 'Only admins can change verification or ownership'
            USING ERRCODE = '42501';
    END IF;

    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS guard_property_columns ON public.properties;
CREATE TRIGGER guard_property_columns
    BEFORE INSERT OR UPDATE ON public.properties
    FOR EACH ROW EXECUTE FUNCTION public.guard_property_columns();

DROP POLICY IF EXISTS "Landlords can update their own properties" ON public.properties;
CREATE POLICY "Landlords can update their own properties"
ON public.properties FOR UPDATE TO authenticated
USING (auth.uid() = host_id OR public.is_admin())
WITH CHECK (auth.uid() = host_id OR public.is_admin());

-- ------------------------------------------------------------------------------
-- 5. Wallets: created only by the signup trigger (or admins)
-- ------------------------------------------------------------------------------
DROP POLICY IF EXISTS "Users can insert own wallet" ON public.wallets;
CREATE POLICY "Admins can create wallets"
ON public.wallets FOR INSERT TO authenticated
WITH CHECK (public.is_admin());

-- ------------------------------------------------------------------------------
-- 6. Withdrawals: users may only REQUEST; admins process
-- ------------------------------------------------------------------------------
DROP POLICY IF EXISTS "Hosts can view and request withdrawals" ON public.withdrawals;
DROP POLICY IF EXISTS "Users can view own withdrawals" ON public.withdrawals;
DROP POLICY IF EXISTS "Users can request withdrawals" ON public.withdrawals;
DROP POLICY IF EXISTS "Admins manage withdrawals" ON public.withdrawals;

CREATE POLICY "Users can view own withdrawals"
ON public.withdrawals FOR SELECT TO authenticated
USING (auth.uid() = user_id OR public.is_admin());

CREATE POLICY "Users can request withdrawals"
ON public.withdrawals FOR INSERT TO authenticated
WITH CHECK (
    auth.uid() = user_id
    AND status IN ('pending', 'processing')
    AND amount > 0
    AND completed_at IS NULL
    AND gateway_transfer_id IS NULL
    AND EXISTS (
        SELECT 1 FROM public.wallets w
        WHERE w.id = withdrawals.wallet_id
          AND w.user_id = auth.uid()
          AND w.available_balance >= withdrawals.amount
    )
    AND EXISTS (
        SELECT 1 FROM public.bank_accounts b
        WHERE b.id = withdrawals.bank_account_id AND b.user_id = auth.uid()
    )
);

CREATE POLICY "Admins manage withdrawals"
ON public.withdrawals FOR ALL TO authenticated
USING (public.is_admin())
WITH CHECK (public.is_admin());

-- ------------------------------------------------------------------------------
-- 7. Disputes: parties open & view; only admins change or delete
-- ------------------------------------------------------------------------------
DROP POLICY IF EXISTS "Involved parties and Admins can view disputes" ON public.disputes;
DROP POLICY IF EXISTS "Parties can view disputes" ON public.disputes;
DROP POLICY IF EXISTS "Parties can open disputes" ON public.disputes;
DROP POLICY IF EXISTS "Admins manage disputes" ON public.disputes;

CREATE POLICY "Parties can view disputes"
ON public.disputes FOR SELECT TO authenticated
USING (auth.uid() = initiator_id OR auth.uid() = defendant_id OR public.is_admin());

CREATE POLICY "Parties can open disputes"
ON public.disputes FOR INSERT TO authenticated
WITH CHECK (auth.uid() = initiator_id AND status = 'open');

CREATE POLICY "Admins manage disputes"
ON public.disputes FOR ALL TO authenticated
USING (public.is_admin())
WITH CHECK (public.is_admin());

-- ------------------------------------------------------------------------------
-- 8. Bookings: amounts and parties are fixed once created
-- ------------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.guard_booking_columns()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
    IF public.is_trusted_context() OR public.is_admin() THEN
        RETURN NEW;
    END IF;

    IF NEW.gross_amount IS DISTINCT FROM OLD.gross_amount
       OR NEW.platform_fee IS DISTINCT FROM OLD.platform_fee
       OR NEW.net_host_amount IS DISTINCT FROM OLD.net_host_amount
       OR NEW.currency IS DISTINCT FROM OLD.currency
       OR NEW.guest_id IS DISTINCT FROM OLD.guest_id
       OR NEW.host_id IS DISTINCT FROM OLD.host_id
       OR NEW.property_id IS DISTINCT FROM OLD.property_id THEN
        RAISE EXCEPTION 'Booking amounts and parties cannot be changed'
            USING ERRCODE = '42501';
    END IF;

    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS guard_booking_columns ON public.bookings;
CREATE TRIGGER guard_booking_columns
    BEFORE UPDATE ON public.bookings
    FOR EACH ROW EXECUTE FUNCTION public.guard_booking_columns();

-- ------------------------------------------------------------------------------
-- 9. Escrows: admins can update (refunds); guests can open the hold for
--    their own booking, matching the booking's amounts, in an initial state only
-- ------------------------------------------------------------------------------
DROP POLICY IF EXISTS "Admins can update escrows" ON public.escrows;
CREATE POLICY "Admins can update escrows"
ON public.escrows FOR UPDATE TO authenticated
USING (public.is_admin())
WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Guests can open escrow for own booking" ON public.escrows;
CREATE POLICY "Guests can open escrow for own booking"
ON public.escrows FOR INSERT TO authenticated
WITH CHECK (
    auth.uid() = guest_id
    AND status IN ('vaulted', 'inspection_active')
    AND released_at IS NULL
    AND EXISTS (
        SELECT 1 FROM public.bookings b
        WHERE b.id = escrows.booking_id
          AND b.guest_id = auth.uid()
          AND b.host_id = escrows.host_id
          AND b.gross_amount = escrows.gross_amount
          AND b.platform_fee = escrows.platform_fee
          AND b.net_host_amount = escrows.net_payout
    )
);

COMMIT;

-- ==============================================================================
-- AFTER RUNNING: check who is an admin right now.
-- Anyone in this list who should NOT be an admin may have used the old hole.
-- ==============================================================================
-- SELECT id, email, full_name, role, created_at
-- FROM public.profiles
-- WHERE role = 'admin'
-- ORDER BY created_at;
--
-- To demote someone:
-- UPDATE public.profiles SET role = 'user' WHERE email = 'someone@example.com';
--
-- To make a real admin (only ever from the SQL editor):
-- UPDATE public.profiles SET role = 'admin' WHERE email = 'you@yourdomain.com';
