import type { RegistrationFieldErrors } from "@/lib/types/registration";
import { AddressField } from "./fields/address-field";
import { DateOfBirthField } from "./fields/date-of-birth-field";
import { EmailField } from "./fields/email-field";
import { FullNameField } from "./fields/full-name-field";
import { PhoneNumberField } from "./fields/phone-number-field";

export function FormFields({ errors }: { errors: RegistrationFieldErrors }) {
  return (
    <div className="grid gap-5 sm:grid-cols-2">
      <FullNameField error={errors.fullName} />
      <EmailField error={errors.email} />
      <DateOfBirthField error={errors.dateOfBirth} />
      <PhoneNumberField error={errors.phoneNumber} />
      <div className="sm:col-span-2">
        <AddressField error={errors.address} />
      </div>
    </div>
  );
}
