import { PROGRAM } from "@/lib/config/program";
import { HeroChecklistItem } from "./hero-checklist-item";

export function HeroChecklist() {
  return (
    <ul className="mt-6 flex flex-col gap-3">
      <HeroChecklistItem>Six clear stages, from basics to deployment.</HeroChecklistItem>
      <HeroChecklistItem>
        Only {PROGRAM.capacity} seats in this cohort.
      </HeroChecklistItem>
      <HeroChecklistItem>Automatic confirmation email after you register.</HeroChecklistItem>
      <HeroChecklistItem>Hands-on practice at every stage.</HeroChecklistItem>
    </ul>
  );
}
