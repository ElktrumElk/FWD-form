import { Section } from "@/components/ui/section";
import { SectionHeading } from "@/components/ui/section-heading";
import { PROGRAM } from "@/lib/config/program";
import { RoadmapStepCard } from "./roadmap-step-card";

export function RoadmapSection() {
  return (
    <Section id="roadmap">
      <SectionHeading
        eyebrow="The roadmap"
        title="Six stages. One clear path."
        description="You will move in order, building on what you learned in the previous stage — no guesswork, no scattered tutorials."
      />
      <ol className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {PROGRAM.roadmap.map((step, index) => (
          <li key={step.number}>
            <RoadmapStepCard
              step={step}
              showConnector={index % 3 !== 2 && index < PROGRAM.roadmap.length - 1}
            />
          </li>
        ))}
      </ol>
    </Section>
  );
}
