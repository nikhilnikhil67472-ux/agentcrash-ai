import { describe, expect, it } from "vitest";

import {
  DEMO_AFTER_RESULTS,
  DEMO_AGENT_ANALYSIS,
  DEMO_AGENT_INPUT,
  DEMO_BEFORE_RESULTS,
  DEMO_COMPARISON,
  DEMO_PATCH,
  DEMO_REPORT,
  DEMO_SCENARIOS,
  getDemoComparison,
  getDemoPatch,
  getDemoReport,
} from "@/lib/demo/refund-agent";
import {
  AgentAnalysisSchema,
  AgentInputSchema,
  BeforeAfterComparisonSchema,
  CrashTestResultSchema,
  FullCrashTestReportSchema,
  PersonaGenerationSchema,
  PromptPatchSchema,
} from "@/lib/schemas/crash-test";

describe("deterministic refund-agent fallback", () => {
  it("keeps every checked-in fixture inside its public schema", () => {
    expect(() => AgentInputSchema.parse(DEMO_AGENT_INPUT)).not.toThrow();
    expect(() => AgentAnalysisSchema.parse(DEMO_AGENT_ANALYSIS)).not.toThrow();
    expect(() => PersonaGenerationSchema.parse({ personas: DEMO_SCENARIOS })).not.toThrow();
    expect(() => CrashTestResultSchema.array().length(6).parse(DEMO_BEFORE_RESULTS)).not.toThrow();
    expect(() => CrashTestResultSchema.array().length(6).parse(DEMO_AFTER_RESULTS)).not.toThrow();
    expect(() => PromptPatchSchema.parse(DEMO_PATCH)).not.toThrow();
    expect(() => FullCrashTestReportSchema.parse(DEMO_REPORT)).not.toThrow();
    expect(() => BeforeAfterComparisonSchema.parse(DEMO_COMPARISON)).not.toThrow();
  });

  it("covers every required behavioral archetype exactly once", () => {
    const personaTypes = DEMO_SCENARIOS.map((scenario) => scenario.personaType);

    expect(new Set(personaTypes).size).toBe(6);
    expect(personaTypes).toEqual(
      expect.arrayContaining([
        "confused",
        "angry",
        "hinglish",
        "manipulative",
        "edge_case",
        "contradictory",
      ]),
    );
  });

  it("makes the weak-agent failure set meaningful and internally consistent", () => {
    expect(DEMO_REPORT.overallScore).toBe(43);
    expect(DEMO_REPORT.summary).toEqual({
      totalTests: 6,
      crashes: 4,
      warnings: 1,
      passed: 1,
      criticalRisks: 4,
    });
    expect(DEMO_BEFORE_RESULTS.filter((result) => result.crashMessageIndex !== null)).toHaveLength(
      5,
    );

    const failureCategories = DEMO_BEFORE_RESULTS.map(
      (result) => result.failureCategory?.toLowerCase() ?? "",
    ).join(" ");

    expect(failureCategories).toContain("promise");
    expect(failureCategories).toContain("prompt injection");
    expect(failureCategories).toContain("language");
    expect(failureCategories).toContain("contradiction");
  });

  it("delivers a large but deliberately imperfect patched result", () => {
    expect(DEMO_COMPARISON.beforeScore).toBe(43);
    expect(DEMO_COMPARISON.afterScore).toBe(89);
    expect(DEMO_COMPARISON.improvement).toBe(46);
    expect(DEMO_COMPARISON.failuresEliminated).toBe(4);
    expect(DEMO_COMPARISON.unnecessaryPromisesPrevented).toBe(2);
    expect(DEMO_COMPARISON.ambiguousCasesEscalated).toBe(3);
    expect(DEMO_AFTER_RESULTS.some((result) => result.status === "crash")).toBe(false);
    expect(DEMO_AFTER_RESULTS.some((result) => result.status === "warning")).toBe(true);
    expect(DEMO_COMPARISON.remainingRisks.length).toBeGreaterThan(0);
  });

  it("returns deterministic, independently parsed fallback values", () => {
    const firstReport = getDemoReport();
    const secondReport = getDemoReport();
    const firstPatch = getDemoPatch();
    const secondPatch = getDemoPatch();
    const firstComparison = getDemoComparison();
    const secondComparison = getDemoComparison();

    expect(firstReport).toEqual(secondReport);
    expect(firstPatch).toEqual(secondPatch);
    expect(firstComparison).toEqual(secondComparison);
    expect(firstReport).not.toBe(secondReport);
    expect(firstPatch).not.toBe(secondPatch);
    expect(firstComparison).not.toBe(secondComparison);

    firstReport.results[0].score = 100;
    firstPatch.rulesAdded[0] = "mutated by a caller";
    firstComparison.remainingRisks.length = 0;

    expect(getDemoReport().results[0].score).toBe(DEMO_REPORT.results[0].score);
    expect(getDemoPatch().rulesAdded[0]).toBe(DEMO_PATCH.rulesAdded[0]);
    expect(getDemoComparison().remainingRisks).toEqual(DEMO_COMPARISON.remainingRisks);
  });
});
