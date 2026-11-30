import { Container } from "@/components/ui/container";
import { Brand } from "./brand";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/85 backdrop-blur">
      <Container className="flex h-16 items-center justify-between gap-4">
        <Brand />
        <nav aria-label="Main navigation" className="flex items-center gap-2 sm:gap-6">
          <a
            href="#roadmap"
            className="hidden text-sm font-medium text-slate-600 transition hover:text-indigo-600 sm:inline"
          >
            Roadmap
          </a>
          <a
            href="#register"
            className="rounded-full bg-slate-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-600"
          >
            Register now
          </a>
        </nav>
      </Container>
    </header>
  );
}
