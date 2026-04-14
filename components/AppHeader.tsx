"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { StarMark } from "./StarMark";
import { useUser } from "./UserProvider";

const nav = [
  { href: "/calendar", label: "Calendar" },
  { href: "/shop", label: "Shop" },
  { href: "/inventory", label: "Inventory" },
];

export function AppHeader() {
  const { user, loading } = useUser();
  const path = usePathname();

  if (!user) return null;

  return (
    <header className="sticky top-0 z-20 border-b border-apricot/60 bg-cream/90 backdrop-blur-sm">
      <div className="mx-auto flex max-w-5xl flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-3">
          <Link
            href="/calendar"
            className="text-lg font-bold tracking-tight text-ink"
          >
            Star Shopu
          </Link>
          <nav className="flex flex-wrap gap-1 text-sm">
            {nav.map((n) => (
              <Link
                key={n.href}
                href={n.href}
                className={`rounded-full px-3 py-1 transition ${
                  path === n.href
                    ? "bg-apricot text-ink shadow-block-sm"
                    : "text-ink/70 hover:bg-peach"
                }`}
              >
                {n.label}
              </Link>
            ))}
          </nav>
        </div>
        <div className="flex flex-wrap items-center gap-3 text-sm">
          {!loading && (
            <>
              <span className="rounded-full bg-white/70 px-3 py-1 shadow-block-sm ring-1 ring-apricot/40">
                <span className="text-[10px] uppercase tracking-wide text-ink/50">
                  Small
                </span>{" "}
                <StarMark kind="small" size="header" />{" "}
                <strong>{user.smallStars}</strong>
              </span>
              <span className="rounded-full bg-white/70 px-3 py-1 shadow-block-sm ring-1 ring-apricot/40">
                <span className="text-[10px] uppercase tracking-wide text-ink/50">
                  Big
                </span>{" "}
                <StarMark kind="big" size="header" />{" "}
                <strong>{user.bigStars}</strong>
              </span>
              <span className="rounded-full bg-white/70 px-3 py-1 shadow-block-sm ring-1 ring-apricot/40">
                <span className="text-[10px] uppercase tracking-wide text-ink/50">
                  Super
                </span>{" "}
                <StarMark kind="special" size="header" />{" "}
                <strong>{user.specialStars}</strong>
              </span>
            </>
          )}
          <span className="text-ink/60">{user.username}</span>
          <button
            type="button"
            onClick={async () => {
              await fetch("/api/auth/logout", {
                method: "POST",
                credentials: "include",
              });
              window.location.href = "/login";
            }}
            className="rounded-full border border-ink/15 px-3 py-1 text-xs hover:bg-peach"
          >
            Log out
          </button>
        </div>
      </div>
    </header>
  );
}
