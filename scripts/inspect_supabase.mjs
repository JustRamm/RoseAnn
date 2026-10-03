import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://yzrktcfxyrhjgxtkbwrg.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inl6cmt0Y2Z4eXJoamd4dGtid3JnIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODIzOTE2MzMsImV4cCI6MjA5Nzk2NzYzM30.41zHfweLn7_TEx3JlImQZthEg6X768zdqN3hSTnZCYA';

const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function inspect() {
  console.log('--- Inspecting Supabase Tables ---');
  
  const tables = ['products', 'custom_orders', 'customizations', 'notifications', 'profiles', 'orders', 'issues', 'bespoke_pricing'];
  
  for (const table of tables) {
    try {
      const { data, error } = await supabase.from(table).select('*').limit(1);
      if (error) {
        console.log(`[${table}]: Error ->`, error.message, error.code);
      } else {
        const columns = data && data.length > 0 ? Object.keys(data[0]) : '(empty table)';
        console.log(`[${table}]: OK (count: ${data ? data.length : 0}) columns:`, columns);
      }
    } catch (err) {
      console.log(`[${table}]: Exception ->`, err.message);
    }
  }

  // Check storage buckets
  try {
    const { data: buckets, error: bErr } = await supabase.storage.listBuckets();
    if (bErr) {
      console.log('Storage buckets error:', bErr.message);
    } else {
      console.log('Storage buckets:', buckets ? buckets.map(b => ({ id: b.id, name: b.name, public: b.public })) : 'none');
    }
  } catch (err) {
    console.log('Storage exception:', err.message);
  }
}

inspect();
