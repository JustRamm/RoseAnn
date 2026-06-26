-- ROSEANN ATELIER — SYSTEM DATABASE MIGRATION SCRIPT
-- Run this SQL snippet in your Supabase SQL Editor to initialize all necessary schema updates.

-- =========================================================================
-- PART 1: GLOBAL PRODUCT SEARCH & DISCOVERY
-- =========================================================================

-- 1. Add material (text) column if it does not already exist
ALTER TABLE products ADD COLUMN IF NOT EXISTS material text;

-- 2. Add tags (array of text) column if it does not already exist, defaulting to an empty array
ALTER TABLE products ADD COLUMN IF NOT EXISTS tags text[] DEFAULT '{}';

-- 3. Add promotional flags (New Arrival / Best Seller) if they do not exist
ALTER TABLE products ADD COLUMN IF NOT EXISTS is_new_arrival boolean DEFAULT false;
ALTER TABLE products ADD COLUMN IF NOT EXISTS is_best_seller boolean DEFAULT false;

-- 4. Create optimization indexes for faster catalog filtering and searches
CREATE INDEX IF NOT EXISTS products_material_idx ON products USING gin (to_tsvector('english', coalesce(material, '')));
CREATE INDEX IF NOT EXISTS products_tags_idx ON products USING gin (tags);
CREATE INDEX IF NOT EXISTS products_price_idx ON products (price);
CREATE INDEX IF NOT EXISTS products_new_arrival_idx ON products (is_new_arrival);
CREATE INDEX IF NOT EXISTS products_best_seller_idx ON products (is_best_seller);


-- =========================================================================
-- PART 2: CUSTOMER REVIEWS & MODERATION SYSTEM
-- =========================================================================

-- 1. Precautionary: Create product_reviews table if it does not exist
CREATE TABLE IF NOT EXISTS product_reviews (
    id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
    product_id uuid REFERENCES products(id) ON DELETE CASCADE,
    user_id uuid REFERENCES profiles(id) ON DELETE CASCADE,
    rating integer CHECK (rating >= 1 AND rating <= 5),
    comment text,
    created_at timestamp with time zone DEFAULT timezone('utc'::text, now())
);

-- 2. ALTER columns: support optional photo attachments, moderation statuses, and admin replies
ALTER TABLE product_reviews ADD COLUMN IF NOT EXISTS photo_url text;
ALTER TABLE product_reviews ADD COLUMN IF NOT EXISTS status text DEFAULT 'pending';
ALTER TABLE product_reviews ADD COLUMN IF NOT EXISTS admin_reply text;

-- Add check constraint for status values ('pending', 'approved', 'rejected')
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint WHERE conname = 'product_reviews_status_check'
    ) THEN
        ALTER TABLE product_reviews ADD CONSTRAINT product_reviews_status_check CHECK (status IN ('pending', 'approved', 'rejected'));
    END IF;
END $$;

-- 3. Recreate rating summary view to only count APPROVED reviews in catalog metrics
CREATE OR REPLACE VIEW product_rating_summary AS
SELECT
    product_id,
    COALESCE(AVG(rating), 0) AS avg_rating,
    COUNT(id) AS review_count
FROM
    product_reviews
WHERE
    status = 'approved'
GROUP BY
    product_id;

-- =========================================================================
-- PART 3: USER IDENTITY CONTROL
-- =========================================================================

-- Security Definer Function: Safely deletes the calling user's account from auth.users
CREATE OR REPLACE FUNCTION delete_own_user()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER -- Elevates permission to auth schema to bypass RLS limits on auth.users
SET search_path = public
AS $$
BEGIN
    -- Verify user is logged in
    IF auth.uid() IS NULL THEN
        RAISE EXCEPTION 'Not authenticated';
    END IF;

    -- Delete authenticated user from authentication table
    DELETE FROM auth.users WHERE id = auth.uid();
END;
$$;

