import { headers } from "next/headers";
import { weddingConfig, type CreatorBrandingConfig } from "@/config/wedding";

function readRuntimeEnv(...keys: string[]): string {
  // Indeks dinamis mencegah Next.js meng-inline NEXT_PUBLIC_* dari waktu build
  const runtimeEnv = process.env as Record<string, string | undefined>;
  for (const key of keys) {
    const value = runtimeEnv[key];
    if (typeof value === "string" && value.trim().length > 0) {
      return value.trim();
    }
  }
  return "";
}

export async function getDynamicOrigin(): Promise<string> {
  const configured = readRuntimeEnv("SITE_URL", "NEXT_PUBLIC_SITE_URL").replace(
    /\/+$/,
    ""
  );

  if (configured) {
    return configured;
  }

  try {
    const reqHeaders = await headers();
    const host =
      reqHeaders.get("x-forwarded-host")?.split(",")[0]?.trim() ||
      reqHeaders.get("host")?.trim();

    if (host) {
      const proto =
        reqHeaders.get("x-forwarded-proto")?.split(",")[0]?.trim() ||
        (host.startsWith("localhost") || host.startsWith("127.0.0.1")
          ? "http"
          : "https");
      return `${proto}://${host}`;
    }
  } catch {
    // Fallback aman di luar request context
  }

  return "";
}

function normalizeWaNumber(raw: string | undefined): string {
  if (!raw) return "";
  const digits = raw.replace(/[^0-9]/g, "");
  return digits.length >= 8 ? digits : "";
}

export function getCreatorBranding(): CreatorBrandingConfig {
  const name =
    readRuntimeEnv("CREATOR_NAME", "NEXT_PUBLIC_CREATOR_NAME") ||
    weddingConfig.creator.name;

  const tagline =
    readRuntimeEnv("CREATOR_TAGLINE", "NEXT_PUBLIC_CREATOR_TAGLINE") ||
    weddingConfig.creator.tagline;

  const whatsappNumber = normalizeWaNumber(
    readRuntimeEnv("CREATOR_WHATSAPP", "NEXT_PUBLIC_CREATOR_WHATSAPP") ||
      weddingConfig.creator.whatsappNumber
  );

  const whatsappMessage =
    readRuntimeEnv("CREATOR_WA_MESSAGE", "NEXT_PUBLIC_CREATOR_WA_MESSAGE") ||
    `Halo${name ? ` ${name}` : ""}, saya tertarik memesan website undangan pernikahan digital seperti undangan ${weddingConfig.headlineNames}.`;

  return {
    name,
    tagline,
    whatsappNumber,
    whatsappMessage,
  };
}
