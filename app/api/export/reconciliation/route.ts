import { getState } from "@/lib/store";

export async function GET() {
  const st = getState();
  const header = ["record_id", "invoice_id", "transaction_id", "status", "accounting_system", "exported"];
  const rows = st.reconciliation_records.map((r) =>
    [r.id, r.invoice_id, r.transaction_id, r.status, r.accounting_system, r.exported ? "yes" : "no"].join(",")
  );
  const csv = [header.join(","), ...rows].join("\n");
  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="custos-reconciliation.csv"',
    },
  });
}
