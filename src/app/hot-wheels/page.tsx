import { CatalogBrowser } from "@/components/shop/CatalogBrowser";
import { getCategories, getProducts } from "@/lib/catalog-service";

export const dynamic = "force-dynamic";

export default async function HotWheelsPage() {
  const [products, categories] = await Promise.all([
    getProducts({ brand: "Hot Wheels", sort: "newest" }),
    getCategories(),
  ]);

  return (
    <CatalogBrowser
      title="Hot Wheels Collection"
      subtitle="From Muscle Mania & J-Imports to Car Culture Metal/Metal Real Riders."
      products={products}
      categories={categories}
      lockBrand="Hot Wheels"
      accentTheme="hotwheels"
    />
  );
}
