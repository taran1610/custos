import { NextResponse } from "next/server";
import { getState } from "@/lib/store";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const agent_id = searchParams.get("agent_id");
  const wallet_id = searchParams.get("wallet_id");
  const limit = Number(searchParams.get("limit") ?? 20);
  const st = getState();
  let txs = st.transactions;
  if (agent_id) txs = txs.filter((t) => t.agent_id === agent_id);
  if (wallet_id) txs = txs.filter((t) => t.from_wallet_id === wallet_id);
  return NextResponse.json({ transactions: txs.slice(0, limit) });
}
