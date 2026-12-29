"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowRight, Lock, Mail } from "lucide-react";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import { useStore } from "@/components/providers/StoreProvider";

export default function LoginPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTo = searchParams.get("redirect") || "/account";
  const { showToast, refreshAuth } = useStore();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");

    if (!isSupabaseConfigured()) {
      setErrorMsg(
        "Supabase environment variables are not configured yet. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY in .env.local."
      );
      return;
    }

    setLoading(true);
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      if (error) {
        setErrorMsg(error.message);
        return;
      }
      await refreshAuth();
      showToast("Welcome Back", "Signed in to your collector account.", "success");
      router.push(redirectTo);
      router.refresh();
    } catch {
      setErrorMsg("Unable to sign in right now. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    if (!isSupabaseConfigured()) {
      setErrorMsg("Configure Supabase env variables first to use Google OAuth.");
      return;
    }
    const supabase = createClient();
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(
          redirectTo
        )}`,
      },
    });
    if (error) {
      setErrorMsg(error.message);
    }
  };

  return (
    <div className="mx-auto flex min-h-[calc(100vh-4rem)] max-w-6xl items-center px-4 py-10 sm:px-6 lg:px-8">
      <div className="grid w-full overflow-hidden rounded-2xl border border-[#303036] bg-[#141418] shadow-2xl lg:grid-cols-2">
        {/* Left Visual Showcase */}
        <div className="relative hidden min-h-[520px] lg:block">
          <Image
            src="/images/hero/hero-1.jpg"
            alt="Turbo Vault Die-Cast Showroom"
            fill
            className="object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#09090B] via-[#09090B]/40 to-transparent" />
          <div className="absolute bottom-8 left-8 right-8">
            <span className="rounded bg-[#E51C23] px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-widest text-white">
              Collector Garage
            </span>
            <h2 className="mt-3 font-display text-4xl font-extrabold italic uppercase leading-none text-white">
              Small Cars. <span className="text-[#E51C23]">Big Passion.</span>
            </h2>
            <p className="mt-2 text-xs text-zinc-300">
              Sign in to track shipments, manage saved delivery addresses, and checkout fast with Razorpay.
            </p>
          </div>
        </div>

        {/* Right Login Form */}
        <div className="flex flex-col justify-center p-6 sm:p-10">
          <h1 className="font-display text-3xl font-extrabold italic uppercase tracking-wide text-white">
            Sign In
          </h1>
          <p className="mt-1 text-xs text-[#A1A1AA]">
            Access your orders, wishlist, and collector profile.
          </p>

          {errorMsg && (
            <div className="mt-4 rounded-lg border border-red-500/40 bg-red-500/10 px-3.5 py-2.5 text-xs text-red-300">
              {errorMsg}
            </div>
          )}

          <button
            type="button"
            onClick={handleGoogleLogin}
            className="mt-6 flex w-full items-center justify-center gap-2.5 rounded-xl border border-[#303036] bg-[#19191F] py-2.5 text-xs font-semibold text-white hover:border-white cursor-pointer"
          >
            <svg className="h-4 w-4" viewBox="0 0 24 24">
              <path
                fill="currentColor"
                d="M21.35 11.1h-9.17v2.73h6.51c-.33 3.81-3.5 5.44-6.5 5.44C8.36 19.27 5 16.25 5 12c0-4.1 3.2-7.27 7.2-7.27c3.09 0 4.9 1.97 4.9 1.97L19 4.72S16.56 2 12.1 2C6.42 2 2.03 6.8 2.03 12c0 5.05 4.13 10 10.22 10c5.35 0 9.25-3.67 9.25-9.09c0-1.15-.15-1.81-.15-1.81"
              />
            </svg>
            Continue with Google
          </button>

          <div className="my-5 flex items-center gap-3 text-[11px] uppercase tracking-wider text-[#A1A1AA]">
            <span className="h-px flex-1 bg-[#303036]" />
            or email
            <span className="h-px flex-1 bg-[#303036]" />
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="text-xs font-semibold text-zinc-300">Email</label>
              <div className="relative mt-1.5">
                <Mail className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#A1A1AA]" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="collector@example.com"
                  className="w-full rounded-xl border border-[#303036] bg-[#09090B] py-2.5 pl-10 pr-3.5 text-sm text-white placeholder-[#A1A1AA] focus:border-[#E51C23] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-zinc-300">Password</label>
                <Link
                  href="/forgot-password"
                  className="text-[11px] font-medium text-[#E51C23] hover:underline"
                >
                  Forgot password?
                </Link>
              </div>
              <div className="relative mt-1.5">
                <Lock className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#A1A1AA]" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-xl border border-[#303036] bg-[#09090B] py-2.5 pl-10 pr-3.5 text-sm text-white placeholder-[#A1A1AA] focus:border-[#E51C23] focus:outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#E51C23] py-3 text-xs font-extrabold uppercase tracking-wider text-white hover:bg-[#FF2B32] disabled:opacity-60 cursor-pointer"
            >
              {loading ? "Signing In..." : "Sign In"}
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          <p className="mt-6 text-center text-xs text-[#A1A1AA]">
            New to Turbo Vault?{" "}
            <Link href="/signup" className="font-semibold text-white hover:text-[#E51C23]">
              Create Collector Account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
