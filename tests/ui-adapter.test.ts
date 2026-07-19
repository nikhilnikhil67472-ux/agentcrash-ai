import { describe, expect, it } from "vitest";

import {
  adaptCoreComparison,
  adaptCoreReport,
  parseCoreComparison,
  parseCoreCrashPayload,
} from "@/components/agentcrash/core-adapter";
import {
  DEMO_COMPARISON,
  DEMO_PATCH,
  DEMO_REPORT,
} from "@/lib/demo/refund-agent";

describe("canonical API to UI adapters", () => {
  it("adapts the crash-test payload without replacing the target agent", () => {
    const payload = parseCoreCrashPayload({
      report: DEMO_REPORT,
      patch: DEMO_PATCH,
      demoMode: true,
    });

    expect(payload).not.toBeNull();
    const report = adaptCoreReport(payload!);
    expect(report.config.agentName).toBe("Refund Support Agent");
    expect(report.overallScore).toBe(43);
    expect(report.tests).toHaveLength(6);
    expect(report.patch.improvedPrompt).toContain("Verification");
  });

  it("adapts the canonical re-test comparison and patched transcripts", () => {
    const comparison = parseCoreComparison({ comparison: DEMO_COMPARISON });

    expect(comparison).not.toBeNull();
    const uiComparison = adaptCoreComparison(comparison!, DEMO_REPORT);
    expect(uiComparison.afterScore).toBe(89);
    expect(uiComparison.afterTests).toHaveLength(6);
    expect(uiComparison.afterTests[0]?.conversation).not.toEqual(
      DEMO_REPORT.results[0]?.conversation,
    );
  });
});
