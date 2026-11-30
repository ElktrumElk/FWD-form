import { formatFee } from "@/lib/config/program";

export function PriceBadge({ className = "" }: { className?: string }) {
  return (
    <span
      className={`inline-flex items-baseline gap-1 font-bold text-slate-900 ${className}`}
    >
      <span className="text-sm font-semibold text-indigo-600">Fee</span>
      <span className="text-2xl">{formatFee()}</span>
    </span>
  );
}
