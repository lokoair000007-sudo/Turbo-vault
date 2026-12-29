import { CatalogBrowser } from "@/components/shop/CatalogBrowser";
import { getCategories, getProducts } from "@/lib/catalog-service";

export const dynamic = "force-dynamic";

export default async function OffersPage() {
  const [products, categories] = await Promise.all([
    getProducts({ offersOnly: true, sort: "newest" }),
    getCategories(),
  ]);

  return (
    <CatalogBrowser
      title="Special Offers"
      subtitle="Limited-time collector markdowns on select Hot Wheels and Majorette castings."
      products={products}
      categories={categories}
    />
  );
}
