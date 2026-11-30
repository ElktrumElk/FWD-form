import { PROGRAM } from "@/lib/config/program";
import { Eyebrow } from "@/components/ui/eyebrow";

export function HeroBadge() {
  return (
    <Eyebrow>
      <span className="h-1.5 w-1.5 rounded-full bg-indigo-500" />
      {PROGRAM.capacity} slots only · Registration open
    </Eyebrow>
  );
}
