"use client";

import { useEffect, useRef, useState } from "react";
import { FlaskConical, Plus, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { DEMO_AGENT, DEMO_COMPARISON, DEMO_REPORT } from "@/components/agentcrash/demo-data";
import { adaptCoreComparison, parseCoreComparison } from "@/components/agentcrash/core-adapter";
import { sessionStore } from "@/components/agentcrash/storage";
import type { ComparisonReport, CrashReport, CrashTestResult } from "@/components/agentcrash/types";
import { ComparisonView } from "@/components/comparison/comparison-view";
import { ConversationReplay } from "@/components/conversation-replay/conversation-replay";
import { PromptPatch } from "@/components/prompt-patch/prompt-patch";
import { Brand } from "@/components/shared/brand";
import { CrashMap } from "./crash-map";

type ResultsView = "map" | "replay" | "patch" | "comparison";

const RETEST_MESSAGES = [
  "Locking comparable scenario difficulty",
  "Applying patched instruction hierarchy",
  "Releasing six equivalent personas",
  "Comparing evaluator signals",
  "Assembling before / after evidence",
] as const;

async function requestRetest(): Promise<ComparisonReport> {
  const source = sessionStore.getCorePayload();
  if (!source) throw new Error("Canonical source report unavailable");
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), 120_000);
  try {
    const response = await fetch("/api/retest", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        report: source.report,
        patch: source.patch,
        demoMode: source.demoMode,
      }),
      signal: controller.signal,
    });
    if (!response.ok) throw new Error("Re-test route unavailable");
    const payload: unknown = await response.json();
    const coreComparison = parseCoreComparison(payload);
    if (coreComparison) return adaptCoreComparison(coreComparison, source.report);
    throw new Error("Unrecognized comparison response");
  } finally {
    window.clearTimeout(timer);
  }
}

function RetestOverlay({ step }: { step: number }) {
  const progress = Math.min(100, Math.round(((step + 1) / RETEST_MESSAGES.length) * 100));
  return (
    <div className="retest-overlay" role="status" aria-live="polite" aria-label={`Re-test ${progress}% complete`}>
      <div className="retest-modal">
        <div className="retest-modal-icon"><FlaskConical className="pulse-icon" aria-hidden="true" size={24} /></div>
        <span className="section-index">RE-CRASH / PATCHED PROMPT</span>
        <h2>Same pressure. New instructions.</h2>
        <p>{RETEST_MESSAGES[Math.min(step, RETEST_MESSAGES.length - 1)]}</p>
        <div className="retest-lanes" aria-hidden="true">
          {Array.from({ length: 6 }, (_, index) => (
            <span key={index}><i style={{ transform: `scaleX(${Math.min(1, Math.max(0.06, (progress - index * 7) / 100))})` }} /></span>
          ))}
        </div>
        <div className="retest-progress-row"><span>Equivalent test suite</span><strong>{progress}%</strong></div>
      </div>
    </div>
  );
}

export function ResultsShell() {
  const [report, setReport] = useState<CrashReport>(DEMO_REPORT);
  const [comparison, setComparison] = useState<ComparisonReport>(DEMO_COMPARISON);
  const [view, setView] = useState<ResultsView>("map");
  const [selectedTest, setSelectedTest] = useState<CrashTestResult | null>(null);
  const [isApplying, setIsApplying] = useState(false);
  const [retestError, setRetestError] = useState<string | null>(null);
  const [retestStep, setRetestStep] = useState(0);
  const mainRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const storedReport = sessionStore.getReport();
      const storedComparison = sessionStore.getComparison();
      if (storedReport) setReport(storedReport);
      if (storedComparison) setComparison(storedComparison);
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
    mainRef.current?.focus({ preventScroll: true });
  }, [view]);

  useEffect(() => {
    if (!isApplying) return;
    const timer = window.setInterval(() => setRetestStep((current) => Math.min(RETEST_MESSAGES.length - 1, current + 1)), 620);
    return () => window.clearInterval(timer);
  }, [isApplying]);

  const inspectTest = (test: CrashTestResult) => {
    setSelectedTest(test);
    setView("replay");
  };

  const applyPatch = async () => {
    setIsApplying(true);
    setRetestStep(0);
    setRetestError(null);
    const isBuiltInDemo =
      report.config.agentName === DEMO_AGENT.agentName &&
      report.config.systemPrompt === DEMO_AGENT.systemPrompt;
    try {
      const [nextComparison] = await Promise.all([
        requestRetest(),
        new Promise<void>((resolve) => window.setTimeout(resolve, 3100)),
      ]);
      setComparison(nextComparison);
      sessionStore.setComparison(nextComparison);
      setView("comparison");
    } catch {
      if (isBuiltInDemo) {
        setComparison(DEMO_COMPARISON);
        sessionStore.setComparison(DEMO_COMPARISON);
        setView("comparison");
      } else {
        setRetestError("Your current report is unchanged. Check the network or API configuration, then retry the equivalent test.");
      }
    } finally {
      setIsApplying(false);
    }
  };

  const exportReport = () => {
    const payload = JSON.stringify({ report, comparison: view === "comparison" ? comparison : undefined }, null, 2);
    const file = new Blob([payload], { type: "application/json" });
    const url = URL.createObjectURL(file);
    const link = document.createElement("a");
    link.href = url;
    link.download = `agentcrash-${report.config.agentName.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const viewLabel = view === "map" ? "Crash map" : view === "replay" ? "Crash replay" : view === "patch" ? "Prompt patch" : "Before / after";

  return (
    <div className="results-shell">
      <a className="skip-link" href="#results-content">Skip to report</a>
      <header className="results-header">
        <Brand />
        <div className="results-breadcrumb" aria-label="Current report view"><span>REPORT</span><i aria-hidden="true" /> <strong>{viewLabel}</strong></div>
        <div className="results-header-actions">
          <span className="verified-run"><ShieldCheck aria-hidden="true" size={15} />Run complete</span>
          <Link className="button-small" href="/"><Plus aria-hidden="true" size={16} />New test</Link>
        </div>
      </header>

      <main id="results-content" ref={mainRef} tabIndex={-1}>
        {view === "map" && <CrashMap report={report} onInspect={inspectTest} onPatch={() => setView("patch")} onExport={exportReport} />}
        {view === "replay" && selectedTest && <ConversationReplay test={selectedTest} onBack={() => setView("map")} onPatch={() => setView("patch")} />}
        {view === "patch" && <PromptPatch patch={report.patch} onBack={() => setView("map")} onApply={() => void applyPatch()} isApplying={isApplying} errorMessage={retestError} />}
        {view === "comparison" && <ComparisonView comparison={comparison} />}
      </main>

      <footer className="results-footer"><span>AgentCrash / reliability report</span><span>{report.id}</span><span>Generated for {report.config.agentName}</span></footer>
      {isApplying && <RetestOverlay step={retestStep} />}
      <span className="sr-only" aria-live="polite">{isApplying ? RETEST_MESSAGES[retestStep] : view === "comparison" ? "Re-test complete. Before and after comparison is ready." : ""}</span>
    </div>
  );
}
