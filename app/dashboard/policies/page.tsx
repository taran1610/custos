import Link from "next/link";
import { PageHeader } from "@/components/page-header";
import { PolicyNlPreview } from "@/components/policy-nl-preview";
import { StatusBadge } from "@/components/status-badge";
import { getState } from "@/lib/store";
import { actionCreatePolicy, actionSetPolicyStatus } from "../actions";

export default function PoliciesPage() {
  const state = getState();

  return (
    <div>
      <PageHeader
        title="Policy engine"
        subtitle="Compose financial guardrails: budgets, vendor/category gates, rails, dual control, and hard blocks."
      />

      <div className="mb-8 grid gap-6 lg:grid-cols-2">
        <PolicyNlPreview />
        <div className="rounded-lg border border-zinc-800 bg-zinc-900/40 p-4">
          <h2 className="text-sm font-medium text-zinc-200">Create policy (draft)</h2>
          <form action={actionCreatePolicy} className="mt-3 space-y-2">
            <input name="name" required placeholder="Name" className="w-full rounded-md border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm" />
            <textarea name="description" placeholder="Description" rows={2} className="w-full rounded-md border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm" />
            <input name="max_amount" type="number" placeholder="Max amount (optional)" className="w-full rounded-md border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm" />
            <button type="submit" className="rounded-md bg-sky-500 px-4 py-2 text-sm font-semibold text-zinc-950">
              Save policy
            </button>
          </form>
        </div>
      </div>

      <div className="space-y-3">
        {state.policies.map((p) => (
          <div key={p.id} className="rounded-lg border border-zinc-800 bg-zinc-950/50 p-4">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <h3 className="font-medium text-white">{p.name}</h3>
                <p className="mt-1 text-sm text-zinc-500">{p.description}</p>
              </div>
              <StatusBadge status={p.status} />
            </div>
            <dl className="mt-3 grid gap-2 text-xs text-zinc-400 sm:grid-cols-3">
              <div>Max amount: {p.max_amount != null ? `$${p.max_amount.toLocaleString()}` : "—"}</div>
              <div>Monthly budget: {p.monthly_budget != null ? `$${p.monthly_budget.toLocaleString()}` : "—"}</div>
              <div>Dual approval &gt;: {p.require_two_approvals_above_amount ?? "—"}</div>
            </dl>
            <div className="mt-3 flex gap-2">
              <form action={actionSetPolicyStatus.bind(null, p.id, p.status === "active" ? "disabled" : "active")}>
                <button type="submit" className="text-xs text-sky-400 hover:underline">
                  {p.status === "active" ? "Disable" : "Enable"}
                </button>
              </form>
              <Link href="/dashboard/audit" className="text-xs text-zinc-500 hover:text-zinc-300">
                View evaluation logs →
              </Link>
            </div>
            <details className="mt-3">
              <summary className="cursor-pointer text-xs text-zinc-500">Advanced JSON view</summary>
              <pre className="mt-2 max-h-48 overflow-auto rounded border border-zinc-800 bg-black/30 p-2 text-[10px] text-zinc-400">
                {JSON.stringify(p, null, 2)}
              </pre>
            </details>
          </div>
        ))}
      </div>
    </div>
  );
}
