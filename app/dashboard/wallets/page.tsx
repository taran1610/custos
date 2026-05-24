import { PageHeader } from "@/components/page-header";
import { StatusBadge } from "@/components/status-badge";
import { formatMoney } from "@/lib/utils";
import { getState } from "@/lib/store";
import { actionFundWalletForm, actionToggleFreezeWallet } from "../actions";

export default function WalletsPage() {
  const state = getState();

  return (
    <div>
      <PageHeader
        title="Wallets"
        subtitle="Simulated operating, treasury, and agent-scoped wallets — balances are demo-only and reset on cold start in this MVP."
      />
      <div className="grid gap-4 lg:grid-cols-2">
        {state.wallets.map((w) => (
          <div key={w.id} className="rounded-lg border border-zinc-800 bg-zinc-900/40 p-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h2 className="text-base font-semibold text-white">{w.name}</h2>
                <p className="text-xs uppercase text-zinc-500">{w.rail}</p>
              </div>
              <StatusBadge status={w.status} />
            </div>
            <p className="mt-3 font-mono text-2xl text-zinc-100">
              {formatMoney(w.balance, w.currency)}
            </p>
            <dl className="mt-3 grid grid-cols-2 gap-2 text-xs text-zinc-400">
              <div>
                <dt>Custody</dt>
                <dd className="text-zinc-200">{w.custody_mode.replace(/_/g, " ")}</dd>
              </div>
              <div>
                <dt>Risk</dt>
                <dd className="text-zinc-200">{w.risk_status}</dd>
              </div>
              <div>
                <dt>Daily outflow</dt>
                <dd className="text-zinc-200">{formatMoney(w.daily_outflow, w.currency)}</dd>
              </div>
              <div>
                <dt>Monthly outflow</dt>
                <dd className="text-zinc-200">{formatMoney(w.monthly_outflow, w.currency)}</dd>
              </div>
            </dl>
            <p className="mt-2 text-xs text-zinc-500">
              Agents: {w.assigned_agent_ids.map((id) => state.agents.find((a) => a.id === id)?.name ?? id).join(", ")}
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <form action={actionFundWalletForm} className="flex gap-2">
                <input type="hidden" name="wallet_id" value={w.id} />
                <input
                  name="amount"
                  type="number"
                  defaultValue={10000}
                  className="w-28 rounded border border-zinc-800 bg-zinc-950 px-2 py-1 text-xs text-zinc-100"
                />
                <button type="submit" className="rounded border border-zinc-700 bg-zinc-800 px-2 py-1 text-xs text-zinc-100">
                  Fund (sim)
                </button>
              </form>
              <form action={actionToggleFreezeWallet.bind(null, w.id)}>
                <button type="submit" className="rounded border border-zinc-700 bg-zinc-800 px-2 py-1 text-xs text-zinc-100">
                  {w.status === "frozen" ? "Unfreeze" : "Freeze"}
                </button>
              </form>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
