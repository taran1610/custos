const PATH_OVERRIDES: Record<string, string> = {
  check_wallet_balance: "wallet-balance",
  get_transaction_history: "transactions",
};

export function mcpToolPath(toolName: string): string {
  const slug = PATH_OVERRIDES[toolName] ?? toolName.replace(/_/g, "-");
  return `/api/tools/${slug}`;
}

export function mcpToolHttpMethod(toolName: string): "GET" | "POST" {
  if (toolName === "check_wallet_balance" || toolName === "get_transaction_history") {
    return "GET";
  }
  return "POST";
}
