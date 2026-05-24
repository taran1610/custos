import { revalidatePath } from "next/cache";

export function revalidateDashboard() {
  revalidatePath("/dashboard");
  revalidatePath("/dashboard/invoices");
  revalidatePath("/dashboard/transactions");
  revalidatePath("/dashboard/reconciliation");
  revalidatePath("/dashboard/audit");
  revalidatePath("/dashboard/approvals");
  revalidatePath("/dashboard/risk");
}
