import { NextResponse } from "next/server";
import { getState } from "@/lib/store";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const wallet_id = searchParams.get("wallet_id");
  if (!wallet_id) return NextResponse.json({ error: "wallet_id required" }, { status: 400 });
  const st = getState();
  const w = st.wallets.find((x) => x.id === wallet_id);
  if (!w) return NextResponse.json({ error: "not found" }, { status: 404 });
  return NextResponse.json({ balance: w.balance, currency: w.currency });
}
