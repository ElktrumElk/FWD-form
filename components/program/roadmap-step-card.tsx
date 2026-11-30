import { Card } from "@/components/ui/card";
import type { RoadmapStep } from "@/lib/config/program";
import { RoadmapConnector } from "./roadmap-connector";

type RoadmapStepCardProps = {
  step: RoadmapStep;
  showConnector?: boolean;
};

export function RoadmapStepCard({ step, showConnector = false }: RoadmapStepCardProps) {
  return (
    <div className="relative">
      <Card className="h-full p-5 transition hover:-translate-y-1 hover:border-indigo-200 hover:shadow-md">
        <div className="flex items-center justify-between">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-50 text-sm font-bold text-indigo-600">
            {String(step.number).padStart(2, "0")}
          </span>
          <span className="text-xs font-medium uppercase tracking-wide text-slate-400">
            Stage {step.number}
          </span>
        </div>
        <h3 className="mt-4 text-lg font-bold text-slate-900">{step.title}</h3>
        <p className="mt-1 text-sm leading-6 text-slate-600">
          {step.description}
        </p>
      </Card>
      {showConnector ? <RoadmapConnector /> : null}
    </div>
  );
}
