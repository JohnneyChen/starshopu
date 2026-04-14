import { formatYmd } from "./dates";
import { awardStarForDate, getEntry } from "./starCalendarOps";
import type { CalendarEntry, User } from "./types";

/**
 * Ensures each day from the 1st of the current month through today has a star
 * for the lone customer (when missing), so the calendar is testable on load.
 */
export function ensureCurrentMonthPopulated(
  entries: CalendarEntry[],
  users: User[]
): { entries: CalendarEntry[]; users: User[]; changed: boolean } {
  const idx = users.findIndex((u) => u.role === "customer");
  if (idx < 0) return { entries, users, changed: false };

  const customerId = users[idx].id;
  const user = { ...users[idx] };
  let next = [...entries];
  let changed = false;

  const now = new Date();
  const y = now.getFullYear();
  const mo = now.getMonth();
  const todayDay = now.getDate();
  const last = new Date(y, mo + 1, 0).getDate();

  for (let day = 1; day <= Math.min(todayDay, last); day++) {
    const date = formatYmd(new Date(y, mo, day));
    const ex = getEntry(next, customerId, date);
    if (ex?.skipped) continue;
    if (ex?.starType) continue;
    next = awardStarForDate(next, user, date);
    changed = true;
  }

  if (!changed) return { entries, users, changed: false };

  const out = [...users];
  out[idx] = user;
  return { entries: next, users: out, changed: true };
}
