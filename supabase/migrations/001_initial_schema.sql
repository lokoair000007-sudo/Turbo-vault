-- ============================================================================
-- TURBO VAULT DIE-CAST COLLECTIBLES - INITIAL POSTGRESQL SCHEMA & RLS
-- Single-Owner E-Commerce Architecture (Admin + Customer only)
-- Hardened: Single-admin constraint, transactional stock reservation,
-- idempotent Razorpay/webhook tables, full order-item snapshots, strict RLS.
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ============================================================================
-- 1. PROFILES & STRICT SINGLE-OWNER ADMIN AUTHORIZATION
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL DEFAULT '',
  email TEXT NOT NULL DEFAULT '',
  phone TEXT DEFAULT '',
  avatar_url TEXT DEFAULT '',
  role TEXT NOT NULL DEFAULT 'customer' CHECK (role IN ('customer', 'admin')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_profiles_role ON public.profiles(role);
CREATE INDEX IF NOT EXISTS idx_profiles_email ON public.profiles(email);

-- Enforce single-owner architecture at the database level: at most ONE admin row
CREATE UNIQUE INDEX IF NOT EXISTS uniq_single_shop_owner_admin
  ON public.profiles(role)
  WHERE role = 'admin';

-- Helper function to check admin role without RLS recursion
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND role = 'admin'
  );
$$;

-- Trigger: auto-create profile on Supabase Auth signup (ALWAYS defaults to 'customer')
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, email, avatar_url, role)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.raw_user_meta_data->>'name', ''),
    COALESCE(NEW.email, ''),
    COALESCE(NEW.raw_user_meta_data->>'avatar_url', ''),
    'customer'
  )
  ON CONFLICT (id) DO UPDATE SET
    email = EXCLUDED.email,
    full_name = CASE WHEN public.profiles.full_name = '' THEN EXCLUDED.full_name ELSE public.profiles.full_name END;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Trigger: prevent privilege escalation (non-admins/authenticated clients cannot change role)
CREATE OR REPLACE FUNCTION public.prevent_role_escalation()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NEW.role IS DISTINCT FROM OLD.role THEN
    IF auth.uid() IS NOT NULL THEN
      RAISE EXCEPTION 'Unauthorized: role cannot be modified via client sessions';
    END IF;
  END IF;
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_prevent_role_escalation ON public.profiles;
CREATE TRIGGER trg_prevent_role_escalation
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.prevent_role_escalation();

-- Dedicated SQL-Editor / service-role-only function to initialize the single shop owner
CREATE OR REPLACE FUNCTION public.initialize_shop_owner(owner_email TEXT)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  target_id UUID;
BEGIN
  IF auth.uid() IS NOT NULL THEN
    RAISE EXCEPTION 'Forbidden: owner initialization must be run by service role or SQL editor';
  END IF;

  SELECT id INTO target_id FROM public.profiles WHERE lower(email) = lower(owner_email) LIMIT 1;
  IF target_id IS NULL THEN
    RAISE EXCEPTION 'No registered profile found for email %', owner_email;
  END IF;

  UPDATE public.profiles SET role = 'customer' WHERE role = 'admin' AND id <> target_id;
  UPDATE public.profiles SET role = 'admin', updated_at = NOW() WHERE id = target_id;
END;
$$;

-- ============================================================================
-- 2. CATEGORIES & PRODUCTS
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  description TEXT DEFAULT '',
  image_url TEXT DEFAULT '',
  display_order INTEGER NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.products (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  category_id UUID REFERENCES public.categories(id) ON DELETE SET NULL,
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  brand TEXT NOT NULL CHECK (brand IN ('Hot Wheels', 'Majorette', 'Other')),
  sku TEXT NOT NULL UNIQUE,
  description TEXT NOT NULL DEFAULT '',
  condition TEXT NOT NULL DEFAULT 'Mint / Factory Sealed Card',
  scale TEXT NOT NULL DEFAULT '1:64',
  series TEXT DEFAULT '',
  year INTEGER DEFAULT 2025 CHECK (year IS NULL OR (year >= 1968 AND year <= 2035)),
  price_inr INTEGER NOT NULL CHECK (price_inr > 0),
  discount_percent INTEGER NOT NULL DEFAULT 0 CHECK (discount_percent >= 0 AND discount_percent <= 90),
  stock_qty INTEGER NOT NULL DEFAULT 0 CHECK (stock_qty >= 0),
  reserved_qty INTEGER NOT NULL DEFAULT 0 CHECK (reserved_qty >= 0 AND reserved_qty <= stock_qty),
  is_featured BOOLEAN NOT NULL DEFAULT FALSE,
  is_new_arrival BOOLEAN NOT NULL DEFAULT FALSE,
  is_best_seller BOOLEAN NOT NULL DEFAULT FALSE,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_products_category ON public.products(category_id);
CREATE INDEX IF NOT EXISTS idx_products_brand ON public.products(brand);
CREATE INDEX IF NOT EXISTS idx_products_active ON public.products(is_active);
CREATE INDEX IF NOT EXISTS idx_products_featured ON public.products(is_featured) WHERE is_featured = TRUE;

CREATE TABLE IF NOT EXISTS public.product_images (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  url TEXT NOT NULL,
  alt_text TEXT DEFAULT '',
  sort_order INTEGER NOT NULL DEFAULT 0,
  is_primary BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_product_images_product ON public.product_images(product_id);

-- ============================================================================
-- 3. ADDRESSES, CARTS & WISHLISTS
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.addresses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  label TEXT DEFAULT 'Home',
  full_name TEXT NOT NULL,
  phone TEXT NOT NULL,
  email TEXT NOT NULL,
  line1 TEXT NOT NULL,
  line2 TEXT DEFAULT '',
  city TEXT NOT NULL,
  state TEXT NOT NULL,
  pin_code TEXT NOT NULL CHECK (pin_code ~ '^[1-9][0-9]{5}$'),
  country TEXT NOT NULL DEFAULT 'India',
  is_default BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_addresses_user ON public.addresses(user_id);

CREATE TABLE IF NOT EXISTS public.carts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL UNIQUE REFERENCES public.profiles(id) ON DELETE CASCADE,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.cart_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  cart_id UUID NOT NULL REFERENCES public.carts(id) ON DELETE CASCADE,
  product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  quantity INTEGER NOT NULL CHECK (quantity > 0 AND quantity <= 20),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(cart_id, product_id)
);

CREATE TABLE IF NOT EXISTS public.wishlists (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL UNIQUE REFERENCES public.profiles(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.wishlist_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  wishlist_id UUID NOT NULL REFERENCES public.wishlists(id) ON DELETE CASCADE,
  product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(wishlist_id, product_id)
);

-- ============================================================================
-- 4. COUPONS, ORDERS, SNAPSHOTS, RESERVATIONS & IDEMPOTENT PAYMENTS
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.coupons (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code TEXT NOT NULL UNIQUE,
  description TEXT DEFAULT '',
  discount_type TEXT NOT NULL CHECK (discount_type IN ('percent', 'flat')),
  discount_value INTEGER NOT NULL CHECK (discount_value > 0),
  min_order_inr INTEGER NOT NULL DEFAULT 0 CHECK (min_order_inr >= 0),
  max_discount_inr INTEGER DEFAULT NULL CHECK (max_discount_inr IS NULL OR max_discount_inr >= 0),
  usage_limit INTEGER DEFAULT NULL CHECK (usage_limit IS NULL OR usage_limit > 0),
  used_count INTEGER NOT NULL DEFAULT 0 CHECK (used_count >= 0),
  expires_at TIMESTAMPTZ DEFAULT NULL,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_number TEXT NOT NULL UNIQUE,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
  status TEXT NOT NULL DEFAULT 'Order Placed' CHECK (
    status IN (
      'Order Placed',
      'Payment Confirmed',
      'Processing',
      'Packed',
      'Shipped',
      'Out for Delivery',
      'Delivered',
      'Payment Failed',
      'Cancelled',
      'Refund Requested',
      'Refunded'
    )
  ),
  payment_status TEXT NOT NULL DEFAULT 'pending' CHECK (
    payment_status IN ('pending', 'paid', 'failed', 'refund_requested', 'refunded')
  ),
  subtotal_inr INTEGER NOT NULL CHECK (subtotal_inr >= 0),
  discount_inr INTEGER NOT NULL DEFAULT 0 CHECK (discount_inr >= 0 AND discount_inr <= subtotal_inr),
  shipping_inr INTEGER NOT NULL DEFAULT 0 CHECK (shipping_inr >= 0),
  total_inr INTEGER NOT NULL CHECK (total_inr >= 0 AND total_inr = subtotal_inr - discount_inr + shipping_inr),
  coupon_code TEXT DEFAULT NULL,
  shipping_address JSONB NOT NULL,
  courier_company TEXT DEFAULT '',
  tracking_id TEXT DEFAULT '',
  shipping_notes TEXT DEFAULT '',
  razorpay_order_id TEXT UNIQUE,
  idempotency_key TEXT UNIQUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_orders_user ON public.orders(user_id);
CREATE INDEX IF NOT EXISTS idx_orders_status ON public.orders(status);
CREATE INDEX IF NOT EXISTS idx_orders_created ON public.orders(created_at DESC);

-- Full product snapshot preserved inside order_items regardless of later catalog edits/deletions
CREATE TABLE IF NOT EXISTS public.order_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  product_id UUID REFERENCES public.products(id) ON DELETE SET NULL,
  product_name TEXT NOT NULL,
  product_brand TEXT NOT NULL DEFAULT 'Hot Wheels',
  product_sku TEXT NOT NULL,
  product_scale TEXT NOT NULL DEFAULT '1:64',
  product_condition TEXT NOT NULL DEFAULT 'Mint / Factory Sealed Card',
  product_image TEXT DEFAULT '',
  product_mrp_inr INTEGER NOT NULL DEFAULT 0 CHECK (product_mrp_inr >= 0),
  discount_percent INTEGER NOT NULL DEFAULT 0 CHECK (discount_percent >= 0 AND discount_percent <= 90),
  unit_price_inr INTEGER NOT NULL CHECK (unit_price_inr >= 0),
  quantity INTEGER NOT NULL CHECK (quantity > 0),
  line_total_inr INTEGER NOT NULL CHECK (line_total_inr >= 0 AND line_total_inr = unit_price_inr * quantity)
);

CREATE INDEX IF NOT EXISTS idx_order_items_order ON public.order_items(order_id);

-- Transactional inventory reservation with expiry
CREATE TABLE IF NOT EXISTS public.inventory_reservations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  quantity INTEGER NOT NULL CHECK (quantity > 0),
  status TEXT NOT NULL DEFAULT 'reserved' CHECK (status IN ('reserved', 'committed', 'released')),
  expires_at TIMESTAMPTZ NOT NULL DEFAULT (NOW() + INTERVAL '15 minutes'),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(order_id, product_id)
);

CREATE INDEX IF NOT EXISTS idx_reservations_status_exp ON public.inventory_reservations(status, expires_at);

CREATE TABLE IF NOT EXISTS public.payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  razorpay_order_id TEXT NOT NULL UNIQUE,
  razorpay_payment_id TEXT UNIQUE,
  razorpay_signature TEXT DEFAULT '',
  amount_inr INTEGER NOT NULL CHECK (amount_inr >= 0),
  currency TEXT NOT NULL DEFAULT 'INR',
  method TEXT DEFAULT '',
  status TEXT NOT NULL DEFAULT 'created' CHECK (status IN ('created', 'captured', 'failed', 'refunded')),
  refund_id TEXT DEFAULT '',
  refund_amount_inr INTEGER DEFAULT 0 CHECK (refund_amount_inr >= 0),
  raw_payload JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_payments_order ON public.payments(order_id);

CREATE TABLE IF NOT EXISTS public.webhook_events (
  event_id TEXT PRIMARY KEY,
  event_type TEXT NOT NULL,
  payload JSONB NOT NULL DEFAULT '{}'::jsonb,
  processed_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.order_status_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  status TEXT NOT NULL,
  notes TEXT DEFAULT '',
  changed_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_order_history_order ON public.order_status_history(order_id, created_at ASC);

-- ============================================================================
-- 5. REVIEWS, STORE SETTINGS & NEWSLETTER
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  order_id UUID NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
  title TEXT DEFAULT '',
  comment TEXT NOT NULL,
  is_verified_purchase BOOLEAN NOT NULL DEFAULT TRUE,
  is_published BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(product_id, user_id, order_id)
);

CREATE TABLE IF NOT EXISTS public.store_settings (
  id INTEGER PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  store_name TEXT NOT NULL DEFAULT 'Turbo Vault',
  tagline TEXT NOT NULL DEFAULT 'Drive Your Passion',
  logo_url TEXT DEFAULT '',
  support_email TEXT NOT NULL DEFAULT 'support@turbovault.in',
  support_phone TEXT NOT NULL DEFAULT '+91 98765 43210',
  store_address TEXT NOT NULL DEFAULT '14th Road, Bandra West, Mumbai, Maharashtra 400050, India',
  shipping_charge_inr INTEGER NOT NULL DEFAULT 79 CHECK (shipping_charge_inr >= 0),
  free_shipping_threshold_inr INTEGER NOT NULL DEFAULT 1499 CHECK (free_shipping_threshold_inr >= 0),
  policies JSONB NOT NULL DEFAULT '{}'::jsonb,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.newsletter_subscribers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT NOT NULL UNIQUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================================
-- 6. TRANSACTIONAL INVENTORY RESERVATION & COMMIT FUNCTIONS
-- ============================================================================
CREATE OR REPLACE FUNCTION public.release_expired_reservations()
RETURNS INTEGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  released_count INTEGER := 0;
  rec RECORD;
BEGIN
  FOR rec IN
    SELECT id, product_id, quantity
    FROM public.inventory_reservations
    WHERE status = 'reserved' AND expires_at < NOW()
    FOR UPDATE SKIP LOCKED
  LOOP
    UPDATE public.products
    SET reserved_qty = GREATEST(0, reserved_qty - rec.quantity),
        updated_at = NOW()
    WHERE id = rec.product_id;

    UPDATE public.inventory_reservations
    SET status = 'released'
    WHERE id = rec.id;

    released_count := released_count + 1;
  END LOOP;
  RETURN released_count;
END;
$$;

CREATE OR REPLACE FUNCTION public.reserve_order_inventory(
  p_order_id UUID,
  p_product_id UUID,
  p_qty INTEGER
)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  avail INTEGER;
BEGIN
  PERFORM public.release_expired_reservations();

  SELECT (stock_qty - reserved_qty) INTO avail
  FROM public.products
  WHERE id = p_product_id AND is_active = TRUE
  FOR UPDATE;

  IF avail IS NULL OR avail < p_qty THEN
    RETURN FALSE;
  END IF;

  UPDATE public.products
  SET reserved_qty = reserved_qty + p_qty,
      updated_at = NOW()
  WHERE id = p_product_id;

  INSERT INTO public.inventory_reservations (order_id, product_id, quantity, status, expires_at)
  VALUES (p_order_id, p_product_id, p_qty, 'reserved', NOW() + INTERVAL '15 minutes')
  ON CONFLICT (order_id, product_id) DO NOTHING;

  RETURN TRUE;
END;
$$;

CREATE OR REPLACE FUNCTION public.commit_order_inventory(p_order_id UUID)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  rec RECORD;
  avail INTEGER;
BEGIN
  FOR rec IN
    SELECT id, product_id, quantity, status
    FROM public.inventory_reservations
    WHERE order_id = p_order_id
    FOR UPDATE
  LOOP
    IF rec.status = 'committed' THEN
      CONTINUE;
    ELSIF rec.status = 'reserved' THEN
      UPDATE public.products
      SET stock_qty = stock_qty - rec.quantity,
          reserved_qty = GREATEST(0, reserved_qty - rec.quantity),
          updated_at = NOW()
      WHERE id = rec.product_id AND stock_qty >= rec.quantity;

      IF NOT FOUND THEN
        RETURN FALSE;
      END IF;
    ELSE
      SELECT (stock_qty - reserved_qty) INTO avail
      FROM public.products WHERE id = rec.product_id FOR UPDATE;
      IF avail IS NULL OR avail < rec.quantity THEN
        RETURN FALSE;
      END IF;
      UPDATE public.products
      SET stock_qty = stock_qty - rec.quantity,
          updated_at = NOW()
      WHERE id = rec.product_id;
    END IF;

    UPDATE public.inventory_reservations
    SET status = 'committed'
    WHERE id = rec.id;
  END LOOP;

  RETURN TRUE;
END;
$$;

CREATE OR REPLACE FUNCTION public.decrement_product_stock(p_product_id UUID, p_qty INTEGER)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  updated_rows INTEGER;
BEGIN
  UPDATE public.products
  SET stock_qty = stock_qty - p_qty,
      updated_at = NOW()
  WHERE id = p_product_id
    AND is_active = TRUE
    AND (stock_qty - reserved_qty) >= p_qty;
  GET DIAGNOSTICS updated_rows = ROW_COUNT;
  RETURN updated_rows = 1;
END;
$$;

-- ============================================================================
-- 7. ROW LEVEL SECURITY (RLS) POLICIES & CUSTOMER ISOLATION
-- ============================================================================
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles FORCE ROW LEVEL SECURITY;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.addresses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.addresses FORCE ROW LEVEL SECURITY;
ALTER TABLE public.carts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.carts FORCE ROW LEVEL SECURITY;
ALTER TABLE public.cart_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cart_items FORCE ROW LEVEL SECURITY;
ALTER TABLE public.wishlists ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.wishlists FORCE ROW LEVEL SECURITY;
ALTER TABLE public.wishlist_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.wishlist_items FORCE ROW LEVEL SECURITY;
ALTER TABLE public.coupons ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders FORCE ROW LEVEL SECURITY;
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_items FORCE ROW LEVEL SECURITY;
ALTER TABLE public.inventory_reservations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payments FORCE ROW LEVEL SECURITY;
ALTER TABLE public.webhook_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_status_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_status_history FORCE ROW LEVEL SECURITY;
ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.store_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.newsletter_subscribers ENABLE ROW LEVEL SECURITY;

-- Profiles (strictly own row or single admin)
CREATE POLICY "Users view own profile or admin views all" ON public.profiles
  FOR SELECT USING (auth.uid() = id OR public.is_admin());
CREATE POLICY "Users update own profile" ON public.profiles
  FOR UPDATE USING (auth.uid() = id) WITH CHECK (auth.uid() = id);

-- Categories & Products (public read active, admin full)
CREATE POLICY "Public read active categories" ON public.categories
  FOR SELECT USING (is_active = TRUE OR public.is_admin());
CREATE POLICY "Admin manage categories" ON public.categories
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

CREATE POLICY "Public read active products" ON public.products
  FOR SELECT USING (is_active = TRUE OR public.is_admin());
CREATE POLICY "Admin manage products" ON public.products
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

CREATE POLICY "Public read product images" ON public.product_images
  FOR SELECT USING (TRUE);
CREATE POLICY "Admin manage product images" ON public.product_images
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

-- Addresses (strict customer isolation)
CREATE POLICY "Users manage own addresses" ON public.addresses
  FOR ALL USING (auth.uid() = user_id OR public.is_admin())
  WITH CHECK (auth.uid() = user_id OR public.is_admin());

-- Carts & Wishlists (strict customer isolation)
CREATE POLICY "Users manage own cart" ON public.carts
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users manage own cart items" ON public.cart_items
  FOR ALL USING (
    EXISTS (SELECT 1 FROM public.carts c WHERE c.id = cart_id AND c.user_id = auth.uid())
  )
  WITH CHECK (
    EXISTS (SELECT 1 FROM public.carts c WHERE c.id = cart_id AND c.user_id = auth.uid())
  );

CREATE POLICY "Users manage own wishlist" ON public.wishlists
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users manage own wishlist items" ON public.wishlist_items
  FOR ALL USING (
    EXISTS (SELECT 1 FROM public.wishlists w WHERE w.id = wishlist_id AND w.user_id = auth.uid())
  )
  WITH CHECK (
    EXISTS (SELECT 1 FROM public.wishlists w WHERE w.id = wishlist_id AND w.user_id = auth.uid())
  );

-- Coupons (admin only)
CREATE POLICY "Admin manage coupons" ON public.coupons
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

-- Orders, Order Items, Payments & History (strict customer isolation; writes via server/admin)
CREATE POLICY "Users view own orders or admin views all" ON public.orders
  FOR SELECT USING (auth.uid() = user_id OR public.is_admin());
CREATE POLICY "Admin update orders" ON public.orders
  FOR UPDATE USING (public.is_admin()) WITH CHECK (public.is_admin());

CREATE POLICY "Users view own order items" ON public.order_items
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM public.orders o WHERE o.id = order_id AND (o.user_id = auth.uid() OR public.is_admin()))
  );

CREATE POLICY "Admin read inventory reservations" ON public.inventory_reservations
  FOR SELECT USING (public.is_admin());

CREATE POLICY "Users view own payments" ON public.payments
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM public.orders o WHERE o.id = order_id AND (o.user_id = auth.uid() OR public.is_admin()))
  );

CREATE POLICY "Admin read webhook events" ON public.webhook_events
  FOR SELECT USING (public.is_admin());

CREATE POLICY "Users view own order history" ON public.order_status_history
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM public.orders o WHERE o.id = order_id AND (o.user_id = auth.uid() OR public.is_admin()))
  );
CREATE POLICY "Admin insert order history" ON public.order_status_history
  FOR INSERT WITH CHECK (public.is_admin());

-- Reviews
CREATE POLICY "Public read published reviews" ON public.reviews
  FOR SELECT USING (is_published = TRUE OR auth.uid() = user_id OR public.is_admin());
CREATE POLICY "Verified buyers create review" ON public.reviews
  FOR INSERT WITH CHECK (
    auth.uid() = user_id
    AND EXISTS (
      SELECT 1 FROM public.orders o
      JOIN public.order_items oi ON oi.order_id = o.id
      WHERE o.id = order_id
        AND o.user_id = auth.uid()
        AND o.status = 'Delivered'
        AND oi.product_id = product_id
    )
  );
CREATE POLICY "Admin manage reviews" ON public.reviews
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

-- Store Settings & Newsletter
CREATE POLICY "Public read store settings" ON public.store_settings
  FOR SELECT USING (TRUE);
CREATE POLICY "Admin update store settings" ON public.store_settings
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

CREATE POLICY "Public subscribe newsletter" ON public.newsletter_subscribers
  FOR INSERT WITH CHECK (TRUE);
CREATE POLICY "Admin read newsletter" ON public.newsletter_subscribers
  FOR SELECT USING (public.is_admin());

-- ============================================================================
-- 8. STORAGE BUCKET FOR PRODUCT IMAGES
-- ============================================================================
INSERT INTO storage.buckets (id, name, public)
VALUES ('product-images', 'product-images', TRUE)
ON CONFLICT (id) DO NOTHING;

CREATE POLICY "Public read product-images" ON storage.objects
  FOR SELECT USING (bucket_id = 'product-images');

CREATE POLICY "Admin upload product-images" ON storage.objects
  FOR INSERT WITH CHECK (bucket_id = 'product-images' AND public.is_admin());

CREATE POLICY "Admin update product-images" ON storage.objects
  FOR UPDATE USING (bucket_id = 'product-images' AND public.is_admin());

CREATE POLICY "Admin delete product-images" ON storage.objects
  FOR DELETE USING (bucket_id = 'product-images' AND public.is_admin());

-- ============================================================================
-- 9. SEED DEFAULT SETTINGS, CATEGORIES & WELCOME COUPON
-- ============================================================================
INSERT INTO public.store_settings (id, store_name, tagline, shipping_charge_inr, free_shipping_threshold_inr)
VALUES (1, 'Turbo Vault', 'Drive Your Passion', 79, 1499)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.categories (name, slug, description, image_url, display_order) VALUES
  ('Hot Wheels', 'hot-wheels', 'Iconic 1:64 mainline, Car Culture & muscle die-cast legends.', '/images/categories/hot-wheels.jpg', 1),
  ('Majorette', 'majorette', 'Precision European die-cast with opening parts & suspension.', '/images/categories/majorette.jpg', 2),
  ('Premium Collection', 'premium-collection', 'Metal/Metal chassis & Real Riders rubber tire collectibles.', '/images/categories/premium-collection.jpg', 3),
  ('Limited Edition', 'limited-edition', 'Rare chase castings, RLC drops & collector vault exclusives.', '/images/categories/limited-edition.jpg', 4)
ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.coupons (code, description, discount_type, discount_value, min_order_inr, max_discount_inr, is_active)
VALUES ('TURBO10', '10% off on orders above ₹999', 'percent', 10, 999, 300, TRUE)
ON CONFLICT (code) DO NOTHING;

-- ============================================================================
-- 10. SCHEMA & TABLE GRANTS FOR SUPABASE API ROLES (anon, authenticated, service_role)
-- ============================================================================
GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;
GRANT ALL ON ALL TABLES IN SCHEMA public TO service_role;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO service_role;
GRANT EXECUTE ON ALL FUNCTIONS IN SCHEMA public TO service_role;

GRANT SELECT ON public.categories, public.products, public.product_images, public.reviews, public.store_settings TO anon, authenticated;
GRANT INSERT ON public.newsletter_subscribers TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.profiles, public.addresses, public.carts, public.cart_items, public.wishlists, public.wishlist_items, public.orders, public.order_items, public.payments, public.order_status_history, public.reviews, public.newsletter_subscribers TO authenticated;
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.is_admin() TO anon, authenticated, service_role;
