import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://yzrktcfxyrhjgxtkbwrg.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inl6cmt0Y2Z4eXJoamd4dGtid3JnIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODIzOTE2MzMsImV4cCI6MjA5Nzk2NzYzM30.41zHfweLn7_TEx3JlImQZthEg6X768zdqN3hSTnZCYA';

const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function testInsert() {
  const { data: prof } = await supabase.from('profiles').select('id').limit(1).single();
  const userId = prof.id;

  const meta = {
    product_details: '18K Gold Emerald Solitaire Ring 2.5ct',
    internal_notes: 'Casting batch #44',
    desired_delivery_date: '2026-10-30',
    receiving_date: '2026-10-24',
    production_status: 'in_production',
    customer_email: 'testbuyer@roseann.com',
    customer_name: 'Test Buyer',
    customer_phone: '+91 99473 37800',
    quoted_price: 95000,
    production_images: []
  };

  const { data: cust, error: custErr } = await supabase
    .from('customizations')
    .insert({
      user_id: userId,
      jewelry_type: 'RINGS',
      foundation: '18K Yellow Gold',
      geometry: 'Solitaire',
      primary_metal: '18K Yellow Gold',
      calculated_price: 95000,
      narrative: JSON.stringify(meta)
    })
    .select()
    .single();

  if (custErr) {
    console.log('customizations insert error:', custErr.message);
    return;
  }
  console.log('customization created successfully:', cust.id);

  const { data: ord, error: ordErr } = await supabase
    .from('custom_orders')
    .insert({
      user_id: userId,
      booking_date: '2026-10-04',
      booking_time: '12:00',
      type: 'bespoke_atelier',
      status: 'in_production',
      contact_info: 'testbuyer@roseann.com • +91 99473 37800',
      postponed_date: '2026-10-30',
      customization_id: cust.id
    })
    .select('*, customization:customizations(*)')
    .single();

  if (ordErr) {
    console.log('custom_orders insert error:', ordErr.message);
    return;
  }

  console.log('SUCCESS! Custom order inserted cleanly into live Supabase with 0 database errors:', ord.id);

  // Clean up test rows
  await supabase.from('custom_orders').delete().eq('id', ord.id);
  await supabase.from('customizations').delete().eq('id', cust.id);
  console.log('Cleaned up test rows.');
}

testInsert();
