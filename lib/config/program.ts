export const PROGRAM = {
  name: "Fullstack Web Development",
  shortName: "Fullstack WD",
  description:
    "A practical path from your first HTML tag to a working, database-backed application.",
  fee: { amount: 1000, currency: "LE" },
  capacity: 20,
  contactPhone: "033285333",
  roadmap: [
    {
      number: 1,
      title: "HTML",
      description: "Build semantic, accessible page structure.",
    },
    {
      number: 2,
      title: "CSS",
      description: "Style layouts that work on every screen size.",
    },
    {
      number: 3,
      title: "JavaScript",
      description: "Add logic, interactivity, and API calls.",
    },
    {
      number: 4,
      title: "React",
      description: "Compose reusable, stateful user interfaces.",
    },
    {
      number: 5,
      title: "Node.js",
      description: "Create servers, routes, and authentication.",
    },
    {
      number: 6,
      title: "Databases",
      description: "Model, query, and persist real application data.",
    },
  ],
} as const;

export type RoadmapStep = (typeof PROGRAM.roadmap)[number];

export function formatFee(fee: { amount: number; currency: string } = PROGRAM.fee): string {
  return `${fee.currency} ${fee.amount.toLocaleString("en-US")}`;
}
