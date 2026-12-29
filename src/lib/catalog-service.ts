import {
  DEFAULT_HERO_SLIDES,
  DEFAULT_STORE_SETTINGS,
  SAMPLE_CATEGORIES,
} from "@/data/sample-catalog";
import { getDiscountedPriceInr } from "@/lib/pricing";
import {
  createServerSupabaseClient,
  isSupabaseServerConfigured,
} from "@/lib/supabase/server";
import type { Category, HeroSlide, Product, Review, StoreSettings } from "@/types/database";

export interface ProductQueryOptions {
  search?: string;
  brand?: string;
  categorySlug?: string;
  minPrice?: number;
  maxPrice?: number;
  inStockOnly?: boolean;
  featuredOnly?: boolean;
  newArrivalsOnly?: boolean;
  bestSellersOnly?: boolean;
  offersOnly?: boolean;
  sort?: "newest" | "price_asc" | "price_desc" | "popularity";
  limit?: number;
}

function mapProductRow(row: Record<string, unknown>): Product {
  const images = Array.isArray(row.product_images)
    ? [...(row.product_images as Product["images"])].sort((a, b) => a.sort_order - b.sort_order)
    : [];
  const category = (row.categories as Category | null) ?? null;

  return {
    id: String(row.id),
    category_id: row.category_id ? String(row.category_id) : null,
    category,
    name: String(row.name),
    slug: String(row.slug),
    brand: (row.brand as Product["brand"]) || "Hot Wheels",
    sku: String(row.sku),
    description: String(row.description || ""),
    condition: String(row.condition || "Mint / Factory Sealed Card"),
    scale: String(row.scale || "1:64"),
    series: row.series ? String(row.series) : null,
    year: row.year ? Number(row.year) : null,
    price_inr: Number(row.price_inr),
    discount_percent: Number(row.discount_percent || 0),
    stock_qty: Number(row.stock_qty || 0),
    is_featured: Boolean(row.is_featured),
    is_new_arrival: Boolean(row.is_new_arrival),
    is_best_seller: Boolean(row.is_best_seller),
    is_active: Boolean(row.is_active),
    created_at: String(row.created_at),
    updated_at: row.updated_at ? String(row.updated_at) : undefined,
    images,
  };
}

export async function getStoreSettings(): Promise<StoreSettings> {
  if (!isSupabaseServerConfigured()) {
    return DEFAULT_STORE_SETTINGS;
  }
  try {
    const supabase = await createServerSupabaseClient();
    const { data, error } = await supabase
      .from("store_settings")
      .select("*")
      .eq("id", 1)
      .single();

    if (error || !data) return DEFAULT_STORE_SETTINGS;
    return {
      ...DEFAULT_STORE_SETTINGS,
      ...data,
      policies: {
        ...DEFAULT_STORE_SETTINGS.policies,
        ...(data.policies as Record<string, string> | null),
      },
    };
  } catch {
    return DEFAULT_STORE_SETTINGS;
  }
}

export async function getHeroSlides(options: { activeOnly?: boolean } = {}): Promise<HeroSlide[]> {
  try {
    const settings = await getStoreSettings();
    const raw = settings.policies?.hero_slides;
    let slides: HeroSlide[] = DEFAULT_HERO_SLIDES;
    if (raw) {
      const parsed = JSON.parse(raw) as HeroSlide[];
      if (Array.isArray(parsed)) {
        slides = parsed
          .filter((s) => s && typeof s.image === "string" && s.image.trim().length > 0)
          .map((s, idx) => ({
            ...s,
            is_active: s.is_active !== false,
            sort_order: typeof s.sort_order === "number" ? s.sort_order : idx,
          }))
          .sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0));
      }
    }
    return options.activeOnly
      ? slides.filter((s) => s.is_active !== false)
      : slides;
  } catch {
    return options.activeOnly
      ? DEFAULT_HERO_SLIDES.filter((s) => s.is_active !== false)
      : DEFAULT_HERO_SLIDES;
  }
}

export async function getCategories(): Promise<Category[]> {
  if (!isSupabaseServerConfigured()) {
    return SAMPLE_CATEGORIES;
  }
  try {
    const supabase = await createServerSupabaseClient();
    const { data, error } = await supabase
      .from("categories")
      .select("*")
      .eq("is_active", true)
      .order("display_order", { ascending: true });

    if (error || !data || data.length === 0) return SAMPLE_CATEGORIES;
    return data as Category[];
  } catch {
    return SAMPLE_CATEGORIES;
  }
}

export async function getProducts(options: ProductQueryOptions = {}): Promise<Product[]> {
  if (!isSupabaseServerConfigured()) {
    return [];
  }

  try {
    const supabase = await createServerSupabaseClient();
    let query = supabase
      .from("products")
      .select("*, categories(*), product_images(*)")
      .eq("is_active", true);

    if (options.brand && options.brand !== "all") {
      query = query.eq("brand", options.brand);
    }
    if (options.inStockOnly) {
      query = query.gt("stock_qty", 0);
    }
    if (options.featuredOnly) {
      query = query.eq("is_featured", true);
    }
    if (options.newArrivalsOnly) {
      query = query.eq("is_new_arrival", true);
    }
    if (options.bestSellersOnly) {
      query = query.eq("is_best_seller", true);
    }
    if (options.offersOnly) {
      query = query.gt("discount_percent", 0);
    }
    if (options.search) {
      query = query.or(
        `name.ilike.%${options.search}%,brand.ilike.%${options.search}%,sku.ilike.%${options.search}%`
      );
    }

    const { data, error } = await query.order("created_at", { ascending: false });
    if (error || !data) {
      return [];
    }

    let mapped = data.map((row) => mapProductRow(row as Record<string, unknown>));

    if (options.categorySlug && options.categorySlug !== "all") {
      mapped = mapped.filter((p) => p.category?.slug === options.categorySlug);
    }
    if (typeof options.minPrice === "number") {
      mapped = mapped.filter(
        (p) => getDiscountedPriceInr(p.price_inr, p.discount_percent) >= options.minPrice!
      );
    }
    if (typeof options.maxPrice === "number") {
      mapped = mapped.filter(
        (p) => getDiscountedPriceInr(p.price_inr, p.discount_percent) <= options.maxPrice!
      );
    }

    switch (options.sort) {
      case "price_asc":
        mapped.sort(
          (a, b) =>
            getDiscountedPriceInr(a.price_inr, a.discount_percent) -
            getDiscountedPriceInr(b.price_inr, b.discount_percent)
        );
        break;
      case "price_desc":
        mapped.sort(
          (a, b) =>
            getDiscountedPriceInr(b.price_inr, b.discount_percent) -
            getDiscountedPriceInr(a.price_inr, a.discount_percent)
        );
        break;
      case "popularity":
        mapped.sort((a, b) => Number(b.is_best_seller) - Number(a.is_best_seller));
        break;
      default:
        break;
    }

    if (options.limit) {
      mapped = mapped.slice(0, options.limit);
    }

    return mapped;
  } catch {
    return [];
  }
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  if (!isSupabaseServerConfigured()) {
    return null;
  }
  try {
    const supabase = await createServerSupabaseClient();
    const { data, error } = await supabase
      .from("products")
      .select("*, categories(*), product_images(*)")
      .eq("slug", slug)
      .eq("is_active", true)
      .single();

    if (error || !data) {
      return null;
    }
    return mapProductRow(data as Record<string, unknown>);
  } catch {
    return null;
  }
}

/**
 * Returns ONLY genuine published reviews from the database.
 * Never fabricates or seeds fake customer reviews.
 */
export async function getPublishedReviews(productId?: string, limit = 6): Promise<Review[]> {
  if (!isSupabaseServerConfigured()) {
    return [];
  }
  try {
    const supabase = await createServerSupabaseClient();
    let query = supabase
      .from("reviews")
      .select("*, profiles(full_name), products(name)")
      .eq("is_published", true)
      .order("created_at", { ascending: false })
      .limit(limit);

    if (productId) {
      query = query.eq("product_id", productId);
    }

    const { data, error } = await query;
    if (error || !data) return [];

    return data.map((row) => ({
      id: String(row.id),
      product_id: String(row.product_id),
      user_id: String(row.user_id),
      order_id: String(row.order_id),
      rating: Number(row.rating),
      title: String(row.title || ""),
      comment: String(row.comment),
      is_verified_purchase: Boolean(row.is_verified_purchase),
      is_published: Boolean(row.is_published),
      created_at: String(row.created_at),
      author_name: (row.profiles as { full_name?: string } | null)?.full_name || "Verified Collector",
      product_name: (row.products as { name?: string } | null)?.name || undefined,
    }));
  } catch {
    return [];
  }
}
