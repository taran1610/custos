import { NextResponse } from "next/server";
import { simulatePayment } from "@/lib/domain";
import { revalidateDashboard } from "@/lib/revalidate-dashboard";
import type { Rail } from "@/lib/types";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const rail = body.rail as Rail | undefined;
    const r = simulatePayment(String(body.invoice_id), rail);
    if ("error" in r) return NextResponse.json({ error: r.error }, { status: 400 });
    revalidateDashboard();
    return NextResponse.json({
      transaction_id: r.transaction.id,
      status: "paid",
      transaction_hash: r.transaction.transaction_hash,
    });
  } catch {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }
}
