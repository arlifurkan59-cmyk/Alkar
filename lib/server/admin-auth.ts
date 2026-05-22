import crypto from "node:crypto";
import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";

const SESSION_COOKIE_NAME = "alkar_admin_session";
const SESSION_MAX_AGE_SECONDS = 60 * 60 * 12;
const SESSION_SECRET =
  process.env.ADMIN_SESSION_SECRET ?? "alkar-dev-session-secret-change-me";

const ADMIN_USERNAME = process.env.ADMIN_USERNAME ?? "togan";
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD ?? "1234";

type SessionPayload = {
  username: string;
  issuedAt: number;
  signature: string;
};

function normalizeAuthValue(value: string) {
  return value
    .trim()
    .toLocaleLowerCase("tr-TR")
    .replace(/\s+/g, " ")
    .replace(/ç/g, "c")
    .replace(/ğ/g, "g")
    .replace(/ı/g, "i")
    .replace(/ö/g, "o")
    .replace(/ş/g, "s")
    .replace(/ü/g, "u");
}

function signToken(username: string, issuedAt: number) {
  const payload = `${username}:${issuedAt}`;
  return crypto
    .createHmac("sha256", SESSION_SECRET)
    .update(payload)
    .digest("base64url");
}

function encodeToken(payload: SessionPayload) {
  const raw = JSON.stringify(payload);
  return Buffer.from(raw, "utf-8").toString("base64url");
}

function decodeToken(token: string): SessionPayload | null {
  try {
    const raw = Buffer.from(token, "base64url").toString("utf-8");
    const parsed = JSON.parse(raw) as SessionPayload;
    if (
      !parsed ||
      typeof parsed !== "object" ||
      typeof parsed.username !== "string" ||
      typeof parsed.issuedAt !== "number" ||
      typeof parsed.signature !== "string"
    ) {
      return null;
    }

    return parsed;
  } catch {
    return null;
  }
}

export function verifyAdminCredentials(username: string, password: string) {
  const targetUsername = normalizeAuthValue(ADMIN_USERNAME);
  const candidateUsername = normalizeAuthValue(username);
  return candidateUsername === targetUsername && password === ADMIN_PASSWORD;
}

export function createSessionToken() {
  const issuedAt = Date.now();
  const signature = signToken(ADMIN_USERNAME, issuedAt);
  return encodeToken({
    username: ADMIN_USERNAME,
    issuedAt,
    signature,
  });
}

export function validateSessionToken(token?: string | null) {
  if (!token) {
    return false;
  }

  const payload = decodeToken(token);
  if (!payload) {
    return false;
  }

  const tokenAgeMs = Date.now() - payload.issuedAt;
  if (tokenAgeMs < 0 || tokenAgeMs > SESSION_MAX_AGE_SECONDS * 1000) {
    return false;
  }

  const expectedSignature = signToken(payload.username, payload.issuedAt);
  if (expectedSignature.length !== payload.signature.length) {
    return false;
  }
  return crypto.timingSafeEqual(
    Buffer.from(expectedSignature),
    Buffer.from(payload.signature)
  );
}

export function isAuthenticatedRequest(request: NextRequest) {
  const token = request.cookies.get(SESSION_COOKIE_NAME)?.value;
  return validateSessionToken(token);
}

export function attachSessionCookie(response: NextResponse, token: string) {
  response.cookies.set({
    name: SESSION_COOKIE_NAME,
    value: token,
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_MAX_AGE_SECONDS,
  });
}

export function clearSessionCookie(response: NextResponse) {
  response.cookies.set({
    name: SESSION_COOKIE_NAME,
    value: "",
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
}
