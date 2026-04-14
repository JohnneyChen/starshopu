import { addDays } from "./dates";
import { addStarToBalance, starTypeForStreakDay } from "./starRules";
import type { CalendarEntry, User } from "./types";

export function getEntry(
  entries: CalendarEntry[],
  userId: string,
  date: string
): CalendarEntry | undefined {
  return entries.find((e) => e.userId === userId && e.date === date);
}

/** Consecutive days ending at `before` (exclusive of `date`) that have a star (not skipped). */
export function streakBeforeDate(
  entries: CalendarEntry[],
  userId: string,
  date: string
): number {
  let cur = addDays(date, -1);
  let n = 0;
  while (true) {
    const e = getEntry(entries, userId, cur);
    if (!e || e.skipped || !e.starType) break;
    n += 1;
    cur = addDays(cur, -1);
  }
  return n;
}

export function awardStarForDate(
  entries: CalendarEntry[],
  user: User,
  date: string
): CalendarEntry[] {
  if (user.role === "admin") return entries;
  const existing = getEntry(entries, user.id, date);
  if (existing && !existing.skipped && existing.starType) return entries;

  const streak = streakBeforeDate(entries, user.id, date);
  const dayPos = streak + 1;
  const kind = starTypeForStreakDay(dayPos);

  const next = entries.filter(
    (e) => !(e.userId === user.id && e.date === date)
  );
  next.push({
    userId: user.id,
    date,
    starType: kind,
    consumed: false,
  });
  addStarToBalance(user, kind);
  return next;
}
