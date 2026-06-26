-- ROSEANN ATELIER — DATABASE MIGRATION FOR SEARCH & DISCOVERY
-- Run this SQL snippet in your Supabase SQL Editor.

-- 1. SEARCH COLUMNS: Add material and tags to products
ALTER TABLE products ADD COLUMN IF NOT EXISTS material text;
ALTER TABLE products ADD COLUMN IF NOT EXISTS tags text[] DEFAULT '{}';

-- 2. DISCOVERY COLUMNS: Add promotional flags (New Arrival / Best Seller)
ALTER TABLE products ADD COLUMN IF NOT EXISTS is_new_arrival boolean DEFAULT false;
ALTER TABLE products ADD COLUMN IF NOT EXISTS is_best_seller boolean DEFAULT false;

-- 3. INDEX OPTIMIZATIONS: Optimize search and filter sorting queries
CREATE INDEX IF NOT EXISTS products_material_idx ON products USING gin (to_tsvector('english', coalesce(material, '')));
CREATE INDEX IF NOT EXISTS products_tags_idx ON products USING gin (tags);
CREATE INDEX IF NOT EXISTS products_price_idx ON products (price);
CREATE INDEX IF NOT EXISTS products_new_arrival_idx ON products (is_new_arrival);
CREATE INDEX IF NOT EXISTS products_best_seller_idx ON products (is_best_seller);

-- Verify policies:
-- The newly added columns will inherit existing RLS (Row Level Security) on the products table.
-- Anyone can READ products (so customers can filter/sort).
-- Only authenticated ADMINS can INSERT/UPDATE products (so admin panel edits will succeed).
