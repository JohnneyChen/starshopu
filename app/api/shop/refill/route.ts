import { NextResponse } from "next/server";
import { getShop, saveShop } from "@/lib/db";
import { readSession } from "@/lib/session";

export async function POST(req: Request) {
  const session = await readSession();
  if (!session || session.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await req.json().catch(() => null);
  const itemId = String(body?.itemId || "");
  const add = Number(body?.quantity);
  if (!itemId || !Number.isFinite(add) || add <= 0) {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }

  const items = await getShop();
  const idx = items.findIndex((i) => i.id === itemId);
  if (idx < 0) return NextResponse.json({ error: "Not found" }, { status: 404 });

  items[idx] = { ...items[idx], stock: items[idx].stock + add };
  await saveShop(items);
  return NextResponse.json({ item: items[idx] });
}
