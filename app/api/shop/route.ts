import { NextResponse } from "next/server";
import { getShop, saveShop } from "@/lib/db";
import type { ShopItem } from "@/lib/types";
import { readSession } from "@/lib/session";

export async function GET() {
  const session = await readSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  return NextResponse.json({ items: await getShop() });
}

export async function POST(req: Request) {
  const session = await readSession();
  if (!session || session.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await req.json().catch(() => null);
  const name = String(body?.name || "").trim();
  const icon = String(body?.icon || "🎫").trim() || "🎫";
  const stock = Number(body?.stock);
  const prices = body?.prices as ShopItem["prices"];
  if (!name || !Number.isFinite(stock) || stock < 0 || !Array.isArray(prices)) {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }

  const id =
    String(body?.id || "").trim() ||
    `item_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;

  const items = await getShop();
  if (items.some((i) => i.id === id)) {
    return NextResponse.json({ error: "Id exists" }, { status: 400 });
  }

  const item: ShopItem = { id, name, icon, stock, prices };
  items.push(item);
  await saveShop(items);
  return NextResponse.json({ item });
}
