import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { AdminProductsClient } from "@/components/admin/AdminProductsClient";
import type { Category, Product } from "@/types/database";

export const dynamic = "force-dynamic";

export default async function AdminProductsPage() {
  const admin = createAdminSupabaseClient();

  const [{ data: productsData }, { data: categoriesData }] = await Promise.all([
    admin
      .from("products")
      .select("*, categories(*), product_images(*)")
      .order("created_at", { ascending: false }),
    admin
      .from("categories")
      .select("*")
      .order("display_order", { ascending: true }),
  ]);

  const products = (productsData || []).map((row) => ({
    ...row,
    category: row.categories || null,
    images: row.product_images || [],
  })) as Product[];

  return (
    <AdminProductsClient
      initialProducts={products}
      categories={(categoriesData || []) as Category[]}
    />
  );
}
