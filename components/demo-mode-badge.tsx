import { isDemoMode } from "@/lib/env";

export function DemoModeBadge() {
  if (!isDemoMode()) return null;
  return (
    <span className="inline-flex items-center rounded border border-amber-500/40 bg-amber-500/10 px-2 py-0.5 text-[11px] font-medium uppercase tracking-wide text-amber-200">
      Demo mode
    </span>
  );
}
