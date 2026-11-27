import { weddingConfig } from "@/config/wedding";
import { slugifyFilename } from "@/lib/message-template";

function formatLocalWibForGoogle(iso: string): string {
  const date = new Date(iso);
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  }).formatToParts(date);

  const map = Object.fromEntries(parts.map((p) => [p.type, p.value]));
  return `${map.year}${map.month}${map.day}T${map.hour}${map.minute}${map.second}`;
}

function formatUtcForIcs(iso: string): string {
  return new Date(iso)
    .toISOString()
    .replace(/[-:]/g, "")
    .replace(/\.\d{3}Z$/, "Z");
}

function escapeIcsText(value: string): string {
  return value
    .replace(/\\/g, "\\\\")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,")
    .replace(/\n/g, "\\n");
}

export function buildGoogleCalendarUrl(): string {
  const { event, headlineNames } = weddingConfig;
  const start = formatLocalWibForGoogle(event.startIso);
  const end = formatLocalWibForGoogle(event.endIso);

  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: `Walimatul 'Ursy ${headlineNames}`,
    dates: `${start}/${end}`,
    ctz: "Asia/Jakarta",
    location: event.venueAddress,
    details: `${event.title} ${headlineNames}\n${event.dateLabel} (${event.timeLabel})\nLokasi: ${event.venueAddress}\nGoogle Maps: ${event.mapsUrl}`,
  });

  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

export function buildIcsContent(siteUrl?: string): string {
  const { event, headlineNames, creator } = weddingConfig;
  const dtStamp = formatUtcForIcs(new Date().toISOString());
  const dtStart = formatUtcForIcs(event.startIso);
  const dtEnd = formatUtcForIcs(event.endIso);
  const slugKey = slugifyFilename(headlineNames);
  const prodOwner = creator.name || headlineNames;
  const domainHost = (() => {
    try {
      return siteUrl ? new URL(siteUrl).hostname : "undangan.digital";
    } catch {
      return "undangan.digital";
    }
  })();

  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    `PRODID:-//${escapeIcsText(prodOwner)}//Undangan Digital//ID`,
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:wedding-${slugKey}-${dtStart.slice(0, 8)}@${domainHost}`,
    `DTSTAMP:${dtStamp}`,
    `DTSTART:${dtStart}`,
    `DTEND:${dtEnd}`,
    `SUMMARY:${escapeIcsText(`${event.title} ${headlineNames}`)}`,
    `LOCATION:${escapeIcsText(event.venueAddress)}`,
    `DESCRIPTION:${escapeIcsText(
      `${event.title} ${headlineNames}\n${event.dateLabel} - ${event.timeLabel}\nGoogle Maps: ${event.mapsUrl}`
    )}`,
    `URL:${siteUrl || event.mapsUrl}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ];

  return lines.join("\r\n");
}
