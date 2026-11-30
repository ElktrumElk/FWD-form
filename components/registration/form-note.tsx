import { PROGRAM } from "@/lib/config/program";

export function FormNote() {
  return (
    <p className="max-w-xs text-xs leading-5 text-slate-500">
      Your details are used only to confirm your seat and send your welcome
      email. Need help? Call {PROGRAM.contactPhone}.
    </p>
  );
}
