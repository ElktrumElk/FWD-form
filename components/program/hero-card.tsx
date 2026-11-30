import { Card } from "@/components/ui/card";
import { ContactLink } from "./contact-link";
import { HeroChecklist } from "./hero-checklist";
import { PriceBadge } from "./price-badge";

export function HeroCard() {
  return (
    <Card className="relative overflow-hidden p-6 sm:p-8">
      <div
        aria-hidden="true"
        className="absolute -right-16 -top-16 h-48 w-48 rounded-full bg-indigo-100 blur-3xl"
      />
      <div className="relative">
        <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
          What you get
        </p>
        <h2 className="mt-2 text-xl font-bold text-slate-900">
          Everything you need to start building
        </h2>
        <HeroChecklist />
        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-slate-200 pt-5">
          <PriceBadge className="text-3xl" />
          <p className="text-sm text-slate-500">
            Questions?{" "}
            <ContactLink className="font-semibold text-indigo-600 hover:underline" />
          </p>
        </div>
      </div>
    </Card>
  );
}
