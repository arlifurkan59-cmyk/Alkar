import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { isAuthenticatedRequest } from "@/lib/server/admin-auth";
import { addMember, getMembers, type PaymentType } from "@/lib/server/members-store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type CreateMemberBody = {
  name?: string;
  phone?: string;
  startDate?: string;
  endDate?: string;
  feeAmount?: number;
  paymentType?: PaymentType;
  lastPaymentDate?: string;
};

function unauthorized() {
  return NextResponse.json({ error: "Bu islem icin admin girisi gerekli." }, { status: 401 });
}

export async function GET(request: NextRequest) {
  if (!isAuthenticatedRequest(request)) {
    return unauthorized();
  }

  const members = await getMembers();
  return NextResponse.json({ members });
}

export async function POST(request: NextRequest) {
  if (!isAuthenticatedRequest(request)) {
    return unauthorized();
  }

  let body: CreateMemberBody = {};
  try {
    body = (await request.json()) as CreateMemberBody;
  } catch {
    return NextResponse.json({ error: "Gecersiz istek govdesi." }, { status: 400 });
  }

  const paymentType: PaymentType = body.paymentType === "full" ? "full" : "monthly";
  const startDate = String(body.startDate ?? "");
  const endDate = String(body.endDate ?? "");

  try {
    const member = await addMember({
      name: String(body.name ?? ""),
      phone: String(body.phone ?? ""),
      startDate,
      endDate,
      feeAmount: Number(body.feeAmount ?? 0),
      paymentType,
      lastPaymentDate: String(
        body.lastPaymentDate ?? (paymentType === "monthly" ? startDate : endDate)
      ),
    });

    return NextResponse.json({ member }, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Uye kaydi olusturulamadi.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
