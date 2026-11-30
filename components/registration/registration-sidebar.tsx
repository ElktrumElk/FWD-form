import { PhoneIcon } from "@/components/icons/phone-icon";
import { UsersIcon } from "@/components/icons/users-icon";
import { WalletIcon } from "@/components/icons/wallet-icon";
import { ContactLink } from "@/components/program/contact-link";
import { HeroChecklistItem } from "@/components/program/hero-checklist-item";
import { Card } from "@/components/ui/card";
import { PROGRAM, formatFee } from "@/lib/config/program";
import { SidebarRow } from "./sidebar-row";

export function RegistrationSidebar() {
  return (
    <Card className="flex h-full flex-col gap-6 p-6 sm:p-7">
      <div>
        <h3 className="text-lg font-bold text-slate-900">
          Before you register
        </h3>
        <p className="mt-1 text-sm leading-6 text-slate-600">
          Review the quick details below, then fill in the form.
        </p>
      </div>

      <div className="flex flex-col gap-3">
        <SidebarRow
          icon={<WalletIcon />}
          label="Program fee"
          value={formatFee()}
        />
        <SidebarRow
          icon={<UsersIcon />}
          label="Total slots"
          value={`${PROGRAM.capacity} seats`}
        />
        <SidebarRow
          icon={<PhoneIcon />}
          label="More information"
          value={<ContactLink className="hover:text-indigo-600" />}
        />
      </div>

      <div className="mt-auto border-t border-slate-200 pt-5">
        <p className="mb-3 text-sm font-semibold text-slate-900">
          What happens next
        </p>
        <ul className="flex flex-col gap-2">
          <HeroChecklistItem>We reserve one of the {PROGRAM.capacity} seats for you.</HeroChecklistItem>
          <HeroChecklistItem>You receive a thank-you email with your details.</HeroChecklistItem>
          <HeroChecklistItem>We contact you with the roadmap and start date.</HeroChecklistItem>
        </ul>
      </div>
    </Card>
  );
}
