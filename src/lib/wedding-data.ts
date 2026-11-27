import { getRsvpSummary, listWishesPage } from "@/lib/db";
import { resolveGuestBySlug } from "@/lib/guest";
import { getCreatorBranding, getDynamicOrigin } from "@/lib/site-url";

export async function loadInitialWeddingData(slug?: string) {
  const [guest, initialWishes, initialRsvpSummary, siteOrigin] =
    await Promise.all([
      resolveGuestBySlug(slug),
      listWishesPage(1, 5).catch(() => ({
        items: [],
        totalCount: 0,
        page: 1,
        limit: 5,
        totalPages: 1,
      })),
      getRsvpSummary().catch(() => ({
        attendingResponses: 0,
        totalAttendingGuests: 0,
        notAttendingResponses: 0,
      })),
      getDynamicOrigin(),
    ]);

  const creator = getCreatorBranding();
  return { guest, initialWishes, initialRsvpSummary, siteOrigin, creator };
}
