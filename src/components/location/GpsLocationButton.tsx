"use client";

import React, { useState } from "react";
import { CheckCircle2, Loader2, LocateFixed, MapPinOff } from "lucide-react";

export interface DetectedAddress {
  line1: string;
  line2: string;
  city: string;
  state: string;
  pin_code: string;
  country: string;
  formatted: string;
}

interface GpsLocationButtonProps {
  onLocationDetected: (address: DetectedAddress) => void;
  compact?: boolean;
  className?: string;
}

export function GpsLocationButton({
  onLocationDetected,
  compact = false,
  className = "",
}: GpsLocationButtonProps) {
  const [status, setStatus] = useState<"idle" | "locating" | "success" | "error">("idle");
  const [message, setMessage] = useState("");

  const handleDetect = () => {
    if (typeof window === "undefined" || !("geolocation" in navigator)) {
      setStatus("error");
      setMessage("GPS is not supported in this browser.");
      return;
    }

    setStatus("locating");
    setMessage("Detecting your GPS location...");

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        try {
          const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${encodeURIComponent(
              latitude
            )}&lon=${encodeURIComponent(longitude)}&addressdetails=1`,
            {
              headers: {
                Accept: "application/json",
              },
            }
          );

          if (!res.ok) {
            throw new Error("Reverse geocoding unavailable");
          }

          const data = await res.json();
          const addr = data.address || {};

          const streetParts = [
            addr.house_number,
            addr.road || addr.street || addr.pedestrian,
            addr.neighbourhood || addr.suburb,
          ].filter(Boolean);

          const city =
            addr.city ||
            addr.town ||
            addr.village ||
            addr.county ||
            addr.state_district ||
            "";
          const state = addr.state || "";
          const rawPin = String(addr.postcode || "").replace(/\D/g, "");
          const pin_code = rawPin.length === 6 ? rawPin : "";
          const country = addr.country || "India";

          const detected: DetectedAddress = {
            line1: streetParts.join(", ") || String(data.display_name || "").split(",")[0] || "",
            line2: addr.suburb || addr.quarter || addr.city_district || "",
            city,
            state,
            pin_code,
            country,
            formatted: [city, state, pin_code].filter(Boolean).join(", ") || "Location detected",
          };

          onLocationDetected(detected);
          setStatus("success");
          setMessage(detected.formatted);
        } catch {
          setStatus("error");
          setMessage("GPS found, but could not fetch street address. Enter manually.");
        }
      },
      (err) => {
        setStatus("error");
        if (err.code === err.PERMISSION_DENIED) {
          setMessage("Location permission denied. Allow GPS in browser settings.");
        } else if (err.code === err.POSITION_UNAVAILABLE) {
          setMessage("Location unavailable right now. Please type your address.");
        } else {
          setMessage("Location request timed out. Try again.");
        }
      },
      {
        enableHighAccuracy: true,
        timeout: 12000,
        maximumAge: 60000,
      }
    );
  };

  if (compact) {
    return (
      <button
        type="button"
        onClick={handleDetect}
        disabled={status === "locating"}
        title={message || "Detect delivery location via GPS"}
        className={`inline-flex items-center gap-1.5 rounded-full border border-[#303036] bg-[#141418] px-3 py-1.5 text-[11px] font-semibold text-zinc-200 transition-all hover:border-[#E51C23] hover:text-white cursor-pointer disabled:opacity-60 ${className}`}
      >
        {status === "locating" ? (
          <Loader2 className="h-3.5 w-3.5 animate-spin text-[#E51C23]" />
        ) : status === "success" ? (
          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
        ) : status === "error" ? (
          <MapPinOff className="h-3.5 w-3.5 text-amber-400" />
        ) : (
          <LocateFixed className="h-3.5 w-3.5 text-[#E51C23]" />
        )}
        <span className="max-w-[115px] truncate">
          {status === "locating"
            ? "Locating..."
            : status === "success"
            ? message
            : "Use GPS"}
        </span>
      </button>
    );
  }

  return (
    <div className={`space-y-2 ${className}`}>
      <button
        type="button"
        onClick={handleDetect}
        disabled={status === "locating"}
        className="group inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl border border-[#E51C23]/50 bg-[#E51C23]/10 px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-white transition-all duration-200 hover:border-[#E51C23] hover:bg-[#E51C23]/20 hover:shadow-[0_0_20px_rgba(229,28,35,0.25)] active:scale-[0.98] disabled:opacity-60 cursor-pointer"
      >
        {status === "locating" ? (
          <Loader2 className="h-4 w-4 animate-spin text-[#E51C23]" />
        ) : status === "success" ? (
          <CheckCircle2 className="h-4 w-4 text-emerald-400" />
        ) : (
          <LocateFixed className="h-4 w-4 text-[#E51C23] transition-transform group-hover:scale-110" />
        )}
        {status === "locating"
          ? "Detecting GPS Location..."
          : status === "success"
          ? "Update GPS Location"
          : "Use My Current Location (GPS)"}
      </button>

      {message && status !== "idle" && (
        <p
          className={`text-[11px] font-medium ${
            status === "success"
              ? "text-emerald-400"
              : status === "error"
              ? "text-amber-400"
              : "text-[#A1A1AA]"
          }`}
        >
          {status === "success" ? `Detected: ${message}` : message}
        </p>
      )}
    </div>
  );
}
