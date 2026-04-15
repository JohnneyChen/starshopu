"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { StarMark } from "@/components/StarMark";
import { useUser } from "@/components/UserProvider";
import { daysInMonth } from "@/lib/dates";
import type { StarKind } from "@/lib/types";

type Entry = {
  date: string;
  skipped?: boolean;
  starType?: StarKind;
  consumed?: boolean;
};

function StarGlyph({
  kind,
  crossed,
}: {
  kind: StarKind;
  crossed: boolean;
}) {
  const title =
    kind === "small" ? "Small star" : kind === "big" ? "Big star" : "Super star";
  return (
    <span
      className={`relative inline-flex ${crossed ? "opacity-45" : ""}`}
      title={title}
    >
      <StarMark kind={kind} size="calendar" />
      {crossed && (
        <span
          className="pointer-events-none absolute inset-0 flex items-center justify-center"
          aria-hidden
        >
          <span className="h-0.5 w-[130%] -rotate-45 rounded bg-ink/50" />
        </span>
      )}
    </span>
  );
}

export default function CalendarPage() {
  const { user, refresh } = useUser();
  const now = new Date();
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth());
  const [entries, setEntries] = useState<Entry[]>([]);
  const [msg, setMsg] = useState<string | null>(null);
  const [pickerDate, setPickerDate] = useState<string | null>(null);
  const [pickerEntry, setPickerEntry] = useState<Entry | null>(null);

  const load = useCallback(async () => {
    const res = await fetch(
      `/api/calendar?year=${year}&month=${month + 1}`,
      { credentials: "include" }
    );
    const data = await res.json();
    setEntries(data.entries || []);
  }, [year, month]);

  useEffect(() => {
    load();
  }, [load]);

  const byDate = useMemo(() => {
    const m = new Map<string, Entry>();
    for (const e of entries) m.set(e.date, e);
    return m;
  }, [entries]);

  const firstDow = new Date(year, month, 1).getDay();
  const total = daysInMonth(year, month);
  const cells: (number | null)[] = [
    ...Array(firstDow).fill(null),
    ...Array.from({ length: total }, (_, i) => i + 1),
  ];
  while (cells.length % 7 !== 0) cells.push(null);
  while (cells.length < 42) cells.push(null);

  const ymd = (d: number) =>
    `${year}-${String(month + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;

  async function runCron() {
    setMsg(null);
    const res = await fetch("/api/cron/add-star", { credentials: "include" });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) setMsg(data.error || "Cron failed");
    else setMsg(`Star rules applied for ${data.date}`);
    await refresh();
    await load();
  }

  async function skipDay(d: number) {
    if (user?.role !== "admin") return;
    if (!confirm(`Mark ${ymd(d)} as no star for the customer? Streak resets from there.`))
      return;
    setMsg(null);
    const res = await fetch("/api/calendar/skip", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ date: ymd(d) }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) setMsg(data.error || "Could not update");
    await refresh();
    await load();
  }

  async function addStar(date: string, starType: StarKind) {
    if (user?.role !== "admin") return;
    setMsg(null);
    const res = await fetch("/api/calendar/set-star", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ date, starType }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) setMsg(data.error || "Could not add star");
    await refresh();
    await load();
  }

  function openPicker(date: string, entry: Entry | undefined) {
    if (user?.role !== "admin") return;
    setPickerDate(date);
    setPickerEntry(entry ?? null);
  }

  const monthLabel = new Date(year, month, 1).toLocaleString("default", {
    month: "long",
    year: "numeric",
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-2xl font-bold text-ink">Calendar</h1>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            className="rounded-full border border-ink/15 px-3 py-1 text-sm hover:bg-peach"
            onClick={() => {
              const d = new Date(year, month - 1, 1);
              setYear(d.getFullYear());
              setMonth(d.getMonth());
            }}
          >
            ← Prev
          </button>
          <span className="min-w-[10rem] text-center font-semibold">
            {monthLabel}
          </span>
          <button
            type="button"
            className="rounded-full border border-ink/15 px-3 py-1 text-sm hover:bg-peach"
            onClick={() => {
              const d = new Date(year, month + 1, 1);
              setYear(d.getFullYear());
              setMonth(d.getMonth());
            }}
          >
            Next →
          </button>
          {/* <button
            type="button"
            onClick={runCron}
            className="rounded-full bg-apricot px-3 py-1 text-xs font-semibold text-ink shadow-block-sm"
          >
            Run daily star (test)
          </button> */}
        </div>
      </div>
      {msg && (
        <p className="rounded-xl bg-peach/80 px-3 py-2 text-sm text-ink">{msg}</p>
      )}
      <div className="grid grid-cols-7 gap-2 text-center text-xs font-semibold uppercase tracking-wide text-ink/45">
        {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => (
          <div key={d}>{d}</div>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-2">
        {cells.map((d, i) => {
          if (d === null) {
            return <div key={`e-${i}`} className="min-h-[5rem]" />;
          }
          const key = ymd(d);
          const e = byDate.get(key);
          const cellClass = `flex min-h-[5rem] flex-col items-center justify-start gap-1 rounded-xl border p-2 text-left shadow-block-sm ${
            user?.role === "admin"
              ? "cursor-pointer border-apricot/50 bg-white/70 hover:bg-peach/50"
              : "cursor-default border-apricot/40 bg-white/50"
          } transition`;
          const inner = (
            <>
              <span className="text-sm font-bold text-ink">{d}</span>
              {e?.skipped && (
                <span className="text-[10px] font-semibold uppercase text-ink/40">
                  No star
                </span>
              )}
              {e?.starType && (
                <StarGlyph kind={e.starType} crossed={!!e.consumed} />
              )}
            </>
          );
          if (user?.role === "admin") {
            return (
              <button
                type="button"
                key={key}
                onClick={() => openPicker(key, e)}
                className={cellClass}
              >
                {inner}
              </button>
            );
          }
          return (
            <div key={key} className={cellClass}>
              {inner}
            </div>
          );
        })}
      </div>
      {user?.role === "admin" && (
        <p className="text-xs text-ink/50">
          Tap an empty date to add a star. Tap a filled date to mark it as no-star.
        </p>
      )}

      {user?.role === "admin" && pickerDate && (
        <div
          className="fixed inset-0 z-30 flex items-center justify-center bg-black/30 px-4"
          role="dialog"
          aria-modal="true"
          onClick={() => {
            setPickerDate(null);
            setPickerEntry(null);
          }}
        >
          <div
            className="w-full max-w-sm rounded-2xl border border-apricot/60 bg-white/90 p-5 shadow-block backdrop-blur"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-ink/45">
                  Admin · Set day
                </p>
                <p className="text-lg font-bold text-ink">{pickerDate}</p>
              </div>
              <button
                type="button"
                className="rounded-full border border-ink/15 px-3 py-1 text-xs hover:bg-peach"
                onClick={() => {
                  setPickerDate(null);
                  setPickerEntry(null);
                }}
              >
                Close
              </button>
            </div>

            <div className="mt-4 space-y-3">
              {pickerEntry?.skipped ? (
                <p className="rounded-xl bg-peach/70 px-3 py-2 text-sm text-ink/80">
                  This day is currently marked as <strong>no-star</strong>.
                </p>
              ) : pickerEntry?.starType ? (
                <p className="rounded-xl bg-peach/70 px-3 py-2 text-sm text-ink/80">
                  This day already has a{" "}
                  <strong>{pickerEntry.starType}</strong> star.
                </p>
              ) : (
                <div className="space-y-2">
                  <p className="text-sm font-semibold text-ink">
                    Add a star
                  </p>
                  <div className="grid grid-cols-3 gap-2">
                    {([
                      ["small", "Small"],
                      ["big", "Big"],
                      ["special", "Super"],
                    ] as const).map(([k, label]) => (
                      <button
                        key={k}
                        type="button"
                        className="rounded-xl bg-apricot px-3 py-2 text-sm font-bold text-ink shadow-block-sm hover:brightness-105"
                        onClick={async () => {
                          await addStar(pickerDate, k);
                          setPickerDate(null);
                          setPickerEntry(null);
                        }}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex items-center justify-between gap-2 border-t border-apricot/40 pt-3">
                <button
                  type="button"
                  className="rounded-xl border border-ink/15 px-3 py-2 text-sm hover:bg-peach"
                  onClick={async () => {
                    const dayNum = Number(pickerDate.slice(-2));
                    await skipDay(dayNum);
                    setPickerDate(null);
                    setPickerEntry(null);
                  }}
                >
                  Mark no-star
                </button>
                <span className="text-xs text-ink/45">
                  (recomputes later days)
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
