import Link from "next/link";
import { ComplianceDisclaimer } from "@/components/compliance-disclaimer";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100">
      <header className="border-b border-zinc-800/80 bg-zinc-950/80 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <span className="text-sm font-semibold tracking-tight">Custos</span>
          <nav className="flex items-center gap-6 text-sm text-zinc-400">
            <a href="#product" className="hover:text-zinc-200">
              Product
            </a>
            <a href="#security" className="hover:text-zinc-200">
              Security
            </a>
            <a href="#pricing" className="hover:text-zinc-200">
              Pricing
            </a>
            <Link
              href="/dashboard"
              className="rounded-md border border-zinc-700 bg-zinc-900 px-3 py-1.5 text-zinc-100 hover:bg-zinc-800"
            >
              Launch Dashboard
            </Link>
          </nav>
        </div>
      </header>

      <section className="border-b border-zinc-800 bg-gradient-to-b from-zinc-900/40 to-zinc-950">
        <div className="mx-auto grid max-w-6xl gap-10 px-6 py-20 lg:grid-cols-2 lg:items-center">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-sky-400">Trust layer for autonomous AI payments</p>
            <h1 className="mt-4 text-4xl font-semibold tracking-tight text-white sm:text-5xl">Let AI agents move money — safely.</h1>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-zinc-400">
              Custos gives enterprises the identity, policy, approval, payment, reconciliation, and audit infrastructure needed to let
              autonomous agents handle financial workflows without losing control.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/dashboard"
                className="rounded-md bg-sky-500 px-5 py-2.5 text-sm font-semibold text-zinc-950 hover:bg-sky-400"
              >
                Launch Dashboard
              </Link>
              <Link
                href="/dashboard/invoices/inv_openai_001"
                className="rounded-md border border-zinc-700 bg-zinc-900 px-5 py-2.5 text-sm font-medium text-zinc-100 hover:bg-zinc-800"
              >
                View Demo Workflow
              </Link>
            </div>
            <div className="mt-6 max-w-xl">
              <ComplianceDisclaimer compact />
            </div>
          </div>
          <div className="rounded-xl border border-zinc-800 bg-zinc-900/40 p-5 shadow-2xl">
            <p className="text-xs font-medium uppercase tracking-wide text-zinc-500">Product preview</p>
            <ol className="mt-4 space-y-3 text-sm text-zinc-300">
              <li className="flex gap-3">
                <span className="font-mono text-zinc-500">01</span>
                <span>Agent receives invoice → normalized vendor graph & category signals.</span>
              </li>
              <li className="flex gap-3">
                <span className="font-mono text-zinc-500">02</span>
                <span>Policy engine evaluates delegated authority, rails, and budgets.</span>
              </li>
              <li className="flex gap-3">
                <span className="font-mono text-zinc-500">03</span>
                <span>Auto-approved path or human approval queue with dual control.</span>
              </li>
              <li className="flex gap-3">
                <span className="font-mono text-zinc-500">04</span>
                <span>Simulated settlement (Fiat / USDC / PYUSD) + reconciliation stub.</span>
              </li>
              <li className="flex gap-3">
                <span className="font-mono text-zinc-500">05</span>
                <span>Tamper-evident audit timeline with actor, policy, and outcome.</span>
              </li>
            </ol>
          </div>
        </div>
      </section>

      <section id="problem" className="mx-auto max-w-6xl px-6 py-16">
        <h2 className="text-2xl font-semibold text-white">The enterprise problem is not “payments.”</h2>
        <p className="mt-4 max-w-3xl text-zinc-400">
          AI agents can browse, decide, and execute — but they still cannot safely transact. Finance teams need control over who can spend,
          how much they can spend, what they can pay for, when approval is required, and how every action is audited. Custos is the control
          plane that answers those questions in production-grade workflows.
        </p>
      </section>

      <section id="product" className="border-y border-zinc-800 bg-zinc-900/20 py-16">
        <div className="mx-auto max-w-6xl px-6">
          <h2 className="text-2xl font-semibold text-white">Custos is not a crypto wallet for agents.</h2>
          <p className="mt-3 max-w-3xl text-zinc-400">
            It is agent identity, policy engine, multi-party approvals, simulated fiat & stablecoin rails, invoice autopilot, refunds,
            reconciliation, audit logs, risk monitoring, and MCP-style tools — with an enterprise dashboard for finance and operations.
          </p>
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[
              "Agent identity",
              "Policy engine",
              "Multi-party approvals",
              "Stablecoin + fiat rails (simulated)",
              "Invoice autopilot",
              "Audit logs",
              "Reconciliation",
              "Risk controls",
              "MCP agent tools",
            ].map((f) => (
              <div key={f} className="rounded-lg border border-zinc-800 bg-zinc-950/60 p-4 text-sm text-zinc-200">
                {f}
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 py-16">
        <h2 className="text-2xl font-semibold text-white">How it works</h2>
        <div className="mt-8 grid gap-6 md:grid-cols-4">
          {[
            { t: "Define agents", d: "Roles, rails, spend envelopes, and permission scopes." },
            { t: "Attach policies", d: "Budgets, vendor/category gates, dual control, and blocks." },
            { t: "Run invoice flow", d: "Policy check → approval → simulated settlement → recon." },
            { t: "Prove control", d: "Immutable-style audit with actor, policy, and rationale." },
          ].map((s) => (
            <div key={s.t} className="rounded-lg border border-zinc-800 p-4">
              <h3 className="text-sm font-semibold text-white">{s.t}</h3>
              <p className="mt-2 text-sm text-zinc-500">{s.d}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="border-y border-zinc-800 bg-zinc-900/15 py-16">
        <div className="mx-auto max-w-6xl px-6">
          <h2 className="text-2xl font-semibold text-white">Use cases</h2>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[
              "Vendor invoice automation",
              "SaaS renewal payments",
              "Ad spend top-ups",
              "Contractor payouts",
              "Travel booking approvals",
              "Procurement workflows",
              "Cross-border B2B payments (stablecoin rails)",
            ].map((u) => (
              <div key={u} className="rounded-lg border border-zinc-800 bg-zinc-950/50 p-4 text-sm text-zinc-200">
                {u}
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="security" className="mx-auto max-w-6xl px-6 py-16">
        <h2 className="text-2xl font-semibold text-white">Security & compliance posture (MVP)</h2>
        <ul className="mt-6 grid gap-3 text-sm text-zinc-400 md:grid-cols-2">
          <li>Human-in-the-loop approvals with dual control on high materiality.</li>
          <li>Multi-party custody simulation and policy-signed execution paths.</li>
          <li>Full audit trail with actor type, policy references, and outcomes.</li>
          <li>Agent freeze, wallet freeze, and least-privilege permission scopes.</li>
          <li>Tamper-evident log structure designed for later SOC2-style exports.</li>
          <li>
            <ComplianceDisclaimer />
          </li>
        </ul>
      </section>

      <section id="pricing" className="border-y border-zinc-800 bg-zinc-900/20 py-16">
        <div className="mx-auto max-w-6xl px-6">
          <h2 className="text-2xl font-semibold text-white">Pricing preview</h2>
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {[
              { n: "Developer", p: "$99/mo", d: "Core control plane, sandbox agents, audit exports." },
              { n: "Growth", p: "$499/mo", d: "Dual control, ERP stubs, higher simulated throughput." },
              { n: "Enterprise", p: "Custom", d: "Dedicated policy review, VPC options, roadmap SLAs." },
            ].map((x) => (
              <div key={x.n} className="rounded-lg border border-zinc-800 bg-zinc-950/60 p-5">
                <h3 className="text-sm font-semibold text-white">{x.n}</h3>
                <p className="mt-2 text-2xl font-semibold text-sky-400">{x.p}</p>
                <p className="mt-3 text-sm text-zinc-500">{x.d}</p>
              </div>
            ))}
          </div>
          <p className="mt-6 text-sm text-zinc-500">Optional simulated transaction fee: 0.3%–1% (not charged in MVP).</p>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 py-20 text-center">
        <h2 className="text-2xl font-semibold text-white">Ship agentic finance without shipping risk.</h2>
        <p className="mx-auto mt-3 max-w-xl text-sm text-zinc-500">
          Custos is the financial control plane for autonomous companies — not a wallet bolt-on.
        </p>
        <Link
          href="/dashboard"
          className="mt-8 inline-flex rounded-md bg-sky-500 px-6 py-3 text-sm font-semibold text-zinc-950 hover:bg-sky-400"
        >
          Open the dashboard
        </Link>
      </section>

      <footer className="border-t border-zinc-800 py-8 text-center text-xs text-zinc-600">
        © {new Date().getFullYear()} Custos — demo data & simulated rails.
      </footer>
    </div>
  );
}
