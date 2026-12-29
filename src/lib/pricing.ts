import type { Coupon, Product, StoreSettings } from "@/types/database";

export function getDiscountedPriceInr(priceInr: number, discountPercent: number): number {
  if (!discountPercent || discountPercent <= 0) return priceInr;
  const clamped = Math.min(90, Math.max(0, discountPercent));
  return Math.round(priceInr * (1 - clamped / 100));
}

export function formatInr(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function getPrimaryImage(product: Pick<Product, "images" | "name">): string {
  if (!product.images || product.images.length === 0) {
    return "/images/products/charger-70.jpg";
  }
  const primary = product.images.find((img) => img.is_primary);
  return primary?.url || product.images[0].url;
}

export interface CalculatedOrderTotals {
  subtotalInr: number;
  discountInr: number;
  shippingInr: number;
  totalInr: number;
  freeShippingThresholdInr: number;
}

export function calculateCouponDiscount(subtotalInr: number, coupon: Coupon | null): number {
  if (!coupon || !coupon.is_active) return 0;
  if (coupon.expires_at && new Date(coupon.expires_at).getTime() < Date.now()) return 0;
  if (coupon.usage_limit !== null && coupon.used_count >= coupon.usage_limit) return 0;
  if (subtotalInr < coupon.min_order_inr) return 0;

  let discount = 0;
  if (coupon.discount_type === "percent") {
    discount = Math.round((subtotalInr * coupon.discount_value) / 100);
    if (coupon.max_discount_inr !== null) {
      discount = Math.min(discount, coupon.max_discount_inr);
    }
  } else {
    discount = coupon.discount_value;
  }

  return Math.max(0, Math.min(discount, subtotalInr));
}

export function calculateOrderTotals(
  items: { priceInr: number; discountPercent: number; quantity: number }[],
  settings: Pick<StoreSettings, "shipping_charge_inr" | "free_shipping_threshold_inr">,
  coupon: Coupon | null = null
): CalculatedOrderTotals {
  const subtotalInr = items.reduce((sum, item) => {
    const unit = getDiscountedPriceInr(item.priceInr, item.discountPercent);
    return sum + unit * item.quantity;
  }, 0);

  const discountInr = calculateCouponDiscount(subtotalInr, coupon);
  const afterDiscount = Math.max(0, subtotalInr - discountInr);
  const shippingInr =
    items.length === 0 || afterDiscount >= settings.free_shipping_threshold_inr
      ? 0
      : settings.shipping_charge_inr;

  return {
    subtotalInr,
    discountInr,
    shippingInr,
    totalInr: afterDiscount + shippingInr,
    freeShippingThresholdInr: settings.free_shipping_threshold_inr,
  };
}
