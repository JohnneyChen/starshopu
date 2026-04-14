import type { StarKind } from "./types";

/**
 * Streak position is 1-based: first day after a break is 1.
 * Days 1–5: small. Then 7 consecutive big-star days, then a special star; repeat (big ×7, special, …).
 */
export function starTypeForStreakDay(streakDay: number): StarKind {
  if (streakDay <= 0) return "small";
  if (streakDay <= 5) return "small";
  const afterSmall = streakDay - 5;
  if (afterSmall % 8 === 0) return "special";
  return "big";
}

export function addStarToBalance(
  user: { smallStars: number; bigStars: number; specialStars: number },
  kind: StarKind
) {
  if (kind === "small") user.smallStars += 1;
  else if (kind === "big") user.bigStars += 1;
  else user.specialStars += 1;
}

export function subtractStarFromBalance(
  user: { smallStars: number; bigStars: number; specialStars: number },
  kind: StarKind
) {
  if (kind === "small") user.smallStars -= 1;
  else if (kind === "big") user.bigStars -= 1;
  else user.specialStars -= 1;
}
