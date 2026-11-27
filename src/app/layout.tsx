import type { Metadata } from "next";
import {
  Amiri,
  Bodoni_Moda,
  Plus_Jakarta_Sans,
  Tangerine,
} from "next/font/google";
import { weddingConfig } from "@/config/wedding";
import "./globals.css";

const tangerine = Tangerine({
  subsets: ["latin"],
  weight: ["400", "700"],
  variable: "--font-tangerine",
  display: "swap",
});

const bodoni = Bodoni_Moda({
  subsets: ["latin"],
  weight: ["400", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-bodoni",
  display: "swap",
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-jakarta",
  display: "swap",
});

const amiri = Amiri({
  subsets: ["arabic", "latin"],
  weight: ["400", "700"],
  variable: "--font-amiri",
  display: "swap",
});

const configuredSiteUrl = (
  process.env.NEXT_PUBLIC_SITE_URL ||
  process.env.SITE_URL ||
  ""
).trim();

const metadataBase = (() => {
  if (!configuredSiteUrl) return undefined;
  try {
    return new URL(configuredSiteUrl);
  } catch {
    return undefined;
  }
})();

export const metadata: Metadata = {
  ...(metadataBase ? { metadataBase } : {}),
  title: weddingConfig.siteTitle,
  description: `Undangan Walimatul 'Ursy ${weddingConfig.headlineNames} — ${weddingConfig.event.dateLabel}, ${weddingConfig.event.timeLabel} di ${weddingConfig.event.venueAddress}.`,
  openGraph: {
    title: weddingConfig.siteTitle,
    description: `${weddingConfig.event.title} — ${weddingConfig.event.dateLabel} di ${weddingConfig.event.venueName}`,
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="id"
      className={`${tangerine.variable} ${bodoni.variable} ${jakarta.variable} ${amiri.variable}`}
    >
      <body className="antialiased selection:bg-[#9E5368] selection:text-white">
        {children}
      </body>
    </html>
  );
}
