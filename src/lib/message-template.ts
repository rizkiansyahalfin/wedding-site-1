import { weddingConfig } from "@/config/wedding";

export const TEMPLATE_VARIABLES = [
  { key: "{nama}", description: "Nama penerima undangan" },
  { key: "{catatan}", description: "Catatan tambahan penerima" },
  { key: "{link}", description: "Tautan undangan personal" },
  { key: "{pasangan}", description: "Nama kedua mempelai" },
  { key: "{acara}", description: "Nama acara" },
  { key: "{tanggal}", description: "Hari & tanggal acara" },
  { key: "{waktu}", description: "Jam pelaksanaan" },
  { key: "{lokasi}", description: "Alamat lokasi acara" },
] as const;

export function buildGuestLink(baseUrl: string, slug: string): string {
  const cleanBase = baseUrl.trim().replace(/\/+$/, "");
  const cleanSlug = slug.trim().replace(/^\/+/, "");
  return cleanBase ? `${cleanBase}/${cleanSlug}` : `/${cleanSlug}`;
}

export function formatBroadcastMessage(
  templateContent: string,
  input: {
    guestName: string;
    guestNote?: string;
    link: string;
  }
): string {
  const replacements: Record<string, string> = {
    "{nama}": input.guestName.trim() || "Tamu Undangan",
    "{catatan}": input.guestNote?.trim() ?? "",
    "{link}": input.link,
    "{pasangan}": weddingConfig.headlineNames,
    "{acara}": weddingConfig.event.title,
    "{tanggal}": weddingConfig.event.dateLabel,
    "{waktu}": weddingConfig.event.timeLabel,
    "{lokasi}": weddingConfig.event.venueAddress,
  };

  let output = templateContent;
  for (const [token, value] of Object.entries(replacements)) {
    output = output.split(token).join(value);
  }
  return output.replace(/\n{3,}/g, "\n\n").trim();
}

export function buildWhatsAppShareUrl(message: string): string {
  return `https://wa.me/?text=${encodeURIComponent(message)}`;
}

export function buildCreatorWhatsAppUrl(
  phoneNumber: string,
  message: string
): string {
  const digits = phoneNumber.replace(/[^0-9]/g, "");
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

export function slugifyFilename(value: string): string {
  return (
    value
      .toLowerCase()
      .replace(/&/g, "dan")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "") || "undangan"
  );
}
