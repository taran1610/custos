import Link from "next/link";
import { MetricCard } from "@/components/metric-card";
import { PageHeader } from "@/components/page-header";
import { RiskBadge } from "@/components/risk-badge";
import { StatusBadge } from "@/components/status-badge";
import { formatMoney } from "@/lib/utils";
import { getState } from "@/lib/store";
import { metricsFromState } from "@/lib/domain";

export default function DashboardOverviewPage() {
  const state = getState();
  const m = metricsFromState(state);
  const recentInvoices = state.invoices.slice(0, 6);
  const pendingApprovals = state.approvals.filter((a) => a.status === "pending" || a.status === "escalated").slice(0, 4);
  const alerts = state.risk_alerts.filter((r) => r.status === "open").slice(0, 4);
  const fiat = state.transactions.filter((t) => t.rail === "fiat" && t.status === "completed").reduce((s, t) => s + t.amount, 0);
  const usdc = state.transactions.filter((t) => t.rail === "usdc" && t.status === "completed").reduce((s, t) => s + t.amount, 0);
  const pyusd = state.transactions.filter((t) => t.rail === "pyusd" && t.status === "completed").reduce((s, t) => s + t.amount, 0);
  const topAgents = [...state.agents]
    .map((a) => ({
      ...a,
      spend: state.invoices.filter((i) => i.assigned_agent_id === a.id && (i.status === "paid" || i.status === "reconciled")).reduce((s, i) => s + i.amount, 0),
    }))
    .sort((x, y) => y.spend - x.spend)
    .slice(0, 4);

  return (
    <div>
      <PageHeader
        title="Agent Financial Control Plane"
        subtitle="Monitor, approve, and govern autonomous financial actions across your organization."
      />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard label="Agent-controlled spend (settled)" value={formatMoney(m.totalSpend)} hint="Paid + reconciled invoices" trend="up" />
        <MetricCard label="Pending approvals" value={String(m.pendingApprovals)} hint="Human gates in queue" />
        <MetricCard label="Simulated payments" value={String(m.paymentsProcessed)} hint="Completed transactions" trend="flat" />
        <MetricCard label="Policy blocks" value={String(m.policyViolationsBlocked)} hint="Invoices in blocked state" trend="down" />
        <MetricCard label="Active agents" value={String(m.activeAgents)} />
        <MetricCard label="Monthly payment volume (proxy)" value={formatMoney(m.monthlyVolume)} hint="Includes simulated rails mix" />
        <MetricCard label="Auto-approval rate" value={`${m.autoApprovalRate}%`} hint="Share of invoices auto-approved" />
        <MetricCard label="Organization risk score" value={`${m.riskScore}/100`} hint="Composite model (demo)" />
      </div>

      <div className="mt-10 grid gap-6 lg:grid-cols-3">
        <section className="rounded-lg border border-zinc-800 bg-zinc-950/40 p-4 lg:col-span-2">
          <h2 className="text-sm font-medium text-zinc-200">Recent invoices</h2>
          <table className="data-table mt-3">
            <thead>
              <tr>
                <th>Vendor</th>
                <th>Amount</th>
                <th>Status</th>
                <th>Rail</th>
              </tr>
            </thead>
            <tbody>
              {recentInvoices.map((inv) => (
                <tr key={inv.id}>
                  <td>
                    <Link href={`/dashboard/invoices/${inv.id}`} className="text-sky-400 hover:underline">
                      {inv.vendor_name}
                    </Link>
                  </td>
                  <td className="tabular-nums">{formatMoney(inv.amount, inv.currency)}</td>
                  <td>
                    <StatusBadge status={inv.status} />
                  </td>
                  <td className="text-zinc-400">{inv.payment_rail.toUpperCase()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        <section className="rounded-lg border border-zinc-800 bg-zinc-950/40 p-4">
          <h2 className="text-sm font-medium text-zinc-200">Spending by rail</h2>
          <ul className="mt-4 space-y-3 text-sm">
            <li className="flex justify-between border-b border-zinc-800/80 pb-2">
              <span className="text-zinc-400">Fiat / ACH (sim)</span>
              <span className="tabular-nums text-zinc-100">{formatMoney(fiat)}</span>
            </li>
            <li className="flex justify-between border-b border-zinc-800/80 pb-2">
              <span className="text-zinc-400">USDC</span>
              <span className="tabular-nums text-zinc-100">{formatMoney(usdc)}</span>
            </li>
            <li className="flex justify-between">
              <span className="text-zinc-400">PYUSD</span>
              <span className="tabular-nums text-zinc-100">{formatMoney(pyusd)}</span>
            </li>
          </ul>
        </section>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <section className="rounded-lg border border-zinc-800 bg-zinc-950/40 p-4">
          <h2 className="text-sm font-medium text-zinc-200">Pending approval cards</h2>
          <div className="mt-3 space-y-3">
            {pendingApprovals.length === 0 ? (
              <p className="text-sm text-zinc-500">No pending approvals.</p>
            ) : (
              pendingApprovals.map((a) => (
                <div key={a.id} className="rounded-md border border-zinc-800 bg-zinc-900/50 p-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-medium text-zinc-100">{a.type.replace(/_/g, " ")}</span>
                    <RiskBadge level={a.risk_level} />
                  </div>
                  <p className="mt-1 text-xs text-zinc-500">{a.reason}</p>
                  <div className="mt-2 flex items-center justify-between text-xs text-zinc-400">
                    <span>
                      Approvals {a.current_approvals.length}/{a.required_approvers}
                    </span>
                    <span className="tabular-nums">{formatMoney(a.amount)}</span>
                  </div>
                  <Link href="/dashboard/approvals" className="mt-2 inline-block text-xs text-sky-400 hover:underline">
                    Open queue →
                  </Link>
                </div>
              ))
            )}
          </div>
        </section>

        <section className="rounded-lg border border-zinc-800 bg-zinc-950/40 p-4">
          <h2 className="text-sm font-medium text-zinc-200">Risk alerts</h2>
          <div className="mt-3 space-y-3">
            {alerts.map((r) => (
              <div key={r.id} className="rounded-md border border-zinc-800 bg-zinc-900/50 p-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm text-zinc-100">{r.title}</span>
                  <RiskBadge level={r.severity} />
                </div>
                <p className="mt-1 text-xs text-zinc-500">{r.description}</p>
              </div>
            ))}
          </div>
        </section>
      </div>

      <section className="mt-6 rounded-lg border border-zinc-800 bg-zinc-950/40 p-4">
        <h2 className="text-sm font-medium text-zinc-200">Top agents by settled spend</h2>
        <table className="data-table mt-3">
          <thead>
            <tr>
              <th>Agent</th>
              <th>Trust</th>
              <th>Settled</th>
            </tr>
          </thead>
          <tbody>
            {topAgents.map((a) => (
              <tr key={a.id}>
                <td>
                  <Link href={`/dashboard/agents/${a.id}`} className="text-sky-400 hover:underline">
                    {a.name}
                  </Link>
                </td>
                <td>{a.trust_score}</td>
                <td className="tabular-nums">{formatMoney(a.spend)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}
