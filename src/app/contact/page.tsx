"use client";

import React, { useState } from "react";
import { Mail, MapPin, Phone, Send } from "lucide-react";
import { useStore } from "@/components/providers/StoreProvider";

export default function ContactPage() {
  const { showToast } = useStore();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [sent, setSent] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSent(true);
    showToast("Message Received", "Our shop team will reply within 24 hours.", "success");
    setName("");
    setEmail("");
    setMessage("");
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="flex items-center gap-3">
        <span className="racing-slash" />
        <h1 className="font-display text-4xl font-extrabold italic uppercase tracking-wide text-white">
          Contact Pit Crew
        </h1>
      </div>
      <p className="mt-2 text-sm text-[#A1A1AA]">
        Questions about card condition, bulk collector orders, or shipment tracking? Reach us directly.
      </p>

      <div className="mt-8 grid grid-cols-1 gap-8 md:grid-cols-12">
        <div className="space-y-4 md:col-span-5">
          <div className="rounded-2xl border border-[#303036] bg-[#141418] p-5 space-y-4 text-xs">
            <div className="flex items-start gap-3">
              <Mail className="h-4 w-4 shrink-0 text-[#E51C23]" />
              <div>
                <p className="font-bold text-white">Email Support</p>
                <p className="text-[#A1A1AA]">support@turbovault.in</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Phone className="h-4 w-4 shrink-0 text-[#E51C23]" />
              <div>
                <p className="font-bold text-white">Collector Helpline</p>
                <p className="text-[#A1A1AA]">+91 98765 43210 (Mon–Sat, 10 AM – 7 PM)</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <MapPin className="h-4 w-4 shrink-0 text-[#E51C23]" />
              <div>
                <p className="font-bold text-white">Vault Dispatch Center</p>
                <p className="text-[#A1A1AA]">
                  14th Road, Bandra West, Mumbai, Maharashtra 400050, India
                </p>
              </div>
            </div>
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          className="space-y-4 rounded-2xl border border-[#303036] bg-[#141418] p-6 md:col-span-7"
        >
          {sent && (
            <div className="rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-xs text-emerald-300">
              Thanks for reaching out! We&apos;ve logged your inquiry.
            </div>
          )}
          <div>
            <label className="text-xs font-semibold text-zinc-300">Full Name</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-[#303036] bg-[#09090B] px-3.5 py-2.5 text-sm text-white focus:border-[#E51C23] focus:outline-none"
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-zinc-300">Email Address</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-[#303036] bg-[#09090B] px-3.5 py-2.5 text-sm text-white focus:border-[#E51C23] focus:outline-none"
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-zinc-300">Message</label>
            <textarea
              rows={4}
              required
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-[#303036] bg-[#09090B] px-3.5 py-2.5 text-sm text-white focus:border-[#E51C23] focus:outline-none"
            />
          </div>
          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-lg bg-[#E51C23] px-5 py-2.5 text-xs font-extrabold uppercase tracking-wider text-white hover:bg-[#FF2B32] cursor-pointer"
          >
            <Send className="h-3.5 w-3.5" />
            Send Inquiry
          </button>
        </form>
      </div>
    </div>
  );
}
