import { ArrowRightIcon } from "@/components/icons/arrow-right-icon";

export function HeroActions() {
  return (
    <div className="flex flex-col gap-3 sm:flex-row">
      <a
        href="#register"
        className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-600/20 transition hover:bg-indigo-700"
      >
        Reserve your seat
        <ArrowRightIcon />
      </a>
      <a
        href="#roadmap"
        className="inline-flex items-center justify-center rounded-xl border border-slate-300 bg-white px-6 py-3 text-sm font-semibold text-slate-700 transition hover:border-indigo-300 hover:text-indigo-600"
      >
        See the roadmap
      </a>
    </div>
  );
}
