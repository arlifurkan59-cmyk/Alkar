import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { isAuthenticatedRequest } from "@/lib/server/admin-auth";
import {
  getQuotaSettings,
  saveQuotaSettings,
  type QuotaGroupKey,
  type QuotaSetting,
} from "@/lib/server/quota-store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type QuotaPayload = {
  groupKey?: QuotaGroupKey;
  groupName?: string;
  totalCapacity?: number;
  filledCount?: number;
};

type UpdateQuotaBody = {
  quotas?: QuotaPayload[];
};

function unauthorized() {
  return NextResponse.json({ error: "Bu islem icin admin girisi gerekli." }, { status: 401 });
}

export async function GET() {
  try {
    const quotas = await getQuotaSettings();
    return NextResponse.json({ quotas });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Kontenjan ayarlari alinamadi.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  if (!isAuthenticatedRequest(request)) {
    return unauthorized();
  }

  let body: UpdateQuotaBody = {};
  try {
    body = (await request.json()) as UpdateQuotaBody;
  } catch {
    return NextResponse.json({ error: "Gecersiz istek govdesi." }, { status: 400 });
  }

  if (!Array.isArray(body.quotas) || body.quotas.length === 0) {
    return NextResponse.json({ error: "Kontenjan verisi bos olamaz." }, { status: 400 });
  }

  try {
    const quotas = await saveQuotaSettings(
      body.quotas.map((item) => ({
        groupKey: item.groupKey ?? "crossfit",
        groupName: String(item.groupName ?? ""),
        totalCapacity: Number(item.totalCapacity ?? 0),
        filledCount: Number(item.filledCount ?? 0),
      })) as QuotaSetting[]
    );

    return NextResponse.json({ quotas });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Kontenjan ayarlari kaydedilemedi.";
    const status = /kontenjan|bos olamaz|buyuk olamaz|negatif olamaz/i.test(message) ? 400 : 500;
    return NextResponse.json({ error: message }, { status });
  }
}

