import { findGuestBySlug } from "@/lib/db";

export interface ResolvedGuest {
  slug: string | null;
  displayName: string;
  note: string;
  isPersonalized: boolean;
}

export const SLUG_PATTERN = /^[A-Za-z0-9-]{1,160}$/;

const RESERVED_SLUGS = new Set([
  "admin",
  "api",
  "images",
  "audio",
  "_next",
  "favicon",
  "robots",
  "sitemap",
]);

export function isValidGuestSlug(slug: string): boolean {
  const trimmed = slug.trim();
  if (!trimmed || !SLUG_PATTERN.test(trimmed)) return false;
  return !RESERVED_SLUGS.has(trimmed.toLowerCase());
}

export function generateGuestSlug(displayName: string): string {
  const normalized = displayName
    .replace(/&/g, " dan ")
    .replace(/[.,'"’`()[\]{}!?/\\:;]/g, "")
    .replace(/[^A-Za-z0-9\s-]/g, " ")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");

  return (normalized || "Tamu-Undangan").slice(0, 160);
}

export function humanizeGuestSlug(slug: string): string {
  const hasUppercase = /[A-Z]/.test(slug);
  return slug
    .split("-")
    .filter(Boolean)
    .map((word) => {
      const lower = word.toLowerCase();
      if (lower === "and") return "&";
      if (hasUppercase) {
        return word;
      }
      if (lower === "dan") return "dan";
      return word.charAt(0).toUpperCase() + word.slice(1);
    })
    .join(" ");
}

export async function resolveGuestBySlug(
  slug?: string
): Promise<ResolvedGuest> {
  const rawSlug = slug?.trim() ?? "";

  if (rawSlug && isValidGuestSlug(rawSlug)) {
    try {
      const record = await findGuestBySlug(rawSlug);
      if (record) {
        return {
          slug: record.slug,
          displayName: record.display_name,
          note: record.note,
          isPersonalized: true,
        };
      }
    } catch {
      // Fallback aman ke format slug URL apabila DB belum terjangkau
    }

    return {
      slug: rawSlug,
      displayName: humanizeGuestSlug(rawSlug),
      note: "",
      isPersonalized: true,
    };
  }

  return {
    slug: null,
    displayName: "Tamu Undangan",
    note: "",
    isPersonalized: false,
  };
}
