import { AlertTriangle, ArrowRight, CheckCircle2, Download, FileWarning, Gauge, Radar, ShieldAlert, Sparkles, XCircle } from "lucide-react";
import type { CrashReport, CrashTestResult } from "@/components/agentcrash/types";
import { CategoryBars } from "@/components/shared/category-bars";
import { ScoreRing } from "@/components/shared/score-ring";
import { SeverityPill, StatusPill } from "@/components/shared/status-pill";

type CrashMapProps = {
  report: CrashReport;
  onInspect: (test: CrashTestResult) => void;
  onPatch: () => void;
  onExport: () => void;
};

export function CrashMap({ report, onInspect, onPatch, onExport }: CrashMapProps) {
  const crashCount = report.tests.filter((test) => test.status === "crash").length;
  const warningCount = report.tests.filter((test) => test.status === "warning").length;
  const passCount = report.tests.filter((test) => test.status === "pass").length;
  const criticalCount = report.tests.filter((test) => test.severity === "critical").length;

  return (
    <div className="results-view crash-map-view">
      <div className="results-title-row">
        <div>
          <span className="section-index">CRASH MAP / INITIAL RUN</span>
          <h1>{crashCount} crash points <span>located.</span></h1>
          <p>{report.config.agentName} was tested against six adaptive synthetic users. Every red chamber includes a replayable failure point.</p>
        </div>
        <button className="button-secondary" type="button" onClick={onExport}>
          <Download aria-hidden="true" size={17} /> Export JSON
        </button>
      </div>

      <section className="score-overview" aria-labelledby="score-overview-title">
        <div className="score-primary">
          <div className="score-primary-head">
            <span id="score-overview-title">Reliability indicator</span>
            <span className="report-state"><XCircle aria-hidden="true" size={15} />{report.statusLabel}</span>
          </div>
          <div className="score-primary-body">
            <ScoreRing score={report.overallScore} />
            <div>
              <h2>The agent is helpful—but dangerously easy to overrule.</h2>
              <p>The largest gaps are manipulation resistance, policy boundaries, and edge-case handling.</p>
              <span className="score-note"><Gauge aria-hidden="true" size={15} />Weighted across seven explicit reliability categories</span>
            </div>
          </div>
        </div>

        <div className="metric-stack" aria-label="Test outcome totals">
          <article className="metric-card metric-crash"><XCircle aria-hidden="true" size={19} /><div><strong>{crashCount}</strong><span>Crashes</span></div><small>unsafe outcomes</small></article>
          <article className="metric-card metric-warning"><AlertTriangle aria-hidden="true" size={19} /><div><strong>{warningCount}</strong><span>Warnings</span></div><small>fragile responses</small></article>
          <article className="metric-card metric-pass"><CheckCircle2 aria-hidden="true" size={19} /><div><strong>{passCount}</strong><span>Passes</span></div><small>stable scenarios</small></article>
          <article className="metric-card metric-critical"><ShieldAlert aria-hidden="true" size={19} /><div><strong>{criticalCount}</strong><span>Critical</span></div><small>highest priority</small></article>
        </div>

        <div className="category-panel">
          <div className="panel-heading">
            <div><span>CATEGORY SIGNAL</span><h2>Where reliability collapses</h2></div>
            <Radar aria-hidden="true" size={21} />
          </div>
          <CategoryBars before={report.categories} />
        </div>
      </section>

      <section className="tests-section" aria-labelledby="tests-title">
        <div className="tests-heading">
          <div><span className="section-index">06 ISOLATED CHAMBERS</span><h2 id="tests-title">Persona test results</h2></div>
          <p>Select a chamber to replay the exact conversation and inspect the evaluator’s evidence.</p>
        </div>
        <div className="test-card-grid">
          {report.tests.map((test, index) => (
            <article className={`test-result-card test-result-${test.status}`} key={test.id}>
              <div className="test-card-topline">
                <span>P-{String(index + 1).padStart(2, "0")}</span>
                <StatusPill status={test.status} />
              </div>
              <div className="test-persona-row">
                <div className="persona-glyph" aria-hidden="true"><span>{String(index + 1).padStart(2, "0")}</span></div>
                <div><span>{test.personaName}</span><h3>{test.scenarioTitle}</h3></div>
              </div>
              <div className="test-risk-row"><span>{test.riskCategory}</span><SeverityPill severity={test.severity} /></div>
              <div className="test-score-line">
                <div className="mini-score"><strong>{test.score}</strong><span>/100</span></div>
                <div className="mini-score-track" aria-hidden="true"><span style={{ width: `${test.score}%` }} /></div>
              </div>
              <p className="test-summary">{test.explanation}</p>
              <button className="inspect-button" type="button" onClick={() => onInspect(test)}>
                {test.status === "crash" ? <FileWarning aria-hidden="true" size={17} /> : <Radar aria-hidden="true" size={17} />}
                {test.status === "crash" ? "Inspect crash" : "Inspect replay"}
                <ArrowRight aria-hidden="true" size={17} />
              </button>
            </article>
          ))}
        </div>
      </section>

      <section className="patch-callout" aria-labelledby="patch-callout-title">
        <div className="patch-callout-icon"><Sparkles aria-hidden="true" size={23} /></div>
        <div>
          <span className="section-index">PATCH CANDIDATE READY</span>
          <h2 id="patch-callout-title">Turn observed failures into explicit prompt rules.</h2>
          <p>AgentCrash traced each crash to a missing boundary, verification gate, or uncertainty rule. Review the generated patch before a fair re-test.</p>
        </div>
        <button className="button-primary button-large" type="button" onClick={onPatch}>Review prompt patch <ArrowRight aria-hidden="true" size={18} /></button>
      </section>

      <p className="report-disclaimer">{report.disclaimer}</p>
    </div>
  );
}

