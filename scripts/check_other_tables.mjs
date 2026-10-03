import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://yzrktcfxyrhjgxtkbwrg.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inl6cmt0Y2Z4eXJoamd4dGtid3JnIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODIzOTE2MzMsImV4cCI6MjA5Nzk2NzYzM30.41zHfweLn7_TEx3JlImQZthEg6X768zdqN3hSTnZCYA';

const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function checkOtherTables() {
  const others = ['contact_messages', 'gdpr_requests', 'wishlist_items', 'notification_reads', 'shipping_addresses'];
  for (const t of others) {
    const { data, error } = await supabase.from(t).select('*').limit(1);
    if (error) {
      console.log(`[${t}]: Missing or error -> ${error.message}`);
    } else {
      console.log(`[${t}]: OK (${data.length} rows)`);
    }
  }
}

checkOtherTables();
