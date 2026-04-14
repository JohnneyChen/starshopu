"use client";

export function LoadingScreen({ label = "Loading…" }: { label?: string }) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-5 bg-cream px-4">
      <div
        className="relative h-14 w-14"
        role="status"
        aria-label={label}
      >
        <div className="absolute inset-0 rounded-full border-[3px] border-apricot/35" />
        <div className="absolute inset-0 animate-spin rounded-full border-[3px] border-transparent border-t-coral border-r-coral/50" />
        <div className="absolute inset-[22%] rounded-full bg-peach/50" />
      </div>
      <p className="text-sm font-semibold tracking-wide text-ink/55">
        {label}
      </p>
    </div>
  );
}
