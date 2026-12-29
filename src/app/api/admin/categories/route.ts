import { NextResponse } from "next/server";
import { requireAdminUser } from "@/lib/admin-auth";
import { slugify } from "@/lib/utils";

export async function GET() {
  const { errorResponse, admin } = await requireAdminUser();
  if (errorResponse || !admin) return errorResponse!;

  const [{ data: categories, error }, { data: products }] = await Promise.all([
    admin.from("categories").select("*").order("display_order", { ascending: true }),
    admin.from("products").select("category_id"),
  ]);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const countMap = new Map<string, number>();
  for (const p of products || []) {
    if (p.category_id) {
      countMap.set(p.category_id, (countMap.get(p.category_id) || 0) + 1);
    }
  }

  const enriched = (categories || []).map((c) => ({
    ...c,
    product_count: countMap.get(c.id) || 0,
  }));

  return NextResponse.json({ categories: enriched });
}

export async function POST(request: Request) {
  const { errorResponse, admin } = await requireAdminUser();
  if (errorResponse || !admin) return errorResponse!;

  try {
    const body = await request.json();
    const name = String(body.name || "").trim();
    const description = String(body.description || "").trim();
    const image_url = String(body.image_url || "/images/categories/hot-wheels.jpg").trim();
    const is_active = body.is_active !== false;

    if (!name) {
      return NextResponse.json({ error: "Category name is required." }, { status: 400 });
    }

    const baseSlug = slugify(String(body.slug || name)) || `category-${Date.now()}`;
    const { data: existingSlug } = await admin
      .from("categories")
      .select("id")
      .eq("slug", baseSlug)
      .maybeSingle();

    const finalSlug = existingSlug ? `${baseSlug}-${Date.now().toString(36)}` : baseSlug;

    const { data: lastCat } = await admin
      .from("categories")
      .select("display_order")
      .order("display_order", { ascending: false })
      .limit(1)
      .maybeSingle();

    const nextOrder = (lastCat?.display_order ?? 0) + 1;

    const { data, error } = await admin
      .from("categories")
      .insert({
        name,
        slug: finalSlug,
        description,
        image_url,
        display_order: nextOrder,
        is_active,
      })
      .select("*")
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    return NextResponse.json({ category: { ...data, product_count: 0 } }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Invalid category payload" }, { status: 400 });
  }
}

export async function PUT(request: Request) {
  const { errorResponse, admin } = await requireAdminUser();
  if (errorResponse || !admin) return errorResponse!;

  try {
    const body = await request.json();
    const orderedIds = Array.isArray(body.orderedIds) ? body.orderedIds : [];
    if (orderedIds.length === 0) {
      return NextResponse.json({ error: "No category IDs provided" }, { status: 400 });
    }

    for (let i = 0; i < orderedIds.length; i++) {
      await admin
        .from("categories")
        .update({ display_order: i + 1 })
        .eq("id", orderedIds[i]);
    }

    return NextResponse.json({ reordered: true });
  } catch {
    return NextResponse.json({ error: "Failed to reorder categories" }, { status: 400 });
  }
}
