"use client";

import { useState, useTransition } from "react";
import { actionPreviewPolicy } from "@/app/dashboard/actions";

export function PolicyNlPreview() {
  const [text, setText] = useState(
    "Allow the SaaS Renewal Agent to auto-pay approved software vendors under $500, but require approval for anything above that."
  );
  const [out, setOut] = useState<string | null>(null);
  const [pending, start] = useTransition();

  return (
    <div className="rounded-lg border border-zinc-800 bg-zinc-900/40 p-4">
      <h2 className="text-sm font-medium text-zinc-200">Natural language policy</h2>
      <p className="mt-1 text-xs text-zinc-500">Describe the policy you want — Custos returns a mock structured preview.</p>
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        rows={3}
        className="mt-3 w-full rounded-md border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-zinc-100"
      />
      <button
        type="button"
        disabled={pending}
        className="mt-2 rounded-md border border-zinc-700 bg-zinc-800 px-3 py-1.5 text-xs font-medium text-zinc-100"
        onClick={() =>
          start(async () => {
            const r = await actionPreviewPolicy(text);
            setOut(JSON.stringify(r.preview, null, 2));
          })
        }
      >
        Generate preview
      </button>
      {out ? (
        <pre className="mt-3 max-h-64 overflow-auto rounded-md border border-zinc-800 bg-black/40 p-3 text-xs text-emerald-200">{out}</pre>
      ) : null}
    </div>
  );
}
