import { NextResponse } from "next/server";
import { createApprovalRequest } from "@/lib/domain";
import { revalidateDashboard } from "@/lib/revalidate-dashboard";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const r = createApprovalRequest({
      agent_id: String(body.agent_id),
      invoice_id: body.invoice_id ? String(body.invoice_id) : undefined,
      amount: Number(body.amount),
      reason: String(body.reason),
    });
    revalidateDashboard();
    return NextResponse.json(r);
  } catch {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }
}
