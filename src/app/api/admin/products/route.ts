import { NextResponse } from "next/server";
import { requireAdminUser } from "@/lib/admin-auth";
import { productInputSchema } from "@/lib/validators";
import { slugify } from "@/lib/utils";

export async function GET() {
  const { errorResponse, admin } = await requireAdminUser();
  if (errorResponse || !admin) return errorResponse!;

  const { data, error } = await admin
    .from("products")
    .select("*, categories(*), product_images(*)")
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  return NextResponse.json({ products: data || [] });
}

export async function POST(request: Request) {
  const { errorResponse, admin } = await requireAdminUser();
  if (errorResponse || !admin) return errorResponse!;

  const body = await request.json();
  const parsed = productInputSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid product payload" },
      { status: 400 }
    );
  }

  const { images, slug, ...fields } = parsed.data;
  const finalSlug = slug ? slugify(slug) : `${slugify(fields.name)}-${Date.now().toString(36)}`;

  const { data: product, error } = await admin
    .from("products")
    .insert({
      ...fields,
      slug: finalSlug,
    })
    .select("*")
    .single();

  if (error || !product) {
    return NextResponse.json(
      { error: error?.message || "Failed to create product" },
      { status: 400 }
    );
  }

  await admin.from("product_images").insert(
    images.map((img, idx) => ({
      product_id: product.id,
      url: img.url,
      alt_text: img.alt_text || fields.name,
      sort_order: idx,
      is_primary: idx === 0 ? true : Boolean(img.is_primary),
    }))
  );

  return NextResponse.json({ product }, { status: 201 });
}
