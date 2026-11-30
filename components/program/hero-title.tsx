import { PROGRAM } from "@/lib/config/program";

export function HeroTitle() {
  return (
    <h1 className="text-4xl font-bold leading-[1.1] tracking-tight text-slate-900 sm:text-5xl lg:text-6xl">
      Learn {PROGRAM.name}
      <span className="mt-2 block bg-gradient-to-r from-indigo-600 to-sky-500 bg-clip-text text-transparent">
        step by step.
      </span>
    </h1>
  );
}
