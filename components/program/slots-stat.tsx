import { UsersIcon } from "@/components/icons/users-icon";
import { PROGRAM } from "@/lib/config/program";
import { StatCard } from "./stat-card";

export function SlotsStat() {
  return (
    <StatCard
      icon={<UsersIcon />}
      label="Available slots"
      value={`${PROGRAM.capacity} seats`}
      note="Limited cohort"
    />
  );
}
