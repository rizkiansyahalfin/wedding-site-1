import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import {
  attachAdminSessionCookie,
  createAdminSessionToken,
  isHttpsRequest,
  verifyAdminPasscode,
} from "@/lib/admin-auth";

const loginSchema = z.object({
  passcode: z.string().min(1, "Passcode wajib diisi."),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => null);
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Passcode wajib diisi." },
        { status: 400 }
      );
    }

    if (!verifyAdminPasscode(parsed.data.passcode)) {
      return NextResponse.json(
        { error: "Passcode admin tidak sesuai." },
        { status: 401 }
      );
    }

    const token = createAdminSessionToken();
    const res = NextResponse.json({ ok: true }, { status: 200 });
    attachAdminSessionCookie(res, token, isHttpsRequest(request));
    return res;
  } catch (error) {
    console.error("POST /api/admin/login error:", error);
    return NextResponse.json(
      { error: "Gagal memproses login admin." },
      { status: 500 }
    );
  }
}
