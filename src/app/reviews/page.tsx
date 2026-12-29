import { getPublishedReviews } from "@/lib/catalog-service";
import {
  createServerSupabaseClient,
  isSupabaseServerConfigured,
} from "@/lib/supabase/server";
import {
  ReviewsPageClient,
  type EligibleReviewItem,
} from "@/components/reviews/ReviewsPageClient";

export const dynamic = "force-dynamic";

export default async function ReviewsPage() {
  const reviews = await getPublishedReviews(undefined, 60);
  const eligibleItems: EligibleReviewItem[] = [];
  let isSignedIn = false;

  if (isSupabaseServerConfigured()) {
    const supabase = await createServerSupabaseClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (user) {
      isSignedIn = true;
      const { data: deliveredOrders } = await supabase
        .from("orders")
        .select("id, order_number, order_items(product_id, product_name)")
        .eq("user_id", user.id)
        .eq("status", "Delivered")
        .order("created_at", { ascending: false });

      for (const ord of deliveredOrders || []) {
        const items = Array.isArray(ord.order_items) ? ord.order_items : [];
        for (const item of items) {
          if (item.product_id) {
            eligibleItems.push({
              orderId: String(ord.id),
              orderNumber: String(ord.order_number),
              productId: String(item.product_id),
              productName: String(item.product_name),
            });
          }
        }
      }
    }
  }

  return (
    <ReviewsPageClient
      reviews={reviews}
      eligibleItems={eligibleItems}
      isSignedIn={isSignedIn}
    />
  );
}
