"use client";

import { useState, useTransition } from "react";
import {
  actionApproveInvoice,
  actionAssignInvoice,
  actionIssueRefund,
  actionReconcile,
  actionRejectInvoice,
  actionRunPolicyCheck,
  actionSimulatePayment,
} from "@/app/dashboard/actions";
import { useToast } from "@/components/toast-provider";
import type { Invoice, Rail } from "@/lib/types";

export function InvoiceActions({ invoice, agents }: { invoice: Invoice; agents: { id: string; name: string }[] }) {
  const [pending, start] = useTransition();
  const toast = useToast();
  const [agentId, setAgentId] = useState(invoice.assigned_agent_id ?? "");
  const [rail, setRail] = useState<Rail>(invoice.payment_rail);

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          disabled={pending}
          className="rounded-md border border-zinc-700 bg-zinc-900 px-3 py-1.5 text-xs font-medium hover:bg-zinc-800 disabled:opacity-50"
          onClick={() =>
            start(async () => {
              const r = await actionRunPolicyCheck(invoice.id);
              if ("error" in r) toast(r.error, "error");
              else toast(`Policy: ${r.result.result}`, "success");
            })
          }
        >
          Run policy check
        </button>
        <button
          type="button"
          disabled={pending || invoice.status !== "needs_approval"}
          className="rounded-md border border-emerald-800/60 bg-emerald-950/40 px-3 py-1.5 text-xs font-medium text-emerald-200 hover:bg-emerald-950 disabled:opacity-40"
          onClick={() =>
            start(async () => {
              await actionApproveInvoice(invoice.id);
              toast("Invoice approved for settlement", "success");
            })
          }
        >
          Approve
        </button>
        <button
          type="button"
          disabled={pending}
          className="rounded-md border border-red-900/50 bg-red-950/30 px-3 py-1.5 text-xs font-medium text-red-200 hover:bg-red-950/50 disabled:opacity-50"
          onClick={() =>
            start(async () => {
              await actionRejectInvoice(invoice.id, "Rejected from invoice console");
              toast("Invoice rejected", "default");
            })
          }
        >
          Reject
        </button>
        <button
          type="button"
          disabled={pending || invoice.status !== "paid"}
          className="rounded-md border border-violet-800/50 bg-violet-950/30 px-3 py-1.5 text-xs font-medium text-violet-200 hover:bg-violet-950/50 disabled:opacity-40"
          onClick={() =>
            start(async () => {
              await actionReconcile(invoice.id);
              toast("Reconciled", "success");
            })
          }
        >
          Reconcile
        </button>
        <button
          type="button"
          disabled={pending || !["paid", "reconciled"].includes(invoice.status)}
          className="rounded-md border border-zinc-700 bg-zinc-900 px-3 py-1.5 text-xs font-medium text-zinc-300 hover:bg-zinc-800 disabled:opacity-40"
          onClick={() =>
            start(async () => {
              await actionIssueRefund(invoice.id);
              toast("Simulated refund credited to wallet", "success");
            })
          }
        >
          Issue refund
        </button>
      </div>
      <div className="flex flex-wrap items-center gap-2 text-xs">
        <span className="text-zinc-500">Assign agent</span>
        <select
          value={agentId}
          onChange={(e) => setAgentId(e.target.value)}
          className="rounded-md border border-zinc-800 bg-zinc-900 px-2 py-1.5 text-zinc-200"
        >
          <option value="" disabled>
            Select…
          </option>
          {agents.map((a) => (
            <option key={a.id} value={a.id}>
              {a.name}
            </option>
          ))}
        </select>
        <button
          type="button"
          disabled={pending || !agentId}
          className="rounded-md border border-zinc-700 bg-zinc-900 px-2 py-1.5 font-medium hover:bg-zinc-800 disabled:opacity-40"
          onClick={() =>
            start(async () => {
              await actionAssignInvoice(invoice.id, agentId);
              toast("Agent assigned — run policy check next", "success");
            })
          }
        >
          Apply
        </button>
        <span className="ml-2 text-zinc-500">Simulated rail</span>
        <select
          value={rail}
          onChange={(e) => setRail(e.target.value as Rail)}
          className="rounded-md border border-zinc-800 bg-zinc-900 px-2 py-1.5 text-zinc-200"
        >
          {(["fiat", "usdc", "pyusd", "stripe"] as const).map((r) => (
            <option key={r} value={r}>
              {r.toUpperCase()}
            </option>
          ))}
        </select>
        <button
          type="button"
          disabled={pending}
          className="rounded-md border border-sky-800/60 bg-sky-950/40 px-2 py-1.5 font-medium text-sky-200 hover:bg-sky-950 disabled:opacity-50"
          onClick={() =>
            start(async () => {
              const r = await actionSimulatePayment(invoice.id, rail);
              if ("error" in r) toast(r.error ?? "Payment failed", "error");
              else toast(`Paid — ${r.transaction?.transaction_hash}`, "success");
            })
          }
        >
          Simulate payment
        </button>
      </div>
    </div>
  );
}
