import { PROGRAM } from "@/lib/config/program";

export function HeroDescription() {
  return (
    <p className="max-w-xl text-base leading-7 text-slate-600 sm:text-lg">
      {PROGRAM.description} Follow the roadmap from HTML and CSS to JavaScript,
      React, Node.js, and databases — then register in under a minute.
    </p>
  );
}
