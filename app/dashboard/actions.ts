"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import {
  approveInvoice,
  assignInvoiceToAgent,
  createAgent,
  createInvoice,
  createPolicyDraft,
  freezeAgent,
  freezeWallet,
  fundWallet,
  issueRefund,
  parseNaturalLanguagePolicy,
  reconcileInvoice,
  rejectInvoice,
  resolveApproval,
  runPolicyCheck,
  setPolicyStatus,
  simulatePayment,
} from "@/lib/domain";
import { resetState } from "@/lib/store";
import type { Rail } from "@/lib/types";

function rev() {
  revalidatePath("/dashboard");
  revalidatePath("/dashboard/agents");
  revalidatePath("/dashboard/wallets");
  revalidatePath("/dashboard/invoices");
  revalidatePath("/dashboard/approvals");
  revalidatePath("/dashboard/policies");
  revalidatePath("/dashboard/transactions");
  revalidatePath("/dashboard/reconciliation");
  revalidatePath("/dashboard/audit");
  revalidatePath("/dashboard/risk");
  revalidatePath("/dashboard/mcp");
}

export async function actionRunPolicyCheck(invoiceId: string) {
  const r = runPolicyCheck(invoiceId);
  rev();
  return r;
}

export async function actionAssignInvoice(invoiceId: string, agentId: string) {
  assignInvoiceToAgent(invoiceId, agentId);
  rev();
}

export async function actionApproveInvoice(invoiceId: string) {
  approveInvoice(invoiceId);
  rev();
}

export async function actionRejectInvoice(invoiceId: string, reason: string) {
  rejectInvoice(invoiceId, reason);
  rev();
}

export async function actionSimulatePayment(invoiceId: string, rail?: Rail) {
  const r = simulatePayment(invoiceId, rail);
  rev();
  return r;
}

export async function actionReconcile(invoiceId: string) {
  reconcileInvoice(invoiceId);
  rev();
}

export async function actionResolveApproval(
  approvalId: string,
  decision: "approved" | "rejected" | "escalated",
  userId: string
) {
  resolveApproval(approvalId, decision, userId);
  rev();
}

export async function actionToggleFreezeAgent(agentId: string) {
  const { getState } = await import("@/lib/store");
  const { freezeAgent } = await import("@/lib/domain");
  const st = getState();
  const ag = st.agents.find((a) => a.id === agentId);
  freezeAgent(agentId, ag?.status !== "frozen");
  rev();
}

export async function actionFreezeAgent(agentId: string, frozen: boolean) {
  freezeAgent(agentId, frozen);
  rev();
}

export async function actionToggleFreezeWallet(walletId: string) {
  const { getState } = await import("@/lib/store");
  const { freezeWallet } = await import("@/lib/domain");
  const st = getState();
  const w = st.wallets.find((x) => x.id === walletId);
  freezeWallet(walletId, w?.status !== "frozen");
  rev();
}

export async function actionFreezeWallet(walletId: string, frozen: boolean) {
  freezeWallet(walletId, frozen);
  rev();
}


export async function actionFundWalletForm(formData: FormData) {
  const wallet_id = String(formData.get("wallet_id") ?? "");
  const amount = Number(formData.get("amount") ?? 0);
  fundWallet(wallet_id, amount);
  rev();
}


export async function actionIssueRefund(invoiceId: string) {
  issueRefund(invoiceId);
  rev();
}

export async function actionCreateInvoice(formData: FormData) {
  const vendor_name = String(formData.get("vendor_name") ?? "");
  const amount = Number(formData.get("amount") ?? 0);
  const currency = String(formData.get("currency") ?? "USD");
  const category = String(formData.get("category") ?? "Software");
  const due_date = String(formData.get("due_date") ?? "");
  const agent_id = String(formData.get("agent_id") ?? "");
  const rail = String(formData.get("rail") ?? "fiat") as Rail;
  const r = createInvoice({
    vendor_name,
    amount,
    currency,
    category,
    due_date,
    agent_id,
    rail,
  });
  rev();
  if (!r.invoice_id) return;
  redirect(`/dashboard/invoices/${r.invoice_id}`);
}

export async function actionResetDemo() {
  resetState();
  rev();
  redirect("/dashboard");
}

export async function actionPreviewPolicy(description: string) {
  return parseNaturalLanguagePolicy(description);
}

export async function actionCreateAgent(formData: FormData) {
  createAgent({
    name: String(formData.get("name") ?? ""),
    role: String(formData.get("role") ?? ""),
    description: String(formData.get("description") ?? ""),
    daily_limit: Number(formData.get("daily_limit") ?? 0),
    monthly_limit: Number(formData.get("monthly_limit") ?? 0),
    approval_threshold: Number(formData.get("approval_threshold") ?? 0),
    preferred_rail: String(formData.get("preferred_rail") ?? "fiat") as Rail,
  });
  rev();
}

export async function actionCreatePolicy(formData: FormData) {
  createPolicyDraft({
    name: String(formData.get("name") ?? ""),
    description: String(formData.get("description") ?? ""),
    max_amount: formData.get("max_amount") ? Number(formData.get("max_amount")) : null,
  });
  rev();
}

export async function actionSetPolicyStatus(policyId: string, status: "active" | "disabled") {
  setPolicyStatus(policyId, status);
  rev();
}
