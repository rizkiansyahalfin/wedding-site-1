import React from "react";
import { loadInitialWeddingData } from "@/lib/wedding-data";
import { InvitationClient } from "@/components/InvitationClient";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const { guest, initialWishes, initialRsvpSummary, siteOrigin, creator } =
    await loadInitialWeddingData();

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
