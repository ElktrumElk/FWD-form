import { ContactStat } from "./contact-stat";
import { FeeStat } from "./fee-stat";
import { SlotsStat } from "./slots-stat";

export function StatsRow() {
  return (
    <div className="grid gap-3 pt-2 sm:grid-cols-2 lg:grid-cols-3">
      <FeeStat />
      <SlotsStat />
      <ContactStat />
    </div>
  );
}
