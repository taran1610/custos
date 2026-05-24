# Custos

**Custos** is a demo **agent financial control plane** — identity, policies, approvals, simulated fiat/stablecoin settlement, reconciliation, audit logs, and MCP-style HTTP tools for autonomous invoice workflows. No real money moves in this MVP.

## Quick start

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) for the marketing site, or go straight to [http://localhost:3000/dashboard](http://localhost:3000/dashboard).

```bash
npm run build   # production build
npm run start   # serve production build
```

## Demo workflow

1. Open **Invoices** → `inv_openai_001` (or use **View Demo Workflow** on the landing page).
2. **Run policy check** → see auto-approve vs approval routing.
3. For `needs_approval` invoices, use **Approvals** (+Maya / +Daniel for dual control).
4. **Simulate payment** on approved invoices (Fiat / USDC / PYUSD / Stripe).
5. **Reconcile** paid invoices; export CSV from **Reconciliation**.
6. Explore **MCP Tools** to call live API endpoints from the browser.

Reset all demo data anytime from **Settings → Reset demo store**.

## Architecture

| Layer | Location | Notes |
|-------|----------|--------|
| UI | `app/`, `components/` | Next.js App Router, server + client components |
| Domain | `lib/domain.ts`, `lib/policy-engine.ts` | Business rules & mutations |
| Store | `lib/store.ts`, `lib/seed.ts` | In-memory demo ledger (resets on cold start) |
| Agent API | `app/api/tools/*` | MCP-shaped HTTP tools |
| Server actions | `app/dashboard/actions.ts` | Dashboard mutations + cache revalidation |

Optional Supabase env vars (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`) are detected in **Settings**, but the MVP still uses the in-memory store for writes.

## MCP / agent HTTP tools

| Tool | Method | Path |
|------|--------|------|
| `create_invoice` | POST | `/api/tools/create-invoice` |
| `run_policy_check` | POST | `/api/tools/run-policy-check` |
| `request_approval` | POST | `/api/tools/request-approval` |
| `check_approval_status` | POST | `/api/tools/check-approval-status` |
| `pay_invoice` | POST | `/api/tools/pay-invoice` |
| `issue_refund` | POST | `/api/tools/issue-refund` |
| `check_wallet_balance` | GET | `/api/tools/wallet-balance?wallet_id=…` |
| `get_transaction_history` | GET | `/api/tools/transactions?agent_id=…` |
| `reconcile_invoice` | POST | `/api/tools/reconcile-invoice` |
| `write_audit_log` | POST | `/api/tools/write-audit-log` |

Example:

```bash
curl -X POST http://localhost:3000/api/tools/run-policy-check \
  -H 'Content-Type: application/json' \
  -d '{"invoice_id":"inv_openai_001","agent_id":"agent_saas"}'
```

## Compliance

All payments and rails are **simulated**. See the in-app compliance disclaimer. This project is not production payment infrastructure.

## Stack

- Next.js 16 (App Router)
- React 19
- Tailwind CSS 4
- TypeScript
