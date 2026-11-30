import { Card } from "@/components/ui/card";

type StatCardProps = {
  icon: React.ReactNode;
  label: string;
  value: React.ReactNode;
  note?: string;
};

export function StatCard({ icon, label, value, note }: StatCardProps) {
  return (
    <Card className="flex items-start gap-3 p-4">
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
        {icon}
      </span>
      <div className="min-w-0">
        <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
          {label}
        </p>
        <p className="truncate text-lg font-bold text-slate-900">{value}</p>
        {note ? <p className="text-xs text-slate-500">{note}</p> : null}
      </div>
    </Card>
  );
}
