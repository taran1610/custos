export function ComplianceDisclaimer({ compact }: { compact?: boolean }) {
  return (
    <p
      className={
        compact
          ? "text-xs leading-relaxed text-zinc-500"
          : "text-sm leading-relaxed text-zinc-400"
      }
    >
      Custos MVP uses simulated payment rails. Real money movement, custody, KYC/AML, and regulated financial
      services require licensed partners and compliance review.
    </p>
  );
}
