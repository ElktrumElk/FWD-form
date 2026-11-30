import { ArrowRightIcon } from "@/components/icons/arrow-right-icon";

export function RoadmapConnector() {
  return (
    <span
      aria-hidden="true"
      className="absolute -right-5 top-1/2 hidden h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-indigo-100 bg-white text-indigo-500 shadow-sm lg:flex"
    >
      <ArrowRightIcon className="h-4 w-4" />
    </span>
  );
}
