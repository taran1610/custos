import { NextResponse } from "next/server";
import { reconcileInvoice } from "@/lib/domain";
import { revalidateDashboard } from "@/lib/revalidate-dashboard";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    reconcileInvoice(String(body.invoice_id));
    revalidateDashboard();
    return NextResponse.json({ status: "matched" });
  } catch {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }
}
