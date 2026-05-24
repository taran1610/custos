"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const links = [
  { href: "/dashboard", label: "Overview" },
  { href: "/dashboard/agents", label: "Agents" },
  { href: "/dashboard/wallets", label: "Wallets" },
  { href: "/dashboard/invoices", label: "Invoices" },
  { href: "/dashboard/approvals", label: "Approvals" },
  { href: "/dashboard/policies", label: "Policies" },
  { href: "/dashboard/transactions", label: "Transactions" },
  { href: "/dashboard/reconciliation", label: "Reconciliation" },
  { href: "/dashboard/audit", label: "Audit Logs" },
  { href: "/dashboard/risk", label: "Risk" },
  { href: "/dashboard/mcp", label: "MCP Tools" },
  { href: "/dashboard/settings", label: "Settings" },
];

export function AppSidebar() {
  const pathname = usePathname();
  return (
    <aside className="flex w-60 shrink-0 flex-col border-r border-zinc-800 bg-zinc-950/80">
      <div className="flex h-14 items-center border-b border-zinc-800 px-4">
        <Link href="/" className="font-semibold tracking-tight text-zinc-100">
          Custos
        </Link>
      </div>
      <nav className="flex-1 space-y-0.5 overflow-y-auto p-2">
        {links.map((l) => {
          const active = pathname === l.href || (l.href !== "/dashboard" && pathname.startsWith(l.href));
          return (
            <Link
              key={l.href}
              href={l.href}
              className={cn(
                "block rounded-md px-3 py-2 text-sm transition-colors",
                active ? "bg-zinc-800 text-white" : "text-zinc-400 hover:bg-zinc-900 hover:text-zinc-100"
              )}
            >
              {l.label}
            </Link>
          );
        })}
      </nav>
      <div className="border-t border-zinc-800 p-3 text-xs text-zinc-500">
        Agent financial control plane — simulated rails only.
      </div>
    </aside>
  );
}
