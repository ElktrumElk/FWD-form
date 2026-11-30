import { WalletIcon } from "@/components/icons/wallet-icon";
import { formatFee } from "@/lib/config/program";
import { StatCard } from "./stat-card";

export function FeeStat() {
  return (
    <StatCard
      icon={<WalletIcon />}
      label="Program fee"
      value={formatFee()}
      note="One-time payment"
    />
  );
}
