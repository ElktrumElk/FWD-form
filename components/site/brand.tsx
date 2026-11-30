import { PROGRAM } from "@/lib/config/program";
import { LogoMark } from "./logo-mark";

export function Brand() {
  return (
    <a href="#top" className="flex items-center gap-3" aria-label="Back to top">
      <LogoMark />
      <span className="text-sm font-bold leading-tight text-slate-900 sm:text-base">
        {PROGRAM.shortName}
        <span className="block text-xs font-medium text-slate-500">
          Registration
        </span>
      </span>
    </a>
  );
}
