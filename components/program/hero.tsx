import { Container } from "@/components/ui/container";
import { HeroActions } from "./hero-actions";
import { HeroBadge } from "./hero-badge";
import { HeroCard } from "./hero-card";
import { HeroDescription } from "./hero-description";
import { HeroTitle } from "./hero-title";
import { StatsRow } from "./stats-row";

export function Hero() {
  return (
    <section
      id="top"
      className="overflow-hidden bg-gradient-to-br from-indigo-50 via-white to-sky-50"
    >
      <Container className="grid gap-12 py-16 sm:py-24 lg:grid-cols-[1.1fr_.9fr] lg:items-center">
        <div className="flex flex-col gap-6">
          <HeroBadge />
          <HeroTitle />
          <HeroDescription />
          <HeroActions />
          <StatsRow />
        </div>
        <HeroCard />
      </Container>
    </section>
  );
}
