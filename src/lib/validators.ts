import { z } from "zod";

export const addressSchema = z.object({
  label: z.string().trim().max(40).optional().default("Home"),
  full_name: z.string().trim().min(2, "Full name is required").max(100),
  phone: z
    .string()
    .trim()
    .regex(/^[+]?[0-9\s-]{10,15}$/, "Enter a valid phone number"),
  email: z.string().trim().email("Enter a valid email"),
  line1: z.string().trim().min(4, "Address line 1 is required").max(200),
  line2: z.string().trim().max(200).optional().default(""),
  city: z.string().trim().min(2, "City is required").max(80),
  state: z.string().trim().min(2, "State is required").max(80),
  pin_code: z
    .string()
    .trim()
    .regex(/^[1-9][0-9]{5}$/, "Enter a valid 6-digit Indian PIN code"),
  country: z.string().trim().min(2).max(60).default("India"),
  is_default: z.boolean().optional().default(false),
});

export const checkoutItemSchema = z.object({
  productId: z.string().min(1),
  quantity: z.number().int().min(1).max(20),
});

export const createOrderSchema = z.object({
  items: z.array(checkoutItemSchema).min(1, "Cart cannot be empty"),
  shippingAddress: addressSchema,
  couponCode: z.string().trim().max(40).optional().nullable(),
  saveAddress: z.boolean().optional().default(false),
});

export const verifyPaymentSchema = z.object({
  orderId: z.string().uuid(),
  razorpay_order_id: z.string().min(1),
  razorpay_payment_id: z.string().min(1),
  razorpay_signature: z.string().min(1),
});

export const productInputSchema = z.object({
  name: z.string().trim().min(2).max(160),
  slug: z.string().trim().min(2).max(180).optional(),
  category_id: z.string().uuid().nullable().optional(),
  brand: z.enum(["Hot Wheels", "Majorette", "Other"]),
  sku: z.string().trim().min(2).max(60),
  description: z.string().trim().min(10).max(4000),
  condition: z.string().trim().min(2).max(120).default("Mint / Factory Sealed Card"),
  scale: z.string().trim().min(2).max(20).default("1:64"),
  series: z.string().trim().max(120).optional().default(""),
  year: z.coerce.number().int().min(1968).max(2030).optional().default(2025),
  price_inr: z.coerce.number().int().min(1).max(500000),
  discount_percent: z.coerce.number().int().min(0).max(90).default(0),
  stock_qty: z.coerce.number().int().min(0).max(10000),
  is_featured: z.boolean().default(false),
  is_new_arrival: z.boolean().default(false),
  is_best_seller: z.boolean().default(false),
  is_active: z.boolean().default(true),
  images: z
    .array(
      z.object({
        url: z.string().min(1),
        alt_text: z.string().optional().default(""),
        is_primary: z.boolean().optional().default(false),
      })
    )
    .min(1, "At least one product image is required"),
});

export const orderStatusUpdateSchema = z.object({
  status: z.enum([
    "Order Placed",
    "Payment Confirmed",
    "Processing",
    "Packed",
    "Shipped",
    "Out for Delivery",
    "Delivered",
    "Payment Failed",
    "Cancelled",
    "Refund Requested",
    "Refunded",
  ]),
  courier_company: z.string().trim().max(100).optional(),
  tracking_id: z.string().trim().max(120).optional(),
  shipping_notes: z.string().trim().max(500).optional(),
  notes: z.string().trim().max(500).optional(),
  payment_status: z.enum(["pending", "paid", "failed", "refund_requested", "refunded"]).optional(),
});

export const reviewInputSchema = z.object({
  product_id: z.string().min(1),
  order_id: z.string().uuid(),
  rating: z.coerce.number().int().min(1).max(5),
  title: z.string().trim().max(120).optional().default(""),
  comment: z.string().trim().min(5, "Please write at least 5 characters").max(1000),
});

export const newsletterSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address"),
});
