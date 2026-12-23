import React from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { weddingConfig } from "@/config/wedding";
import { isValidGuestSlug, resolveGuestBySlug } from "@/lib/guest";
import { loadInitialWeddingData } from "@/lib/wedding-data";
import { InvitationClient } from "@/components/InvitationClient";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const decoded = decodeURIComponent(slug);

  if (!isValidGuestSlug(decoded)) {
    return {};
  }

  const guest = await resolveGuestBySlug(decoded);
  const title = `Undangan untuk ${guest.displayName} — ${weddingConfig.headlineNames}`;
  const description = `Kepada Yth. ${guest.displayName}, kami mengundang Anda menghadiri ${weddingConfig.event.title} ${weddingConfig.headlineNames} pada ${weddingConfig.event.dateLabel} di ${weddingConfig.event.venueName}.`;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: "website",
      url: `/${encodeURIComponent(decoded)}`,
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
      title,
      description,
      images: ["/opengraph-image"],
    },
  };
}

export default async function GuestSlugPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const decoded = decodeURIComponent(slug);

  if (!isValidGuestSlug(decoded)) {
    notFound();
  }

  const { guest, initialWishes, initialRsvpSummary, siteOrigin, creator } =
    await loadInitialWeddingData(decoded);

  return (
    <InvitationClient
      guest={guest}
      initialWishes={initialWishes}
      initialRsvpSummary={initialRsvpSummary}
      siteOrigin={siteOrigin}
      creator={creator}
    />
  );
}
