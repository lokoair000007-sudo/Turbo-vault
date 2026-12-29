import { NextResponse } from "next/server";
import {
  createServerSupabaseClient,
  isSupabaseServerConfigured,
} from "@/lib/supabase/server";
import { reviewInputSchema } from "@/lib/validators";

export async function POST(request: Request) {
  if (!isSupabaseServerConfigured()) {
    return NextResponse.json({ error: "Supabase not configured" }, { status: 503 });
  }

  const supabase = await createServerSupabaseClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const parsed = reviewInputSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid review" },
      { status: 400 }
    );
  }

  // RLS enforces that order belongs to user, is 'Delivered', and contains product_id
  const { error } = await supabase.from("reviews").insert({
    product_id: parsed.data.product_id,
    order_id: parsed.data.order_id,
    user_id: user.id,
    rating: parsed.data.rating,
    title: parsed.data.title,
    comment: parsed.data.comment,
    is_verified_purchase: true,
    is_published: true,
  });

  if (error) {
    return NextResponse.json(
      {
        error:
          error.code === "23505"
            ? "You have already reviewed this collectible for this order."
            : "Only delivered verified purchases can be reviewed.",
      },
      { status: 400 }
    );
  }

  return NextResponse.json({ created: true }, { status: 201 });
}
