import { redirect } from "next/navigation";
import {
  createServerSupabaseClient,
  isSupabaseServerConfigured,
} from "@/lib/supabase/server";
import {
  createAdminSupabaseClient,
  isServiceRoleConfigured,
} from "@/lib/supabase/admin";
import { AdminSidebar } from "@/components/admin/AdminSidebar";

export const dynamic = "force-dynamic";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  if (!isSupabaseServerConfigured() || !isServiceRoleConfigured()) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <h1 className="font-display text-3xl font-extrabold uppercase text-white">
          Owner Admin Portal
        </h1>
        <p className="mt-3 text-sm text-[#A1A1AA]">
          Configure Supabase environment variables (including{" "}
          <code>SUPABASE_SERVICE_ROLE_KEY</code>) and promote your owner profile role to{" "}
          <code>admin</code> in Supabase SQL Editor to unlock the private admin portal.
        </p>
      </div>
    );
  }

  const supabase = await createServerSupabaseClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login?redirect=/admin");
  }

  const admin = createAdminSupabaseClient();
  const { data: profile } = await admin
    .from("profiles")
    .select("role, email")
    .eq("id", user.id)
    .single();

  if (profile?.role !== "admin") {
    redirect("/");
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#09090B] lg:flex-row">
      <AdminSidebar ownerEmail={profile.email || user.email} />
      <div className="min-w-0 flex-1 overflow-x-hidden p-5 sm:p-8">{children}</div>
    </div>
  );
}
