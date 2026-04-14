import { NextResponse } from "next/server";
import {
  getTheCustomerUserId,
  getUsers,
  readCalendarEntries,
  saveCalendar,
  saveUsers,
} from "@/lib/db";
import type { StarKind } from "@/lib/types";
import { addStarToBalance } from "@/lib/starRules";
import { readSession } from "@/lib/session";

export async function POST(req: Request) {
  const session = await readSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (session.role !== "admin") {
    return NextResponse.json({ error: "Admins only" }, { status: 403 });
  }

  const body = await req.json().catch(() => null);
  const date = String(body?.date || "");
  const starType = String(body?.starType || "") as StarKind;

  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return NextResponse.json({ error: "Invalid date" }, { status: 400 });
  }
  if (starType !== "small" && starType !== "big" && starType !== "special") {
    return NextResponse.json({ error: "Invalid starType" }, { status: 400 });
  }

  const customerId = await getTheCustomerUserId();
  const users = await getUsers();
  const uidx = users.findIndex((u) => u.id === customerId);
  if (uidx < 0) {
    return NextResponse.json({ error: "Customer not found" }, { status: 400 });
  }

  const entries = await readCalendarEntries();
  const existing = entries.find((e) => e.userId === customerId && e.date === date);
  if (existing?.starType) {
    return NextResponse.json(
      { error: "That day already has a star" },
      { status: 400 }
    );
  }
  if (existing?.skipped) {
    return NextResponse.json(
      { error: "That day is marked as no-star. Unskip it first (or use skip/recalc flow)." },
      { status: 400 }
    );
  }

  const next = entries.filter((e) => !(e.userId === customerId && e.date === date));
  next.push({ userId: customerId, date, starType, consumed: false });

  const user = { ...users[uidx] };
  addStarToBalance(user, starType);
  users[uidx] = user;

  await saveCalendar(next);
  await saveUsers(users);

  return NextResponse.json({ ok: true });
}

