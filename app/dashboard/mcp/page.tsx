import { McpToolTester } from "@/components/mcp-tool-tester";
import { PageHeader } from "@/components/page-header";
import { MCP_TOOLS } from "@/lib/mcp-tools";
import { mcpToolHttpMethod, mcpToolPath } from "@/lib/mcp-tool-path";

export default function McpToolsPage() {
  return (
    <div>
      <PageHeader
        title="MCP-style agent tools"
        subtitle="HTTP endpoints that mirror how agents will call Custos in production — all operations update the demo ledger without moving real funds."
      />
      <McpToolTester />
      <div className="space-y-6">
        {MCP_TOOLS.map((tool) => (
          <article key={tool.name} className="rounded-lg border border-zinc-800 bg-zinc-900/40 p-4">
            <h2 className="font-mono text-sm font-semibold text-sky-300">{tool.name}</h2>
            <p className="mt-2 text-sm text-zinc-400">{tool.description}</p>
            <div className="mt-4 grid gap-4 lg:grid-cols-2">
              <div>
                <h3 className="text-xs font-semibold uppercase text-zinc-500">Input schema</h3>
                <pre className="mt-2 max-h-56 overflow-auto rounded border border-zinc-800 bg-black/40 p-3 text-[11px] text-zinc-300">
                  {JSON.stringify(tool.input, null, 2)}
                </pre>
              </div>
              <div>
                <h3 className="text-xs font-semibold uppercase text-zinc-500">Output schema</h3>
                <pre className="mt-2 max-h-56 overflow-auto rounded border border-zinc-800 bg-black/40 p-3 text-[11px] text-zinc-300">
                  {JSON.stringify(tool.output, null, 2)}
                </pre>
              </div>
            </div>
            <div className="mt-4 grid gap-4 lg:grid-cols-2">
              <div>
                <h3 className="text-xs font-semibold uppercase text-zinc-500">Example request</h3>
                <pre className="mt-2 overflow-auto rounded border border-zinc-800 bg-black/40 p-3 text-[11px] text-emerald-200">
                  {JSON.stringify(tool.exampleRequest, null, 2)}
                </pre>
              </div>
              <div>
                <h3 className="text-xs font-semibold uppercase text-zinc-500">Example response</h3>
                <pre className="mt-2 overflow-auto rounded border border-zinc-800 bg-black/40 p-3 text-[11px] text-emerald-200">
                  {JSON.stringify(tool.exampleResponse, null, 2)}
                </pre>
              </div>
            </div>
            <p className="mt-3 text-xs text-zinc-600">
              Endpoint:{" "}
              <span className="font-mono text-zinc-400">
                {mcpToolHttpMethod(tool.name)} {mcpToolPath(tool.name)}
              </span>
            </p>
          </article>
        ))}
      </div>
    </div>
  );
}
