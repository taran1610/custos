"use client";

import { useState, useTransition } from "react";
import { MCP_TOOLS } from "@/lib/mcp-tools";
import { mcpToolHttpMethod, mcpToolPath } from "@/lib/mcp-tool-path";

export function McpToolTester() {
  const [tool, setTool] = useState<string>(MCP_TOOLS[0].name);
  const [body, setBody] = useState(JSON.stringify(MCP_TOOLS[0].exampleRequest, null, 2));
  const [response, setResponse] = useState<string | null>(null);
  const [pending, start] = useTransition();

  const selected = MCP_TOOLS.find((t) => t.name === tool) ?? MCP_TOOLS[0];
  const method = mcpToolHttpMethod(tool);
  const path = mcpToolPath(tool);

  function onToolChange(name: string) {
    const t = MCP_TOOLS.find((x) => x.name === name);
    if (!t) return;
    setTool(name);
    setBody(JSON.stringify(t.exampleRequest, null, 2));
    setResponse(null);
  }

  function run() {
    start(async () => {
      try {
        const parsed = JSON.parse(body) as Record<string, unknown>;
        let url = path;
        const init: RequestInit = { method };

        if (method === "GET") {
          const params = new URLSearchParams();
          for (const [k, v] of Object.entries(parsed)) {
            if (v != null) params.set(k, String(v));
          }
          url = `${path}?${params.toString()}`;
        } else {
          init.headers = { "Content-Type": "application/json" };
          init.body = JSON.stringify(parsed);
        }

        const res = await fetch(url, init);
        const text = await res.text();
        let formatted = text;
        try {
          formatted = JSON.stringify(JSON.parse(text), null, 2);
        } catch {
          /* keep raw */
        }
        setResponse(`${res.status} ${res.statusText}\n\n${formatted}`);
      } catch (e) {
        setResponse(e instanceof Error ? e.message : "Request failed");
      }
    });
  }

  return (
    <section className="mb-10 rounded-lg border border-sky-900/40 bg-sky-950/20 p-4">
      <h2 className="text-sm font-medium text-sky-200">Try an endpoint</h2>
      <p className="mt-1 text-xs text-zinc-500">
        Calls hit the live demo API and mutate the in-memory ledger (no real funds).
      </p>
      <div className="mt-4 flex flex-wrap gap-3">
        <select
          value={tool}
          onChange={(e) => onToolChange(e.target.value)}
          className="rounded-md border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-zinc-100"
        >
          {MCP_TOOLS.map((t) => (
            <option key={t.name} value={t.name}>
              {t.name}
            </option>
          ))}
        </select>
        <span className="self-center font-mono text-xs text-zinc-500">
          {method} {path}
        </span>
        <button
          type="button"
          disabled={pending}
          onClick={run}
          className="rounded-md bg-sky-500 px-4 py-2 text-sm font-semibold text-zinc-950 hover:bg-sky-400 disabled:opacity-50"
        >
          {pending ? "Running…" : "Send request"}
        </button>
      </div>
      <p className="mt-2 text-xs text-zinc-500">{selected.description}</p>
      <textarea
        value={body}
        onChange={(e) => setBody(e.target.value)}
        rows={8}
        className="mt-3 w-full rounded-md border border-zinc-800 bg-black/40 p-3 font-mono text-xs text-zinc-200"
      />
      {response ? (
        <pre className="mt-3 max-h-72 overflow-auto rounded-md border border-zinc-800 bg-black/50 p-3 text-xs text-emerald-200">
          {response}
        </pre>
      ) : null}
    </section>
  );
}
