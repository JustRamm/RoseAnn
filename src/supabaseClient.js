import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

if (!supabaseUrl || !supabaseAnonKey) {
  console.warn(
    'Supabase credentials missing. Please set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in your .env file.'
  );
}

export const STORAGE_BUCKETS = {
  PRODUCT_IMAGES: 'product-images',
  PRODUCT_VIDEOS: 'product-videos',
  AVATARS: 'avatars',
  BESPOKE_REFERENCES: 'bespoke-references',
  JOURNAL_MEDIA: 'journal-media',
};

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

/**
 * Universal media resolver for Supabase Storage buckets.
 * Intelligently transforms dashboard URLs, legacy paths, and file names
 * into authenticated/public storage URLs from the 'journal-media' bucket.
 */
export const getStorageMediaUrl = (url, defaultBucket = STORAGE_BUCKETS.JOURNAL_MEDIA || 'journal-media') => {
  if (!url) return '';
  if (typeof url !== 'string') return '';

  const trimmed = url.trim();

  // 1. If it's a Supabase dashboard preview URL (e.g. copied from dashboard storage file list)
  if (trimmed.includes('storage/files/buckets/') && trimmed.includes('preview=')) {
    const match = trimmed.match(/preview=([^&]+)/);
    if (match && match[1]) {
      const fileName = decodeURIComponent(match[1]);
      const { data } = supabase.storage.from(defaultBucket).getPublicUrl(fileName);
      return data?.publicUrl || trimmed;
    }
  }

  // 2. Direct public Supabase Storage URL or valid external web asset
  if (trimmed.startsWith('https://') || trimmed.startsWith('http://')) {
    if (trimmed.includes('/storage/v1/object/public/') || /\.(jpg|jpeg|png|webp|gif|svg|avif|mp4|webm)$/i.test(trimmed.split('?')[0])) {
      return trimmed;
    }
  }

  // 3. Blob or Data URLs
  if (trimmed.startsWith('data:') || trimmed.startsWith('blob:')) {
    return trimmed;
  }

  // 4. Client-side local assets bundled in public folder (e.g. /unboxing/rings.jpg, /brand/logo.png)
  let clean = trimmed;
  if (clean.startsWith('/')) clean = clean.slice(1);

  if (
    clean.startsWith('brand/') ||
    clean.startsWith('home/') ||
    clean.startsWith('unboxing/') ||
    clean.startsWith('auth/') ||
    clean.startsWith('article/')
  ) {
    return '/' + clean;
  }

  // 5. Clean legacy path prefixes (e.g. "journal-covers/xyz.jpg" or "journal-media/xyz.jpg")
  if (clean.startsWith('journal-covers/')) {
    clean = clean.replace('journal-covers/', '');
  } else if (clean.startsWith('journal-media/')) {
    clean = clean.replace('journal-media/', '');
  }

  // 6. Resolve from Supabase Storage public URL
  const bucket = clean.includes('/') ? clean.split('/')[0] : defaultBucket;
  const path = clean.includes('/') ? clean.substring(clean.indexOf('/') + 1) : clean;
  const { data } = supabase.storage.from(bucket).getPublicUrl(path);
  return data?.publicUrl || trimmed;
};
