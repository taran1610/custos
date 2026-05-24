import { PageHeader } from "@/components/page-header";
import { getState } from "@/lib/store";

export default function AuditPage() {
  const state = getState();
  const logs = [...state.audit_logs].sort((a, b) => (a.timestamp < b.timestamp ? 1 : -1)).slice(0, 80);

  return (
    <div>
      <PageHeader
        title="Audit logs"
        subtitle="Immutable-style ledger of who acted, what changed, which policy applied, and the outcome — tuned for investor and design-partner reviews."
      />
      <ul className="space-y-3">
        {logs.map((l) => (
          <li key={l.id} className="rounded-lg border border-zinc-800 bg-zinc-900/40 p-4 text-sm">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-zinc-500">
              <span>{new Date(l.timestamp).toLocaleString()}</span>
              <span className="font-mono">{l.ip_address}</span>
            </div>
            <div className="mt-1 text-zinc-100">
              <span className="font-medium text-sky-300">{l.actor_name}</span>{" "}
              <span className="text-zinc-500">({l.actor_type})</span> · {l.action}
            </div>
            <div className="mt-1 text-xs text-zinc-400">
              {l.resource_type} / {l.resource_id} · result: {l.result}
            </div>
            <p className="mt-2 text-zinc-400">{l.reason}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
