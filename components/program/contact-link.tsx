import { PROGRAM } from "@/lib/config/program";

export function ContactLink({ className = "" }: { className?: string }) {
  return (
    <a href={`tel:${PROGRAM.contactPhone}`} className={className}>
      {PROGRAM.contactPhone}
    </a>
  );
}
