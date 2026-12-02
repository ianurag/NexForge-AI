import { Badge } from "@/components/ui/badge";
import { statusMeta, type WorkflowStatus } from "./data";

export function WorkflowStatusPill({ status }: { status: WorkflowStatus }) {
  const meta = statusMeta[status];
  return (
    <Badge tone={meta.tone} dot>
      {meta.label}
    </Badge>
  );
}
