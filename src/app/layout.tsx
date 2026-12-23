import type { Metadata } from "next";
import { Inter, Space_Grotesk } from "next/font/google";
import "./globals.css";
import { StoreProvider } from "@/context/StoreContext";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-space-grotesk",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Universe.Digital | ASUS Premium Store - UNIVERSE · Laptops, Gaming & Workstations",
    template: "%s | Universe.Digital",
  },
  description:
    "Authorized ASUS Premium Store - UNIVERSE in Bhayandar West, Mumbai. Shop ROG Strix, TUF Gaming, Zenbook OLED, Vivobook, ProArt Studio, custom desktops, and book repairs or device trade-ins.",
  keywords: [
    "ASUS Premium Store Bhayandar",
    "Universe Digital",
    "ROG Strix Mumbai",
    "ASUS Zenbook OLED",
    "Gaming Laptops Mira Bhayandar",
    "Custom PC Builder Mumbai",
  ],
  openGraph: {
    title: "Universe.Digital | ASUS Premium Store - UNIVERSE",
    description:
      "Flagship laptops, gaming rigs, workstations, and expert support in Bhayandar West, Maharashtra.",
    type: "website",
    locale: "en_IN",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-scroll-behavior="smooth" className={`${inter.variable} ${spaceGrotesk.variable}`}>
      <body className="min-h-screen antialiased selection:bg-[#FF6A00]/30 selection:text-white">
        <StoreProvider>{children}</StoreProvider>
      </body>
    </html>
  );
}
