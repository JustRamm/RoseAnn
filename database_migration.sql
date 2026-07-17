-- ROSEANN ATELIER — DATABASE MIGRATION FOR LEGAL & COMPLIANCE
-- Run this SQL snippet in your Supabase SQL Editor to support the GDPR data requests and Contact messages.

-- 1. Create gdpr_requests table to track DPDP/GDPR client requests
CREATE TABLE IF NOT EXISTS gdpr_requests (
    id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
    name text NOT NULL,
    email text NOT NULL,
    request_type text NOT NULL, -- 'Access', 'Correction', 'Erasure'
    message text,
    status text DEFAULT 'pending',
    created_at timestamp with time zone DEFAULT timezone('utc'::text, now())
);

-- 2. Create contact_messages table to store contact support queries
CREATE TABLE IF NOT EXISTS contact_messages (
    id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
    name text NOT NULL,
    email text NOT NULL,
    subject text NOT NULL,
    message text NOT NULL,
    status text DEFAULT 'unread',
    created_at timestamp with time zone DEFAULT timezone('utc'::text, now())
);

-- 3. Enable Row Level Security (RLS) on both tables
ALTER TABLE gdpr_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE contact_messages ENABLE ROW LEVEL SECURITY;

-- 4. Policies for gdpr_requests
-- Allow public (anonymous/authenticated) to insert requests
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_policies 
        WHERE tablename = 'gdpr_requests' AND policyname = 'Allow public insert'
    ) THEN
        CREATE POLICY "Allow public insert" ON gdpr_requests FOR INSERT WITH CHECK (true);
    END IF;
END $$;

-- Allow authenticated users (e.g. admin) full access to read/update/delete requests
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_policies 
        WHERE tablename = 'gdpr_requests' AND policyname = 'Allow admin full access'
    ) THEN
        CREATE POLICY "Allow admin full access" ON gdpr_requests FOR ALL TO authenticated USING (true);
    END IF;
END $$;

-- 5. Policies for contact_messages
-- Allow public (anonymous/authenticated) to insert messages
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_policies 
        WHERE tablename = 'contact_messages' AND policyname = 'Allow public insert'
    ) THEN
        CREATE POLICY "Allow public insert" ON contact_messages FOR INSERT WITH CHECK (true);
    END IF;
END $$;

-- Allow authenticated users (e.g. admin) full access to read/update/delete messages
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_policies 
        WHERE tablename = 'contact_messages' AND policyname = 'Allow admin full access'
    ) THEN
        CREATE POLICY "Allow admin full access" ON contact_messages FOR ALL TO authenticated USING (true);
    END IF;
END $$;

-- 6. Add tracking_number column to orders table if it doesn't exist
ALTER TABLE orders ADD COLUMN IF NOT EXISTS tracking_number text;

-- 7. Update status constraint check on orders if necessary
DO $$
BEGIN
    IF EXISTS (
        SELECT 1 FROM pg_constraint WHERE conname = 'orders_status_check'
    ) THEN
        ALTER TABLE orders DROP CONSTRAINT orders_status_check;
    END IF;
END $$;

ALTER TABLE orders ADD CONSTRAINT orders_status_check CHECK (status IN ('placed', 'confirmed', 'shipped', 'delivered', 'cancelled', 'pending'));

-- 8. Add specifications columns to products table if they don't exist
ALTER TABLE products ADD COLUMN IF NOT EXISTS weight text;
ALTER TABLE products ADD COLUMN IF NOT EXISTS dimensions text;
ALTER TABLE products ADD COLUMN IF NOT EXISTS stone_details text;
ALTER TABLE products ADD COLUMN IF NOT EXISTS care_instructions text;

-- 9. Remove stock_quantity column from products table
ALTER TABLE products DROP COLUMN IF EXISTS stock_quantity;
