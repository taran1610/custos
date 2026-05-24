import Link from "next/link";
import { PageHeader } from "@/components/page-header";
import { StatusBadge } from "@/components/status-badge";
import { getState } from "@/lib/store";

export default function ReconciliationPage() {
  const state = getState();

  return (
    <div>
      <PageHeader
        title="Reconciliation"
        subtitle="Match paid invoices to simulated transactions, resolve exceptions, and prepare ERP export payloads."
      />
      <a
        href="/api/export/reconciliation"
        className="mb-6 inline-flex rounded-md border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm text-zinc-100 hover:bg-zinc-800"
      >
        Export reconciliation CSV
      </a>
      <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {["QuickBooks", "Xero", "NetSuite", "SAP"].map((name) => (
          <div key={name} className="rounded-lg border border-zinc-800 bg-zinc-900/40 p-3 text-sm">
            <div className="font-medium text-zinc-200">{name}</div>
            <p className="mt-1 text-xs text-amber-500/90">Coming soon — connector simulated in MVP.</p>
          </div>
        ))}
      </div>
      <table className="data-table">
        <thead>
          <tr>
            <th>Record</th>
            <th>Invoice</th>
            <th>Transaction</th>
            <th>System</th>
            <th>Status</th>
            <th>Exported</th>
          </tr>
        </thead>
        <tbody>
          {state.reconciliation_records.map((r) => (
            <tr key={r.id}>
              <td className="font-mono text-xs">{r.id}</td>
              <td>
                <Link href={`/dashboard/invoices/${r.invoice_id}`} className="text-sky-400 hover:underline">
                  {r.invoice_id}
                </Link>
              </td>
              <td className="font-mono text-xs text-zinc-500">{r.transaction_id}</td>
              <td className="uppercase text-zinc-500">{r.accounting_system}</td>
              <td>
                <StatusBadge status={r.status} />
              </td>
              <td className="text-zinc-400">{r.exported ? "Yes" : "No"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
