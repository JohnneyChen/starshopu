import { compareYmd, formatYmd } from "./dates";
import {
  addStarToBalance,
  starTypeForStreakDay,
  subtractStarFromBalance,
} from "./starRules";
import {
  getEntry,
  streakBeforeDate,
  awardStarForDate,
} from "./starCalendarOps";
import type { CalendarEntry, StarKind } from "./types";
import {
  getCalendar,
  getUsers,
  saveCalendar,
  saveUsers,
} from "./db";

export { getEntry, streakBeforeDate, awardStarForDate } from "./starCalendarOps";

export async function runDailyStarForUser(
  userId: string,
  todayYmd: string
): Promise<void> {
  const users = await getUsers();
  const idx = users.findIndex((u) => u.id === userId);
  if (idx < 0 || users[idx].role === "admin") return;

  const user = { ...users[idx] };
  let entries = await getCalendar();
  const existing = getEntry(entries, userId, todayYmd);
  if (existing?.skipped) return;
  if (existing?.starType) return;

  entries = awardStarForDate(entries, user, todayYmd);
  await saveCalendar(entries);
  users[idx] = user;
  await saveUsers(users);
}

export async function runDailyStarAllCustomers(
  todayYmd: string
): Promise<void> {
  const users = await getUsers();
  for (const u of users.filter((x) => x.role === "customer")) {
    await runDailyStarForUser(u.id, todayYmd);
  }
}

/**
 * Mark `date` as skipped; refund unconsumed stars on that day and later days; re-award unconsumed later days.
 */
export async function markDaySkippedAndRecalc(
  userId: string,
  date: string
): Promise<void> {
  const users = await getUsers();
  const idx = users.findIndex((u) => u.id === userId);
  if (idx < 0 || users[idx].role === "admin") throw new Error("Invalid user");

  const user = { ...users[idx] };
  const all = await getCalendar();
  const others = all.filter((e) => e.userId !== userId);
  const mine = all.filter((e) => e.userId === userId);

  const refundEntry = (e: CalendarEntry) => {
    if (e.starType && !e.consumed && !e.skipped) {
      subtractStarFromBalance(user, e.starType);
    }
  };

  const at = getEntry(mine, userId, date);
  if (at) refundEntry(at);

  const uniqueAfter = [
    ...new Set(mine.map((e) => e.date).filter((d) => compareYmd(d, date) > 0)),
  ].sort(compareYmd);

  for (const d of uniqueAfter) {
    const e = getEntry(mine, userId, d);
    if (e) refundEntry(e);
  }

  const before = mine.filter((e) => compareYmd(e.date, date) < 0);
  const working: CalendarEntry[] = [...before, { userId, date, skipped: true }];

  for (const d of uniqueAfter) {
    const old = getEntry(mine, userId, d)!;
    if (old.starType && old.consumed) {
      working.push({ ...old });
      continue;
    }
    if (old.skipped) {
      working.push({ ...old });
      continue;
    }
    if (old.starType && !old.consumed) {
      const streak = streakBeforeDate(working, userId, d);
      const kind = starTypeForStreakDay(streak + 1);
      working.push({ userId, date: d, starType: kind, consumed: false });
      addStarToBalance(user, kind);
    }
  }

  users[idx] = user;
  await saveUsers(users);
  await saveCalendar([...others, ...working]);
}

export function consumeStarsFromCalendar(
  entries: CalendarEntry[],
  userId: string,
  need: Partial<Record<StarKind, number>>
): CalendarEntry[] {
  const needSmall = need.small ?? 0;
  const needBig = need.big ?? 0;
  const needSp = need.special ?? 0;

  const byKind = (arr: CalendarEntry[], k: StarKind) =>
    arr
      .filter(
        (e) =>
          e.userId === userId &&
          e.starType === k &&
          !e.consumed &&
          !e.skipped
      )
      .sort((a, b) => compareYmd(a.date, b.date));

  const take = (arr: CalendarEntry[], k: StarKind, n: number): CalendarEntry[] => {
    const list = byKind(arr, k);
    if (list.length < n) throw new Error(`Not enough ${k} star markers`);
    const dates = new Set(list.slice(0, n).map((x) => x.date));
    return arr.map((e) => {
      if (
        e.userId === userId &&
        e.starType === k &&
        !e.consumed &&
        dates.has(e.date)
      ) {
        return { ...e, consumed: true };
      }
      return e;
    });
  };

  let next = entries;
  next = take(next, "small", needSmall);
  next = take(next, "big", needBig);
  next = take(next, "special", needSp);
  return next;
}

export function todayYmd(): string {
  const d = new Date();
  return formatYmd(d);
}
