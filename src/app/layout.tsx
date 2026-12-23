import type { Metadata } from "next";
import {
  Amiri,
  Bodoni_Moda,
  Plus_Jakarta_Sans,
  Tangerine,
} from "next/font/google";
import { weddingConfig } from "@/config/wedding";
import { getDynamicOrigin } from "@/lib/site-url";
import "./globals.css";

const tangerine = Tangerine({
  subsets: ["latin"],
  weight: ["700"],
  variable: "--font-tangerine",
  display: "swap",
});

const bodoni = Bodoni_Moda({
  subsets: ["latin"],
  weight: ["400", "600"],
  style: ["normal", "italic"],
  variable: "--font-bodoni",
  display: "swap",
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-jakarta",
  display: "swap",
});

const amiri = Amiri({
  subsets: ["arabic", "latin"],
  weight: ["400"],
  variable: "--font-amiri",
  display: "swap",
});

export async function generateMetadata(): Promise<Metadata> {
  const origin = await getDynamicOrigin();
  const metadataBase = (() => {
    if (!origin) return undefined;
    try {
      return new URL(origin);
    } catch {
      return undefined;
    }
  })();

  const description = `Undangan ${weddingConfig.event.title} ${weddingConfig.headlineNames} — ${weddingConfig.event.dateLabel}, ${weddingConfig.event.timeLabel} di ${weddingConfig.event.venueAddress}.`;

  return {
    ...(metadataBase ? { metadataBase } : {}),
    title: weddingConfig.siteTitle,
    description,
    openGraph: {
      title: weddingConfig.siteTitle,
      description: `${weddingConfig.event.title} — ${weddingConfig.event.dateLabel} di ${weddingConfig.event.venueName}`,
      type: "website",
      images: [
        {
          url: "/opengraph-image",
          width: 1200,
          height: 630,
          alt: `${weddingConfig.siteTitle} — ${weddingConfig.event.dateLabel}`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: weddingConfig.siteTitle,
      description: `${weddingConfig.event.title} — ${weddingConfig.event.dateLabel} di ${weddingConfig.event.venueName}`,
      images: ["/opengraph-image"],
    },
  };
}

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
