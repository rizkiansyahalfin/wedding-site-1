import { NextRequest, NextResponse } from "next/server";
import { requireAdminSession } from "@/lib/admin-auth";
import { deleteWish, listAllWishesAdmin } from "@/lib/db";

export async function GET() {
  const unauthorized = await requireAdminSession();
  if (unauthorized) return unauthorized;

  try {
    const wishes = await listAllWishesAdmin();
    return NextResponse.json({ wishes }, { status: 200 });
  } catch (error) {
    console.error("GET /api/admin/wishes error:", error);
    return NextResponse.json(
      { error: "Gagal memuat daftar ucapan." },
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
        { error: "Parameter id ucapan tidak valid." },
        { status: 400 }
      );
    }

    const deleted = await deleteWish(id);
    if (!deleted) {
      return NextResponse.json(
        { error: "Ucapan tidak ditemukan." },
        { status: 404 }
      );
    }

    return NextResponse.json({ ok: true }, { status: 200 });
  } catch (error) {
    console.error("DELETE /api/admin/wishes error:", error);
    return NextResponse.json(
      { error: "Gagal menghapus ucapan." },
      { status: 500 }
    );
  }
}
