import type { StarKind } from "./types";

/** Display character for each star tier (shared across header, shop copy, calendar). */
export const STAR_CHAR: Record<StarKind, string> = {
  small: "✦",
  big: "★",
  special: "★",
};
