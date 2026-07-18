import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from "https://esm.sh/@supabase/supabase-js@2"

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req: Request) => {
  // Handle CORS
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const { orderId } = await req.json()
    if (!orderId) {
      throw new Error('Order ID is required')
    }

    const RESEND_API_KEY = Deno.env.get('RESEND_API_KEY')
    const SUPABASE_URL = Deno.env.get('SUPABASE_URL')
    const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')

    if (!RESEND_API_KEY) {
      throw new Error('Missing RESEND_API_KEY secret')
    }
    if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
      throw new Error('Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY environment variables')
    }

    // Initialize Supabase Client with service role key to bypass RLS
    const supabaseClient = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY)

    // Fetch order details
    const { data: order, error: orderError } = await supabaseClient
      .from('orders')
      .select('*')
      .eq('id', orderId)
      .single()

    if (orderError || !order) {
      throw new Error(`Order not found: ${orderError?.message || 'unknown'}`)
    }

    // Fetch profile details
    const { data: profile, error: profileError } = await supabaseClient
      .from('profiles')
      .select('*')
      .eq('id', order.user_id)
      .single()

    if (profileError) {
      console.warn(`Profile fetch warning: ${profileError.message}`)
    }

    // Fetch order items with product details
    const { data: items, error: itemsError } = await supabaseClient
      .from('order_items')
      .select(`
        *,
        product:products(name, price)
      `)
      .eq('order_id', orderId)

    if (itemsError) {
      throw new Error(`Order items not found: ${itemsError.message}`)
    }

    const customerEmail = profile?.email || order.shipping_address_email
    const customerName = profile?.name || 'Valued Client'

    if (!customerEmail) {
      throw new Error('No target email address resolved for this client.')
    }

    // Format order items table
    let itemsHtml = ''
    items.forEach((item) => {
      const price = parseFloat(item.price_at_purchase || item.product?.price || 0)
      const total = price * item.quantity
      itemsHtml += `
        <tr>
          <td style="padding: 10px; border-bottom: 1px solid #eee; text-align: left;">${item.product?.name || 'Fine Jewelry'}</td>
          <td style="padding: 10px; border-bottom: 1px solid #eee; text-align: center;">${item.quantity}</td>
          <td style="padding: 10px; border-bottom: 1px solid #eee; text-align: right;">₹${price.toLocaleString('en-IN')}</td>
          <td style="padding: 10px; border-bottom: 1px solid #eee; text-align: right;">₹${total.toLocaleString('en-IN')}</td>
        </tr>
      `
    })

    const emailHtml = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <title>Order Confirmation</title>
        <style>
          body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; color: #1a1a1a; line-height: 1.6; background-color: #fcfcfc; margin: 0; padding: 0; }
          .container { max-width: 600px; margin: 40px auto; padding: 30px; border: 1px solid rgba(0,0,0,0.05); background-color: #ffffff; box-shadow: 0 4px 15px rgba(0,0,0,0.02); }
          .header { text-align: center; border-bottom: 1px solid rgba(140, 98, 57, 0.1); padding-bottom: 20px; margin-bottom: 35px; }
          .logo { font-size: 26px; font-weight: 500; color: #8c6239; letter-spacing: 5px; font-family: serif; text-transform: uppercase; }
          .subtitle { font-size: 9px; letter-spacing: 3px; color: #999; margin-top: 8px; text-transform: uppercase; }
          .title { font-family: serif; font-size: 20px; font-weight: 400; color: #1a1a1a; margin-bottom: 20px; letter-spacing: 1px; }
          .details-table { width: 100%; border-collapse: collapse; margin: 30px 0; }
          .details-table th { padding: 10px; border-bottom: 1px solid #ddd; background-color: #fafafa; font-size: 11px; letter-spacing: 1px; color: #666; text-transform: uppercase; }
          .summary-table { width: 100%; border-collapse: collapse; margin-top: 20px; border-top: 2px solid #8c6239; }
          .summary-table td { padding: 12px 10px; font-size: 13px; }
          .grand-total { font-weight: bold; font-size: 16px; color: #8c6239; }
          .shipping-box { background-color: #fafafa; border: 1px solid #eee; padding: 20px; margin-top: 30px; font-size: 13px; }
          .footer { margin-top: 40px; font-size: 10px; color: #999; text-align: center; border-top: 1px solid rgba(0,0,0,0.03); padding-top: 20px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <div class="logo">ROSEANN</div>
            <div class="subtitle">Architectural Precision in Fine Jewelry</div>
          </div>
          <div class="title">ORDER DECREE FILED</div>
          <p>Dear ${customerName},</p>
          <p>We are pleased to inform you that your jewelry commission has been successfully compiled and registered under our database logs. The atelier workshop has been notified of your configurations.</p>
          
          <table class="details-table">
            <thead>
              <tr>
                <th style="text-align: left;">Item Description</th>
                <th style="text-align: center;">Qty</th>
                <th style="text-align: right;">Unit Price</th>
                <th style="text-align: right;">Total Price</th>
              </tr>
            </thead>
            <tbody>
              ${itemsHtml}
            </tbody>
          </table>

          <table class="summary-table">
            <tr>
              <td>Subtotal (Excl. GST):</td>
              <td style="text-align: right;">₹${(order.total_amount - order.shipping_cost - order.gst_amount).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td>
            </tr>
            <tr>
              <td>GST Invoicing (CGST + SGST):</td>
              <td style="text-align: right;">₹${parseFloat(order.gst_amount).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td>
            </tr>
            <tr>
              <td>Shipping & Secure Transit:</td>
              <td style="text-align: right;">₹${parseFloat(order.shipping_cost).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td>
            </tr>
            <tr class="grand-total">
              <td style="border-top: 1px solid #eee;">Grand Total:</td>
              <td style="border-top: 1px solid #eee; text-align: right;">₹${parseFloat(order.total_amount).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td>
            </tr>
          </table>

          <div class="shipping-box">
            <strong style="color: #8c6239; font-size: 11px; letter-spacing: 1px; text-transform: uppercase;">SECURE VAULT SHIPPING ADDRESS</strong>
            <p style="margin: 8px 0 0 0; line-height: 1.6; color: #444;">
              ${(order.shipping_address || '').replace(/\n/g, '<br/>')}
            </p>
          </div>

          <p style="margin-top: 30px; font-size: 13px;">You can track real-time dispatch updates, invoice copies, and custom orders directly in your Client Profile archive.</p>

          <div class="footer">
            <p>© 2026 Roseann Diamonds. All Rights Reserved. AUTH // VER 1.02</p>
            <p>For questions or specialized modifications, contact us at roseanndiamond41@gmail.com or call +91 99473 37800.</p>
          </div>
        </div>
      </body>
      </html>
    `

    // Send email via Resend API
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${RESEND_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: 'Roseann Atelier <onboarding@resend.dev>',
        to: customerEmail,
        subject: `Order Confirmation - INV-ORD-${order.id.substring(0,8).toUpperCase()}`,
        html: emailHtml,
      }),
    })

    if (!res.ok) {
      const errorText = await res.text()
      throw new Error(`Resend API error: ${errorText}`)
    }

    return new Response(JSON.stringify({ success: true }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 200,
    })

  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error)
    return new Response(JSON.stringify({ error: errorMessage }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 400,
    })
  }
})
