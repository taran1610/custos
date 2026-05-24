import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/page-header";
import { RiskBadge } from "@/components/risk-badge";
import { StatusBadge } from "@/components/status-badge";
import { formatMoney } from "@/lib/utils";
import { getState } from "@/lib/store";
import { actionToggleFreezeAgent } from "../../actions";

export default async function AgentDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const state = getState();
  const agent = state.agents.find((a) => a.id === id);
  if (!agent) notFound();

  const policies = state.policies.filter((p) => agent.policy_ids.includes(p.id));
  const wallet = state.wallets.find((w) => w.id === agent.wallet_id);
  const txs = state.transactions.filter((t) => t.agent_id === agent.id).slice(0, 8);
  const invs = state.invoices.filter((i) => i.assigned_agent_id === agent.id).slice(0, 8);
  const audits = state.audit_logs.filter((l) => l.resource_id === agent.id || l.metadata?.agent_id === agent.id).slice(0, 12);
  const risks = state.risk_alerts.filter((r) => r.agent_id === agent.id);

  const canExecuteLimited = agent.permission_scopes.includes("payment.execute_limited");
  const canReadAudit = agent.permission_scopes.includes("audit.read");

  return (
    <div>
      <PageHeader title={agent.name} subtitle={agent.description}>
        <form action={actionToggleFreezeAgent.bind(null, agent.id)}>
          <button
            type="submit"
            className="rounded-md border border-zinc-700 bg-zinc-900 px-3 py-1.5 text-xs font-medium text-zinc-100 hover:bg-zinc-800"
          >
            {agent.status === "frozen" ? "Unfreeze agent" : "Freeze agent"}
          </button>
        </form>
        <Link href="/dashboard/agents" className="text-xs text-zinc-500 hover:text-zinc-300">
          ← All agents
        </Link>
      </PageHeader>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="rounded-lg border border-zinc-800 bg-zinc-900/40 p-4 lg:col-span-2">
          <h2 className="text-sm font-medium text-zinc-200">Profile</h2>
          <dl className="mt-3 grid gap-2 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-zinc-500">Status</dt>
              <dd className="mt-1">
                <StatusBadge status={agent.status} />
              </dd>
            </div>
            <div>
              <dt className="text-zinc-500">Trust score</dt>
              <dd className="mt-1 text-zinc-200">{agent.trust_score} / 100</dd>
            </div>
            <div>
              <dt className="text-zinc-500">Wallet balance (denormalized)</dt>
              <dd className="mt-1 font-mono text-zinc-100">{formatMoney(agent.wallet_balance)}</dd>
            </div>
            <div>
              <dt className="text-zinc-500">Preferred rail</dt>
              <dd className="mt-1 uppercase text-zinc-300">{agent.preferred_rail}</dd>
            </div>
            <div>
              <dt className="text-zinc-500">Daily / monthly limits</dt>
              <dd className="mt-1 text-zinc-200">
                {formatMoney(agent.daily_limit)} / {formatMoney(agent.monthly_limit)}
              </dd>
            </div>
            <div>
              <dt className="text-zinc-500">Auto-approval threshold</dt>
              <dd className="mt-1 text-zinc-200">{formatMoney(agent.approval_threshold)}</dd>
            </div>
            <div className="sm:col-span-2">
              <dt className="text-zinc-500">Funding wallet</dt>
              <dd className="mt-1 text-zinc-200">{wallet?.name ?? agent.wallet_id}</dd>
            </div>
          </dl>
        </div>
        <div className="rounded-lg border border-zinc-800 bg-zinc-900/40 p-4">
          <h2 className="text-sm font-medium text-zinc-200">Risk flags</h2>
          {risks.length === 0 ? (
            <p className="mt-3 text-sm text-zinc-500">No open alerts for this agent.</p>
          ) : (
            <ul className="mt-3 space-y-2 text-sm">
              {risks.map((r) => (
                <li key={r.id} className="rounded border border-zinc-800 p-2">
                  <div className="flex justify-between gap-2">
                    <span className="text-zinc-200">{r.title}</span>
                    <RiskBadge level={r.severity} />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <section className="mt-8 rounded-lg border border-zinc-800 bg-zinc-900/30 p-4">
        <h2 className="text-sm font-medium text-zinc-200">Delegated authority</h2>
        <div className="mt-4 grid gap-6 md:grid-cols-2">
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wide text-emerald-400">Can</h3>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-zinc-300">
              {agent.permission_scopes.map((s) => (
                <li key={s}>{s.replace(/_/g, " ")}</li>
              ))}
              {canExecuteLimited ? <li>Initiate simulated payments within policy envelope</li> : null}
              {canReadAudit ? <li>Read audit entries for owned resources</li> : null}
            </ul>
          </div>
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wide text-red-400">Cannot</h3>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-zinc-400">
              {!agent.permission_scopes.includes("payment.execute_limited") ? (
                <li>Execute uncapped settlements without human gate</li>
              ) : null}
              <li>Override blocked policy outcomes</li>
              <li>Bypass dual-control countersignatures</li>
              <li>Move real funds (Custos MVP is simulated)</li>
            </ul>
          </div>
          <div className="md:col-span-2">
            <h3 className="text-xs font-semibold uppercase tracking-wide text-amber-400">Requires human approval</h3>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-zinc-300">
              <li>Invoices above {formatMoney(agent.approval_threshold)} auto-approval threshold</li>
              <li>New vendor spend when vendor profile is not approved</li>
              <li>Dual-control paths configured in active policies</li>
            </ul>
          </div>
        </div>
      </section>

      <section className="mt-8">
        <h2 className="text-sm font-medium text-zinc-200">Assigned policies</h2>
        <ul className="mt-2 space-y-2 text-sm text-zinc-400">
          {policies.map((p) => (
            <li key={p.id}>
              <Link href="/dashboard/policies" className="text-sky-400 hover:underline">
                {p.name}
              </Link>{" "}
              — <StatusBadge status={p.status} />
            </li>
          ))}
        </ul>
      </section>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <section>
          <h2 className="text-sm font-medium text-zinc-200">Recent transactions</h2>
          <table className="data-table mt-2">
            <thead>
              <tr>
                <th>ID</th>
                <th>Amount</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {txs.map((t) => (
                <tr key={t.id}>
                  <td className="font-mono text-xs text-zinc-500">{t.id}</td>
                  <td className="tabular-nums">{formatMoney(t.amount, t.currency)}</td>
                  <td>
                    <StatusBadge status={t.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
        <section>
          <h2 className="text-sm font-medium text-zinc-200">Invoices handled</h2>
          <table className="data-table mt-2">
            <thead>
              <tr>
                <th>Vendor</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {invs.map((i) => (
                <tr key={i.id}>
                  <td>
                    <Link href={`/dashboard/invoices/${i.id}`} className="text-sky-400 hover:underline">
                      {i.vendor_name}
                    </Link>
                  </td>
                  <td>
                    <StatusBadge status={i.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      </div>

      <section className="mt-8">
        <h2 className="text-sm font-medium text-zinc-200">Audit timeline</h2>
        <ul className="mt-3 space-y-2 border-l border-zinc-800 pl-4 text-sm">
          {audits.map((a) => (
            <li key={a.id} className="relative">
              <span className="absolute -left-[21px] top-1.5 h-2 w-2 rounded-full bg-zinc-600" />
              <div className="text-zinc-500">{new Date(a.timestamp).toLocaleString()}</div>
              <div className="text-zinc-200">
                {a.actor_name} — {a.action}
              </div>
              <div className="text-zinc-500">{a.reason}</div>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
