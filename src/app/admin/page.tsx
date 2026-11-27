import React from "react";
import type { Metadata } from "next";
import { weddingConfig } from "@/config/wedding";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import {
  getRsvpSummary,
  listAllWishesAdmin,
  listGuests,
  listMessageTemplates,
  listRsvps,
} from "@/lib/db";
import { getDynamicOrigin } from "@/lib/site-url";
import { AdminLoginForm } from "@/components/admin/AdminLoginForm";
import { AdminDashboardClient } from "@/components/admin/AdminDashboardClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: `Admin Undangan — ${weddingConfig.headlineNames}`,
  robots: { index: false, follow: false },
};

export default async function AdminPage() {
  const authenticated = await isAdminAuthenticated();
  if (!authenticated) {
    return <AdminLoginForm />;
  }

  const [guests, templates, rsvps, rsvpSummary, wishes, initialOrigin] =
    await Promise.all([
      listGuests(),
      listMessageTemplates(),
      listRsvps(),
      getRsvpSummary(),
      listAllWishesAdmin(),
      getDynamicOrigin(),
    ]);

  return (
    <AdminDashboardClient
      initialOrigin={initialOrigin}
      initialGuests={guests}
      initialTemplates={templates}
      initialRsvps={rsvps}
      initialRsvpSummary={rsvpSummary}
      initialWishes={wishes}
    />
  );
}
