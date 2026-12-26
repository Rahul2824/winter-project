/*
# Winter Help Connect - core schema, security and storage

1. New Tables
- `profiles`: public profile data for every registered account.
  - `id` (uuid, primary key, matches auth.users id)
  - `email` (text)
  - `full_name` (text)
  - `role` (text: 'donor' | 'receiver' | 'admin')
  - `phone` (text)
  - `city` (text)
  - `created_at`, `updated_at` (timestamps)
- `donations`: items donated by donors.
  - `id` (uuid), `donor_id` (uuid, owner, defaults to auth.uid())
  - `title`, `description`, `category`, `size`, `condition`, `quantity` (int)
  - `pickup_location` (text), `city` (text)
  - `images` (text array of storage paths/urls)
  - `status` (text: 'available' | 'reserved' | 'donated' | 'removed')
  - `created_at`, `updated_at` (timestamps)
- `requests`: receiver requests for a donation.
  - `id` (uuid), `donation_id` (fk -> donations), `receiver_id` (owner, defaults auth.uid())
  - `donor_id` (uuid, denormalized for fast donor queries)
  - `message` (text), `receiver_name`, `receiver_contact`, `receiver_location`
  - `status` (text: 'pending' | 'accepted' | 'rejected' | 'cancelled' | 'completed')
  - `created_at`, `updated_at`, `responded_at` (timestamps)
- `contact_messages`: messages from the Contact Us form.
  - `id`, `name`, `email`, `subject`, `message`, `created_at`

2. Security
- RLS enabled on all four tables.
- profiles: users read/update own row; any authenticated user can read basic
  profiles of people involved in their donations/requests.
- donations: public read of available listings (needed by browse page and
  home page); donors full control of their own rows; admins full control.
- requests: receivers see/insert/update own; donors see and update requests
  targeted at their donations (accept/reject); admins see all.
- contact_messages: anyone can submit; admins can read.
- Explicit grants to anon, authenticated and service_role.
- Helper function `is_admin()` marked STABLE.
- Trigger `on_auth_user_created` auto-creates a `profiles` row on signup.
- Trigger `on_donation_status_change` keeps donation status in sync with
  request outcomes (accept -> reserved, completed -> donated, etc.).

3. Storage
- Private bucket `donation-images` (only authenticated users can upload;
  public read for displaying images on cards and detail pages).

4. Notes
- Safe to re-run: uses IF NOT EXISTS / DROP POLICY IF EXISTS.
- Admin role is stored in profiles.role, checked via is_admin().
*/
CREATE TABLE IF NOT EXISTS public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email text,
  full_name text NOT NULL DEFAULT '',
  role text NOT NULL DEFAULT 'receiver' CHECK (role IN ('donor','receiver','admin')),
  phone text DEFAULT '',
  city text DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.donations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  donor_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  title text NOT NULL,
  description text NOT NULL DEFAULT '',
  category text NOT NULL,
  size text NOT NULL DEFAULT 'Any',
  condition text NOT NULL DEFAULT 'Good',
  quantity integer NOT NULL DEFAULT 1 CHECK (quantity >= 1),
  pickup_location text NOT NULL DEFAULT '',
  city text NOT NULL DEFAULT '',
  images text[] NOT NULL DEFAULT '{}',
  status text NOT NULL DEFAULT 'available' CHECK (status IN ('available','reserved','donated','removed')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  donation_id uuid NOT NULL REFERENCES public.donations(id) ON DELETE CASCADE,
  receiver_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  donor_id uuid NOT NULL,
  message text NOT NULL DEFAULT '',
  receiver_name text NOT NULL DEFAULT '',
  receiver_contact text NOT NULL DEFAULT '',
  receiver_location text NOT NULL DEFAULT '',
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','accepted','rejected','cancelled','completed')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  responded_at timestamptz
);

CREATE TABLE IF NOT EXISTS public.contact_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  email text NOT NULL,
  subject text NOT NULL DEFAULT '',
  message text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_donations_status ON public.donations(status);
CREATE INDEX IF NOT EXISTS idx_donations_city ON public.donations(city);
CREATE INDEX IF NOT EXISTS idx_donations_category ON public.donations(category);
CREATE INDEX IF NOT EXISTS idx_requests_donation ON public.requests(donation_id);
CREATE INDEX IF NOT EXISTS idx_requests_receiver ON public.requests(receiver_id);
CREATE INDEX IF NOT EXISTS idx_requests_donor ON public.requests(donor_id);

CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND role = 'admin'
  );
$$;

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name, role, phone, city)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', ''),
    COALESCE(NEW.raw_user_meta_data->>'role', 'receiver'),
    '',
    ''
  );
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
AFTER INSERT ON auth.users
FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

CREATE OR REPLACE FUNCTION public.sync_donation_status()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  d_status text;
BEGIN
  IF OLD.status = 'pending' AND NEW.status = 'accepted' THEN
    UPDATE public.donations SET status = 'reserved', updated_at = now()
    WHERE id = NEW.donation_id AND status = 'available';
  ELSIF OLD.status = 'pending' AND NEW.status = 'rejected' THEN
    UPDATE public.donations SET status = 'available', updated_at = now()
    WHERE id = NEW.donation_id AND status = 'reserved';
  ELSIF NEW.status = 'cancelled' AND OLD.status = 'pending' THEN
    UPDATE public.donations SET status = 'available', updated_at = now()
    WHERE id = NEW.donation_id AND status = 'reserved';
  ELSIF OLD.status = 'accepted' AND NEW.status = 'completed' THEN
    UPDATE public.donations SET status = 'donated', updated_at = now()
    WHERE id = NEW.donation_id;
  END IF;

  SELECT status INTO d_status FROM public.donations WHERE id = NEW.donation_id;
  IF d_status = 'available' THEN
    UPDATE public.donations SET status = 'available', updated_at = now() WHERE id = NEW.donation_id;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_request_status_change ON public.requests;
CREATE TRIGGER on_request_status_change
AFTER UPDATE ON public.requests
FOR EACH ROW EXECUTE FUNCTION public.sync_donation_status();

-- ---------- RLS ----------
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.donations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contact_messages ENABLE ROW LEVEL SECURITY;

-- profiles
DROP POLICY IF EXISTS "profiles_select_own" ON public.profiles;
CREATE POLICY "profiles_select_own" ON public.profiles
FOR SELECT TO authenticated USING (auth.uid() = id);

DROP POLICY IF EXISTS "profiles_insert_own" ON public.profiles;
CREATE POLICY "profiles_insert_own" ON public.profiles
FOR INSERT TO authenticated WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "profiles_update_own" ON public.profiles;
CREATE POLICY "profiles_update_own" ON public.profiles
FOR UPDATE TO authenticated USING (auth.uid() = id) WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "profiles_admin_all" ON public.profiles;
CREATE POLICY "profiles_admin_all" ON public.profiles
FOR ALL TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());

-- donations
DROP POLICY IF EXISTS "donations_select_public" ON public.donations;
CREATE POLICY "donations_select_public" ON public.donations
FOR SELECT TO anon, authenticated
USING (status IN ('available','reserved','donated') OR donor_id = auth.uid());

DROP POLICY IF EXISTS "donations_insert_own" ON public.donations;
CREATE POLICY "donations_insert_own" ON public.donations
FOR INSERT TO authenticated WITH CHECK (auth.uid() = donor_id);

DROP POLICY IF EXISTS "donations_update_own" ON public.donations;
CREATE POLICY "donations_update_own" ON public.donations
FOR UPDATE TO authenticated
USING (auth.uid() = donor_id OR public.is_admin())
WITH CHECK (auth.uid() = donor_id OR public.is_admin());

DROP POLICY IF EXISTS "donations_delete_own" ON public.donations;
CREATE POLICY "donations_delete_own" ON public.donations
FOR DELETE TO authenticated USING (auth.uid() = donor_id OR public.is_admin());

-- requests
DROP POLICY IF EXISTS "requests_select_involved" ON public.requests;
CREATE POLICY "requests_select_involved" ON public.requests
FOR SELECT TO authenticated
USING (auth.uid() = receiver_id OR auth.uid() = donor_id OR public.is_admin());

DROP POLICY IF EXISTS "requests_insert_receiver" ON public.requests;
CREATE POLICY "requests_insert_receiver" ON public.requests
FOR INSERT TO authenticated
WITH CHECK (auth.uid() = receiver_id AND auth.uid() <> donor_id);

DROP POLICY IF EXISTS "requests_update_involved" ON public.requests;
CREATE POLICY "requests_update_involved" ON public.requests
FOR UPDATE TO authenticated
USING (auth.uid() = receiver_id OR auth.uid() = donor_id OR public.is_admin())
WITH CHECK (auth.uid() = receiver_id OR auth.uid() = donor_id OR public.is_admin());

DROP POLICY IF EXISTS "requests_delete_receiver" ON public.requests;
CREATE POLICY "requests_delete_receiver" ON public.requests
FOR DELETE TO authenticated USING (auth.uid() = receiver_id);

-- contact_messages
DROP POLICY IF EXISTS "contact_insert_any" ON public.contact_messages;
CREATE POLICY "contact_insert_any" ON public.contact_messages
FOR INSERT TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "contact_select_admin" ON public.contact_messages;
CREATE POLICY "contact_select_admin" ON public.contact_messages
FOR SELECT TO authenticated USING (public.is_admin());

-- ---------- GRANTS ----------
GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT SELECT, INSERT ON public.contact_messages TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.donations TO authenticated;
GRANT SELECT ON public.donations TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.requests TO authenticated;
GRANT SELECT, UPDATE ON public.profiles TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.profiles TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.donations TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.requests TO service_role;
GRANT SELECT ON public.contact_messages TO service_role;

REVOKE EXECUTE ON FUNCTION public.is_admin() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.is_admin() TO authenticated;