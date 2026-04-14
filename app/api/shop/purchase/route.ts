import { NextResponse } from "next/server";
import {
  getCalendar,
  getInventory,
  getShop,
  getUsers,
  saveCalendar,
  saveInventory,
  saveShop,
  saveUsers,
} from "@/lib/db";
import { consumeStarsFromCalendar } from "@/lib/calendarEngine";
import { subtractStarFromBalance } from "@/lib/starRules";
import type { PriceOption, StarKind } from "@/lib/types";
import { readSession } from "@/lib/session";

function matchesPrice(userCounts: Record<StarKind, number>, opt: PriceOption) {
  const keys = Object.keys(opt) as StarKind[];
  if (keys.length === 0) return false;
  return keys.every((k) => userCounts[k] >= (opt[k] ?? 0));
}

export async function POST(req: Request) {
  const session = await readSession();
  if (!session || session.role !== "customer") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await req.json().catch(() => null);
  const itemId = String(body?.itemId || "");
  const priceIndex = Number(body?.priceIndex);
  if (!itemId || !Number.isFinite(priceIndex)) {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }

  const shop = await getShop();
  const item = shop.find((i) => i.id === itemId);
  if (!item) return NextResponse.json({ error: "Item not found" }, { status: 404 });
  if (item.stock < 1) return NextResponse.json({ error: "Out of stock" }, { status: 400 });

  const opt = item.prices[priceIndex];
  if (!opt) return NextResponse.json({ error: "Invalid price option" }, { status: 400 });

  const users = await getUsers();
  const uidx = users.findIndex((u) => u.id === session.sub);
  if (uidx < 0) return NextResponse.json({ error: "User not found" }, { status: 400 });

  const user = { ...users[uidx] };
  const counts: Record<StarKind, number> = {
    small: user.smallStars,
    big: user.bigStars,
    special: user.specialStars,
  };

  if (!matchesPrice(counts, opt)) {
    return NextResponse.json({ error: "Not enough stars" }, { status: 400 });
  }

  let cal = await getCalendar();
  try {
    cal = consumeStarsFromCalendar(cal, user.id, opt);
  } catch {
    return NextResponse.json(
      { error: "Not enough calendar stars (collect stars on calendar first)" },
      { status: 400 }
    );
  }

  for (const k of Object.keys(opt) as StarKind[]) {
    const n = opt[k] ?? 0;
    for (let i = 0; i < n; i++) subtractStarFromBalance(user, k);
  }

  const inv = await getInventory();
  const row = inv.find((r) => r.userId === user.id && r.itemId === itemId);
  if (row) row.quantity += 1;
  else inv.push({ userId: user.id, itemId, quantity: 1 });

  item.stock -= 1;
  await saveShop(shop);
  await saveCalendar(cal);
  await saveInventory(inv);
  users[uidx] = user;
  await saveUsers(users);

  return NextResponse.json({
    ok: true,
    user: {
      smallStars: user.smallStars,
      bigStars: user.bigStars,
      specialStars: user.specialStars,
    },
  });
}
