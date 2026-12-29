"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Lock, Mail, User } from "lucide-react";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import { useStore } from "@/components/providers/StoreProvider";

export default function SignupPage() {
  const router = useRouter();
  const { showToast } = useStore();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");

    if (password.length < 6) {
      setErrorMsg("Password must be at least 6 characters.");
      return;
    }
    if (password !== confirmPassword) {
      setErrorMsg("Passwords do not match.");
      return;
    }
    if (!acceptedTerms) {
      setErrorMsg("Please accept the Terms & Conditions to register.");
      return;
    }
    if (!isSupabaseConfigured()) {
      setErrorMsg(
        "Supabase environment variables are not configured yet. Add them to .env.local."
      );
      return;
    }

    setLoading(true);
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          data: { full_name: fullName.trim() },
          emailRedirectTo: `${window.location.origin}/auth/callback?next=/account`,
        },
      });
      if (error) {
        setErrorMsg(error.message);
        return;
      }
      showToast(
        "Account Created",
        "Check your email to confirm your account, or sign in now.",
        "success"
      );
      router.push("/login");
    } catch {
      setErrorMsg("Could not create account. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignup = async () => {
    if (!isSupabaseConfigured()) {
      setErrorMsg("Configure Supabase env variables first to use Google OAuth.");
      return;
    }
    const supabase = createClient();
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${window.location.origin}/auth/callback?next=/account`,
      },
    });
    if (error) setErrorMsg(error.message);
  };

  return (
    <div className="mx-auto flex min-h-[calc(100vh-4rem)] max-w-6xl items-center px-4 py-10 sm:px-6 lg:px-8">
      <div className="grid w-full overflow-hidden rounded-2xl border border-[#303036] bg-[#141418] shadow-2xl lg:grid-cols-2">
        <div className="relative hidden min-h-[560px] lg:block">
          <Image
            src="/images/hero/hero-2.jpg"
            alt="Carbon GT3 Die-Cast Collectible"
            fill
            className="object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#09090B] via-[#09090B]/40 to-transparent" />
          <div className="absolute bottom-8 left-8 right-8">
            <span className="rounded bg-[#E51C23] px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-widest text-white">
              Join The Pit Crew
            </span>
            <h2 className="mt-3 font-display text-4xl font-extrabold italic uppercase leading-none text-white">
              Start Your <span className="text-[#E51C23]">Vault.</span>
            </h2>
            <p className="mt-2 text-xs text-zinc-300">
              Create your buyer account for saved addresses, live delivery timelines, and verified collector reviews.
            </p>
          </div>
        </div>

        <div className="flex flex-col justify-center p-6 sm:p-10">
          <h1 className="font-display text-3xl font-extrabold italic uppercase tracking-wide text-white">
            Create Account
          </h1>
          <p className="mt-1 text-xs text-[#A1A1AA]">
            Register as a collector. Single-owner official store.
          </p>

          {errorMsg && (
            <div className="mt-4 rounded-lg border border-red-500/40 bg-red-500/10 px-3.5 py-2.5 text-xs text-red-300">
              {errorMsg}
            </div>
          )}

          <button
            type="button"
            onClick={handleGoogleSignup}
            className="mt-5 flex w-full items-center justify-center gap-2.5 rounded-xl border border-[#303036] bg-[#19191F] py-2.5 text-xs font-semibold text-white hover:border-white cursor-pointer"
          >
            Sign up with Google
          </button>

          <div className="my-4 flex items-center gap-3 text-[11px] uppercase tracking-wider text-[#A1A1AA]">
            <span className="h-px flex-1 bg-[#303036]" />
            or register with email
            <span className="h-px flex-1 bg-[#303036]" />
          </div>

          <form onSubmit={handleSignup} className="space-y-3.5">
            <div>
              <label className="text-xs font-semibold text-zinc-300">Full Name</label>
              <div className="relative mt-1">
                <User className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#A1A1AA]" />
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Aarav Sharma"
                  className="w-full rounded-xl border border-[#303036] bg-[#09090B] py-2.5 pl-10 pr-3.5 text-sm text-white focus:border-[#E51C23] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-zinc-300">Email</label>
              <div className="relative mt-1">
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
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="text-xs font-semibold text-zinc-300">Password</label>
                <div className="relative mt-1">
                  <Lock className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#A1A1AA]" />
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Min 6 chars"
                    className="w-full rounded-xl border border-[#303036] bg-[#09090B] py-2.5 pl-10 pr-3 text-sm text-white focus:border-[#E51C23] focus:outline-none"
                  />
                </div>
              </div>
              <div>
                <label className="text-xs font-semibold text-zinc-300">
                  Confirm Password
                </label>
                <input
                  type="password"
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Repeat password"
                  className="mt-1 w-full rounded-xl border border-[#303036] bg-[#09090B] px-3.5 py-2.5 text-sm text-white focus:border-[#E51C23] focus:outline-none"
                />
              </div>
            </div>

            <label className="flex items-start gap-2.5 pt-1 text-xs text-[#A1A1AA] cursor-pointer">
              <input
                type="checkbox"
                checked={acceptedTerms}
                onChange={(e) => setAcceptedTerms(e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded accent-[#E51C23]"
              />
              <span>
                I accept the{" "}
                <Link href="/policies/terms" className="text-white underline">
                  Terms & Conditions
                </Link>{" "}
                and{" "}
                <Link href="/policies/privacy" className="text-white underline">
                  Privacy Policy
                </Link>
                .
              </span>
            </label>

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#E51C23] py-3 text-xs font-extrabold uppercase tracking-wider text-white hover:bg-[#FF2B32] disabled:opacity-60 cursor-pointer"
            >
              {loading ? "Creating Account..." : "Create Account"}
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          <p className="mt-5 text-center text-xs text-[#A1A1AA]">
            Already registered?{" "}
            <Link href="/login" className="font-semibold text-white hover:text-[#E51C23]">
              Sign In
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
