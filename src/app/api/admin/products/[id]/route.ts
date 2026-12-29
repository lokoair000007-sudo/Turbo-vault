import { NextResponse } from "next/server";
import { requireAdminUser } from "@/lib/admin-auth";
import { productInputSchema } from "@/lib/validators";
import { slugify } from "@/lib/utils";

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { errorResponse, admin } = await requireAdminUser();
  if (errorResponse || !admin) return errorResponse!;

  const { id } = await params;
  const body = await request.json();
  const parsed = productInputSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid product fields" },
      { status: 400 }
    );
  }

  const { images, slug, ...fields } = parsed.data;
  const updatePayload = {
    ...fields,
    ...(slug ? { slug: slugify(slug) } : {}),
    updated_at: new Date().toISOString(),
  };

  const { data: updated, error } = await admin
    .from("products")
    .update(updatePayload)
    .eq("id", id)
    .select("*")
    .single();

  if (error || !updated) {
    return NextResponse.json(
      { error: error?.message || "Failed to update product" },
      { status: 400 }
    );
  }

  await admin.from("product_images").delete().eq("product_id", id);
  await admin.from("product_images").insert(
    images.map((img, idx) => ({
      product_id: id,
      url: img.url,
      alt_text: img.alt_text || fields.name,
      sort_order: idx,
      is_primary: idx === 0 ? true : Boolean(img.is_primary),
    }))
  );

  return NextResponse.json({ product: updated });
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { errorResponse, admin } = await requireAdminUser();
  if (errorResponse || !admin) return errorResponse!;

  const { id } = await params;
  const { error } = await admin.from("products").delete().eq("id", id);
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }
  return NextResponse.json({ deleted: true });
}
