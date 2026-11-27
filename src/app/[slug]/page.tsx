import React from "react";
import { notFound } from "next/navigation";
import { isValidGuestSlug } from "@/lib/guest";
import { loadInitialWeddingData } from "@/lib/wedding-data";
import { InvitationClient } from "@/components/InvitationClient";

export const dynamic = "force-dynamic";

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
