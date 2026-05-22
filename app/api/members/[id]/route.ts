import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { isAuthenticatedRequest } from "@/lib/server/admin-auth";
import { collectMonthlyById, deleteMemberById } from "@/lib/server/members-store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type RouteParams = {
  params: Promise<{ id: string }> | { id: string };
};

type PatchBody = {
  action?: string;
};

function unauthorized() {
  return NextResponse.json({ error: "Bu islem icin admin girisi gerekli." }, { status: 401 });
}

async function getIdFromParams(route: RouteParams) {
  if ("then" in route.params) {
    const resolved = await route.params;
    return resolved.id;
  }
  return route.params.id;
}

export async function PATCH(request: NextRequest, context: RouteParams) {
  if (!isAuthenticatedRequest(request)) {
    return unauthorized();
  }

  const memberId = await getIdFromParams(context);
  let body: PatchBody = {};
  try {
    body = (await request.json()) as PatchBody;
  } catch {
    return NextResponse.json({ error: "Gecersiz istek govdesi." }, { status: 400 });
  }

  if (body.action !== "collect-monthly") {
    return NextResponse.json({ error: "Desteklenmeyen islem." }, { status: 400 });
  }

  try {
    const member = await collectMonthlyById(memberId);
    if (!member) {
      return NextResponse.json({ error: "Uye kaydi bulunamadi." }, { status: 404 });
    }
    return NextResponse.json({ member });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Odeme kaydi guncellenemedi.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

export async function DELETE(request: NextRequest, context: RouteParams) {
  if (!isAuthenticatedRequest(request)) {
    return unauthorized();
  }

  const memberId = await getIdFromParams(context);
  const deleted = await deleteMemberById(memberId);
  if (!deleted) {
    return NextResponse.json({ error: "Uye kaydi bulunamadi." }, { status: 404 });
  }

  return NextResponse.json({ ok: true });
}
