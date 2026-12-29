import { CatalogBrowser } from "@/components/shop/CatalogBrowser";
import { getCategories, getProducts } from "@/lib/catalog-service";

export const dynamic = "force-dynamic";

export default async function NewArrivalsPage() {
  const [products, categories] = await Promise.all([
    getProducts({ newArrivalsOnly: true, sort: "newest" }),
    getCategories(),
  ]);

  return (
    <CatalogBrowser
      title="New Arrivals"
      subtitle="Freshly unboxed 2024 & 2025 castings straight to our climate-controlled vault."
      products={products}
      categories={categories}
    />
  );
}
