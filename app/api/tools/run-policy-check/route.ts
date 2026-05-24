import { NextResponse } from "next/server";
import { runPolicyCheck } from "@/lib/domain";
import { revalidateDashboard } from "@/lib/revalidate-dashboard";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const r = runPolicyCheck(String(body.invoice_id));
    if ("error" in r) return NextResponse.json(r, { status: 404 });
    revalidateDashboard();
    return NextResponse.json({
      result: r.result.result,
      risk_level: r.result.risk_level,
      reason: r.result.reason,
      passed_rules: r.result.passed_rules,
      failed_rules: r.result.failed_rules,
      required_approvals: r.result.required_approvals,
    });
  } catch {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }
}
