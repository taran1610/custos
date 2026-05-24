import { NextResponse } from "next/server";
import { getState } from "@/lib/store";

function lookup(approvalId: string) {
  const st = getState();
  const a = st.approvals.find((x) => x.id === approvalId);
  if (!a) return null;
  return {
    status: a.status,
    approvals: a.current_approvals.length,
    required: a.required_approvers,
  };
}

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const id = searchParams.get("approval_id");
  if (!id) return NextResponse.json({ error: "approval_id required" }, { status: 400 });
  const row = lookup(id);
  if (!row) return NextResponse.json({ error: "not found" }, { status: 404 });
  return NextResponse.json(row);
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const id = String(body.approval_id ?? "");
    if (!id) return NextResponse.json({ error: "approval_id required" }, { status: 400 });
    const row = lookup(id);
    if (!row) return NextResponse.json({ error: "not found" }, { status: 404 });
    return NextResponse.json(row);
  } catch {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }
}
