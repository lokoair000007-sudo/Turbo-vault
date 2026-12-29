import { NextResponse } from "next/server";
import { isSupabaseServerConfigured } from "@/lib/supabase/server";
import { isRazorpayConfigured } from "@/lib/razorpay";

export async function GET() {
  return NextResponse.json({
    ok: true,
    supabaseConfigured: isSupabaseServerConfigured(),
    razorpayConfigured: isRazorpayConfigured(),
    timestamp: new Date().toISOString(),
  });
}
