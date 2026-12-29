export type UserRole = "customer" | "admin";

export type OrderStatus =
  | "Order Placed"
  | "Payment Confirmed"
  | "Processing"
  | "Packed"
  | "Shipped"
  | "Out for Delivery"
  | "Delivered"
  | "Payment Failed"
  | "Cancelled"
  | "Refund Requested"
  | "Refunded";

export type PaymentStatus =
  | "pending"
  | "paid"
  | "failed"
  | "refund_requested"
  | "refunded";

export interface Profile {
  id: string;
  full_name: string;
  email: string;
  phone: string | null;
  avatar_url: string | null;
  role: UserRole;
  created_at: string;
  updated_at: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  image_url: string;
  display_order: number;
  is_active: boolean;
}

export interface ProductImage {
  id: string;
  product_id: string;
  url: string;
  alt_text: string;
  sort_order: number;
  is_primary: boolean;
}

export interface Product {
  id: string;
  category_id: string | null;
  category?: Category | null;
  name: string;
  slug: string;
  brand: "Hot Wheels" | "Majorette" | "Other";
  sku: string;
  description: string;
  condition: string;
  scale: string;
  series: string | null;
  year: number | null;
  price_inr: number;
  discount_percent: number;
  stock_qty: number;
  is_featured: boolean;
  is_new_arrival: boolean;
  is_best_seller: boolean;
  is_active: boolean;
  created_at: string;
  updated_at?: string;
  images: ProductImage[];
}

export interface Address {
  id: string;
  user_id: string;
  label: string;
  full_name: string;
  phone: string;
  email: string;
  line1: string;
  line2: string | null;
  city: string;
  state: string;
  pin_code: string;
  country: string;
  is_default: boolean;
}

export interface ShippingAddressSnapshot {
  full_name: string;
  phone: string;
  email: string;
  line1: string;
  line2?: string;
  city: string;
  state: string;
  pin_code: string;
  country: string;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface OrderItem {
  id: string;
  order_id: string;
  product_id: string | null;
  product_name: string;
  product_sku: string;
  product_image: string;
  unit_price_inr: number;
  quantity: number;
  line_total_inr: number;
}

export interface OrderStatusHistoryEntry {
  id: string;
  order_id: string;
  status: OrderStatus;
  notes: string;
  changed_by: string | null;
  created_at: string;
}

export interface PaymentRecord {
  id: string;
  order_id: string;
  razorpay_order_id: string;
  razorpay_payment_id: string | null;
  amount_inr: number;
  currency: string;
  method: string;
  status: "created" | "captured" | "failed" | "refunded";
  refund_id: string | null;
  refund_amount_inr: number;
  created_at: string;
}

export interface Order {
  id: string;
  order_number: string;
  user_id: string;
  status: OrderStatus;
  payment_status: PaymentStatus;
  subtotal_inr: number;
  discount_inr: number;
  shipping_inr: number;
  total_inr: number;
  coupon_code: string | null;
  shipping_address: ShippingAddressSnapshot;
  courier_company: string | null;
  tracking_id: string | null;
  shipping_notes: string | null;
  razorpay_order_id: string | null;
  created_at: string;
  updated_at: string;
  items?: OrderItem[];
  history?: OrderStatusHistoryEntry[];
  payments?: PaymentRecord[];
  customer?: Pick<Profile, "id" | "full_name" | "email" | "phone">;
}

export interface Review {
  id: string;
  product_id: string;
  user_id: string;
  order_id: string;
  rating: number;
  title: string;
  comment: string;
  is_verified_purchase: boolean;
  is_published: boolean;
  created_at: string;
  author_name?: string;
  product_name?: string;
}

export interface Coupon {
  id: string;
  code: string;
  description: string;
  discount_type: "percent" | "flat";
  discount_value: number;
  min_order_inr: number;
  max_discount_inr: number | null;
  usage_limit: number | null;
  used_count: number;
  expires_at: string | null;
  is_active: boolean;
}

export interface StoreSettings {
  id: number;
  store_name: string;
  tagline: string;
  logo_url: string;
  support_email: string;
  support_phone: string;
  store_address: string;
  shipping_charge_inr: number;
  free_shipping_threshold_inr: number;
  policies: Record<string, string>;
}

export interface HeroSlide {
  id: string;
  image: string;
  line1: string;
  line2: string;
  subtitle: string;
  description: string;
  ctaLabel: string;
  ctaHref: string;
  is_active?: boolean;
  sort_order?: number;
}
