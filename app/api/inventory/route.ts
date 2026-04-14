import { NextResponse } from "next/server";
import { getInventory, getShop } from "@/lib/db";
import { readSession } from "@/lib/session";

export async function GET() {
  const session = await readSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (session.role !== "customer") {
    return NextResponse.json({ error: "Customers only" }, { status: 403 });
  }

  const shop = await getShop();
  const rows = (await getInventory()).filter((r) => r.userId === session.sub);
  const items = rows.map((r) => {
    const meta = shop.find((s) => s.id === r.itemId);
    return {
      itemId: r.itemId,
      quantity: r.quantity,
      name: meta?.name ?? r.itemId,
      icon: meta?.icon ?? "📦",
    };
  });
  return NextResponse.json({ items });
}
