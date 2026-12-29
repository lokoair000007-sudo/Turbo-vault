# Turbo Vault — Project Status & Next Steps Note

Saved so we can pick up right where we left off tomorrow!

---

## ✅ What We Already Finished
1. **Full E-Commerce App Built (`c:\loko`)**:
   - Storefront, Category pages (`/hot-wheels`, `/majorette`, `/new-arrivals`, `/offers`, `/shop`), Product Details, Wishlist, Cart, Checkout, Customer Account, Order Tracking, and Single-Owner Admin Portal (`/admin`).
   - Verified with `npm.cmd run lint`, `npx.cmd tsc --noEmit`, and `npm.cmd run build`.
2. **Supabase Database & Permissions**:
   - `001_initial_schema.sql` executed in Supabase SQL Editor.
   - `GRANT` permissions for `anon`, `authenticated`, and `service_role` applied and verified.
   - `.env.local` created with Supabase URL (`https://lxcmzpvsihrsxoezkxoi.supabase.co`) and API keys.
3. **Authentication & Owner Access**:
   - Google OAuth configured in Google Cloud Console (`Turbo Vault Web`) + Supabase (`Sign In / Providers → Google`).
   - Owner account (`lokoair000007@gmail.com`) promoted to `role = 'admin'`.

---

## 📋 What To Do Next (Tomorrow / Next Session)

### 1. Upload Your Products in Owner Panel (`/admin/products`)
- Start the site: `npm.cmd run dev`
- Open: **http://localhost:3000/admin/products**
- Click **"+ Add Collectible"** to upload your Hot Wheels & Majorette cars, prices (INR), stock quantities, and product images.
- *(Optional)* If you want the 12 sample cars in your live Supabase database first, run `supabase/migrations/002_seed_products.sql` in **Supabase → SQL Editor**.

### 2. Connect Razorpay Test Mode (for Checkout Payments)
1. Log into **Razorpay Dashboard** and turn **Test Mode ON**.
2. Go to **Account & Settings → API Keys** and generate Test Keys.
3. Open `c:\loko\.env.local` and replace the 3 Razorpay lines:
   - `NEXT_PUBLIC_RAZORPAY_KEY_ID=rzp_test_...`
   - `RAZORPAY_KEY_SECRET=...`
   - `RAZORPAY_WEBHOOK_SECRET=...` (once webhook is created)
4. Restart the dev server (`Ctrl + C`, then `npm.cmd run dev`).

### 3. Test Full Order & Tracking Flow
- Add a car to Cart → Checkout → Pay with Razorpay Test Mode (UPI / Card).
- Verify the order appears in:
  - Customer: **http://localhost:3000/account/orders**
  - Owner: **http://localhost:3000/admin/orders**
- Update order status (`Packed` → `Shipped` + Courier & Tracking ID) in `/admin/orders` and check the live timeline on the customer order page.

### 4. Deploy to Vercel (When Ready to Go Live)
1. Push `c:\loko` to GitHub.
2. Import the repo in **Vercel** and add all variables from `.env.local` in **Vercel → Settings → Environment Variables**.
3. Update `NEXT_PUBLIC_SITE_URL` to your live `https://your-domain.vercel.app`.
4. Add `https://your-domain.vercel.app/auth/callback` to **Supabase → Authentication → URL Configuration → Redirect URLs** and `https://your-domain.vercel.app` to **Google Cloud → Authorised JavaScript origins**.
5. Point Razorpay Webhook to `https://your-domain.vercel.app/api/webhooks/razorpay`.

---

## ⚡ Quick Commands Reminder
- **Start local website**: `npm.cmd run dev` (opens at `http://localhost:3000`)
- **Stop local website**: Press `Ctrl + C` in terminal
- **Refresh browser**: Press `F5` or `Ctrl + R`
