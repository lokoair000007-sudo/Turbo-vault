import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { getHeroSlides } from "@/lib/catalog-service";
import {
  AdminAppearanceClient,
  type CategoryWithCount,
} from "@/components/admin/AdminAppearanceClient";

export const dynamic = "force-dynamic";

export default async function AdminAppearancePage() {
  const admin = createAdminSupabaseClient();

  const [slides, { data: categories }, { data: products }] = await Promise.all([
    getHeroSlides({ activeOnly: false }),
    admin.from("categories").select("*").order("display_order", { ascending: true }),
    admin.from("products").select("category_id"),
  ]);

  const countMap = new Map<string, number>();
  for (const p of products || []) {
    if (p.category_id) {
      countMap.set(p.category_id, (countMap.get(p.category_id) || 0) + 1);
    }
  }

  const enrichedCategories: CategoryWithCount[] = (categories || []).map((c) => ({
    ...c,
    product_count: countMap.get(c.id) || 0,
  }));

  return (
    <AdminAppearanceClient
      initialSlides={slides}
      initialCategories={enrichedCategories}
    />
  );
}
