import Link from "next/link";
import { PageHeader } from "@/components/page-header";
import { StatusBadge } from "@/components/status-badge";
import { formatMoney } from "@/lib/utils";
import { getState } from "@/lib/store";

export default function TransactionsPage() {
  const state = getState();

  return (
    <div>
      <PageHeader title="Transactions" subtitle="Simulated ledger: payments, refunds, transfers, failures, and blocked attempts." />
      <table className="data-table">
        <thead>
          <tr>
            <th>ID</th>
            <th>Type</th>
            <th>Amount</th>
            <th>Rail</th>
            <th>Status</th>
            <th>Hash</th>
          </tr>
        </thead>
        <tbody>
          {state.transactions.map((t) => (
            <tr key={t.id}>
              <td className="font-mono text-xs text-zinc-500">{t.id}</td>
              <td className="capitalize text-zinc-300">{t.type}</td>
              <td className="tabular-nums">{formatMoney(t.amount, t.currency)}</td>
              <td className="text-xs uppercase text-zinc-500">{t.rail}</td>
              <td>
                <StatusBadge status={t.status} />
              </td>
              <td className="font-mono text-[10px] text-zinc-500">{t.transaction_hash ?? "—"}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="mt-4 text-xs text-zinc-500">
        Drill into{" "}
        <Link href="/dashboard/reconciliation" className="text-sky-400 hover:underline">
          reconciliation
        </Link>{" "}
        to match invoices to transactions.
      </p>
    </div>
  );
}
