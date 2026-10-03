import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://yzrktcfxyrhjgxtkbwrg.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inl6cmt0Y2Z4eXJoamd4dGtid3JnIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODIzOTE2MzMsImV4cCI6MjA5Nzk2NzYzM30.41zHfweLn7_TEx3JlImQZthEg6X768zdqN3hSTnZCYA';

const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function testMissingColumns() {
  console.log('Testing custom_orders columns...');
  const { data, error } = await supabase
    .from('custom_orders')
    .select('id, desired_delivery_date, receiving_date, product_details, internal_notes, production_status, production_images, quoted_price, customer_email, customer_name, customer_phone')
    .limit(1);

  if (error) {
    console.log('custom_orders test error:', error.message);
  } else {
    console.log('custom_orders columns exist! Data:', data);
  }

  console.log('Testing notifications link & customer_email columns...');
  const { data: nData, error: nError } = await supabase
    .from('notifications')
    .select('id, link, customer_email')
    .limit(1);

  if (nError) {
    console.log('notifications test error:', nError.message);
  } else {
    console.log('notifications columns exist! Data:', nData);
  }
}

testMissingColumns();
