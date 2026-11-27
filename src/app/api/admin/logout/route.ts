import { NextRequest, NextResponse } from "next/server";
import { clearAdminSessionCookie, isHttpsRequest } from "@/lib/admin-auth";

export async function POST(request: NextRequest) {
  const res = NextResponse.json({ ok: true }, { status: 200 });
  clearAdminSessionCookie(res, isHttpsRequest(request));
  return res;
}
