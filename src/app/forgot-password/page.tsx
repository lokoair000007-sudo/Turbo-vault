"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Mail } from "lucide-react";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [loading, setLoading] = useState(false);

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    if (!isSupabaseConfigured()) {
      setErrorMsg("Configure Supabase env variables first.");
      return;
    }
    setLoading(true);
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
        redirectTo: `${window.location.origin}/reset-password`,
      });
      if (error) {
        setErrorMsg(error.message);
      } else {
        setSent(true);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-[65vh] max-w-md items-center px-4 py-12">
      <div className="w-full rounded-2xl border border-[#303036] bg-[#141418] p-7">
        <h1 className="font-display text-2xl font-extrabold italic uppercase text-white">
          Reset Password
        </h1>
        <p className="mt-1 text-xs text-[#A1A1AA]">
          Enter your registered email to receive a password recovery link.
        </p>

        {errorMsg && (
          <div className="mt-4 rounded-lg border border-red-500/40 bg-red-500/10 p-3 text-xs text-red-300">
            {errorMsg}
          </div>
        )}

        {sent ? (
          <div className="mt-5 rounded-xl border border-emerald-500/40 bg-emerald-500/10 p-4 text-xs text-emerald-300">
            Password reset link sent to <strong>{email}</strong>. Check your inbox!
          </div>
        ) : (
          <form onSubmit={handleReset} className="mt-5 space-y-4">
            <div className="relative">
              <Mail className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#A1A1AA]" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="collector@example.com"
                className="w-full rounded-xl border border-[#303036] bg-[#09090B] py-2.5 pl-10 pr-3.5 text-sm text-white focus:border-[#E51C23] focus:outline-none"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-[#E51C23] py-3 text-xs font-extrabold uppercase tracking-wider text-white hover:bg-[#FF2B32] cursor-pointer"
            >
              {loading ? "Sending..." : "Send Reset Link"}
            </button>
          </form>
        )}

        <Link
          href="/login"
          className="mt-5 block text-center text-xs text-[#A1A1AA] hover:text-white"
        >
          ← Back to Sign In
        </Link>
      </div>
    </div>
  );
}
