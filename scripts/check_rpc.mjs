import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://yzrktcfxyrhjgxtkbwrg.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inl6cmt0Y2Z4eXJoamd4dGtid3JnIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODIzOTE2MzMsImV4cCI6MjA5Nzk2NzYzM30.41zHfweLn7_TEx3JlImQZthEg6X768zdqN3hSTnZCYA';

const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function checkRpc() {
  const { data, error } = await supabase.rpc('version');
  console.log('RPC version:', data, error ? error.message : '');
}

checkRpc();
