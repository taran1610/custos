export type AgentStatus = "active" | "paused" | "frozen" | "pending_review";
export type Rail = "fiat" | "usdc" | "pyusd" | "stripe" | "coinbase" | "paypal";
export type InvoiceStatus =
  | "draft"
  | "pending_policy_check"
  | "auto_approved"
  | "needs_approval"
  | "approved"
  | "rejected"
  | "paid"
  | "reconciled"
  | "blocked";
export type ApprovalStatus = "pending" | "approved" | "rejected" | "escalated";
export type TransactionType = "payment" | "refund" | "transfer" | "failed" | "blocked";
export type TransactionStatus = "completed" | "pending" | "failed" | "blocked";
export type ReconciliationStatus = "matched" | "unmatched" | "pending_review" | "exported" | "failed";
export type RiskSeverity = "info" | "low" | "medium" | "high" | "critical";
export type RiskAlertStatus = "open" | "acknowledged" | "resolved";
export type ActorType = "user" | "agent" | "system";
export type PolicyStatus = "active" | "disabled";
export type WalletStatus = "active" | "frozen";
export type CustodyMode =
  | "human_approval_required"
  | "policy_signed"
  | "multi_party_approval"
  | "frozen";

export interface Organization {
  id: string;
  name: string;
  industry: string;
  created_at: string;
}

export interface User {
  id: string;
  organization_id: string;
  name: string;
  email: string;
  role: string;
  created_at: string;
}

export interface Agent {
  id: string;
  organization_id: string;
  name: string;
  role: string;
  description: string;
  status: AgentStatus;
  trust_score: number;
  daily_limit: number;
  monthly_limit: number;
  approval_threshold: number;
  wallet_balance: number;
  preferred_rail: Rail;
  allowed_vendors: string[];
  allowed_categories: string[];
  wallet_id: string;
  policy_ids: string[];
  permission_scopes: string[];
  created_at: string;
  last_active_at: string;
}

export interface Wallet {
  id: string;
  organization_id: string;
  name: string;
  rail: Rail;
  balance: number;
  currency: string;
  assigned_agent_ids: string[];
  daily_outflow: number;
  monthly_outflow: number;
  risk_status: "normal" | "elevated" | "restricted";
  custody_mode: CustodyMode;
  status: WalletStatus;
  created_at: string;
}

export interface Vendor {
  id: string;
  organization_id: string;
  name: string;
  category: string;
  approved: boolean;
  risk_level: "low" | "medium" | "high";
  country: string;
  created_at: string;
}

export interface PolicyResult {
  result: "auto_approved" | "needs_approval" | "blocked";
  risk_level: "low" | "medium" | "high" | "critical";
  passed_rules: string[];
  failed_rules: string[];
  reason: string;
  required_approvals: number;
}

export interface Invoice {
  id: string;
  organization_id: string;
  vendor_id: string;
  vendor_name: string;
  assigned_agent_id: string | null;
  amount: number;
  currency: string;
  category: string;
  due_date: string;
  status: InvoiceStatus;
  payment_rail: Rail;
  policy_result: PolicyResult | null;
  created_at: string;
  paid_at: string | null;
  reconciliation_status: ReconciliationStatus | "none";
}

export interface Policy {
  id: string;
  organization_id: string;
  name: string;
  description: string;
  status: PolicyStatus;
  agent_id: string | null;
  max_amount: number | null;
  monthly_budget: number | null;
  allowed_vendors: string[];
  blocked_vendors: string[];
  allowed_categories: string[];
  blocked_categories: string[];
  allowed_rails: Rail[];
  approval_threshold: number | null;
  require_approval_for_new_vendor: boolean;
  require_approval_above_amount: number | null;
  require_two_approvals_above_amount: number | null;
  business_hours_only: boolean;
  created_at: string;
}

export interface Approval {
  id: string;
  organization_id: string;
  type: string;
  requested_by_agent_id: string | null;
  invoice_id: string | null;
  amount: number;
  reason: string;
  risk_level: "low" | "medium" | "high" | "critical";
  status: ApprovalStatus;
  required_approvers: number;
  current_approvals: string[];
  comments: { user_id: string; text: string; at: string }[];
  created_at: string;
  resolved_at: string | null;
}

export interface Transaction {
  id: string;
  organization_id: string;
  type: TransactionType;
  amount: number;
  currency: string;
  rail: Rail;
  from_wallet_id: string;
  to_vendor_id: string | null;
  agent_id: string | null;
  invoice_id: string | null;
  status: TransactionStatus;
  transaction_hash: string | null;
  policy_id: string | null;
  approval_id: string | null;
  created_at: string;
}

export interface ReconciliationRecord {
  id: string;
  organization_id: string;
  invoice_id: string;
  transaction_id: string;
  status: ReconciliationStatus;
  accounting_system: "quickbooks" | "xero" | "netsuite" | "sap" | "none";
  exported: boolean;
  created_at: string;
  reconciled_at: string | null;
}

export interface AuditLog {
  id: string;
  organization_id: string;
  timestamp: string;
  actor_type: ActorType;
  actor_name: string;
  action: string;
  resource_type: string;
  resource_id: string;
  policy_id: string | null;
  result: string;
  reason: string;
  ip_address: string;
  metadata: Record<string, unknown>;
}

export interface RiskAlert {
  id: string;
  organization_id: string;
  severity: RiskSeverity;
  title: string;
  description: string;
  agent_id: string | null;
  invoice_id: string | null;
  transaction_id: string | null;
  status: RiskAlertStatus;
  created_at: string;
  resolved_at: string | null;
}

export interface CustosState {
  organization: Organization;
  users: User[];
  agents: Agent[];
  wallets: Wallet[];
  vendors: Vendor[];
  invoices: Invoice[];
  policies: Policy[];
  approvals: Approval[];
  transactions: Transaction[];
  reconciliation_records: ReconciliationRecord[];
  audit_logs: AuditLog[];
  risk_alerts: RiskAlert[];
}

export const PERMISSION_SCOPES = [
  "invoice.read",
  "invoice.create",
  "payment.request",
  "payment.execute_limited",
  "refund.request",
  "vendor.read",
  "reconciliation.write",
  "audit.read",
] as const;
