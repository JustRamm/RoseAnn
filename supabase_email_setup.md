# Supabase Edge Function: Order Confirmation Email Setup Guide

We have created the code for the Edge Function `send-order-email` under your `supabase/functions/` directory and wired it to trigger on successful checkout in your React code.

To deploy it and get it working in your production Supabase project, follow these simple steps:

---

## Step 1: Create a Resend.com Account (Free)
1. Go to [Resend.com](https://resend.com) and sign up for a free account.
2. Go to your **API Keys** page in Resend and create a new key. Copy it.
3. *Note:* By default, Resend allows sending emails to the email address you signed up with (the account owner). For production, you will add and verify your custom domain (e.g. `roseann-atelier.com`) under the **Domains** section in Resend so you can send emails to any customer.

---

## Step 2: Configure Secrets in your Supabase Project
You need to set three environment secrets in your Supabase project so the Edge Function can connect to Resend and query your database bypass RLS.

Run the following commands using the Supabase CLI in your terminal:

```bash
# 1. Login to your Supabase CLI (if you haven't already)
supabase login

# 2. Link your local project to your remote project (requires your DB password)
supabase link --project-ref your-project-ref-here

# 3. Set the Resend API Key secret
supabase secrets set RESEND_API_KEY=re_your_api_key_here
```

*(Alternatively, you can add `RESEND_API_KEY` under **Settings** -> **Edge Functions** -> **Add Secret** directly in your online Supabase dashboard).*

---

## Step 3: Deploy the Edge Function
Run this command in the project directory using your terminal to push the code live:

```bash
supabase functions deploy send-order-email
```

Once deployed, the function will be live and active at `https://<your-project-ref>.supabase.co/functions/v1/send-order-email`.

---

## Step 4: Verify CORS & Supabase URL Configurations
Supabase automatically injects `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` environment variables to Deno Edge Functions, so those require no manual configuration. Just ensure that the Service Role key is active.
