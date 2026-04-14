"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useUser } from "@/components/UserProvider";

type Row = { itemId: string; quantity: number; name: string; icon: string };

export default function InventoryPage() {
  const { user } = useUser();
  const router = useRouter();
  const [items, setItems] = useState<Row[]>([]);
  const [msg, setMsg] = useState<string | null>(null);

  useEffect(() => {
    if (user?.role === "admin") router.replace("/shop");
  }, [user, router]);

  const load = useCallback(async () => {
    const res = await fetch("/api/inventory", { credentials: "include" });
    if (res.status === 403) {
      setItems([]);
      return;
    }
    const data = await res.json();
    setItems(data.items || []);
  }, []);

  useEffect(() => {
    if (user?.role === "customer") load();
  }, [user, load]);

  async function handleUseItem(itemId: string) {
    setMsg(null);
    const res = await fetch("/api/inventory/consume", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ itemId }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setMsg(data.error || "Could not use");
      return;
    }
    await load();
  }

  if (user?.role !== "customer") {
    return (
      <p className="text-ink/60">Redirecting…</p>
    );
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-ink">Inventory</h1>
      <p className="text-sm text-ink/60">
        Tap a block to use one charge of that item.
      </p>
      {msg && (
        <p className="rounded-xl bg-peach/80 px-3 py-2 text-sm">{msg}</p>
      )}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
        {items
          .filter((r) => r.quantity > 0)
          .map((r) => (
            <button
              type="button"
              key={r.itemId}
              onClick={() => handleUseItem(r.itemId)}
              className="group flex flex-col items-center justify-center gap-2 rounded-xl border-2 border-ink/15 bg-gradient-to-b from-white to-apricot/30 p-4 text-center shadow-block transition hover:-translate-y-0.5 hover:border-coral/50"
            >
              <span className="flex h-16 w-16 items-center justify-center rounded-lg border-2 border-dashed border-coral/40 bg-cream text-4xl shadow-block-sm group-hover:scale-105">
                {r.icon}
              </span>
              <span className="text-sm font-bold text-ink">{r.name}</span>
              <span className="rounded-full bg-white/80 px-2 py-0.5 text-xs font-mono text-ink/70 ring-1 ring-apricot/50">
                ×{r.quantity}
              </span>
            </button>
          ))}
      </div>
      {items.every((r) => r.quantity <= 0) && (
        <p className="text-sm text-ink/50">Empty pack — visit the shop.</p>
      )}
    </div>
  );
}
