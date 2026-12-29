# Turbo Vault Die-Cast Collectibles — Production Setup & Deployment Guide

## 1. Environment Variables (`.env.local`)
Copy `.env.example` to `.env.local` and fill in your credentials:

```env
NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
NEXT_PUBLIC_SITE_URL=http://localhost:3000

# Razorpay Test Mode Credentials
NEXT_PUBLIC_RAZORPAY_KEY_ID=rzp_test_XXXXXXXXXXXXXX
RAZORPAY_KEY_SECRET=your_razorpay_test_secret
RAZORPAY_WEBHOOK_SECRET=your_razorpay_webhook_secret
```

> **Security**: Never prefix `SUPABASE_SERVICE_ROLE_KEY`, `RAZORPAY_KEY_SECRET`, or `RAZORPAY_WEBHOOK_SECRET` with `NEXT_PUBLIC_`.

---

## 2. Database Migration & Sample Catalog Seed
1. Open your **Supabase Dashboard → SQL Editor**.
2. Run [`supabase/migrations/001_initial_schema.sql`](supabase/migrations/001_initial_schema.sql) to create all 17 tables, indexes, atomic stock decrement RPC, RLS policies, role escalation protection trigger, and the `product-images` storage bucket.
3. Optional: Run [`supabase/migrations/002_seed_products.sql`](supabase/migrations/002_seed_products.sql) to load the 12 Hot Wheels & Majorette collectible listings into PostgreSQL.

---

## 3. Single-Owner Admin Account Setup
There is **no public admin registration**. Every signup automatically gets `role = 'customer'`, and a PostgreSQL trigger blocks non-admin users from altering their `role`.
1. Register normally on `/signup` with the shop owner's email address.
2. In **Supabase Dashboard → SQL Editor**, promote your owner email once:
   ```sql
   UPDATE public.profiles
   SET role = 'admin'
   WHERE email = 'owner@yourdomain.com';
   ```
3. Sign out and sign back in, then open `/admin`.

---

## 4. Google OAuth Configuration
1. In **Google Cloud Console**, create OAuth 2.0 Web credentials with Authorized Redirect URI:
   `https://YOUR_PROJECT.supabase.co/auth/v1/callback`
2. In **Supabase Dashboard → Authentication → Providers → Google**, enable Google and paste your Client ID & Client Secret.
3. Under **Authentication → URL Configuration**, add `http://localhost:3000/auth/callback` (and your production Vercel URL `https://yourapp.vercel.app/auth/callback`) to **Redirect URLs**.

---

## 5. Razorpay Test Mode & Webhooks
1. Log into **Razorpay Dashboard** and toggle **Test Mode** ON.
2. Go to **Account & Settings → API Keys**, generate Test Keys, and put them into `NEXT_PUBLIC_RAZORPAY_KEY_ID` (`rzp_test_...`) and `RAZORPAY_KEY_SECRET`.
3. Under **Webhooks**, create a webhook pointing to `https://yourapp.vercel.app/api/webhooks/razorpay` with events:
   - `payment.captured`
   - `payment.failed`
   - `refund.processed`
4. Copy the Webhook Secret into `RAZORPAY_WEBHOOK_SECRET`.

---

## 6. Vercel Production Deployment
1. Push this repository to GitHub/GitLab/Bitbucket.
2. Import the project in **Vercel**.
3. Add all variables from `.env.example` under **Project Settings → Environment Variables** (update `NEXT_PUBLIC_SITE_URL` to your `https://...vercel.app` domain).
4. Deploy.
