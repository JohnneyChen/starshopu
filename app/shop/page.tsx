"use client";

import { useCallback, useEffect, useState } from "react";
import { useUser } from "@/components/UserProvider";
import { STAR_CHAR } from "@/lib/starGlyphs";

type PriceOption = Partial<Record<"small" | "big" | "special", number>>;

type Item = {
  id: string;
  name: string;
  icon: string;
  stock: number;
  prices: PriceOption[];
};

function fmtPrice(p: PriceOption) {
  const parts: string[] = [];
  if (p.small) parts.push(`${p.small} small (${STAR_CHAR.small})`);
  if (p.big) parts.push(`${p.big} big (${STAR_CHAR.big})`);
  if (p.special) parts.push(`${p.special} super (${STAR_CHAR.special})`);
  return parts.join(" + ");
}

export default function ShopPage() {
  const { user, refresh } = useUser();
  const [items, setItems] = useState<Item[]>([]);
  const [err, setErr] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const load = useCallback(async () => {
    const res = await fetch("/api/shop", { credentials: "include" });
    const data = await res.json();
    setItems(data.items || []);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function buy(item: Item, priceIndex: number) {
    if (user?.role !== "customer") return;
    setErr(null);
    setBusyId(item.id);
    const res = await fetch("/api/shop/purchase", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ itemId: item.id, priceIndex }),
    });
    const data = await res.json().catch(() => ({}));
    setBusyId(null);
    if (!res.ok) {
      setErr(data.error || "Purchase failed");
      return;
    }
    await refresh();
    await load();
  }

  const [newName, setNewName] = useState("");
  const [newIcon, setNewIcon] = useState("🎁");
  const [newStock, setNewStock] = useState(5);
  const [newPrices, setNewPrices] = useState(
    '[{"small":2},{"big":1}]'
  );

  async function addItem(e: React.FormEvent) {
    e.preventDefault();
    setErr(null);
    let prices: PriceOption[];
    try {
      prices = JSON.parse(newPrices);
    } catch {
      setErr("Prices must be valid JSON array");
      return;
    }
    const res = await fetch("/api/shop", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({
        name: newName,
        icon: newIcon,
        stock: newStock,
        prices,
      }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setErr(data.error || "Could not add");
      return;
    }
    setNewName("");
    await load();
  }

  const [refillId, setRefillId] = useState("");
  const [refillQty, setRefillQty] = useState(5);

  async function refill(e: React.FormEvent) {
    e.preventDefault();
    setErr(null);
    const res = await fetch("/api/shop/refill", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ itemId: refillId, quantity: refillQty }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setErr(data.error || "Refill failed");
      return;
    }
    await load();
  }

  return (
    <div className="space-y-8">
      <h1 className="text-2xl font-bold text-ink">Shop</h1>
      {err && (
        <p className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">
          {err}
        </p>
      )}
      <div className="grid gap-4 sm:grid-cols-2">
        {items.map((item) => (
          <div
            key={item.id}
            className="flex flex-col gap-3 rounded-2xl border-2 border-ink/10 bg-gradient-to-b from-white to-peach/40 p-4 shadow-block pixel-border"
          >
            <div className="flex items-start gap-3">
              <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-lg border-2 border-dashed border-apricot bg-cream text-3xl shadow-block-sm">
                {item.icon}
              </span>
              <div>
                <h2 className="font-bold text-ink">{item.name}</h2>
                <p className="text-xs uppercase tracking-wide text-ink/45">
                  Stock: {item.stock}
                </p>
              </div>
            </div>
            <div className="space-y-2 border-t border-apricot/40 pt-2">
              {item.prices.map((p, idx) => (
                <div
                  key={idx}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-white/60 px-2 py-2 ring-1 ring-apricot/30"
                >
                  <span className="text-sm text-ink/80">{fmtPrice(p)}</span>
                  {user?.role === "customer" && (
                    <button
                      type="button"
                      disabled={
                        item.stock < 1 ||
                        busyId === item.id ||
                        !item.prices[idx]
                      }
                      onClick={() => buy(item, idx)}
                      className="rounded-lg bg-coral px-3 py-1 text-xs font-bold text-white shadow-block-sm disabled:opacity-50"
                    >
                      Buy
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {user?.role === "admin" && (
        <div className="grid gap-6 rounded-2xl border border-apricot/50 bg-white/70 p-6 shadow-block">
          <h2 className="text-lg font-bold text-ink">Admin</h2>
          <form onSubmit={refill} className="flex flex-wrap items-end gap-3">
            <div>
              <label className="text-xs font-semibold text-ink/50">
                Refill item
              </label>
              <select
                className="mt-1 block rounded-xl border border-apricot/60 bg-cream px-3 py-2"
                value={refillId}
                onChange={(e) => setRefillId(e.target.value)}
                required
              >
                <option value="">Select…</option>
                {items.map((i) => (
                  <option key={i.id} value={i.id}>
                    {i.icon} {i.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-xs font-semibold text-ink/50">Qty</label>
              <input
                type="number"
                min={1}
                className="mt-1 w-24 rounded-xl border border-apricot/60 bg-cream px-3 py-2"
                value={refillQty}
                onChange={(e) => setRefillQty(Number(e.target.value))}
              />
            </div>
            <button
              type="submit"
              className="rounded-xl bg-ink px-4 py-2 text-sm font-bold text-cream"
            >
              Refill stock
            </button>
          </form>
          <form onSubmit={addItem} className="space-y-3">
            <p className="text-sm font-semibold text-ink">New item</p>
            <div className="flex flex-wrap gap-3">
              <input
                className="rounded-xl border border-apricot/60 bg-cream px-3 py-2"
                placeholder="Name"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                required
              />
              <input
                className="w-20 rounded-xl border border-apricot/60 bg-cream px-3 py-2"
                placeholder="Icon"
                value={newIcon}
                onChange={(e) => setNewIcon(e.target.value)}
              />
              <input
                type="number"
                min={0}
                className="w-24 rounded-xl border border-apricot/60 bg-cream px-3 py-2"
                value={newStock}
                onChange={(e) => setNewStock(Number(e.target.value))}
              />
            </div>
            <textarea
              className="w-full rounded-xl border border-apricot/60 bg-cream px-3 py-2 font-mono text-xs"
              rows={2}
              value={newPrices}
              onChange={(e) => setNewPrices(e.target.value)}
            />
            <button
              type="submit"
              className="rounded-xl bg-coral px-4 py-2 text-sm font-bold text-white"
            >
              Add item
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
