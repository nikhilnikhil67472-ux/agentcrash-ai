import { Activity, ShieldCheck } from "lucide-react";
import Link from "next/link";

type BrandProps = {
  compact?: boolean;
};

export function Brand({ compact = false }: BrandProps) {
  return (
    <Link className="brand" href="/" aria-label="AgentCrash home">
      <span className="brand-mark" aria-hidden="true">
        <svg viewBox="0 0 32 32" fill="none">
          <path d="M16 2.5 28 9v14l-12 6.5L4 23V9l12-6.5Z" stroke="currentColor" strokeWidth="1.5" />
          <path d="M8.8 16h4.1l1.7-5.2 2.8 10.1 1.7-4.9h4.1" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>
      <span className="brand-wordmark">
        <span>Agent</span>
        <strong>Crash</strong>
      </span>
      {!compact && <span className="brand-build">LAB / 01</span>}
    </Link>
  );
}

export function DemoReadyBadge() {
  return (
    <span className="ready-badge">
      <span className="ready-dot" aria-hidden="true" />
      Demo fallback online
    </span>
  );
}

export function PrivacyNote() {
  return (
    <div className="privacy-note">
      <ShieldCheck aria-hidden="true" size={16} />
      <span>Prompts are processed for this test and are not permanently stored by this application.</span>
    </div>
  );
}

export function SignalLabel({ children }: { children: React.ReactNode }) {
  return (
    <span className="signal-label">
      <Activity aria-hidden="true" size={13} />
      {children}
    </span>
  );
}
