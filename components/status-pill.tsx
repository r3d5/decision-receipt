import type { ReceiptStatus } from "@/lib/schemas";

const labels: Record<ReceiptStatus, string> = {
  locked: "Upcoming",
  due: "Due now",
  reviewed: "Reviewed",
};

export function StatusPill({ status }: { status: ReceiptStatus }) {
  const tone =
    status === "due"
      ? "bg-[var(--soft-accent)] text-[var(--accent-dark)]"
      : status === "reviewed"
        ? "bg-[#dce7df] text-[var(--success)]"
        : "bg-[#e3e1da] text-[var(--muted)]";

  return (
    <span className={`inline-flex rounded-full px-2.5 py-1 font-mono text-[0.66rem] font-semibold uppercase tracking-[0.08em] ${tone}`}>
      {labels[status]}
    </span>
  );
}
