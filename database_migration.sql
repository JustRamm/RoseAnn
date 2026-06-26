-- ROSEANN ATELIER — DATABASE MIGRATION FOR CART & CHECKOUT
-- Run this SQL snippet in your Supabase SQL Editor.

-- 1. ADD gift options, shipping, and tax columns to orders
ALTER TABLE orders ADD COLUMN IF NOT EXISTS gift_wrap boolean DEFAULT false;
ALTER TABLE orders ADD COLUMN IF NOT EXISTS gift_message text DEFAULT '';
ALTER TABLE orders ADD COLUMN IF NOT EXISTS shipping_cost numeric DEFAULT 0;
ALTER TABLE orders ADD COLUMN IF NOT EXISTS gst_amount numeric DEFAULT 0;
