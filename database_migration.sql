-- ROSEANN ATELIER — DATABASE MIGRATION FOR GLOBAL PRODUCT SEARCH
-- Run this SQL snippet in your Supabase SQL Editor to support the search tags and material fields.

-- 1. Add material (text) column if it does not already exist
ALTER TABLE products ADD COLUMN IF NOT EXISTS material text;

-- 2. Add tags (array of text) column if it does not already exist, defaulting to an empty array
ALTER TABLE products ADD COLUMN IF NOT EXISTS tags text[] DEFAULT '{}';

-- 3. (Optional Optimization) Create indexes for faster searches as your catalog grows
CREATE INDEX IF NOT EXISTS products_material_idx ON products USING gin (to_tsvector('english', coalesce(material, '')));
CREATE INDEX IF NOT EXISTS products_tags_idx ON products USING gin (tags);

-- Verify policies:
-- The newly added columns 'material' and 'tags' will inherit the existing RLS (Row Level Security) policies on the 'products' table.
-- Anyone can READ products (so clients can search them).
-- Only authenticated ADMINS can UPDATE/INSERT products (so admin panel operations will succeed).
