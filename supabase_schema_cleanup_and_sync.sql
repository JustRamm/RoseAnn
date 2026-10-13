-- ==============================================================================
-- ROSEANN ATELIER — SUPABASE SCHEMA SYNCHRONIZATION & CLEANUP
-- ==============================================================================
-- Run this script in the Supabase SQL Editor (Dashboard -> SQL Editor)
-- to synchronize your database schema with the latest frontend architecture.
-- ==============================================================================

-- ------------------------------------------------------------------------------
-- 1. CREATE REQUIRED TABLES
-- ------------------------------------------------------------------------------

-- A. Contact Messages Table (used in src/pages/Contact.jsx)
CREATE TABLE IF NOT EXISTS public.contact_messages (
    id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
    name text NOT NULL,
    email text NOT NULL,
    subject text NOT NULL,
    message text NOT NULL,
    status text DEFAULT 'unread',
    created_at timestamp with time zone DEFAULT timezone('utc'::text, now())
);

-- B. GDPR / DPDP Requests Table (used in src/pages/PrivacyPolicy.jsx)
CREATE TABLE IF NOT EXISTS public.gdpr_requests (
    id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
    name text NOT NULL,
    email text NOT NULL,
    request_type text NOT NULL, -- 'Access', 'Correction', 'Erasure'
    message text,
    status text DEFAULT 'pending',
    created_at timestamp with time zone DEFAULT timezone('utc'::text, now())
);

-- ------------------------------------------------------------------------------
-- 2. ENABLE ROW LEVEL SECURITY (RLS) & SET POLICIES
-- ------------------------------------------------------------------------------

ALTER TABLE public.contact_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.gdpr_requests ENABLE ROW LEVEL SECURITY;

-- Contact Messages Policies
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_policies 
        WHERE tablename = 'contact_messages' AND policyname = 'Allow public insert'
    ) THEN
        CREATE POLICY "Allow public insert" ON public.contact_messages 
        FOR INSERT WITH CHECK (true);
    END IF;

    IF NOT EXISTS (
        SELECT 1 FROM pg_policies 
        WHERE tablename = 'contact_messages' AND policyname = 'Allow admin full access'
    ) THEN
        CREATE POLICY "Allow admin full access" ON public.contact_messages 
        FOR ALL TO authenticated USING (
            EXISTS (
                SELECT 1 FROM public.profiles 
                WHERE profiles.id = auth.uid() AND profiles.role = 'admin'
            )
        );
    END IF;
END $$;

-- GDPR Requests Policies
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_policies 
        WHERE tablename = 'gdpr_requests' AND policyname = 'Allow public insert'
    ) THEN
        CREATE POLICY "Allow public insert" ON public.gdpr_requests 
        FOR INSERT WITH CHECK (true);
    END IF;

    IF NOT EXISTS (
        SELECT 1 FROM pg_policies 
        WHERE tablename = 'gdpr_requests' AND policyname = 'Allow admin full access'
    ) THEN
        CREATE POLICY "Allow admin full access" ON public.gdpr_requests 
        FOR ALL TO authenticated USING (
            EXISTS (
                SELECT 1 FROM public.profiles 
                WHERE profiles.id = auth.uid() AND profiles.role = 'admin'
            )
        );
    END IF;
END $$;

-- ------------------------------------------------------------------------------
-- 3. COLUMN SYNCHRONIZATION & SPECIFICATIONS
-- ------------------------------------------------------------------------------

-- Ensure products table has all luxury specification columns
ALTER TABLE public.products ADD COLUMN IF NOT EXISTS weight text;
ALTER TABLE public.products ADD COLUMN IF NOT EXISTS dimensions text;
ALTER TABLE public.products ADD COLUMN IF NOT EXISTS stone_details text;
ALTER TABLE public.products ADD COLUMN IF NOT EXISTS care_instructions text;
ALTER TABLE public.products ADD COLUMN IF NOT EXISTS showcase boolean DEFAULT false;
ALTER TABLE public.products ADD COLUMN IF NOT EXISTS media jsonb DEFAULT '[]'::jsonb;
ALTER TABLE public.products ADD COLUMN IF NOT EXISTS material text;
ALTER TABLE public.products ADD COLUMN IF NOT EXISTS tags jsonb DEFAULT '[]'::jsonb;
ALTER TABLE public.products ADD COLUMN IF NOT EXISTS is_new_arrival boolean DEFAULT false;
ALTER TABLE public.products ADD COLUMN IF NOT EXISTS is_best_seller boolean DEFAULT false;

-- Remove legacy stock_quantity column if present
ALTER TABLE public.products DROP COLUMN IF EXISTS stock_quantity;

-- Update products category check constraint to allow all jewelry categories
ALTER TABLE public.products DROP CONSTRAINT IF EXISTS products_category_check;
ALTER TABLE public.products ADD CONSTRAINT products_category_check 
CHECK (category IN ('RINGS', 'EARRINGS', 'PENDANTS', 'BRACELETS', 'SOLITAIRES', 'OTHER'));

-- Ensure orders table has tracking_number and updated status constraint
ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS tracking_number text;

DO $$
BEGIN
    IF EXISTS (
        SELECT 1 FROM pg_constraint WHERE conname = 'orders_status_check'
    ) THEN
        ALTER TABLE public.orders DROP CONSTRAINT orders_status_check;
    END IF;
END $$;

ALTER TABLE public.orders ADD CONSTRAINT orders_status_check 
CHECK (status IN ('placed', 'confirmed', 'shipped', 'delivered', 'cancelled', 'pending'));

-- ==============================================================================
-- 4. CUSTOM ORDERS & NOTIFICATIONS (WhatsApp Commerce & Guest Auto-Linking)
-- ==============================================================================
ALTER TABLE public.custom_orders ADD COLUMN IF NOT EXISTS customer_email text;
ALTER TABLE public.custom_orders ADD COLUMN IF NOT EXISTS customer_name text;
ALTER TABLE public.custom_orders ADD COLUMN IF NOT EXISTS customer_phone text;
ALTER TABLE public.custom_orders ADD COLUMN IF NOT EXISTS desired_delivery_date date;
ALTER TABLE public.custom_orders ADD COLUMN IF NOT EXISTS receiving_date date;
ALTER TABLE public.custom_orders ADD COLUMN IF NOT EXISTS product_details text;
ALTER TABLE public.custom_orders ADD COLUMN IF NOT EXISTS internal_notes text;
ALTER TABLE public.custom_orders ADD COLUMN IF NOT EXISTS production_status text DEFAULT 'pending';
ALTER TABLE public.custom_orders ADD COLUMN IF NOT EXISTS production_images jsonb DEFAULT '[]'::jsonb;
ALTER TABLE public.custom_orders ADD COLUMN IF NOT EXISTS quoted_price numeric;

ALTER TABLE public.notifications ADD COLUMN IF NOT EXISTS customer_email text;

-- ------------------------------------------------------------------------------
-- 5. CLEANUP UNWANTED / OBSOLETE TABLES
-- ------------------------------------------------------------------------------
DROP TABLE IF EXISTS public.product_reviews CASCADE;
DROP TABLE IF EXISTS public.cart_items CASCADE;
DROP TABLE IF EXISTS public.messages CASCADE;

-- ------------------------------------------------------------------------------
-- 6. STORAGE BUCKETS SETUP & SECURITY POLICIES (Videos & Product Images)
-- ------------------------------------------------------------------------------

-- Ensure 'product-videos' bucket exists for high-definition luxury videos (Max 100MB)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
    'product-videos',
    'product-videos',
    true,
    104857600, -- 100MB
    ARRAY['video/mp4', 'video/webm', 'video/ogg', 'video/quicktime', 'video/x-msvideo', 'video/x-m4v']
)
ON CONFLICT (id) DO UPDATE SET
    public = true,
    file_size_limit = 104857600,
    allowed_mime_types = ARRAY['video/mp4', 'video/webm', 'video/ogg', 'video/quicktime', 'video/x-msvideo', 'video/x-m4v'];

-- Ensure 'product-images' bucket exists
INSERT INTO storage.buckets (id, name, public)
VALUES ('product-images', 'product-images', true)
ON CONFLICT (id) DO UPDATE SET public = true;

-- Storage RLS policies for product-videos
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_policies WHERE tablename = 'objects' AND policyname = 'Public Access product-videos'
    ) THEN
        CREATE POLICY "Public Access product-videos" ON storage.objects
        FOR SELECT USING (bucket_id = 'product-videos');
    END IF;

    IF NOT EXISTS (
        SELECT 1 FROM pg_policies WHERE tablename = 'objects' AND policyname = 'Allow authenticated upload product-videos'
    ) THEN
        CREATE POLICY "Allow authenticated upload product-videos" ON storage.objects
        FOR INSERT TO authenticated WITH CHECK (bucket_id = 'product-videos');
    END IF;

    IF NOT EXISTS (
        SELECT 1 FROM pg_policies WHERE tablename = 'objects' AND policyname = 'Allow authenticated update product-videos'
    ) THEN
        CREATE POLICY "Allow authenticated update product-videos" ON storage.objects
        FOR UPDATE TO authenticated USING (bucket_id = 'product-videos');
    END IF;

    IF NOT EXISTS (
        SELECT 1 FROM pg_policies WHERE tablename = 'objects' AND policyname = 'Allow authenticated delete product-videos'
    ) THEN
        CREATE POLICY "Allow authenticated delete product-videos" ON storage.objects
        FOR DELETE TO authenticated USING (bucket_id = 'product-videos');
    END IF;
END $$;

-- Storage RLS policies for product-images
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_policies WHERE tablename = 'objects' AND policyname = 'Public Access product-images'
    ) THEN
        CREATE POLICY "Public Access product-images" ON storage.objects
        FOR SELECT USING (bucket_id = 'product-images');
    END IF;

    IF NOT EXISTS (
        SELECT 1 FROM pg_policies WHERE tablename = 'objects' AND policyname = 'Allow authenticated upload product-images'
    ) THEN
        CREATE POLICY "Allow authenticated upload product-images" ON storage.objects
        FOR INSERT TO authenticated WITH CHECK (bucket_id = 'product-images');
    END IF;

    IF NOT EXISTS (
        SELECT 1 FROM pg_policies WHERE tablename = 'objects' AND policyname = 'Allow authenticated update product-images'
    ) THEN
        CREATE POLICY "Allow authenticated update product-images" ON storage.objects
        FOR UPDATE TO authenticated USING (bucket_id = 'product-images');
    END IF;

    IF NOT EXISTS (
        SELECT 1 FROM pg_policies WHERE tablename = 'objects' AND policyname = 'Allow authenticated delete product-images'
    ) THEN
        CREATE POLICY "Allow authenticated delete product-images" ON storage.objects
        FOR DELETE TO authenticated USING (bucket_id = 'product-images');
    END IF;
END $$;

-- ------------------------------------------------------------------------------
-- 7. REFRESH SCHEMA CACHE
-- ------------------------------------------------------------------------------
NOTIFY pgrst, 'reload config';

