import type { StarKind } from "@/lib/types";
import { STAR_CHAR } from "@/lib/starGlyphs";

type Size = "calendar" | "header";

const styles: Record<
  StarKind,
  Record<Size, string>
> = {
  small: {
    calendar:
      "inline-flex h-9 w-9 items-center justify-center text-3xl font-bold leading-none text-coral",
    header: "text-lg font-bold leading-none text-coral",
  },
  big: {
    calendar:
      "inline-flex h-9 w-9 items-center justify-center text-4xl leading-none text-coral",
    header: "text-xl leading-none text-coral",
  },
  special: {
    calendar:
      "inline-flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-coral to-apricot text-lg leading-none text-white shadow-block",
    header:
      "inline-flex h-6 min-w-[1.25rem] items-center justify-center rounded-md bg-gradient-to-br from-coral to-apricot px-1 text-xs leading-none text-white shadow-block-sm",
  },
};

export function StarMark({ kind, size }: { kind: StarKind; size: Size }) {
  const cls = styles[kind][size];
  return <span className={cls}>{STAR_CHAR[kind]}</span>;
}
