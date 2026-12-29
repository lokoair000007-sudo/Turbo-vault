import { NextResponse } from "next/server";
import {
  createServerSupabaseClient,
  isSupabaseServerConfigured,
} from "@/lib/supabase/server";

export async function PUT(request: Request) {
  if (!isSupabaseServerConfigured()) {
    return NextResponse.json({ synced: false });
  }

  const supabase = await createServerSupabaseClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const items = Array.isArray(body.items) ? body.items : [];

  const { data: existingCart } = await supabase
    .from("carts")
    .select("id")
    .eq("user_id", user.id)
    .single();

  let cartId = existingCart?.id as string | undefined;

  if (!cartId) {
    const { data: created, error } = await supabase
      .from("carts")
      .insert({ user_id: user.id })
      .select("id")
      .single();
    if (error || !created) {
      return NextResponse.json({ error: "Failed to initialize cart" }, { status: 500 });
    }
    cartId = created.id;
  }

  await supabase.from("cart_items").delete().eq("cart_id", cartId);

  const validItems = items.filter(
    (i: { productId?: string; quantity?: number }) =>
      typeof i.productId === "string" &&
      /^[0-9a-f-]{36}$/i.test(i.productId) &&
      Number(i.quantity) > 0
  );

  if (validItems.length > 0) {
    await supabase.from("cart_items").insert(
      validItems.map((i: { productId: string; quantity: number }) => ({
        cart_id: cartId,
        product_id: i.productId,
        quantity: Math.min(20, Math.floor(i.quantity)),
      }))
    );
  }

  await supabase
    .from("carts")
    .update({ updated_at: new Date().toISOString() })
    .eq("id", cartId);

  return NextResponse.json({ synced: true });
}
