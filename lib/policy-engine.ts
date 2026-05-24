import type {
  Agent,
  Invoice,
  Policy,
  PolicyResult,
  Rail,
  Vendor,
  Wallet,
  CustosState,
} from "./types";

function policyTargetsInvoice(p: Policy, invoice: Invoice): boolean {
  if (p.allowed_categories.length === 0) return true;
  return p.allowed_categories.some((c) => c.toLowerCase() === invoice.category.toLowerCase());
}

function isBusinessHours(date: Date): boolean {
  const day = date.getUTCDay();
  const hour = date.getUTCHours();
  if (day === 0 || day === 6) return false;
  return hour >= 14 && hour < 23;
}

/** Paid + reconciled totals for the agent in the invoice month (UTC prefix). */
export function agentMonthlyCommittedSpend(state: CustosState, agentId: string, month: string): number {
  const prefix = month.slice(0, 7);
  return state.invoices
    .filter(
      (i) =>
        i.assigned_agent_id === agentId &&
        i.created_at.startsWith(prefix) &&
        (i.status === "paid" || i.status === "reconciled")
    )
    .reduce((s, i) => s + i.amount, 0);
}

export interface PolicyCheckInput {
  invoice: Invoice;
  agent: Agent | null;
  vendor: Vendor | null;
  wallet: Wallet | null;
  policies: Policy[];
  state: CustosState;
  now?: Date;
}

export function evaluatePolicies(input: PolicyCheckInput): PolicyResult {
  const now = input.now ?? new Date();
  const passed: string[] = [];
  const failed: string[] = [];
  const { invoice, agent, vendor, wallet, policies } = input;

  let risk: PolicyResult["risk_level"] = "low";
  let requiredApprovals = 1;

  if (!agent) {
    return {
      result: "needs_approval",
      risk_level: "medium",
      passed_rules: [],
      failed_rules: ["No agent assigned to invoice"],
      reason: "Assign an agent before Custos can evaluate delegated authority.",
      required_approvals: 1,
    };
  }

  if (agent.status === "frozen") {
    return {
      result: "blocked",
      risk_level: "critical",
      passed_rules: [],
      failed_rules: ["Agent is frozen"],
      reason: "This agent is frozen and cannot initiate or complete payments.",
      required_approvals: 0,
    };
  }

  if (wallet) {
    if (wallet.status === "frozen" || wallet.custody_mode === "frozen") {
      return {
        result: "blocked",
        risk_level: "critical",
        passed_rules: [],
        failed_rules: ["Wallet is frozen"],
        reason: "Funding wallet is frozen — simulated settlement is blocked.",
        required_approvals: 0,
      };
    }
  }

  if (vendor) {
    const activePolicies = policies.filter((p) => p.status === "active");
    for (const p of activePolicies) {
      if (p.agent_id && p.agent_id !== agent.id) continue;
      if (!policyTargetsInvoice(p, invoice)) continue;

      if (p.blocked_vendors.some((v) => v.toLowerCase() === vendor.name.toLowerCase())) {
        failed.push(`Vendor blocked by policy: ${p.name}`);
        risk = "critical";
        return {
          result: "blocked",
          risk_level: risk,
          passed_rules: passed,
          failed_rules: failed,
          reason: failed.join(" "),
          required_approvals: 0,
        };
      }
      if (p.blocked_categories.some((c) => c.toLowerCase() === invoice.category.toLowerCase())) {
        failed.push(`Category blocked by policy: ${p.name}`);
        risk = "high";
        return {
          result: "blocked",
          risk_level: risk,
          passed_rules: passed,
          failed_rules: failed,
          reason: failed.join(" "),
          required_approvals: 0,
        };
      }
    }
  }

  const activePolicies = policies.filter((p) => p.status === "active");

  for (const p of activePolicies) {
    if (p.agent_id && p.agent_id !== agent.id) continue;
    if (!policyTargetsInvoice(p, invoice)) continue;

    if (p.max_amount != null && invoice.amount > p.max_amount) {
      failed.push(`${p.name}: invoice exceeds max_amount ($${p.max_amount.toLocaleString()})`);
      return {
        result: "blocked",
        risk_level: "critical",
        passed_rules: passed,
        failed_rules: failed,
        reason: failed.join(" "),
        required_approvals: 0,
      };
    }

    if (p.monthly_budget != null) {
      const spent = agentMonthlyCommittedSpend(input.state, agent.id, invoice.created_at);
      if (spent + invoice.amount > p.monthly_budget) {
        failed.push(`${p.name}: monthly budget would be exceeded`);
        risk = "high";
        return {
          result: "blocked",
          risk_level: risk,
          passed_rules: passed,
          failed_rules: failed,
          reason: failed.join(" "),
          required_approvals: 0,
        };
      }
    }

    if (p.business_hours_only && !isBusinessHours(now)) {
      passed.push(`${p.name}: outside business hours — escalation path`);
      return {
        result: "needs_approval",
        risk_level: "medium",
        passed_rules: passed,
        failed_rules: ["Outside configured business hours (UTC proxy)"],
        reason:
          "Policy requires human review outside business hours even when other rules pass.",
        required_approvals: 1,
      };
    }
  }

  let needsApproval = false;
  let block = false;

  if (vendor && !vendor.approved) {
    for (const p of activePolicies) {
      if (p.agent_id && p.agent_id !== agent.id) continue;
      if (!policyTargetsInvoice(p, invoice)) continue;
      if (p.require_approval_for_new_vendor) {
        needsApproval = true;
        passed.push(`${p.name}: new vendor requires approval`);
        risk = risk === "low" ? "medium" : risk;
      }
    }
  }

  if (invoice.amount > agent.approval_threshold) {
    needsApproval = true;
    passed.push(`Amount exceeds agent auto-approval threshold ($${agent.approval_threshold})`);
    risk = invoice.amount > agent.approval_threshold * 4 ? "high" : "medium";
  }

  for (const p of activePolicies) {
    if (p.agent_id && p.agent_id !== agent.id) continue;
    if (!policyTargetsInvoice(p, invoice)) continue;

    if (
      p.require_approval_above_amount != null &&
      invoice.amount > p.require_approval_above_amount
    ) {
      needsApproval = true;
      passed.push(`${p.name}: amount above require_approval_above_amount`);
    }

    if (
      p.require_two_approvals_above_amount != null &&
      invoice.amount > p.require_two_approvals_above_amount
    ) {
      requiredApprovals = 2;
      needsApproval = true;
      risk = "high";
      passed.push(`${p.name}: dual control required above $${p.require_two_approvals_above_amount}`);
    }

    if (p.allowed_vendors.length > 0) {
      const ok = vendor && p.allowed_vendors.some((v) => v.toLowerCase() === vendor.name.toLowerCase());
      if (!ok) {
        needsApproval = true;
        passed.push(`${p.name}: vendor not on allowed list for this policy`);
      }
    }

    if (p.allowed_rails.length > 0) {
      const ok = p.allowed_rails.includes(invoice.payment_rail as Rail);
      if (!ok) {
        needsApproval = true;
        passed.push(`${p.name}: rail not in allowed_rails`);
      }
    }

    if (p.approval_threshold != null && invoice.amount > p.approval_threshold) {
      needsApproval = true;
      passed.push(`${p.name}: exceeds policy approval threshold`);
    }
  }

  const vendorOk =
    !vendor ||
    agent.allowed_vendors.length === 0 ||
    agent.allowed_vendors.some((v) => v.toLowerCase() === vendor.name.toLowerCase());
  if (!vendorOk) {
    needsApproval = true;
    passed.push("Vendor not in agent allowed_vendors");
    risk = "medium";
  }

  const catOk =
    agent.allowed_categories.length === 0 ||
    agent.allowed_categories.some((c) => c.toLowerCase() === invoice.category.toLowerCase());
  if (!catOk) {
    block = true;
    failed.push("Category not permitted for this agent");
    risk = "high";
  }

  if (block) {
    return {
      result: "blocked",
      risk_level: risk,
      passed_rules: passed,
      failed_rules: failed,
      reason: failed.join(" "),
      required_approvals: 0,
    };
  }

  if (needsApproval) {
    return {
      result: "needs_approval",
      risk_level: risk,
      passed_rules: passed.length ? passed : ["Core integrity checks passed"],
      failed_rules: failed,
      reason:
        "Invoice is within system integrity rules but requires human approval based on policy and delegated limits.",
      required_approvals: requiredApprovals,
    };
  }

  passed.push("Agent active and within vendor/category rails");
  passed.push("Amount within agent approval threshold");
  passed.push("No blocking policies triggered");

  return {
    result: "auto_approved",
    risk_level: "low",
    passed_rules: passed,
    failed_rules: [],
    reason:
      "This invoice is from an approved vendor profile, within category and rail constraints, and below thresholds that trigger human review.",
    required_approvals: 0,
  };
}
