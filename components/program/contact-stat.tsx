import { PhoneIcon } from "@/components/icons/phone-icon";
import { ContactLink } from "./contact-link";
import { StatCard } from "./stat-card";

export function ContactStat() {
  return (
    <StatCard
      icon={<PhoneIcon />}
      label="More info"
      value={<ContactLink className="hover:text-indigo-600" />}
      note="Call or WhatsApp"
    />
  );
}
