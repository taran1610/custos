import { NextResponse } from "next/server";
import { issueRefund } from "@/lib/domain";
import { revalidateDashboard } from "@/lib/revalidate-dashboard";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    issueRefund(String(body.invoice_id));
    revalidateDashboard();
    return NextResponse.json({ transaction_id: "tx_refund_sim", status: "completed" });
  } catch {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }
}
