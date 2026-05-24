import { ComplianceDisclaimer } from "@/components/compliance-disclaimer";
import { DemoModeBadge } from "@/components/demo-mode-badge";
import { PageHeader } from "@/components/page-header";
import { isDemoMode, isSupabaseConfigured } from "@/lib/env";
import { actionResetDemo } from "../actions";

export default function SettingsPage() {
  return (
    <div>
      <PageHeader title="Settings" subtitle="Organization controls, security posture, and integration placeholders." />
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-lg border border-zinc-800 bg-zinc-900/40 p-4">
          <h2 className="text-sm font-medium text-zinc-200">Organization</h2>
          <p className="mt-2 text-sm text-zinc-500">Acme AI Operations Inc. · AI infrastructure & enterprise software</p>
          <div className="mt-3 flex items-center gap-2">
            <span className="text-xs text-zinc-500">Data plane:</span>
            {isDemoMode() ? <DemoModeBadge /> : <span className="text-xs text-emerald-400">Supabase connected</span>}
          </div>
        </section>
        <section className="rounded-lg border border-zinc-800 bg-zinc-900/40 p-4">
          <h2 className="text-sm font-medium text-zinc-200">Environment</h2>
          <ul className="mt-2 space-y-1 font-mono text-xs text-zinc-500">
            <li>NEXT_PUBLIC_SUPABASE_URL: {process.env.NEXT_PUBLIC_SUPABASE_URL ? "set" : "missing"}</li>
            <li>NEXT_PUBLIC_SUPABASE_ANON_KEY: {process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ? "set" : "missing"}</li>
            <li>SUPABASE_SERVICE_ROLE_KEY: {process.env.SUPABASE_SERVICE_ROLE_KEY ? "set" : "optional"}</li>
          </ul>
          <p className="mt-3 text-xs text-zinc-500">
            Supabase configured: {isSupabaseConfigured() ? "yes" : "no"} — MVP still uses in-memory demo store for mutations.
          </p>
        </section>
        <section className="rounded-lg border border-zinc-800 bg-zinc-900/40 p-4 lg:col-span-2">
          <h2 className="text-sm font-medium text-zinc-200">Security & compliance toggles (mock)</h2>
          <ul className="mt-3 grid gap-2 text-sm text-zinc-400 sm:grid-cols-2">
            <li>☑ Require approval above threshold</li>
            <li>☑ Two-person approval on high materiality</li>
            <li>☑ Agent freeze automation hooks</li>
            <li>☑ Risk alerts to #finance-ops</li>
            <li>☐ Business hours enforcement (policy exists, disabled)</li>
            <li>☑ New vendor approval required</li>
            <li>☑ Monthly budget enforcement</li>
          </ul>
        </section>
        <section className="rounded-lg border border-zinc-800 bg-zinc-900/40 p-4 lg:col-span-2">
          <h2 className="text-sm font-medium text-zinc-200">Roles</h2>
          <p className="mt-2 text-sm text-zinc-500">
            Owner, Admin, Finance Manager, Approver, Developer, Viewer — mapped to Acme seed users in demo data.
          </p>
        </section>
        <section className="rounded-lg border border-zinc-800 bg-zinc-900/40 p-4 lg:col-span-2">
          <h2 className="text-sm font-medium text-zinc-200">Demo data</h2>
          <p className="mt-2 text-sm text-zinc-500">
            Reset the in-memory ledger to the Acme seed dataset (agents, invoices, approvals, audit trail).
          </p>
          <form action={actionResetDemo} className="mt-3">
            <button
              type="submit"
              className="rounded-md border border-amber-800/50 bg-amber-950/40 px-4 py-2 text-sm font-medium text-amber-200 hover:bg-amber-950/60"
            >
              Reset demo store
            </button>
          </form>
        </section>
        <section className="rounded-lg border border-zinc-800 bg-zinc-900/40 p-4 lg:col-span-2">
          <h2 className="text-sm font-medium text-zinc-200">API keys & webhooks</h2>
          <p className="mt-2 text-sm text-zinc-500">
            API keys and webhook subscriptions are simulated. Custos will issue scoped keys per agent with policy-bound rate limits.
          </p>
        </section>
        <section className="rounded-lg border border-amber-900/40 bg-amber-950/20 p-4 lg:col-span-2">
          <h2 className="text-sm font-medium text-amber-200">Compliance</h2>
          <div className="mt-2">
            <ComplianceDisclaimer />
          </div>
        </section>
      </div>
    </div>
  );
}
