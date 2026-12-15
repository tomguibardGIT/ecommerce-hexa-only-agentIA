import { ChevronDown } from "lucide-react";
import type { ReactNode } from "react";

export default function FilterGroup({ title, children }: { title: string; children: ReactNode }) {
  return <details className="filter-group" open><summary>{title}<ChevronDown size={15} /></summary><div className="filter-options">{children}</div></details>;
}
