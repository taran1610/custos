import Link from "next/link";
import { PageHeader } from "@/components/page-header";
import { StatusBadge } from "@/components/status-badge";
import { formatMoney } from "@/lib/utils";
import { getState } from "@/lib/store";
import { actionCreateInvoice } from "../actions";

export default async function InvoicesPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q } = await searchParams;
  const state = getState();
  const term = (q ?? "").toLowerCase();
  const list = term
    ? state.invoices.filter(
        (i) =>
          i.vendor_name.toLowerCase().includes(term) ||
          i.id.toLowerCase().includes(term) ||
          i.category.toLowerCase().includes(term)
      )
    : state.invoices;

  return (
    <div>
      <PageHeader
        title="Invoices"
        subtitle="AI invoice autopilot: intake, policy evaluation, approvals, simulated settlement, and reconciliation."
      />

      <details className="mb-8 rounded-lg border border-zinc-800 bg-zinc-900/40 p-4">
        <summary className="cursor-pointer text-sm font-medium text-zinc-200">Create invoice</summary>
        <form action={actionCreateInvoice} className="mt-4 grid gap-3 sm:grid-cols-2">
          <input name="vendor_name" placeholder="Vendor name" required className="rounded-md border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm" />
          <input name="amount" type="number" placeholder="Amount" required className="rounded-md border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm" />
          <input name="currency" placeholder="Currency" defaultValue="USD" className="rounded-md border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm" />
          <input name="category" placeholder="Category" defaultValue="Software" className="rounded-md border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm" />
          <input name="due_date" type="date" required className="rounded-md border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm sm:col-span-2" />
          <select name="agent_id" required className="rounded-md border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm sm:col-span-2">
            <option value="">Assign agent…</option>
            {state.agents.map((a) => (
              <option key={a.id} value={a.id}>
                {a.name}
              </option>
            ))}
          </select>
          <select name="rail" className="rounded-md border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm">
            <option value="fiat">Fiat</option>
            <option value="usdc">USDC</option>
            <option value="pyusd">PYUSD</option>
            <option value="stripe">Stripe</option>
          </select>
          <button type="submit" className="rounded-md bg-sky-500 px-4 py-2 text-sm font-semibold text-zinc-950 sm:col-span-2">
            Create & queue policy check
          </button>
        </form>
      </details>

      <p className="mb-4 text-xs text-zinc-500">
        Filter from top nav search. {term ? `Showing matches for “${q}”.` : "Showing all invoices."}
      </p>

      <table className="data-table">
        <thead>
          <tr>
            <th>Vendor</th>
            <th>Amount</th>
            <th>Category</th>
            <th>Due</th>
            <th>Status</th>
            <th>Rail</th>
          </tr>
        </thead>
        <tbody>
          {list.map((inv) => (
            <tr key={inv.id}>
              <td>
                <Link href={`/dashboard/invoices/${inv.id}`} className="text-sky-400 hover:underline">
                  {inv.vendor_name}
                </Link>
                <div className="font-mono text-[10px] text-zinc-600">{inv.id}</div>
              </td>
              <td className="tabular-nums">{formatMoney(inv.amount, inv.currency)}</td>
              <td className="text-zinc-400">{inv.category}</td>
              <td className="text-zinc-500">{inv.due_date}</td>
              <td>
                <StatusBadge status={inv.status} />
              </td>
              <td className="text-xs uppercase text-zinc-500">{inv.payment_rail}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
