import { NextResponse } from "next/server";
import {
  createServerSupabaseClient,
  isSupabaseServerConfigured,
} from "@/lib/supabase/server";
import {
  createAdminSupabaseClient,
  isServiceRoleConfigured,
} from "@/lib/supabase/admin";

export async function requireAdminUser() {
  if (!isSupabaseServerConfigured() || !isServiceRoleConfigured()) {
    return {
      errorResponse: NextResponse.json(
        { error: "Supabase credentials are not configured." },
        { status: 503 }
      ),
      user: null,
      admin: null,
    };
  }

  const supabase = await createServerSupabaseClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return {
      errorResponse: NextResponse.json({ error: "Unauthorized" }, { status: 401 }),
      user: null,
      admin: null,
    };
  }

  const admin = createAdminSupabaseClient();
  const { data: profile } = await admin
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  if (profile?.role !== "admin") {
    return {
      errorResponse: NextResponse.json(
        { error: "Forbidden: Shop owner access required" },
        { status: 403 }
      ),
      user: null,
      admin: null,
    };
  }

  return { errorResponse: null, user, admin };
}
