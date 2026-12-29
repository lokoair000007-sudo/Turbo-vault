import type { Metadata } from "next";
import { Barlow_Condensed, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { StoreProvider } from "@/components/providers/StoreProvider";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { StoreOverlays } from "@/components/layout/StoreOverlays";
import { getStoreSettings } from "@/lib/catalog-service";

const barlowCondensed = Barlow_Condensed({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  style: ["normal", "italic"],
});

const plusJakarta = Plus_Jakarta_Sans({
  variable: "--font-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

export const metadata: Metadata = {
  title: "Turbo Vault | Premium Hot Wheels & Majorette Collectibles India",
  description:
    "Discover authentic 1:64 Hot Wheels, Majorette, Car Culture Premium, and Limited Edition die-cast collectibles with safe India-wide shipping.",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const settings = await getStoreSettings();

  return (
    <html
      lang="en"
      className={`${barlowCondensed.variable} ${plusJakarta.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[#09090B] text-white">
        <StoreProvider>
          <Navbar storeName={settings.store_name} />
          <main className="flex-1">{children}</main>
          <Footer storeName={settings.store_name} tagline={settings.tagline} />
          <StoreOverlays />
        </StoreProvider>
      </body>
    </html>
  );
}
