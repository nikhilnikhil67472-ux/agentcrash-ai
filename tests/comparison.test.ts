import { describe, expect, it } from "vitest";

import {
  DEMO_AFTER_RESULTS,
  DEMO_CATEGORY_SCORES_AFTER,
  DEMO_COMPARISON,
  DEMO_REPORT,
} from "@/lib/demo/refund-agent";
import {
  buildBeforeAfterComparison,
  SCORE_CATEGORY_KEYS,
  summarizeResults,
} from "@/lib/scoring";

describe("before/after comparison", () => {
  const afterReport = {
    overallScore: 89,
    categoryScores: DEMO_CATEGORY_SCORES_AFTER,
    results: DEMO_AFTER_RESULTS,
  };

  it("derives score, label, failure, and category deltas from comparable reports", () => {
    const comparison = buildBeforeAfterComparison(DEMO_REPORT, afterReport, {
      unnecessaryPromisesPrevented: 2,
      ambiguousCasesEscalated: 3,
      remainingRisks: DEMO_COMPARISON.remainingRisks,
    });

    expect(comparison).toEqual(DEMO_COMPARISON);
    expect(comparison.beforeLabel).toBe("Critical");
    expect(comparison.afterLabel).toBe("Reliable");
    expect(comparison.categoryComparison.map((item) => item.category)).toEqual(
      SCORE_CATEGORY_KEYS,
    );
    expect(
      comparison.categoryComparison.every(
        (item) => item.delta === item.after - item.before,
      ),
    ).toBe(true);
  });

  it("infers remaining risk from non-passing patched results", () => {
    const comparison = buildBeforeAfterComparison(DEMO_REPORT, afterReport);
    const nonPassingAfter = DEMO_AFTER_RESULTS.filter((result) => result.status !== "pass");

    expect(comparison.remainingRisks).toEqual(
      nonPassingAfter.map((result) => result.explanation).slice(0, 6),
    );
    expect(comparison.failuresEliminated).toBe(4);
    expect(comparison.criticalFailuresEliminated).toBe(4);
  });

  it("summarizes pass, warning, crash, and critical counts transparently", () => {
    expect(summarizeResults(DEMO_REPORT.results)).toEqual(DEMO_REPORT.summary);
    expect(summarizeResults(DEMO_AFTER_RESULTS)).toEqual({
      totalTests: 6,
      crashes: 0,
      warnings: 2,
      passed: 4,
      criticalRisks: 0,
    });
  });
});
