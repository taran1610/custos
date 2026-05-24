"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { DemoModeBadge } from "@/components/demo-mode-badge";

export function TopNav() {
  const router = useRouter();
  const [q, setQ] = useState("");
  const [pending, start] = useTransition();

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const term = q.trim().toLowerCase();
    if (!term) return;
    start(() => {
      if (term.startsWith("inv")) router.push(`/dashboard/invoices/${term}`);
      else if (term.startsWith("agent")) router.push(`/dashboard/agents/${term}`);
      else router.push(`/dashboard/invoices?q=${encodeURIComponent(term)}`);
    });
  }

  return (
    <header className="flex h-14 items-center gap-4 border-b border-zinc-800 bg-zinc-950/60 px-4 backdrop-blur">
      <form onSubmit={onSubmit} className="flex max-w-xl flex-1 items-center gap-2">
        <span className="text-xs font-mono text-zinc-500">⌘</span>
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Jump to invoice (inv_…), agent (agent_…), or search vendor"
          className="h-9 w-full rounded-md border border-zinc-800 bg-zinc-900/80 px-3 text-sm text-zinc-100 placeholder:text-zinc-600 focus:border-zinc-600 focus:outline-none"
        />
        <button
          type="submit"
          disabled={pending}
          className="h-9 shrink-0 rounded-md border border-zinc-700 bg-zinc-800 px-3 text-xs font-medium text-zinc-100 hover:bg-zinc-700 disabled:opacity-50"
        >
          Go
        </button>
      </form>
      <div className="ml-auto flex items-center gap-3">
        <DemoModeBadge />
        <Link href="/" className="text-xs text-zinc-500 hover:text-zinc-300">
          Marketing
        </Link>
      </div>
    </header>
  );
}
