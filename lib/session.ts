import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";

const COOKIE = "star_shopu_session";

function secret() {
  const s = process.env.JWT_SECRET || "dev-only-change-for-production";
  return new TextEncoder().encode(s);
}

export type SessionPayload = {
  sub: string;
  role: "admin" | "customer";
  username: string;
};

export async function createSessionToken(payload: SessionPayload): Promise<string> {
  return new SignJWT({ role: payload.role, username: payload.username })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(payload.sub)
    .setExpirationTime("7d")
    .sign(secret());
}

export async function readSession(): Promise<SessionPayload | null> {
  const jar = await cookies();
  const raw = jar.get(COOKIE)?.value;
  if (!raw) return null;
  try {
    const { payload } = await jwtVerify(raw, secret());
    const sub = String(payload.sub || "");
    const role = payload.role as SessionPayload["role"];
    const username = String(payload.username || "");
    if (!sub || (role !== "admin" && role !== "customer")) return null;
    return { sub, role, username };
  } catch {
    return null;
  }
}

export async function setSessionCookie(token: string) {
  const jar = await cookies();
  jar.set(COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
}

export async function clearSessionCookie() {
  const jar = await cookies();
  jar.set(COOKIE, "", { httpOnly: true, maxAge: 0, path: "/" });
}
