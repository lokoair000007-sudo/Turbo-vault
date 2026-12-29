"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Lock } from "lucide-react";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import { useStore } from "@/components/providers/StoreProvider";

export default function ResetPasswordPage() {
  const router = useRouter();
  const { showToast } = useStore();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [loading, setLoading] = useState(false);

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    if (password.length < 6) {
      setErrorMsg("Password must be at least 6 characters.");
      return;
    }
    if (password !== confirm) {
      setErrorMsg("Passwords do not match.");
      return;
    }
    if (!isSupabaseConfigured()) {
      setErrorMsg("Supabase is not configured.");
      return;
    }
    setLoading(true);
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.updateUser({ password });
      if (error) {
        setErrorMsg(error.message);
        return;
      }
      showToast("Password Updated", "You can now sign in with your new password.", "success");
      router.push("/account");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-[65vh] max-w-md items-center px-4 py-12">
      <div className="w-full rounded-2xl border border-[#303036] bg-[#141418] p-7">
        <h1 className="font-display text-2xl font-extrabold italic uppercase text-white">
          Set New Password
        </h1>
        {errorMsg && (
          <div className="mt-4 rounded-lg border border-red-500/40 bg-red-500/10 p-3 text-xs text-red-300">
            {errorMsg}
          </div>
        )}
        <form onSubmit={handleUpdate} className="mt-5 space-y-4">
          <div className="relative">
            <Lock className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#A1A1AA]" />
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="New password"
              className="w-full rounded-xl border border-[#303036] bg-[#09090B] py-2.5 pl-10 pr-3.5 text-sm text-white focus:border-[#E51C23] focus:outline-none"
            />
          </div>
          <input
            type="password"
            required
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            placeholder="Confirm new password"
            className="w-full rounded-xl border border-[#303036] bg-[#09090B] px-3.5 py-2.5 text-sm text-white focus:border-[#E51C23] focus:outline-none"
          />
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-[#E51C23] py-3 text-xs font-extrabold uppercase tracking-wider text-white hover:bg-[#FF2B32] cursor-pointer"
          >
            {loading ? "Updating..." : "Update Password"}
          </button>
        </form>
      </div>
    </div>
  );
}
