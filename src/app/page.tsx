import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { HeroCarousel } from "@/components/home/HeroCarousel";
import { TrustBar } from "@/components/home/TrustBar";
import { CategoryGrid } from "@/components/home/CategoryGrid";
import { FeaturedTabsSection } from "@/components/home/FeaturedTabsSection";
import { PromoBanners } from "@/components/home/PromoBanners";
import { CommunityAndTrustSection } from "@/components/home/CommunityAndTrustSection";
import { ProductCard } from "@/components/shop/ProductCard";
import {
  getCategories,
  getHeroSlides,
  getProducts,
  getPublishedReviews,
} from "@/lib/catalog-service";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [categories, heroSlides, allProducts, reviews] = await Promise.all([
    getCategories(),
    getHeroSlides({ activeOnly: true }),
    getProducts({ sort: "newest" }),
    getPublishedReviews(undefined, 4),
  ]);

  const newArrivals = allProducts.filter((p) => p.is_new_arrival).slice(0, 5);
  const bestSellers = allProducts.filter((p) => p.is_best_seller).slice(0, 5);

  return (
    <div className="bg-[#09090B]">
      {/* Section 1: Hero Showroom */}
      <HeroCarousel slides={heroSlides} />

      {/* Section 2: Trust & Service Bar */}
      <TrustBar />

      {/* Section 3: Shop by Category */}
      <CategoryGrid categories={categories} />

      {/* Section 4: Featured Collectibles with Interactive Tabs */}
      <FeaturedTabsSection products={allProducts} />

      {/* Section 5: Collector's Corner & Special Offers */}
      <PromoBanners />

      {/* Section 6: New Arrivals */}
      {newArrivals.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <div className="mb-6 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <span className="racing-slash" />
              <h2 className="font-display text-2xl font-extrabold italic uppercase tracking-wide text-white sm:text-3xl">
                New Arrivals
              </h2>
            </div>
            <Link
              href="/new-arrivals"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#A1A1AA] hover:text-white"
            >
              View All Drops
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
            {newArrivals.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>
      )}

      {/* Section 7: Best Sellers */}
      {bestSellers.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 py-8 pb-12 sm:px-6 lg:px-8">
          <div className="mb-6 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <span className="racing-slash" />
              <h2 className="font-display text-2xl font-extrabold italic uppercase tracking-wide text-white sm:text-3xl">
                Collector Favorites
              </h2>
            </div>
            <Link
              href="/shop?sort=popularity"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#A1A1AA] hover:text-white"
            >
              View Popular
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
            {bestSellers.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>
      )}

      {/* Section 8 & 9: Verified Reviews, Trust Grid & Newsletter */}
      <CommunityAndTrustSection reviews={reviews} />
    </div>
  );
}
