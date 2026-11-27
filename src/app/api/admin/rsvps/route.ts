import { NextRequest, NextResponse } from "next/server";
import { requireAdminSession } from "@/lib/admin-auth";
import { deleteRsvp, getRsvpSummary, listRsvps } from "@/lib/db";

export async function GET() {
  const unauthorized = await requireAdminSession();
  if (unauthorized) return unauthorized;

  try {
    const [rsvps, summary] = await Promise.all([listRsvps(), getRsvpSummary()]);
    return NextResponse.json({ rsvps, summary }, { status: 200 });
  } catch (error) {
    console.error("GET /api/admin/rsvps error:", error);
    return NextResponse.json(
      { error: "Gagal memuat daftar RSVP." },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  const unauthorized = await requireAdminSession();
  if (unauthorized) return unauthorized;

  try {
    const id = Number(request.nextUrl.searchParams.get("id"));
    if (!Number.isInteger(id) || id <= 0) {
      return NextResponse.json(
        { error: "Parameter id RSVP tidak valid." },
        { status: 400 }
      );
    }

    const deleted = await deleteRsvp(id);
    if (!deleted) {
      return NextResponse.json(
        { error: "Data RSVP tidak ditemukan." },
        { status: 404 }
      );
    }

    const summary = await getRsvpSummary();
    return NextResponse.json({ ok: true, summary }, { status: 200 });
  } catch (error) {
    console.error("DELETE /api/admin/rsvps error:", error);
    return NextResponse.json(
      { error: "Gagal menghapus data RSVP." },
      { status: 500 }
    );
  }
}
