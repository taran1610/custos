import { NextResponse } from "next/server";
import { createInvoice } from "@/lib/domain";
import { revalidateDashboard } from "@/lib/revalidate-dashboard";
import type { Rail } from "@/lib/types";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const r = createInvoice({
      vendor_name: body.vendor_name,
      amount: Number(body.amount),
      currency: String(body.currency ?? "USD"),
      category: String(body.category ?? "Software"),
      due_date: String(body.due_date),
      agent_id: String(body.agent_id),
      rail: (body.rail ?? "fiat") as Rail,
    });
    if (!r.invoice_id) return NextResponse.json({ error: "Could not resolve vendor" }, { status: 400 });
    revalidateDashboard();
    return NextResponse.json({ invoice_id: r.invoice_id, status: "pending_policy_check" });
  } catch {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }
}
