import { notFound } from "next/navigation";
import { ProductDetailClient } from "@/components/shop/ProductDetailClient";
import {
  getProductBySlug,
  getProducts,
  getPublishedReviews,
} from "@/lib/catalog-service";

export const dynamic = "force-dynamic";

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) {
    notFound();
  }

  const [allSameBrand, reviews] = await Promise.all([
    getProducts({ brand: product.brand, limit: 6 }),
    getPublishedReviews(product.id, 8),
  ]);

  const related = allSameBrand.filter((p) => p.id !== product.id).slice(0, 4);

  return (
    <ProductDetailClient product={product} related={related} reviews={reviews} />
  );
}
