import { NextResponse } from "next/server";
import { writeAuditLogTool } from "@/lib/domain";
import { revalidateDashboard } from "@/lib/revalidate-dashboard";
import type { ActorType } from "@/lib/types";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const r = writeAuditLogTool({
      actor_type: body.actor_type as ActorType,
      actor_name: String(body.actor_name),
      action: String(body.action),
      resource_type: String(body.resource_type),
      resource_id: String(body.resource_id),
      result: String(body.result),
      reason: String(body.reason),
    });
    revalidateDashboard();
    return NextResponse.json(r);
  } catch {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }
}
