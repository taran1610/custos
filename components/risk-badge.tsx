import { cn } from "@/lib/utils";

export function RiskBadge({ level }: { level: string }) {
  const l = level.toLowerCase();
  return (
    <span
      className={cn(
        "inline-flex rounded border px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide",
        l === "low" && "border-emerald-500/30 text-emerald-300",
        l === "medium" && "border-amber-500/30 text-amber-200",
        l === "high" && "border-orange-500/30 text-orange-200",
        l === "critical" && "border-red-500/40 text-red-200",
        l === "info" && "border-zinc-600 text-zinc-400"
      )}
    >
      {level}
    </span>
  );
}
