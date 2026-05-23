import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { SITE_HOST } from "./lib/site";

const LEGACY_HOSTS = new Set([
  `www.${SITE_HOST}`,
  "alkarboxing.com",
  "www.alkarboxing.com",
]);

export function proxy(request: NextRequest) {
  const hostHeader = request.headers.get("host");
  if (!hostHeader) return NextResponse.next();

  const host = hostHeader.split(":")[0].toLowerCase();
  if (!LEGACY_HOSTS.has(host)) return NextResponse.next();

  const url = request.nextUrl.clone();
  url.protocol = "https:";
  url.host = SITE_HOST;

  return NextResponse.redirect(url, 308);
}

export const config = {
  matcher: ["/((?!_next|api|.*\\..*).*)"],
};
