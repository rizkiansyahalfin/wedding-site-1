import { NextRequest, NextResponse } from "next/server";
import { requireAdminSession } from "@/lib/admin-auth";
import { deleteGuest } from "@/lib/db";

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const unauthorized = await requireAdminSession();
  if (unauthorized) return unauthorized;

  try {
    const { id } = await context.params;
    const numericId = Number(id);
    if (!Number.isInteger(numericId) || numericId <= 0) {
      return NextResponse.json(
        { error: "ID tamu tidak valid." },
        { status: 400 }
      );
    }

    const deleted = await deleteGuest(numericId);
    if (!deleted) {
      return NextResponse.json(
        { error: "Tamu tidak ditemukan." },
        { status: 404 }
      );
    }

    return NextResponse.json({ ok: true }, { status: 200 });
  } catch (error) {
    console.error("DELETE /api/admin/guests/[id] error:", error);
    return NextResponse.json(
      { error: "Gagal menghapus tamu." },
      { status: 500 }
    );
  }
}
