import { evaluatePolicies } from "./policy-engine";
import { mutateState, newId } from "./store";
import type {
  ActorType,
  AuditLog,
  CustosState,
  Invoice,
  PolicyResult,
  Rail,
  RiskAlert,
  Transaction,
} from "./types";

function pushAudit(
  draft: CustosState,
  partial: Omit<AuditLog, "id" | "organization_id" | "timestamp">
) {
  draft.audit_logs.unshift({
    id: newId("aud"),
    organization_id: draft.organization.id,
    timestamp: new Date().toISOString(),
    ...partial,
  });
}

function pushRisk(
  draft: CustosState,
  partial: Omit<RiskAlert, "id" | "organization_id" | "created_at" | "status">
) {
  draft.risk_alerts.unshift({
    id: newId("risk"),
    organization_id: draft.organization.id,
    status: "open",
    created_at: new Date().toISOString(),
    ...partial,
  });
}

export function getEntitiesForInvoice(state: CustosState, invoice: Invoice) {
  const agent = state.agents.find((a) => a.id === invoice.assigned_agent_id) ?? null;
  const vendor = state.vendors.find((v) => v.id === invoice.vendor_id) ?? null;
  const wallet = agent ? (state.wallets.find((w) => w.id === agent.wallet_id) ?? null) : null;
  return { agent, vendor, wallet };
}

export function runPolicyCheck(invoiceId: string): { invoice: Invoice; result: PolicyResult } | { error: string } {
  let output: { invoice: Invoice; result: PolicyResult } | null = null;
  mutateState((draft) => {
    const invoice = draft.invoices.find((i) => i.id === invoiceId);
    if (!invoice) return;
    const { agent, vendor, wallet } = getEntitiesForInvoice(draft, invoice);
    const result = evaluatePolicies({
      invoice,
      agent,
      vendor,
      wallet,
      policies: draft.policies,
      state: draft,
    });
    invoice.policy_result = result;
    if (result.result === "blocked") {
      invoice.status = "blocked";
    } else if (result.result === "needs_approval") {
      invoice.status = "needs_approval";
    } else {
      invoice.status = "auto_approved";
    }
    pushAudit(draft, {
      actor_type: "system",
      actor_name: "Custos Policy Engine",
      action: "policy_check.evaluated",
      resource_type: "invoice",
      resource_id: invoice.id,
      policy_id: null,
      result: result.result,
      reason: result.reason,
      ip_address: "10.0.0.12",
      metadata: { passed: result.passed_rules, failed: result.failed_rules },
    });
    if (result.result === "blocked") {
      pushRisk(draft, {
        severity: "high",
        title: "Invoice blocked by policy",
        description: result.reason,
        agent_id: invoice.assigned_agent_id,
        invoice_id: invoice.id,
        transaction_id: null,
        resolved_at: null,
      });
    } else if (result.result === "needs_approval") {
      const existing = draft.approvals.find(
        (a) =>
          a.invoice_id === invoice.id &&
          (a.status === "pending" || a.status === "escalated")
      );
      if (!existing) {
        const approvalId = newId("appr");
        draft.approvals.unshift({
          id: approvalId,
          organization_id: draft.organization.id,
          type: "invoice_payment",
          requested_by_agent_id: invoice.assigned_agent_id,
          invoice_id: invoice.id,
          amount: invoice.amount,
          reason: result.reason,
          risk_level: result.risk_level === "critical" ? "critical" : result.risk_level,
          status: "pending",
          required_approvers: result.required_approvals,
          current_approvals: [],
          comments: [],
          created_at: new Date().toISOString(),
          resolved_at: null,
        });
        pushAudit(draft, {
          actor_type: "system",
          actor_name: "Custos Policy Engine",
          action: "approval.requested",
          resource_type: "approval",
          resource_id: approvalId,
          policy_id: null,
          result: "pending",
          reason: result.reason,
          ip_address: "10.0.0.12",
          metadata: { invoice_id: invoice.id },
        });
      }
    }
    output = { invoice, result };
  });
  if (!output) return { error: "Invoice not found" };
  return output;
}

export function assignInvoiceToAgent(invoiceId: string, agentId: string) {
  mutateState((draft) => {
    const invoice = draft.invoices.find((i) => i.id === invoiceId);
    const agent = draft.agents.find((a) => a.id === agentId);
    if (!invoice || !agent) return;
    invoice.assigned_agent_id = agentId;
    invoice.status = "pending_policy_check";
    invoice.policy_result = null;
    pushAudit(draft, {
      actor_type: "user",
      actor_name: "Maya Chen",
      action: "invoice.agent_assigned",
      resource_type: "invoice",
      resource_id: invoice.id,
      policy_id: null,
      result: "success",
      reason: `Invoice routed to ${agent.name}`,
      ip_address: "198.51.100.21",
      metadata: { agent_id: agentId },
    });
  });
}

export function createInvoice(input: {
  vendor_name: string;
  amount: number;
  currency: string;
  category: string;
  due_date: string;
  agent_id: string;
  rail: Rail;
}) {
  let id = "";
  mutateState((draft) => {
    let vendor = draft.vendors.find((v) => v.name.toLowerCase() === input.vendor_name.toLowerCase());
    if (!vendor) {
      const vendorId = newId("ven");
      vendor = {
        id: vendorId,
        organization_id: draft.organization.id,
        name: input.vendor_name,
        category: input.category,
        approved: false,
        risk_level: "high",
        country: "US",
        created_at: new Date().toISOString(),
      };
      draft.vendors.push(vendor);
    }
    id = newId("inv");
    const invoice: Invoice = {
      id,
      organization_id: draft.organization.id,
      vendor_id: vendor.id,
      vendor_name: vendor.name,
      assigned_agent_id: input.agent_id,
      amount: input.amount,
      currency: input.currency,
      category: input.category,
      due_date: input.due_date,
      status: "pending_policy_check",
      payment_rail: input.rail,
      policy_result: null,
      created_at: new Date().toISOString(),
      paid_at: null,
      reconciliation_status: "none",
    };
    draft.invoices.unshift(invoice);
    pushAudit(draft, {
      actor_type: "agent",
      actor_name: draft.agents.find((a) => a.id === input.agent_id)?.name ?? "Agent",
      action: "invoice.created",
      resource_type: "invoice",
      resource_id: id,
      policy_id: null,
      result: "success",
      reason: "Invoice created via Custos control plane",
      ip_address: "10.0.0.44",
      metadata: { vendor: vendor.name },
    });
  });
  return { invoice_id: id };
}

export function approveInvoice(invoiceId: string) {
  mutateState((draft) => {
    const invoice = draft.invoices.find((i) => i.id === invoiceId);
    if (!invoice) return;
    if (!["needs_approval"].includes(invoice.status)) return;
    invoice.status = "approved";
    pushAudit(draft, {
      actor_type: "user",
      actor_name: "Daniel Brooks",
      action: "invoice.approved",
      resource_type: "invoice",
      resource_id: invoice.id,
      policy_id: null,
      result: "success",
      reason: "Human approver released invoice for simulated settlement.",
      ip_address: "198.51.100.44",
      metadata: {},
    });
  });
}

export function rejectInvoice(invoiceId: string, reason: string) {
  mutateState((draft) => {
    const invoice = draft.invoices.find((i) => i.id === invoiceId);
    if (!invoice) return;
    invoice.status = "rejected";
    pushAudit(draft, {
      actor_type: "user",
      actor_name: "Daniel Brooks",
      action: "invoice.rejected",
      resource_type: "invoice",
      resource_id: invoice.id,
      policy_id: null,
      result: "rejected",
      reason,
      ip_address: "198.51.100.44",
      metadata: {},
    });
  });
}

export function simulatePayment(invoiceId: string, rail?: Rail) {
  let tx: Transaction | null = null;
  let error: string | null = null;
  mutateState((draft) => {
    const invoice = draft.invoices.find((i) => i.id === invoiceId);
    if (!invoice) {
      error = "Invoice not found";
      return;
    }
    if (!["auto_approved", "approved"].includes(invoice.status)) {
      error = "Invoice is not approved for payment";
      pushRisk(draft, {
        severity: "medium",
        title: "Blocked payment attempt",
        description: "Simulated payment rejected because invoice is not in an approved state.",
        agent_id: invoice.assigned_agent_id,
        invoice_id: invoice.id,
        transaction_id: null,
        resolved_at: null,
      });
      return;
    }
    const { agent, vendor, wallet } = getEntitiesForInvoice(draft, invoice);
    if (!agent || !wallet) {
      error = "Missing agent or wallet";
      return;
    }
    if (agent.status === "frozen") {
      error = "Agent is frozen";
      return;
    }
    if (wallet.status === "frozen" || wallet.custody_mode === "frozen") {
      error = "Wallet is frozen";
      return;
    }
    if (wallet.balance < invoice.amount) {
      error = "Insufficient simulated wallet balance";
      const blocked: Transaction = {
        id: newId("tx"),
        organization_id: draft.organization.id,
        type: "failed",
        amount: invoice.amount,
        currency: invoice.currency,
        rail: rail ?? invoice.payment_rail,
        from_wallet_id: wallet.id,
        to_vendor_id: vendor?.id ?? null,
        agent_id: agent.id,
        invoice_id: invoice.id,
        status: "failed",
        transaction_hash: null,
        policy_id: null,
        approval_id: null,
        created_at: new Date().toISOString(),
      };
      draft.transactions.unshift(blocked);
      pushAudit(draft, {
        actor_type: "system",
        actor_name: "Custos Settlement Simulator",
        action: "payment.failed",
        resource_type: "invoice",
        resource_id: invoice.id,
        policy_id: null,
        result: "failed",
        reason: "Insufficient balance in simulated wallet",
        ip_address: "10.0.0.2",
        metadata: { wallet_id: wallet.id },
      });
      return;
    }
    const chosenRail = rail ?? invoice.payment_rail;
    const hashPrefix =
      chosenRail === "fiat"
        ? "tx_fiat"
        : chosenRail === "usdc"
          ? "tx_usdc"
          : chosenRail === "pyusd"
            ? "tx_pyusd"
            : "tx_sim";
    const transaction: Transaction = {
      id: newId("tx"),
      organization_id: draft.organization.id,
      type: "payment",
      amount: invoice.amount,
      currency: invoice.currency,
      rail: chosenRail,
      from_wallet_id: wallet.id,
      to_vendor_id: vendor?.id ?? null,
      agent_id: agent.id,
      invoice_id: invoice.id,
      status: "completed",
      transaction_hash: `${hashPrefix}_${Math.floor(Math.random() * 1e9)
        .toString(16)
        .padStart(8, "0")}`,
      policy_id: draft.policies[0]?.id ?? null,
      approval_id: null,
      created_at: new Date().toISOString(),
    };
    wallet.balance -= invoice.amount;
    wallet.monthly_outflow += invoice.amount;
    agent.wallet_balance = Math.max(0, agent.wallet_balance - invoice.amount);
    invoice.status = "paid";
    invoice.paid_at = new Date().toISOString();
    invoice.payment_rail = chosenRail;
    invoice.reconciliation_status = "pending_review";
    draft.transactions.unshift(transaction);
    draft.reconciliation_records.unshift({
      id: newId("rec"),
      organization_id: draft.organization.id,
      invoice_id: invoice.id,
      transaction_id: transaction.id,
      status: "pending_review",
      accounting_system: "none",
      exported: false,
      created_at: new Date().toISOString(),
      reconciled_at: null,
    });
    pushAudit(draft, {
      actor_type: "system",
      actor_name: "Custos Settlement Simulator",
      action: "payment.simulated",
      resource_type: "invoice",
      resource_id: invoice.id,
      policy_id: transaction.policy_id,
      result: "success",
      reason: `Simulated ${chosenRail.toUpperCase()} transfer recorded (no real funds moved).`,
      ip_address: "10.0.0.2",
      metadata: { transaction_id: transaction.id, hash: transaction.transaction_hash },
    });
    tx = transaction;
  });
  if (error) return { error };
  return { transaction: tx! };
}

export function reconcileInvoice(invoiceId: string) {
  mutateState((draft) => {
    const invoice = draft.invoices.find((i) => i.id === invoiceId);
    if (!invoice || invoice.status !== "paid") return;
    const rec = draft.reconciliation_records.find((r) => r.invoice_id === invoiceId);
    if (rec) {
      rec.status = "matched";
      rec.reconciled_at = new Date().toISOString();
    }
    invoice.status = "reconciled";
    invoice.reconciliation_status = "matched";
    pushAudit(draft, {
      actor_type: "agent",
      actor_name: "Finance Ops Agent",
      action: "reconciliation.completed",
      resource_type: "invoice",
      resource_id: invoice.id,
      policy_id: null,
      result: "success",
      reason: "Invoice matched to simulated transaction and marked reconciled.",
      ip_address: "10.0.0.55",
      metadata: {},
    });
  });
}

export function resolveApproval(
  approvalId: string,
  decision: "approved" | "rejected" | "escalated",
  userId: string
) {
  mutateState((draft) => {
    const approval = draft.approvals.find((a) => a.id === approvalId);
    if (!approval) return;
    if (approval.status !== "pending" && approval.status !== "escalated") return;
    if (decision === "approved") {
      if (!approval.current_approvals.includes(userId)) {
        approval.current_approvals.push(userId);
      }
      if (approval.current_approvals.length >= approval.required_approvers) {
        approval.status = "approved";
        approval.resolved_at = new Date().toISOString();
        if (approval.invoice_id) {
          const inv = draft.invoices.find((i) => i.id === approval.invoice_id);
          if (inv) inv.status = "approved";
        }
      }
    } else if (decision === "rejected") {
      approval.status = "rejected";
      approval.resolved_at = new Date().toISOString();
      if (approval.invoice_id) {
        const inv = draft.invoices.find((i) => i.id === approval.invoice_id);
        if (inv) inv.status = "rejected";
      }
    } else {
      approval.status = "escalated";
    }
    pushAudit(draft, {
      actor_type: "user",
      actor_name: draft.users.find((u) => u.id === userId)?.name ?? "Approver",
      action: `approval.${decision}`,
      resource_type: "approval",
      resource_id: approval.id,
      policy_id: null,
      result: approval.status,
      reason: approval.reason,
      ip_address: "198.51.100.10",
      metadata: { invoice_id: approval.invoice_id },
    });
  });
}

export function freezeAgent(agentId: string, frozen: boolean) {
  mutateState((draft) => {
    const agent = draft.agents.find((a) => a.id === agentId);
    if (!agent) return;
    agent.status = frozen ? "frozen" : "active";
    pushAudit(draft, {
      actor_type: "user",
      actor_name: "Taran Singh",
      action: frozen ? "agent.frozen" : "agent.unfrozen",
      resource_type: "agent",
      resource_id: agent.id,
      policy_id: null,
      result: "success",
      reason: frozen ? "Operational freeze applied" : "Freeze lifted after review",
      ip_address: "198.51.100.2",
      metadata: {},
    });
  });
}

export function freezeWallet(walletId: string, frozen: boolean) {
  mutateState((draft) => {
    const wallet = draft.wallets.find((w) => w.id === walletId);
    if (!wallet) return;
    wallet.status = frozen ? "frozen" : "active";
    if (frozen) {
      wallet.custody_mode = "frozen";
    } else if (wallet.custody_mode === "frozen") {
      wallet.custody_mode = "policy_signed";
    }
    pushAudit(draft, {
      actor_type: "user",
      actor_name: "Maya Chen",
      action: frozen ? "wallet.frozen" : "wallet.unfrozen",
      resource_type: "wallet",
      resource_id: wallet.id,
      policy_id: null,
      result: "success",
      reason: "Custody mode updated for simulated funds",
      ip_address: "198.51.100.3",
      metadata: {},
    });
  });
}

export function fundWallet(walletId: string, amount: number) {
  mutateState((draft) => {
    const wallet = draft.wallets.find((w) => w.id === walletId);
    if (!wallet) return;
    wallet.balance += amount;
    pushAudit(draft, {
      actor_type: "user",
      actor_name: "Finance Ops Agent",
      action: "wallet.funded_simulation",
      resource_type: "wallet",
      resource_id: wallet.id,
      policy_id: null,
      result: "success",
      reason: `Simulated funding of ${amount} ${wallet.currency}`,
      ip_address: "10.0.0.9",
      metadata: {},
    });
  });
}

export function issueRefund(invoiceId: string) {
  mutateState((draft) => {
    const invoice = draft.invoices.find((i) => i.id === invoiceId);
    if (!invoice) return;
    const { agent, wallet } = getEntitiesForInvoice(draft, invoice);
    if (!wallet) return;
    const tx: Transaction = {
      id: newId("tx"),
      organization_id: draft.organization.id,
      type: "refund",
      amount: invoice.amount,
      currency: invoice.currency,
      rail: invoice.payment_rail,
      from_wallet_id: wallet.id,
      to_vendor_id: invoice.vendor_id,
      agent_id: agent?.id ?? null,
      invoice_id: invoice.id,
      status: "completed",
      transaction_hash: `tx_refund_${Math.floor(Math.random() * 1e9).toString(16)}`,
      policy_id: null,
      approval_id: null,
      created_at: new Date().toISOString(),
    };
    wallet.balance += invoice.amount;
    draft.transactions.unshift(tx);
    pushAudit(draft, {
      actor_type: "system",
      actor_name: "Custos Settlement Simulator",
      action: "refund.simulated",
      resource_type: "invoice",
      resource_id: invoice.id,
      policy_id: null,
      result: "success",
      reason: "Simulated refund — credited back to wallet",
      ip_address: "10.0.0.2",
      metadata: { transaction_id: tx.id },
    });
  });
}

export function parseNaturalLanguagePolicy(description: string) {
  return {
    preview: {
      name: "Generated policy (preview)",
      description,
      rules: [
        "IF invoice.amount < agent.approval_threshold AND vendor.approved THEN route auto_approve path",
        "IF vendor NOT approved THEN require_approval_for_new_vendor",
        "IF invoice.amount > dual_control_threshold THEN require_two_approvers",
      ],
      notes:
        "Natural language → structured policy mapping is simulated in Custos MVP. Production would compile to signed policy artifacts.",
    },
  };
}

export function metricsFromState(state: CustosState) {
  const paid = state.invoices.filter((i) => i.status === "paid" || i.status === "reconciled");
  const totalSpend = paid.reduce((s, i) => s + i.amount, 0);
  const pendingApprovals = state.approvals.filter((a) => a.status === "pending" || a.status === "escalated").length;
  const paymentsProcessed = state.transactions.filter((t) => t.type === "payment" && t.status === "completed").length;
  const blocked = state.invoices.filter((i) => i.status === "blocked").length;
  const activeAgents = state.agents.filter((a) => a.status === "active").length;
  const autoRate =
    state.invoices.length === 0
      ? 0
      : Math.round(
          (state.invoices.filter((i) => i.status === "auto_approved").length / state.invoices.length) * 100
        );
  const riskScore = Math.min(
    100,
    42 +
      blocked * 4 +
      state.risk_alerts.filter((r) => r.status === "open").length * 3 +
      state.transactions.filter((t) => t.status === "failed").length * 2
  );
  return {
    totalSpend,
    pendingApprovals,
    paymentsProcessed,
    policyViolationsBlocked: blocked,
    activeAgents,
    monthlyVolume:
      totalSpend + state.transactions.reduce((s, t) => s + (t.status === "completed" ? t.amount : 0), 0) * 0.02,
    autoApprovalRate: autoRate,
    riskScore,
  };
}

export function createAgent(input: {
  name: string;
  role: string;
  description: string;
  daily_limit: number;
  monthly_limit: number;
  approval_threshold: number;
  preferred_rail: Rail;
}) {
  let id = "";
  mutateState((draft) => {
    id = newId("agent");
    const wallet = draft.wallets[0];
    draft.agents.unshift({
      id,
      organization_id: draft.organization.id,
      name: input.name,
      role: input.role,
      description: input.description,
      status: "pending_review",
      trust_score: 70,
      daily_limit: input.daily_limit,
      monthly_limit: input.monthly_limit,
      approval_threshold: input.approval_threshold,
      wallet_balance: 0,
      preferred_rail: input.preferred_rail,
      allowed_vendors: [],
      allowed_categories: [],
      wallet_id: wallet?.id ?? "wal_fiat_ops",
      policy_ids: [],
      permission_scopes: ["invoice.read", "payment.request", "audit.read"],
      created_at: new Date().toISOString(),
      last_active_at: new Date().toISOString(),
    });
    pushAudit(draft, {
      actor_type: "user",
      actor_name: "Taran Singh",
      action: "agent.created",
      resource_type: "agent",
      resource_id: id,
      policy_id: null,
      result: "success",
      reason: "New agent profile created — pending policy attachment.",
      ip_address: "198.51.100.2",
      metadata: {},
    });
  });
  return { agent_id: id };
}

export function createPolicyDraft(input: { name: string; description: string; max_amount: number | null }) {
  let id = "";
  mutateState((draft) => {
    id = newId("pol");
    draft.policies.unshift({
      id,
      organization_id: draft.organization.id,
      name: input.name,
      description: input.description,
      status: "active",
      agent_id: null,
      max_amount: input.max_amount,
      monthly_budget: null,
      allowed_vendors: [],
      blocked_vendors: [],
      allowed_categories: [],
      blocked_categories: [],
      allowed_rails: ["fiat", "usdc", "pyusd"],
      approval_threshold: null,
      require_approval_for_new_vendor: true,
      require_approval_above_amount: 500,
      require_two_approvals_above_amount: 1000,
      business_hours_only: false,
      created_at: new Date().toISOString(),
    });
    pushAudit(draft, {
      actor_type: "user",
      actor_name: "Maya Chen",
      action: "policy.created",
      resource_type: "policy",
      resource_id: id,
      policy_id: id,
      result: "success",
      reason: "Policy draft activated in demo store.",
      ip_address: "198.51.100.3",
      metadata: {},
    });
  });
  return { policy_id: id };
}

export function setPolicyStatus(policyId: string, status: "active" | "disabled") {
  mutateState((draft) => {
    const p = draft.policies.find((x) => x.id === policyId);
    if (!p) return;
    p.status = status;
    pushAudit(draft, {
      actor_type: "user",
      actor_name: "Maya Chen",
      action: "policy.updated",
      resource_type: "policy",
      resource_id: policyId,
      policy_id: policyId,
      result: "success",
      reason: `Policy ${status === "active" ? "enabled" : "disabled"}`,
      ip_address: "198.51.100.3",
      metadata: {},
    });
  });
}

export function createApprovalRequest(input: {
  agent_id: string;
  invoice_id?: string;
  amount: number;
  reason: string;
}) {
  let id = "";
  mutateState((draft) => {
    id = newId("appr");
    draft.approvals.unshift({
      id,
      organization_id: draft.organization.id,
      type: "tool_request",
      requested_by_agent_id: input.agent_id,
      invoice_id: input.invoice_id ?? null,
      amount: input.amount,
      reason: input.reason,
      risk_level: "medium",
      status: "pending",
      required_approvers: 1,
      current_approvals: [],
      comments: [],
      created_at: new Date().toISOString(),
      resolved_at: null,
    });
    pushAudit(draft, {
      actor_type: "agent",
      actor_name: draft.agents.find((a) => a.id === input.agent_id)?.name ?? "Agent",
      action: "approval.requested",
      resource_type: "approval",
      resource_id: id,
      policy_id: null,
      result: "pending",
      reason: input.reason,
      ip_address: "10.0.0.1",
      metadata: { invoice_id: input.invoice_id },
    });
  });
  return { approval_id: id, status: "pending" as const };
}

export function writeAuditLogTool(input: {
  actor_type: ActorType;
  actor_name: string;
  action: string;
  resource_type: string;
  resource_id: string;
  result: string;
  reason: string;
}) {
  let id = "";
  mutateState((draft) => {
    id = newId("aud");
    draft.audit_logs.unshift({
      id,
      organization_id: draft.organization.id,
      timestamp: new Date().toISOString(),
      actor_type: input.actor_type,
      actor_name: input.actor_name,
      action: input.action,
      resource_type: input.resource_type,
      resource_id: input.resource_id,
      policy_id: null,
      result: input.result,
      reason: input.reason,
      ip_address: "10.0.0.99",
      metadata: { source: "mcp_tool" },
    });
  });
  return { audit_id: id };
}
