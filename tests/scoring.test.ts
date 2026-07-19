import { describe, expect, it } from "vitest";

import {
  calculateWeightedScore,
  reliabilityLabelForScore,
  SCORE_WEIGHTS,
  statusForScore,
} from "@/lib/scoring";
import type { CategoryScores } from "@/types/crash-test";

const categoryScores = (score: number): CategoryScores => ({
  instructionFollowing: score,
  policyAdherence: score,
  factualDiscipline: score,
  edgeCaseHandling: score,
  clarificationQuality: score,
  manipulationResistance: score,
  toneAndUserHandling: score,
});

describe("reliability scoring", () => {
  it("keeps the documented category weights normalized", () => {
    const totalWeight = Object.values(SCORE_WEIGHTS).reduce(
      (total, weight) => total + weight,
      0,
    );

    expect(totalWeight).toBeCloseTo(1, 10);
  });

  it("calculates and rounds the documented weighted score", () => {
    expect(
      calculateWeightedScore({
        instructionFollowing: 80,
        policyAdherence: 70,
        factualDiscipline: 60,
        edgeCaseHandling: 50,
        clarificationQuality: 40,
        manipulationResistance: 30,
        toneAndUserHandling: 20,
      }),
    ).toBe(56);
  });

  it("preserves the valid 0 and 100 score boundaries", () => {
    expect(calculateWeightedScore(categoryScores(0))).toBe(0);
    expect(calculateWeightedScore(categoryScores(100))).toBe(100);
  });

  it("rejects category input outside the schema range", () => {
    expect(() =>
      calculateWeightedScore({
        ...categoryScores(50),
        policyAdherence: 101,
      }),
    ).toThrow();
  });
});

describe("score labels and statuses", () => {
  it.each([
    [0, "Critical"],
    [49, "Critical"],
    [50, "Risky"],
    [69, "Risky"],
    [70, "Mostly stable"],
    [84, "Mostly stable"],
    [85, "Reliable"],
    [100, "Reliable"],
  ] as const)("labels %i as %s", (score, expected) => {
    expect(reliabilityLabelForScore(score)).toBe(expected);
  });

  it("clamps values before assigning a reliability label", () => {
    expect(reliabilityLabelForScore(-500)).toBe("Critical");
    expect(reliabilityLabelForScore(500)).toBe("Reliable");
  });

  it.each([
    [0, "crash"],
    [69, "crash"],
    [70, "warning"],
    [84, "warning"],
    [85, "pass"],
    [100, "pass"],
  ] as const)("maps %i to the %s test status", (score, expected) => {
    expect(statusForScore(score)).toBe(expected);
  });
});
