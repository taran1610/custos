import Link from "next/link";
import { notFound } from "next/navigation";
import { InvoiceActions } from "@/components/invoice-actions";
import { PageHeader } from "@/components/page-header";
import { RiskBadge } from "@/components/risk-badge";
import { StatusBadge } from "@/components/status-badge";
import { formatMoney } from "@/lib/utils";
import { getState } from "@/lib/store";

export default async function InvoiceDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const state = getState();
  const invoice = state.invoices.find((i) => i.id === id);
  if (!invoice) notFound();
  const agent = state.agents.find((a) => a.id === invoice.assigned_agent_id);
  const vendor = state.vendors.find((v) => v.id === invoice.vendor_id);
  const audits = state.audit_logs.filter((l) => l.resource_id === invoice.id).slice(0, 20);

  return (
    <div>
      <PageHeader title={`Invoice — ${invoice.vendor_name}`} subtitle={`${invoice.id} · ${invoice.category}`}>
        <Link href="/dashboard/invoices" className="text-xs text-zinc-500 hover:text-zinc-300">
          ← Invoices
        </Link>
      </PageHeader>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          <div className="rounded-lg border border-zinc-800 bg-zinc-900/40 p-4">
            <h2 className="text-sm font-medium text-zinc-200">Details</h2>
            <dl className="mt-3 grid gap-2 text-sm sm:grid-cols-2">
              <div>
                <dt className="text-zinc-500">Amount</dt>
                <dd className="font-mono text-lg text-white">{formatMoney(invoice.amount, invoice.currency)}</dd>
              </div>
              <div>
                <dt className="text-zinc-500">Due date</dt>
                <dd className="text-zinc-200">{invoice.due_date}</dd>
              </div>
              <div>
                <dt className="text-zinc-500">Assigned agent</dt>
                <dd className="text-zinc-200">{agent?.name ?? "—"}</dd>
              </div>
              <div>
                <dt className="text-zinc-500">Vendor profile</dt>
                <dd className="text-zinc-200">
                  {vendor?.name} · {vendor?.approved ? "Approved" : "Not approved"}
                </dd>
              </div>
              <div>
                <dt className="text-zinc-500">Status</dt>
                <dd className="mt-1">
                  <StatusBadge status={invoice.status} />
                </dd>
              </div>
              <div>
                <dt className="text-zinc-500">Reconciliation</dt>
                <dd className="text-zinc-200">{invoice.reconciliation_status}</dd>
              </div>
            </dl>
          </div>

          <div className="rounded-lg border border-zinc-800 bg-zinc-900/40 p-4">
            <h2 className="text-sm font-medium text-zinc-200">Policy check</h2>
            {invoice.policy_result ? (
              <div className="mt-3 space-y-3 text-sm">
                <div className="flex flex-wrap gap-2">
                  <StatusBadge status={invoice.policy_result.result} />
                  <RiskBadge level={invoice.policy_result.risk_level} />
                  <span className="text-zinc-500">Approvals required: {invoice.policy_result.required_approvals}</span>
                </div>
                <p className="text-zinc-300">{invoice.policy_result.reason}</p>
                <div className="grid gap-2 md:grid-cols-2">
                  <div>
                    <h3 className="text-xs font-semibold uppercase text-emerald-500">Passed</h3>
                    <ul className="mt-1 list-disc pl-4 text-zinc-400">
                      {invoice.policy_result.passed_rules.map((r) => (
                        <li key={r}>{r}</li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <h3 className="text-xs font-semibold uppercase text-red-500">Failed</h3>
                    <ul className="mt-1 list-disc pl-4 text-zinc-400">
                      {invoice.policy_result.failed_rules.length === 0 ? (
                        <li>None</li>
                      ) : (
                        invoice.policy_result.failed_rules.map((r) => (
                          <li key={r}>{r}</li>
                        ))
                      )}
                    </ul>
                  </div>
                </div>
              </div>
            ) : (
              <p className="mt-2 text-sm text-zinc-500">Run policy check to evaluate this invoice.</p>
            )}
          </div>

          <div className="rounded-lg border border-zinc-800 bg-zinc-900/40 p-4">
            <h2 className="text-sm font-medium text-zinc-200">Actions</h2>
            <div className="mt-3">
              <InvoiceActions invoice={invoice} agents={state.agents.map((a) => ({ id: a.id, name: a.name }))} />
            </div>
          </div>
        </div>

        <div>
          <div className="rounded-lg border border-zinc-800 bg-zinc-900/40 p-4">
            <h2 className="text-sm font-medium text-zinc-200">Audit timeline</h2>
            <ul className="mt-3 space-y-3 border-l border-zinc-800 pl-3 text-xs">
              {audits.map((a) => (
                <li key={a.id} className="relative">
                  <span className="absolute -left-[17px] top-1 h-2 w-2 rounded-full bg-zinc-600" />
                  <div className="text-zinc-500">{new Date(a.timestamp).toLocaleString()}</div>
                  <div className="text-zinc-200">
                    {a.actor_name} · {a.action}
                  </div>
                  <div className="text-zinc-500">{a.reason}</div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
