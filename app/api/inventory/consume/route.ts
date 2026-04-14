import { NextResponse } from "next/server";
import { getInventory, saveInventory } from "@/lib/db";
import { readSession } from "@/lib/session";

export async function POST(req: Request) {
  const session = await readSession();
  if (!session || session.role !== "customer") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await req.json().catch(() => null);
  const itemId = String(body?.itemId || "");
  if (!itemId) {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }

  const inv = await getInventory();
  const row = inv.find((r) => r.userId === session.sub && r.itemId === itemId);
  if (!row || row.quantity < 1) {
    return NextResponse.json({ error: "Nothing to use" }, { status: 400 });
  }

  row.quantity -= 1;
  await saveInventory(inv);
  return NextResponse.json({ ok: true, quantity: row.quantity });
}
