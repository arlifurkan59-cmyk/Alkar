import { NextResponse } from "next/server";
import {
  attachSessionCookie,
  createSessionToken,
  verifyAdminCredentials,
} from "@/lib/server/admin-auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type LoginPayload = {
  username?: string;
  password?: string;
};

export async function POST(request: Request) {
  let payload: LoginPayload = {};
  try {
    payload = (await request.json()) as LoginPayload;
  } catch {
    return NextResponse.json({ error: "Gecersiz giris istegi." }, { status: 400 });
  }

  const username = String(payload.username ?? "");
  const password = String(payload.password ?? "");

  if (!verifyAdminCredentials(username, password)) {
    return NextResponse.json(
      { error: "Kullanici adi veya sifre hatali." },
      { status: 401 }
    );
  }

  const response = NextResponse.json({ ok: true });
  attachSessionCookie(response, createSessionToken());
  return response;
}
