import { NextResponse } from "next/server";
import { getUserByUsername } from "@/lib/db";
import { createSessionToken } from "@/lib/session";

const COOKIE = "star_shopu_session";

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const username = String(body?.username || "").trim();
  const password = String(body?.password || "");
  if (!username || !password) {
    return NextResponse.json({ error: "Missing credentials" }, { status: 400 });
  }

  const user = await getUserByUsername(username);
  if (!user || user.password !== password) {
    return NextResponse.json({ error: "Invalid login" }, { status: 401 });
  }

  const token = await createSessionToken({
    sub: user.id,
    role: user.role,
    username: user.username,
  });

  const res = NextResponse.json({
    ok: true,
    user: {
      id: user.id,
      username: user.username,
      role: user.role,
      smallStars: user.smallStars,
      bigStars: user.bigStars,
      specialStars: user.specialStars,
    },
  });
  res.cookies.set(COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
  return res;
}
