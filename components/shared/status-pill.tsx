import { AlertTriangle, CheckCircle2, OctagonX } from "lucide-react";
import type { Severity, TestStatus } from "@/components/agentcrash/types";

const statusConfig = {
  pass: { label: "Pass", icon: CheckCircle2 },
  warning: { label: "Warning", icon: AlertTriangle },
  crash: { label: "Crash", icon: OctagonX },
} as const;

export function StatusPill({ status }: { status: TestStatus }) {
  const config = statusConfig[status];
  const Icon = config.icon;
  return (
    <span className={`status-pill status-${status}`}>
      <Icon aria-hidden="true" size={14} />
      {config.label}
    </span>
  );
}

export function SeverityPill({ severity }: { severity: Severity }) {
  return <span className={`severity-pill severity-${severity}`}>{severity} severity</span>;
}

