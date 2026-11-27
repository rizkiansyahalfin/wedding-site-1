import { NextRequest, NextResponse } from "next/server";
import { findGuestBySlug } from "@/lib/db";
import { isValidGuestSlug } from "@/lib/guest";

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await context.params;
    const trimmed = slug.trim();

    if (!isValidGuestSlug(trimmed)) {
      return NextResponse.json(
        { error: "Slug tamu tidak valid." },
        { status: 400 }
      );
    }

    const guest = await findGuestBySlug(trimmed);
    if (!guest) {
      return NextResponse.json(
        { error: "Tamu tidak ditemukan." },
        { status: 404 }
      );
    }

    return NextResponse.json({ guest }, { status: 200 });
  } catch (error) {
    console.error("GET /api/guests/[slug] error:", error);
    return NextResponse.json(
      { error: "Gagal memuat data tamu." },
      { status: 500 }
    );
  }
}
