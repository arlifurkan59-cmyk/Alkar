import type { NextRequest } from "next/server";
import { isAuthenticatedRequest } from "@/lib/server/admin-auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  return Response.json({
    authenticated: isAuthenticatedRequest(request),
  });
}
