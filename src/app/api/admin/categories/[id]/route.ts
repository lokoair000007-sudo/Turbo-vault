import { NextResponse } from "next/server";
import { requireAdminUser } from "@/lib/admin-auth";

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { errorResponse, admin } = await requireAdminUser();
  if (errorResponse || !admin) return errorResponse!;

  const { id } = await params;
  const body = await request.json();

  const name = String(body.name || "").trim();
  const image_url = String(body.image_url || "").trim();
  const description = String(body.description || "").trim();

  if (!name) {
    return NextResponse.json({ error: "Category name is required." }, { status: 400 });
  }

  const updateFields: Record<string, unknown> = {
    name,
    image_url,
    description,
    is_active: body.is_active !== false,
  };

  if (typeof body.display_order === "number") {
    updateFields.display_order = body.display_order;
  }

  const { data, error } = await admin
    .from("categories")
    .update(updateFields)
    .eq("id", id)
    .select("*")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json({ category: data });
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { errorResponse, admin } = await requireAdminUser();
  if (errorResponse || !admin) return errorResponse!;

  const { id } = await params;

  const { count: linkedProducts } = await admin
    .from("products")
    .select("id", { count: "exact", head: true })
    .eq("category_id", id);

  // Foreign key is ON DELETE SET NULL so existing products are preserved safely
  const { error } = await admin.from("categories").delete().eq("id", id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json({
    deleted: true,
    unlinkedProducts: linkedProducts || 0,
  });
}
