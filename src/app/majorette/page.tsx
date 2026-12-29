import { CatalogBrowser } from "@/components/shop/CatalogBrowser";
import { getCategories, getProducts } from "@/lib/catalog-service";

export const dynamic = "force-dynamic";

export default async function MajorettePage() {
  const [allProducts, categories] = await Promise.all([
    getProducts({ sort: "newest" }),
    getCategories(),
  ]);

  const products = allProducts.filter(
    (p) => p.brand === "Majorette" || p.brand === "Other"
  );

  return (
    <CatalogBrowser
      title="Majorette & Other Collection"
      subtitle="European die-cast precision with working suspension, opening doors, racing editions, and more."
      products={products}
      categories={categories}
      accentTheme="majorette"
    />
  );
}
