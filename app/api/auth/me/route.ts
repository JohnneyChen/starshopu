import { NextResponse } from "next/server";
import { getTheCustomerUserId, getUserById } from "@/lib/db";
import { readSession } from "@/lib/session";

export async function GET() {
  const session = await readSession();
  if (!session) {
    return NextResponse.json({ user: null });
  }
  const user = await getUserById(session.sub);
  if (!user) {
    return NextResponse.json({ user: null });
  }

  const cust = await getUserById(await getTheCustomerUserId());
  const starsFrom =
    user.role === "admin" && cust
      ? cust
      : user;

  return NextResponse.json({
    user: {
      id: user.id,
      username: user.username,
      role: user.role,
      smallStars: starsFrom.smallStars,
      bigStars: starsFrom.bigStars,
      specialStars: starsFrom.specialStars,
    },
  });
}
