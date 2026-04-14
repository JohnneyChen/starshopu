import { NextResponse } from "next/server";
import { getCalendar, getTheCustomerUserId } from "@/lib/db";
import { readSession } from "@/lib/session";

export async function GET(req: Request) {
  const session = await readSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const y = Number(searchParams.get("year"));
  const m = Number(searchParams.get("month"));
  if (!y || !m || m < 1 || m > 12) {
    return NextResponse.json({ error: "Invalid year/month" }, { status: 400 });
  }

  const customerId = await getTheCustomerUserId();
  const prefix = `${y}-${String(m).padStart(2, "0")}`;
  const entries = (await getCalendar()).filter(
    (e) => e.userId === customerId && e.date.startsWith(prefix)
  );
  return NextResponse.json({ entries });
}
