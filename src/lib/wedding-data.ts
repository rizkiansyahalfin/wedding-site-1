import type { RsvpSummary, WishesPageResult } from "@/lib/db";
import { resolveGuestBySlug } from "@/lib/guest";
import { getCreatorBranding, getDynamicOrigin } from "@/lib/site-url";

const EMPTY_WISHES: WishesPageResult = {
  items: [],
  totalCount: 0,
  page: 1,
  limit: 5,
  totalPages: 1,
};

const EMPTY_RSVP_SUMMARY: RsvpSummary = {
  attendingResponses: 0,
  totalAttendingGuests: 0,
  notAttendingResponses: 0,
};

export async function loadInitialWeddingData(slug?: string) {
  const [guest, siteOrigin] = await Promise.all([
    resolveGuestBySlug(slug),
    getDynamicOrigin(),
  ]);

  const creator = getCreatorBranding();
  return {
    guest,
    initialWishes: EMPTY_WISHES,
    initialRsvpSummary: EMPTY_RSVP_SUMMARY,
    siteOrigin,
    creator,
  };
}
