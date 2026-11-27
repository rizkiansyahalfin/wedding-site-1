import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireAdminSession } from "@/lib/admin-auth";
import {
  createGuest,
  findGuestBySlug,
  listGuests,
  type GuestRecord,
} from "@/lib/db";
import { generateGuestSlug, isValidGuestSlug } from "@/lib/guest";

const singleGuestSchema = z.object({
  displayName: z
    .string()
    .trim()
    .min(2, "Nama tamu minimal 2 karakter.")
    .max(200, "Nama tamu maksimal 200 karakter."),
  slug: z.string().trim().max(160).optional(),
  note: z.string().trim().max(500).optional().default(""),
  maxGuests: z.coerce.number().int().min(1).max(10).default(2),
});

const bulkGuestsSchema = z.object({
  bulkNames: z
    .array(z.string().trim().min(2).max(200))
    .min(1, "Minimal 1 nama tamu.")
    .max(100, "Maksimal 100 tamu per impor."),
  note: z.string().trim().max(500).optional().default(""),
  maxGuests: z.coerce.number().int().min(1).max(10).default(2),
});

async function resolveUniqueSlug(baseSlug: string): Promise<string> {
  let candidate = baseSlug;
  let suffix = 2;
  while (await findGuestBySlug(candidate)) {
    candidate = `${baseSlug.slice(0, 150)}-${suffix}`;
    suffix += 1;
  }
  return candidate;
}

export async function GET() {
  const unauthorized = await requireAdminSession();
  if (unauthorized) return unauthorized;

  try {
    const guests = await listGuests();
    return NextResponse.json({ guests }, { status: 200 });
  } catch (error) {
    console.error("GET /api/admin/guests error:", error);
    return NextResponse.json(
      { error: "Gagal memuat daftar tamu." },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  const unauthorized = await requireAdminSession();
  if (unauthorized) return unauthorized;

  try {
    const body = await request.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return NextResponse.json(
        { error: "Payload tidak valid." },
        { status: 400 }
      );
    }

    if ("bulkNames" in body) {
      const parsed = bulkGuestsSchema.safeParse(body);
      if (!parsed.success) {
        return NextResponse.json(
          { error: parsed.error.issues[0]?.message ?? "Data impor tidak valid." },
          { status: 400 }
        );
      }

      const created: GuestRecord[] = [];
      for (const name of parsed.data.bulkNames) {
        const base = generateGuestSlug(name);
        const safeBase = isValidGuestSlug(base) ? base : `Tamu-${Date.now()}`;
        const uniqueSlug = await resolveUniqueSlug(safeBase);
        const record = await createGuest({
          slug: uniqueSlug,
          displayName: name,
          note: parsed.data.note,
          maxGuests: parsed.data.maxGuests,
        });
        created.push(record);
      }

      return NextResponse.json({ guests: created }, { status: 201 });
    }

    const parsed = singleGuestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Data tamu tidak valid." },
        { status: 400 }
      );
    }

    const requestedSlug = parsed.data.slug
      ? parsed.data.slug.replace(/\s+/g, "-").replace(/^-|-$/g, "")
      : generateGuestSlug(parsed.data.displayName);

    if (!isValidGuestSlug(requestedSlug)) {
      return NextResponse.json(
        {
          error:
            "Slug URL hanya boleh huruf, angka, dan tanda hubung (-), serta bukan kata tercadang (admin/api).",
        },
        { status: 400 }
      );
    }

    const existing = await findGuestBySlug(requestedSlug);
    if (existing) {
      return NextResponse.json(
        {
          error: `Slug "/${existing.slug}" sudah dipakai oleh tamu "${existing.display_name}".`,
        },
        { status: 409 }
      );
    }

    const guest = await createGuest({
      slug: requestedSlug,
      displayName: parsed.data.displayName,
      note: parsed.data.note,
      maxGuests: parsed.data.maxGuests,
    });

    return NextResponse.json({ guest }, { status: 201 });
  } catch (error) {
    console.error("POST /api/admin/guests error:", error);
    return NextResponse.json(
      { error: "Gagal menyimpan data tamu." },
      { status: 500 }
    );
  }
}
