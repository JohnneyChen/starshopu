import { NextResponse } from "next/server";
import { todayYmd, runDailyStarAllCustomers } from "@/lib/calendarEngine";

/**
 * Intended for Vercel Cron: schedule daily hits to this path.
 * Protect with CRON_SECRET in production (Authorization: Bearer <secret>).
 */
export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET;
  if (secret) {
    const auth = req.headers.get("authorization");
    if (auth !== `Bearer ${secret}`) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
  }

  const day = todayYmd();
  await runDailyStarAllCustomers(day);
  return NextResponse.json({ ok: true, date: day });
}

export async function POST(req: Request) {
  return GET(req);
}
