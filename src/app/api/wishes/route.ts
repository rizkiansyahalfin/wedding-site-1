import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createWish, listWishesPage } from "@/lib/db";

const createWishSchema = z.object({
  authorName: z
    .string()
    .trim()
    .min(2, "Nama minimal 2 karakter.")
    .max(120, "Nama maksimal 120 karakter."),
  message: z
    .string()
    .trim()
    .min(2, "Ucapan & doa minimal 2 karakter.")
    .max(1000, "Ucapan maksimal 1000 karakter."),
  guestSlug: z
    .string()
    .trim()
    .max(160)
    .optional()
    .nullable(),
  website: z.string().max(0).optional(), // Honeypot anti-spam sederhana
});

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const rawPage = Number(searchParams.get("page") ?? "1");
    const rawLimit = Number(searchParams.get("limit") ?? "5");

    const page = Number.isFinite(rawPage) && rawPage > 0 ? rawPage : 1;
    const limit = Number.isFinite(rawLimit) && rawLimit > 0 ? rawLimit : 5;

    const result = await listWishesPage(page, limit);
    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    console.error("GET /api/wishes error:", error);
    return NextResponse.json(
      { error: "Gagal memuat daftar ucapan dan doa." },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return NextResponse.json(
        { error: "Format payload tidak valid." },
        { status: 400 }
      );
    }

    const parsed = createWishSchema.safeParse(body);
    if (!parsed.success) {
      const firstIssue = parsed.error.issues[0];
      return NextResponse.json(
        { error: firstIssue?.message ?? "Data ucapan tidak valid." },
        { status: 400 }
      );
    }

    const created = await createWish({
      authorName: parsed.data.authorName,
      message: parsed.data.message,
      guestSlug: parsed.data.guestSlug || null,
    });

    return NextResponse.json({ wish: created }, { status: 201 });
  } catch (error) {
    console.error("POST /api/wishes error:", error);
    return NextResponse.json(
      { error: "Gagal menyimpan ucapan ke server." },
      { status: 500 }
    );
  }
}
