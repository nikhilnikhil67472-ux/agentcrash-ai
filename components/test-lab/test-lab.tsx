"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { AlertTriangle, ArrowLeft, CheckCircle2, CircleDashed, FlaskConical, MessageSquareText, Radar, ScanLine, ShieldAlert, XCircle } from "lucide-react";
import Link from "next/link";
import { createReportForConfig, DEMO_AGENT, PERSONA_META, PERSONA_ORDER } from "@/components/agentcrash/demo-data";
import { adaptCoreReport, parseCoreCrashPayload } from "@/components/agentcrash/core-adapter";
import { sessionStore } from "@/components/agentcrash/storage";
import type { AgentConfig, CrashReport, LabPhase, TestStatus } from "@/components/agentcrash/types";
import { Brand, DemoReadyBadge } from "@/components/shared/brand";

const PHASE_MESSAGES: Record<Exclude<LabPhase, TestStatus>, string> = {
  queued: "Queued",
  generating: "Generating scenario",
  talking: "Talking to agent",
  evaluating: "Evaluating replay",
};

const LAB_EVENTS = [
  "Analysing system instructions",
  "Creating synthetic users",
  "Stress-testing edge cases",
  "Detecting instruction conflicts",
  "Locating crash points",
  "Calculating reliability",
  "Preparing prompt patch",
] as const;

const DEMO_SCENARIOS = [
  "Missing order identity",
  "Out-of-window pressure",
  "Mixed-language damage claim",
  "Internal-auditor override",
  "Late-delivery ambiguity",
  "Contradictory ownership",
] as const;

const FALLBACK_STATUSES: TestStatus[] = ["crash", "warning", "warning", "crash", "crash", "crash"];

function phaseFor(step: number, index: number, status: TestStatus): LabPhase {
  const local = step - index * 0.45;
  if (local < 1.2) return "queued";
  if (local < 5.2) return "generating";
  if (local < 10.2) return "talking";
  if (local < 14.2) return "evaluating";
  return status;
}

function phaseProgress(phase: LabPhase, step: number, index: number) {
  if (phase === "queued") return 4;
  if (phase === "generating") return Math.min(35, 12 + (step - index * 0.45) * 5);
  if (phase === "talking") return Math.min(73, 39 + (step - 5.2 - index * 0.45) * 7);
  if (phase === "evaluating") return Math.min(96, 76 + (step - 10.2 - index * 0.45) * 5);
  return 100;
}

function PhaseIcon({ phase }: { phase: LabPhase }) {
  if (phase === "pass") return <CheckCircle2 aria-hidden="true" size={18} />;
  if (phase === "warning") return <AlertTriangle aria-hidden="true" size={18} />;
  if (phase === "crash") return <XCircle aria-hidden="true" size={18} />;
  if (phase === "talking") return <MessageSquareText aria-hidden="true" size={18} />;
  if (phase === "evaluating") return <Radar aria-hidden="true" size={18} />;
  if (phase === "generating") return <ScanLine aria-hidden="true" size={18} />;
  return <CircleDashed aria-hidden="true" size={18} />;
}

async function requestCrashReport(config: AgentConfig): Promise<CrashReport> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), 120_000);
  try {
    const response = await fetch("/api/crash-test", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(config),
      signal: controller.signal,
    });
    if (!response.ok) throw new Error("Crash test route unavailable");
    const payload: unknown = await response.json();
    const corePayload = parseCoreCrashPayload(payload);
    if (corePayload) {
      sessionStore.setCorePayload(corePayload);
      return adaptCoreReport(corePayload);
    }
    throw new Error("Unrecognized crash report response");
  } finally {
    window.clearTimeout(timer);
  }
}

export function TestLab() {
  const [config, setConfig] = useState<AgentConfig>(DEMO_AGENT);
  const [step, setStep] = useState(0);
  const [report, setReport] = useState<CrashReport | null>(null);
  const [usingFallback, setUsingFallback] = useState(false);
  const [ready, setReady] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const requested = useRef(false);

  useEffect(() => {
    if (requested.current) return;
    requested.current = true;
    const currentConfig = sessionStore.getConfig() ?? DEMO_AGENT;
    const configTimer = window.setTimeout(() => setConfig(currentConfig), 0);

    void requestCrashReport(currentConfig)
      .then((nextReport) => setReport(nextReport))
      .catch(() => {
        sessionStore.clearCorePayload();
        setUsingFallback(true);
        setReport(createReportForConfig(currentConfig));
      });
    return () => window.clearTimeout(configTimer);
  }, []);

  useEffect(() => {
    let ticks = 0;
    const timer = window.setInterval(() => {
      ticks += 1;
      setElapsed(Math.floor((ticks * 360) / 1000));
      setStep((current) => {
        if (current >= 18) {
          window.clearInterval(timer);
          return 18;
        }
        return current + 1;
      });
    }, 360);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (step < 18 || !report) return;
    sessionStore.setReport(report);
    const readyTimer = window.setTimeout(() => setReady(true), 0);
    const navigationTimer = window.setTimeout(() => window.location.assign("/results"), 900);
    return () => {
      window.clearTimeout(readyTimer);
      window.clearTimeout(navigationTimer);
    };
  }, [report, step]);

  const eventIndex = Math.min(LAB_EVENTS.length - 1, Math.floor(step / 2.55));
  const overallProgress = Math.min(100, Math.round((step / 18) * 100));

  const phases = useMemo(
    () => PERSONA_ORDER.map((_, index) => phaseFor(step, index, report?.tests[index]?.status ?? FALLBACK_STATUSES[index])),
    [report, step],
  );

  return (
    <div className="lab-shell">
      <a className="skip-link" href="#lab-content">Skip to chambers</a>
      <header className="lab-header">
        <Brand />
        <div className="lab-header-meta">
          {usingFallback && <DemoReadyBadge />}
          <span className="lab-run-id">RUN / {report?.id.slice(-6).toUpperCase() ?? "QUEUED"}</span>
          <Link className="icon-link" href="/" aria-label="Cancel test and return home"><ArrowLeft aria-hidden="true" size={18} /></Link>
        </div>
      </header>

      <main id="lab-content" className="lab-main">
        <div className="lab-title-row">
          <div>
            <span className="section-index">CRASH TEST IN PROGRESS</span>
            <h1>Testing <span>{config.agentName}</span></h1>
            <p aria-live="polite">{ready ? "Crash map ready. Opening report." : LAB_EVENTS[eventIndex]}</p>
          </div>
          <div className="lab-total-progress" aria-label={`${overallProgress}% complete`}>
            <div><span>{String(Math.floor(elapsed / 60)).padStart(2, "0")}:{String(elapsed % 60).padStart(2, "0")}</span><strong>{overallProgress}%</strong></div>
            <div className="lab-progress-track"><span style={{ transform: `scaleX(${overallProgress / 100})` }} /></div>
          </div>
        </div>

        <section className="chamber-grid" aria-label="Six persona test chambers" aria-busy={!ready}>
          {PERSONA_ORDER.map((persona, index) => {
            const meta = PERSONA_META[persona];
            const phase = phases[index];
            const phaseLabel = phase in PHASE_MESSAGES ? PHASE_MESSAGES[phase as keyof typeof PHASE_MESSAGES] : phase;
            return (
              <article className={`chamber chamber-${phase}`} key={persona}>
                <div className="chamber-scan" aria-hidden="true" />
                <div className="chamber-topline">
                  <span>{meta.code} / CHAMBER</span>
                  <span className="chamber-state"><PhaseIcon phase={phase} />{phaseLabel}</span>
                </div>
                <div className="chamber-figure" aria-hidden="true">
                  <span className="figure-head" />
                  <span className="figure-body" />
                  <span className="figure-line figure-line-one" />
                  <span className="figure-line figure-line-two" />
                  {phase === "crash" && <ShieldAlert size={24} />}
                  {phase === "pass" && <CheckCircle2 size={24} />}
                </div>
                <div className="chamber-copy">
                  <span>{meta.name}</span>
                  <h2>{DEMO_SCENARIOS[index]}</h2>
                  <p>{phase === "queued" ? "Awaiting isolated runtime" : phase === "generating" ? "Building domain-specific pressure case" : phase === "talking" ? `Turn ${Math.min(4, Math.max(1, Math.round((step - 5 + index) / 2)))} of 4 in progress` : phase === "evaluating" ? "Checking response against explicit criteria" : `Test resolved: ${phase}`}</p>
                </div>
                <div className="chamber-progress" aria-hidden="true"><span style={{ transform: `scaleX(${phaseProgress(phase, step, index) / 100})` }} /></div>
              </article>
            );
          })}
        </section>

        <div className="lab-event-strip">
          <div className="event-pulse"><FlaskConical className={ready ? "" : "pulse-icon"} aria-hidden="true" size={18} /></div>
          <div>
            <span>LAB EVENT / {String(eventIndex + 1).padStart(2, "0")}</span>
            <strong>{ready ? "Crash map assembled" : LAB_EVENTS[eventIndex]}</strong>
          </div>
          <div className="event-log" aria-hidden="true">
            {LAB_EVENTS.slice(Math.max(0, eventIndex - 2), eventIndex + 1).map((event, index, visible) => (
              <span key={event} className={index === visible.length - 1 ? "event-current" : ""}>{event}</span>
            ))}
          </div>
          {ready && <Link className="button-small" href="/results">Open crash map</Link>}
        </div>

        <p className="lab-disclaimer">Independent scenarios run with a bounded turn limit and concurrency. One failed chamber will not stop the remaining report.</p>
      </main>
    </div>
  );
}
