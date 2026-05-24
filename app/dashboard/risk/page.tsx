import Link from "next/link";
import { PageHeader } from "@/components/page-header";
import { RiskBadge } from "@/components/risk-badge";
import { StatusBadge } from "@/components/status-badge";
import { getState } from "@/lib/store";
import { actionFreezeAgent, actionFreezeWallet } from "../actions";

export default function RiskPage() {
  const state = getState();

  return (
    <div>
      <PageHeader
        title="Risk"
        subtitle="Live posture across policy violations, blocked settlements, velocity anomalies, and dual-control debt."
      />
      <div className="mb-8 rounded-lg border border-zinc-800 bg-zinc-900/40 p-4 text-sm text-zinc-400">
        Organization risk score (composite):{" "}
        <span className="font-mono text-lg text-white">
          {Math.min(
            100,
            42 +
              state.invoices.filter((i) => i.status === "blocked").length * 4 +
              state.risk_alerts.filter((r) => r.status === "open").length * 3
          )}
          /100
        </span>
      </div>
      <div className="space-y-3">
        {state.risk_alerts.map((r) => (
          <div key={r.id} className="flex flex-col gap-3 rounded-lg border border-zinc-800 bg-zinc-950/50 p-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <RiskBadge level={r.severity} />
                <StatusBadge status={r.status} />
              </div>
              <h3 className="mt-2 font-medium text-white">{r.title}</h3>
              <p className="mt-1 text-sm text-zinc-500">{r.description}</p>
              <div className="mt-2 flex flex-wrap gap-3 text-xs text-sky-400">
                {r.agent_id ? (
                  <Link href={`/dashboard/agents/${r.agent_id}`} className="hover:underline">
                    Agent
                  </Link>
                ) : null}
                {r.invoice_id ? (
                  <Link href={`/dashboard/invoices/${r.invoice_id}`} className="hover:underline">
                    Invoice
                  </Link>
                ) : null}
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              {r.agent_id ? (
                <form action={actionFreezeAgent.bind(null, r.agent_id, true)}>
                  <button type="submit" className="rounded border border-red-900/40 px-2 py-1 text-xs text-red-300">
                    Freeze agent
                  </button>
                </form>
              ) : null}
              <form action={actionFreezeWallet.bind(null, "wal_pyusd_commerce", true)}>
                <button type="submit" className="rounded border border-zinc-700 px-2 py-1 text-xs text-zinc-300">
                  Freeze PYUSD wallet
                </button>
              </form>
              <Link href="/dashboard/policies" className="rounded border border-zinc-700 px-2 py-1 text-xs text-zinc-300 hover:bg-zinc-900">
                New policy
              </Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
