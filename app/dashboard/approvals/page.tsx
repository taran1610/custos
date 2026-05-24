import { PageHeader } from "@/components/page-header";
import { RiskBadge } from "@/components/risk-badge";
import { StatusBadge } from "@/components/status-badge";
import { formatMoney } from "@/lib/utils";
import { getState } from "@/lib/store";
import { actionResolveApproval } from "../actions";

export default function ApprovalsPage() {
  const state = getState();

  return (
    <div>
      <PageHeader
        title="Approvals"
        subtitle="Human gates for payments, new vendors, limit increases, refunds, and policy exceptions."
      />
      <table className="data-table">
        <thead>
          <tr>
            <th>Type</th>
            <th>Amount</th>
            <th>Risk</th>
            <th>Status</th>
            <th>Progress</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {state.approvals.map((a) => (
            <tr key={a.id}>
              <td className="max-w-xs truncate">{a.type.replace(/_/g, " ")}</td>
              <td className="tabular-nums">{formatMoney(a.amount)}</td>
              <td>
                <RiskBadge level={a.risk_level} />
              </td>
              <td>
                <StatusBadge status={a.status} />
              </td>
              <td className="text-xs text-zinc-400">
                {a.current_approvals.length}/{a.required_approvers}
              </td>
              <td>
                <div className="flex flex-wrap gap-1">
                  <form action={actionResolveApproval.bind(null, a.id, "approved", "usr_maya")}>
                    <button type="submit" className="rounded border border-emerald-800/50 px-2 py-0.5 text-[11px] text-emerald-300">
                      +Maya
                    </button>
                  </form>
                  <form action={actionResolveApproval.bind(null, a.id, "approved", "usr_daniel")}>
                    <button type="submit" className="rounded border border-emerald-800/50 px-2 py-0.5 text-[11px] text-emerald-300">
                      +Daniel
                    </button>
                  </form>
                  <form action={actionResolveApproval.bind(null, a.id, "rejected", "usr_taran")}>
                    <button type="submit" className="rounded border border-red-900/40 px-2 py-0.5 text-[11px] text-red-300">
                      Reject
                    </button>
                  </form>
                  <form action={actionResolveApproval.bind(null, a.id, "escalated", "usr_maya")}>
                    <button type="submit" className="rounded border border-violet-800/40 px-2 py-0.5 text-[11px] text-violet-300">
                      Escalate
                    </button>
                  </form>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
