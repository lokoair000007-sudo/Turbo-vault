import { NextResponse } from "next/server";
import { requireAdminUser } from "@/lib/admin-auth";
import type { HeroSlide } from "@/types/database";

export async function GET() {
  const { errorResponse, admin } = await requireAdminUser();
  if (errorResponse || !admin) return errorResponse!;

  const { data, error } = await admin
    .from("store_settings")
    .select("policies")
    .eq("id", 1)
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const raw = (data?.policies as Record<string, string> | null)?.hero_slides;
  let slides: HeroSlide[] = [];
  if (raw) {
    try {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) slides = parsed;
    } catch {
      slides = [];
    }
  }

  return NextResponse.json({ slides });
}

export async function PUT(request: Request) {
  const { errorResponse, admin } = await requireAdminUser();
  if (errorResponse || !admin) return errorResponse!;

  try {
    const body = await request.json();
    const rawSlides = Array.isArray(body.slides) ? body.slides : [];

    const sanitized: HeroSlide[] = rawSlides
      .filter((s: Partial<HeroSlide>) => s && typeof s.image === "string" && s.image.trim())
      .map((s: Partial<HeroSlide>, idx: number) => ({
        id: String(s.id || `slide-${Date.now()}-${idx}`),
        image: String(s.image).trim(),
        line1: String(s.line1 || "SMALL CARS.").trim(),
        line2: String(s.line2 || "BIG PASSION.").trim(),
        subtitle: String(s.subtitle || "").trim(),
        description: String(s.description || "").trim(),
        ctaLabel: String(s.ctaLabel || "Explore Collection").trim(),
        ctaHref: String(s.ctaHref || "/shop").trim(),
        is_active: s.is_active !== false,
        sort_order: idx,
      }));

    const { data: current } = await admin
      .from("store_settings")
      .select("policies")
      .eq("id", 1)
      .single();

    const mergedPolicies = {
      ...((current?.policies as Record<string, string> | null) || {}),
      hero_slides: JSON.stringify(sanitized),
    };

    const { error } = await admin
      .from("store_settings")
      .update({
        policies: mergedPolicies,
        updated_at: new Date().toISOString(),
      })
      .eq("id", 1);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ slides: sanitized });
  } catch {
    return NextResponse.json({ error: "Invalid hero slides payload" }, { status: 400 });
  }
}
