import { Hero } from "@/components/program/hero";
import { RoadmapSection } from "@/components/program/roadmap-section";
import { RegistrationSection } from "@/components/registration/registration-section";

export default function HomePage() {
  return (
    <main className="flex-1">
      <Hero />
      <RoadmapSection />
      <RegistrationSection />
    </main>
  );
}
