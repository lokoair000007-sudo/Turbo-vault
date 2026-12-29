import { CatalogBrowser } from "@/components/shop/CatalogBrowser";
import { getCategories, getProducts } from "@/lib/catalog-service";

export const dynamic = "force-dynamic";

export default async function ShopPage({
  searchParams,
}: {
  searchParams: Promise<{
    search?: string;
    brand?: string;
    category?: string;
    sort?: string;
  }>;
}) {
  const params = await searchParams;
  const [products, categories] = await Promise.all([
    getProducts({ sort: "newest" }),
    getCategories(),
  ]);

  return (
    <CatalogBrowser
      title="The Die-Cast Showroom"
      subtitle="Explore authentic 1:64 Hot Wheels & Majorette collectibles ready for dispatch across India."
      products={products}
      categories={categories}
      initialSearch={params.search || ""}
      initialBrand={params.brand || "all"}
      initialCategory={params.category || "all"}
      initialSort={params.sort || "newest"}
    />
  );
}
