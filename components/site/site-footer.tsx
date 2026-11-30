import { PROGRAM } from "@/lib/config/program";
import { Container } from "@/components/ui/container";
import { ContactLink } from "@/components/program/contact-link";

export function SiteFooter() {
  return (
    <footer className="border-t border-slate-200 bg-white py-8">
      <Container className="flex flex-col gap-2 text-sm text-slate-500 sm:flex-row sm:items-center sm:justify-between">
        <p>
          &copy; {PROGRAM.name} program. All rights reserved.
        </p>
        <p>
          Need help?{" "}
          <ContactLink className="font-semibold text-indigo-600 hover:underline" />
        </p>
      </Container>
    </footer>
  );
}
