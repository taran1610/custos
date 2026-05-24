import { cn } from "@/lib/utils";

const styles: Record<string, string> = {
  active: "border-emerald-500/30 bg-emerald-500/10 text-emerald-300",
  paused: "border-amber-500/30 bg-amber-500/10 text-amber-200",
  frozen: "border-red-500/30 bg-red-500/10 text-red-200",
  pending_review: "border-amber-500/30 bg-amber-500/10 text-amber-200",
  pending_policy_check: "border-sky-500/30 bg-sky-500/10 text-sky-200",
  auto_approved: "border-emerald-500/30 bg-emerald-500/10 text-emerald-200",
  needs_approval: "border-amber-500/30 bg-amber-500/10 text-amber-200",
  approved: "border-emerald-500/30 bg-emerald-500/10 text-emerald-200",
  rejected: "border-red-500/30 bg-red-500/10 text-red-200",
  paid: "border-zinc-600 bg-zinc-800 text-zinc-200",
  reconciled: "border-violet-500/30 bg-violet-500/10 text-violet-200",
  blocked: "border-red-500/40 bg-red-950/50 text-red-200",
  draft: "border-zinc-700 bg-zinc-900 text-zinc-400",
  pending: "border-amber-500/30 bg-amber-500/10 text-amber-200",
  completed: "border-emerald-500/30 bg-emerald-500/10 text-emerald-200",
  open: "border-amber-500/30 bg-amber-500/10 text-amber-200",
  acknowledged: "border-sky-500/30 bg-sky-500/10 text-sky-200",
  resolved: "border-zinc-600 bg-zinc-800 text-zinc-300",
  escalated: "border-violet-500/30 bg-violet-500/10 text-violet-200",
  matched: "border-emerald-500/30 bg-emerald-500/10 text-emerald-200",
  unmatched: "border-red-500/30 bg-red-500/10 text-red-200",
  exported: "border-zinc-600 bg-zinc-800 text-zinc-200",
  none: "border-zinc-700 bg-zinc-900 text-zinc-400",
};

export function StatusBadge({ status }: { status: string }) {
  const key = status.toLowerCase();
  return (
    <span
      className={cn(
        "inline-flex items-center rounded border px-2 py-0.5 text-[11px] font-medium capitalize",
        styles[key] ?? "border-zinc-700 bg-zinc-900 text-zinc-300"
      )}
    >
      {status.replace(/_/g, " ")}
    </span>
  );
}
