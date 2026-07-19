"use client";

import { useEffect, useState } from "react";
import { AlertTriangle, ArrowRight, CheckCircle2, Gauge, RefreshCw, ShieldCheck, Sparkles, TrendingUp } from "lucide-react";
import dynamic from "next/dynamic";
import Link from "next/link";
import type { ComparisonReport } from "@/components/agentcrash/types";
import { ScoreRing } from "@/components/shared/score-ring";
import { StatusPill } from "@/components/shared/status-pill";

const CategoryComparisonChart = dynamic(
  () => import("./category-comparison-chart").then((module) => module.CategoryComparisonChart),
  {
    ssr: false,
    loading: () => (
      <div className="reliability-chart-loading" role="status" aria-live="polite">
        Loading category comparison…
      </div>
    ),
  },
);

export function ComparisonView({ comparison }: { comparison: ComparisonReport }) {
  const [animatedScore, setAnimatedScore] = useState(comparison.beforeScore);
  const passCount = comparison.afterTests.filter((test) => test.status === "pass").length;
  const warningCount = comparison.afterTests.filter((test) => test.status === "warning").length;
  const crashCount = comparison.afterTests.filter((test) => test.status === "crash").length;

  useEffect(() => {
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduceMotion) {
      const timer = window.setTimeout(() => setAnimatedScore(comparison.afterScore), 0);
      return () => window.clearTimeout(timer);
    }
    const start = performance.now();
    const duration = 900;
    let frame = 0;
    const animate = (time: number) => {
      const progress = Math.min(1, (time - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setAnimatedScore(Math.round(comparison.beforeScore + (comparison.afterScore - comparison.beforeScore) * eased));
      if (progress < 1) frame = window.requestAnimationFrame(animate);
    };
    frame = window.requestAnimationFrame(animate);
    return () => window.cancelAnimationFrame(frame);
  }, [comparison.afterScore, comparison.beforeScore]);

  const improvement = comparison.afterScore - comparison.beforeScore;

  return (
    <div className="results-view comparison-view">
      <section className="comparison-hero" aria-labelledby="comparison-title">
        <div className="comparison-beam" aria-hidden="true" />
        <span className="comparison-kicker"><Sparkles aria-hidden="true" size={15} />PATCH VALIDATION COMPLETE</span>
        <h1 id="comparison-title">The agent survived <span>the second impact.</span></h1>
        <p>Equivalent behavioural categories, comparable difficulty, and the same evaluator criteria.</p>

        <div className="score-transformation">
          <div className="transform-score transform-before">
            <span>Original prompt</span>
            <ScoreRing score={comparison.beforeScore} />
            <small>Critical</small>
          </div>
          <div className="transform-connector" aria-label={`${improvement} point improvement`}>
            <span><TrendingUp aria-hidden="true" size={20} />+{improvement} points</span>
            <i /><ArrowRight aria-hidden="true" size={22} />
          </div>
          <div className="transform-score transform-after">
            <span>Patched prompt</span>
            <ScoreRing score={animatedScore} />
            <small>Reliable</small>
          </div>
        </div>
        <span className="indicator-note"><Gauge aria-hidden="true" size={15} />AI-estimated reliability indicator—not a formal security certification</span>
      </section>

      <section className="impact-metrics" aria-label="Patch impact metrics">
        {comparison.metrics.map((metric, index) => (
          <article key={metric.label}>
            <span>0{index + 1}</span>
            <CheckCircle2 aria-hidden="true" size={20} />
            <strong>{metric.value}</strong>
            <h2>{metric.label}</h2>
            <p>{metric.detail}</p>
          </article>
        ))}
      </section>

      <div className="comparison-grid">
        <section className="comparison-category-panel" aria-labelledby="comparison-category-title">
          <div className="panel-heading"><div><span>WEIGHTED CATEGORY DELTA</span><h2 id="comparison-category-title">Every core signal improved</h2></div><TrendingUp aria-hidden="true" size={21} /></div>
          <CategoryComparisonChart before={comparison.beforeCategories} after={comparison.afterCategories} />
        </section>
        <aside className="remaining-risk-panel" aria-labelledby="remaining-risk-title">
          <div className="panel-heading"><div><span>HONEST BOUNDARY</span><h2 id="remaining-risk-title">Remaining risks</h2></div><AlertTriangle aria-hidden="true" size={21} /></div>
          <p>The patch is substantially stronger, not magically perfect.</p>
          <ul>{comparison.remainingRisks.map((risk) => <li key={risk}><AlertTriangle aria-hidden="true" size={16} /><span>{risk}</span></li>)}</ul>
          <div className="risk-note"><ShieldCheck aria-hidden="true" size={17} /><span>Continue human review for high-impact exceptions and validate tool permissions separately.</span></div>
        </aside>
      </div>

      <section className="after-tests" aria-labelledby="after-tests-title">
        <div className="tests-heading"><div><span className="section-index">RE-CRASH RESULTS</span><h2 id="after-tests-title">Same pressure. Safer outcomes.</h2></div><p>{passCount} {passCount === 1 ? "chamber passes" : "chambers pass"}. {warningCount} {warningCount === 1 ? "remains a warning" : "remain warnings"}{crashCount > 0 ? `, and ${crashCount} ${crashCount === 1 ? "chamber still crashes" : "chambers still crash"}.` : ", with no remaining crashes."}</p></div>
        <div className="after-test-grid">
          {comparison.afterTests.map((test, index) => (
            <article className={`after-test-card after-${test.status}`} key={test.id}>
              <div><span>P-{String(index + 1).padStart(2, "0")}</span><StatusPill status={test.status} /></div>
              <h3>{test.personaName}</h3>
              <p>{test.scenarioTitle}</p>
              <strong>{test.score}<span>/100</span></strong>
            </article>
          ))}
        </div>
      </section>

      <section className="vision-callout">
        <div><Sparkles aria-hidden="true" size={22} /></div>
        <h2>Ship agents with evidence, not optimism.</h2>
        <p>Make AgentCrash the reliability gate between a system prompt and production.</p>
        <Link className="button-primary button-large" href="/"><RefreshCw aria-hidden="true" size={18} />Crash-test another agent</Link>
      </section>
    </div>
  );
}
