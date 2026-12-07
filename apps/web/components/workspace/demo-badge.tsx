import { FlaskConical } from "lucide-react";
import { Badge } from "@/components/ui/badge";

/** Sichtbare Kennzeichnung für Abläufe, die noch nicht echt funktionieren (siehe CLAUDE.md, Konvention „Mocks“). */
export function DemoBadge({ children = "Demo" }: { children?: string }) {
  return (
    <Badge variant="outline" className="border-amber-400/30 bg-amber-400/10 text-amber-200">
      <FlaskConical aria-hidden />
      {children}
    </Badge>
  );
}
