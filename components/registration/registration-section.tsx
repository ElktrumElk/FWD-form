import { Card } from "@/components/ui/card";
import { Section } from "@/components/ui/section";
import { SectionHeading } from "@/components/ui/section-heading";
import { RegistrationForm } from "./registration-form";
import { RegistrationSidebar } from "./registration-sidebar";

export function RegistrationSection() {
  return (
    <Section id="register" className="bg-white">
      <SectionHeading
        eyebrow="Register"
        title="Save your seat in the next cohort"
        description="Fill in your details below. Registration takes less than a minute and a confirmation email is sent automatically."
      />
      <div className="mt-10 grid gap-6 lg:grid-cols-[.85fr_1.15fr] lg:items-start">
        <RegistrationSidebar />
        <Card className="p-6 sm:p-8">
          <h3 className="mb-6 text-lg font-bold text-slate-900">
            Your registration details
          </h3>
          <RegistrationForm />
        </Card>
      </div>
    </Section>
  );
}
