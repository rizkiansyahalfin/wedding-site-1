import { neon } from "@neondatabase/serverless";

export interface GuestRecord {
  id: number;
  slug: string;
  display_name: string;
  note: string;
  max_guests: number;
  created_at: string;
}

export interface WishRecord {
  id: number;
  guest_slug: string | null;
  author_name: string;
  message: string;
  created_at: string;
}

export interface WishesPageResult {
  items: WishRecord[];
  totalCount: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface RsvpRecord {
  id: number;
  guest_slug: string | null;
  guest_name: string;
  attendance: "attending" | "not_attending";
  guest_count: number;
  reason: string;
  created_at: string;
}

export interface RsvpSummary {
  attendingResponses: number;
  totalAttendingGuests: number;
  notAttendingResponses: number;
}

export interface MessageTemplateRecord {
  id: number;
  title: string;
  content: string;
  is_default: boolean;
  created_at: string;
  updated_at: string;
}

const DEFAULT_TEMPLATES: { title: string; content: string; isDefault: boolean }[] = [
  {
    title: "Undangan Resmi (Umum)",
    isDefault: true,
    content: `Assalamualaikum Warahmatullahi Wabarakatuh

Tanpa mengurangi rasa hormat, perkenankan kami mengundang Bapak/Ibu/Saudara/i {nama} untuk menghadiri acara pernikahan kami:

{acara} — {pasangan}
Hari/Tanggal: {tanggal}
Waktu: {waktu}
Lokasi: {lokasi}

Informasi lengkap dan konfirmasi kehadiran dapat diakses melalui tautan berikut:
{link}

Merupakan suatu kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir dan memberikan doa restu.

Wassalamualaikum Warahmatullahi Wabarakatuh`,
  },
  {
    title: "Sapaan Hangat (Kerabat & Sahabat)",
    isDefault: false,
    content: `Bismillah, Assalamualaikum {nama}

InsyaAllah akan diselenggarakan acara {acara} {pasangan} pada:
- Tanggal: {tanggal}
- Waktu: {waktu}
- Lokasi: {lokasi}

Silakan buka undangan digitalnya di tautan berikut:
{link}

Doa restu dan kehadirannya sangat berarti bagi kami. Terima kasih banyak!`,
  },
];

function getSql() {
  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error("DATABASE_URL belum dikonfigurasi.");
  }
  return neon(url);
}

export async function findGuestBySlug(slug: string): Promise<GuestRecord | null> {
  const sql = getSql();
  const normalized = slug.trim().toLowerCase();
  const rows = (await sql`
    SELECT id, slug, display_name, note, max_guests, created_at::text
    FROM guests
    WHERE LOWER(slug) = ${normalized}
    LIMIT 1
  `) as GuestRecord[];
  return rows[0] ?? null;
}

export async function listGuests(): Promise<GuestRecord[]> {
  const sql = getSql();
  return (await sql`
    SELECT id, slug, display_name, note, max_guests, created_at::text
    FROM guests
    ORDER BY created_at DESC, id DESC
  `) as GuestRecord[];
}

export async function createGuest(input: {
  slug: string;
  displayName: string;
  note?: string;
  maxGuests?: number;
}): Promise<GuestRecord> {
  const sql = getSql();
  const maxGuests = Math.min(Math.max(1, Math.trunc(input.maxGuests ?? 2)), 10);
  const rows = (await sql`
    INSERT INTO guests (slug, display_name, note, max_guests)
    VALUES (${input.slug}, ${input.displayName}, ${input.note?.trim() ?? ""}, ${maxGuests})
    RETURNING id, slug, display_name, note, max_guests, created_at::text
  `) as GuestRecord[];
  return rows[0];
}

export async function deleteGuest(id: number): Promise<boolean> {
  const sql = getSql();
  const rows = (await sql`
    DELETE FROM guests WHERE id = ${id} RETURNING id
  `) as { id: number }[];
  return rows.length > 0;
}

export async function listWishesPage(
  page = 1,
  limit = 5
): Promise<WishesPageResult> {
  const safeLimit = Math.min(Math.max(1, Math.trunc(limit)), 20);
  const safePage = Math.max(1, Math.trunc(page));
  const sql = getSql();

  const countRows = (await sql`
    SELECT COUNT(*)::int AS total FROM wishes
  `) as { total: number }[];
  const totalCount = countRows[0]?.total ?? 0;
  const totalPages = Math.max(1, Math.ceil(totalCount / safeLimit));
  const clampedPage = Math.min(safePage, totalPages);
  const clampedOffset = (clampedPage - 1) * safeLimit;

  const items = (await sql`
    SELECT id, guest_slug, author_name, message, created_at::text
    FROM wishes
    ORDER BY created_at DESC, id DESC
    LIMIT ${safeLimit}
    OFFSET ${clampedOffset}
  `) as WishRecord[];

  return {
    items,
    totalCount,
    page: clampedPage,
    limit: safeLimit,
    totalPages,
  };
}

export async function listAllWishesAdmin(): Promise<WishRecord[]> {
  const sql = getSql();
  return (await sql`
    SELECT id, guest_slug, author_name, message, created_at::text
    FROM wishes
    ORDER BY created_at DESC, id DESC
  `) as WishRecord[];
}

export async function createWish(input: {
  authorName: string;
  message: string;
  guestSlug?: string | null;
}): Promise<WishRecord> {
  const sql = getSql();
  const rows = (await sql`
    INSERT INTO wishes (guest_slug, author_name, message)
    VALUES (${input.guestSlug ?? null}, ${input.authorName}, ${input.message})
    RETURNING id, guest_slug, author_name, message, created_at::text
  `) as WishRecord[];
  return rows[0];
}

export async function deleteWish(id: number): Promise<boolean> {
  const sql = getSql();
  const rows = (await sql`
    DELETE FROM wishes WHERE id = ${id} RETURNING id
  `) as { id: number }[];
  return rows.length > 0;
}

export async function getRsvpSummary(): Promise<RsvpSummary> {
  const sql = getSql();
  const rows = (await sql`
    SELECT
      COUNT(*) FILTER (WHERE attendance = 'attending')::int AS attending_responses,
      COALESCE(SUM(guest_count) FILTER (WHERE attendance = 'attending'), 0)::int AS total_attending_guests,
      COUNT(*) FILTER (WHERE attendance = 'not_attending')::int AS not_attending_responses
    FROM rsvps
  `) as {
    attending_responses: number;
    total_attending_guests: number;
    not_attending_responses: number;
  }[];

  const row = rows[0];
  return {
    attendingResponses: row?.attending_responses ?? 0,
    totalAttendingGuests: row?.total_attending_guests ?? 0,
    notAttendingResponses: row?.not_attending_responses ?? 0,
  };
}

export async function listRsvps(): Promise<RsvpRecord[]> {
  const sql = getSql();
  return (await sql`
    SELECT id, guest_slug, guest_name, attendance, guest_count, reason, created_at::text
    FROM rsvps
    ORDER BY created_at DESC, id DESC
  `) as RsvpRecord[];
}

export async function createRsvp(input: {
  guestName: string;
  attendance: "attending" | "not_attending";
  guestCount: number;
  reason?: string;
  guestSlug?: string | null;
}): Promise<RsvpRecord> {
  const sql = getSql();
  const normalizedCount =
    input.attendance === "attending"
      ? Math.min(Math.max(1, Math.trunc(input.guestCount)), 10)
      : 0;
  const normalizedReason = input.reason?.trim() ?? "";

  const rows = (await sql`
    INSERT INTO rsvps (guest_slug, guest_name, attendance, guest_count, reason)
    VALUES (
      ${input.guestSlug ?? null},
      ${input.guestName},
      ${input.attendance},
      ${normalizedCount},
      ${normalizedReason}
    )
    RETURNING id, guest_slug, guest_name, attendance, guest_count, reason, created_at::text
  `) as RsvpRecord[];
  return rows[0];
}

export async function deleteRsvp(id: number): Promise<boolean> {
  const sql = getSql();
  const rows = (await sql`
    DELETE FROM rsvps WHERE id = ${id} RETURNING id
  `) as { id: number }[];
  return rows.length > 0;
}

export async function ensureDefaultTemplates(): Promise<void> {
  const sql = getSql();
  const countRows = (await sql`
    SELECT COUNT(*)::int AS total FROM message_templates
  `) as { total: number }[];

  if ((countRows[0]?.total ?? 0) > 0) return;

  for (const tpl of DEFAULT_TEMPLATES) {
    await sql`
      INSERT INTO message_templates (title, content, is_default)
      VALUES (${tpl.title}, ${tpl.content}, ${tpl.isDefault})
    `;
  }
}

export async function listMessageTemplates(): Promise<MessageTemplateRecord[]> {
  await ensureDefaultTemplates();
  const sql = getSql();
  return (await sql`
    SELECT id, title, content, is_default, created_at::text, updated_at::text
    FROM message_templates
    ORDER BY is_default DESC, created_at ASC, id ASC
  `) as MessageTemplateRecord[];
}

export async function createMessageTemplate(input: {
  title: string;
  content: string;
  isDefault?: boolean;
}): Promise<MessageTemplateRecord> {
  const sql = getSql();
  if (input.isDefault) {
    await sql`UPDATE message_templates SET is_default = FALSE`;
  }
  const rows = (await sql`
    INSERT INTO message_templates (title, content, is_default)
    VALUES (${input.title}, ${input.content}, ${Boolean(input.isDefault)})
    RETURNING id, title, content, is_default, created_at::text, updated_at::text
  `) as MessageTemplateRecord[];
  return rows[0];
}

export async function updateMessageTemplate(
  id: number,
  input: {
    title?: string;
    content?: string;
    isDefault?: boolean;
  }
): Promise<MessageTemplateRecord | null> {
  const sql = getSql();
  if (input.isDefault) {
    await sql`UPDATE message_templates SET is_default = FALSE`;
  }

  const existingRows = (await sql`
    SELECT id, title, content, is_default FROM message_templates WHERE id = ${id} LIMIT 1
  `) as { id: number; title: string; content: string; is_default: boolean }[];

  const existing = existingRows[0];
  if (!existing) return null;

  const nextTitle = input.title ?? existing.title;
  const nextContent = input.content ?? existing.content;
  const nextDefault =
    input.isDefault !== undefined ? input.isDefault : existing.is_default;

  const rows = (await sql`
    UPDATE message_templates
    SET title = ${nextTitle},
        content = ${nextContent},
        is_default = ${nextDefault},
        updated_at = NOW()
    WHERE id = ${id}
    RETURNING id, title, content, is_default, created_at::text, updated_at::text
  `) as MessageTemplateRecord[];

  return rows[0] ?? null;
}

export async function deleteMessageTemplate(id: number): Promise<boolean> {
  const sql = getSql();
  const rows = (await sql`
    DELETE FROM message_templates WHERE id = ${id} RETURNING id
  `) as { id: number }[];
  return rows.length > 0;
}
