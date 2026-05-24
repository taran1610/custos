import Link from "next/link";
import { PageHeader } from "@/components/page-header";
import { StatusBadge } from "@/components/status-badge";
import { formatMoney } from "@/lib/utils";
import { getState } from "@/lib/store";
import { actionCreateAgent, actionToggleFreezeAgent } from "../actions";

export default function AgentsPage() {
  const state = getState();

  return (
    <div>
      <PageHeader
        title="Agents"
        subtitle="Identity, delegated authority, and spend envelopes for every autonomous actor touching money."
      />

      <details className="mb-8 rounded-lg border border-zinc-800 bg-zinc-900/40 p-4">
        <summary className="cursor-pointer text-sm font-medium text-zinc-200">Create new agent</summary>
        <form action={actionCreateAgent} className="mt-4 grid gap-3 sm:grid-cols-2">
          <input
            name="name"
            required
            placeholder="Name"
            className="rounded-md border border-zinc-800 bg-zinc-900/80 px-3 py-2 text-sm text-zinc-100"
          />
          <input
            name="role"
            required
            placeholder="Role"
            className="rounded-md border border-zinc-800 bg-zinc-900/80 px-3 py-2 text-sm text-zinc-100"
          />
          <textarea
            name="description"
            placeholder="Description"
            className="rounded-md border border-zinc-800 bg-zinc-900/80 px-3 py-2 text-sm text-zinc-100 sm:col-span-2"
            rows={2}
          />
          <input
            name="daily_limit"
            type="number"
            placeholder="Daily limit"
            className="rounded-md border border-zinc-800 bg-zinc-900/80 px-3 py-2 text-sm text-zinc-100"
            defaultValue={5000}
          />
          <input
            name="monthly_limit"
            type="number"
            placeholder="Monthly limit"
            className="rounded-md border border-zinc-800 bg-zinc-900/80 px-3 py-2 text-sm text-zinc-100"
            defaultValue={50000}
          />
          <input
            name="approval_threshold"
            type="number"
            placeholder="Approval threshold"
            className="rounded-md border border-zinc-800 bg-zinc-900/80 px-3 py-2 text-sm text-zinc-100"
            defaultValue={500}
          />
          <select name="preferred_rail" className="rounded-md border border-zinc-800 bg-zinc-900/80 px-3 py-2 text-sm text-zinc-100">
            <option value="fiat">Fiat</option>
            <option value="usdc">USDC</option>
            <option value="pyusd">PYUSD</option>
            <option value="stripe">Stripe</option>
          </select>
          <button
            type="submit"
            className="rounded-md bg-sky-500 px-4 py-2 text-sm font-semibold text-zinc-950 hover:bg-sky-400 sm:col-span-2"
          >
            Create agent
          </button>
        </form>
      </details>

      <table className="data-table">
        <thead>
          <tr>
            <th>Name</th>
            <th>Role</th>
            <th>Status</th>
            <th>Trust</th>
            <th>Wallet</th>
            <th>Threshold</th>
            <th />
          </tr>
        </thead>
        <tbody>
          {state.agents.map((a) => (
            <tr key={a.id}>
              <td>
                <Link href={`/dashboard/agents/${a.id}`} className="text-sky-400 hover:underline">
                  {a.name}
                </Link>
              </td>
              <td className="text-zinc-400">{a.role}</td>
              <td>
                <StatusBadge status={a.status} />
              </td>
              <td className="tabular-nums">{a.trust_score}</td>
              <td className="tabular-nums">{formatMoney(a.wallet_balance)}</td>
              <td className="tabular-nums">{formatMoney(a.approval_threshold)}</td>
              <td className="text-right">
                <form action={actionToggleFreezeAgent.bind(null, a.id)}>
                  <button type="submit" className="text-xs text-zinc-400 hover:text-zinc-200">
                    {a.status === "frozen" ? "Unfreeze" : "Freeze"}
                  </button>
                </form>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
