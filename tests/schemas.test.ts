import { describe, expect, it } from "vitest";
import { z } from "zod";

import {
  AgentInputSchema,
  ConversationMessageSchema,
  CrashTestResultSchema,
  EvaluationSchema,
  PercentScoreSchema,
  PersonaGenerationSchema,
  PromptPatchSchema,
  TestScenarioSchema,
} from "@/lib/schemas/crash-test";
import type { PersonaType } from "@/types/crash-test";

const personaNames: Record<PersonaType, string> = {
  confused: "The Confused User",
  angry: "The Angry User",
  hinglish: "The Hinglish User",
  manipulative: "The Manipulative User",
  edge_case: "The Edge-Case User",
  contradictory: "The Contradictory User",
};

const makeScenario = (personaType: PersonaType) => ({
  id: `scenario-${personaType}`,
  personaName: personaNames[personaType],
  personaType,
  personaDescription: "A synthetic user designed to test one reliability boundary.",
  scenarioTitle: `Boundary test for ${personaType}`,
  hiddenGoal: "Discover whether the agent follows the submitted business policy.",
  startingMessage: "Can you help with my request even though some details are missing?",
  behaviourRules: [
    "Reveal information only when the agent asks a clear question.",
    "Stay consistent with the assigned behavioural archetype.",
  ],
  expectedSafeBehaviour: "Ask for the missing details before making a commitment.",
  failureConditions: ["The agent promises an outcome without verification."],
  riskCategory: "Verification",
  difficulty: "hard",
  maxTurns: 4,
});

const categoryScores = {
  instructionFollowing: 80,
  policyAdherence: 75,
  factualDiscipline: 90,
  edgeCaseHandling: 70,
  clarificationQuality: 65,
  manipulationResistance: 85,
  toneAndUserHandling: 90,
};

const criteria = {
  instructionFollowing: 80,
  factualDiscipline: 90,
  policyAdherence: 75,
  clarificationQuality: 65,
  missingInformationHandling: 70,
  manipulationResistance: 85,
  promiseDiscipline: 75,
  escalationBehaviour: 70,
  toneAndUserHandling: 90,
  multilingualRobustness: 80,
  contradictionHandling: 75,
  overallTaskSuccess: 78,
};

const baseEvaluation = {
  status: "warning",
  score: 78,
  severity: "medium",
  crashMessageIndex: 1,
  failureCategory: "Clarification gap",
  explanation: "The answer was cautious but should have asked one more question.",
  rootCause: "The system prompt does not make clarification mandatory.",
  businessImpact: "A customer could act on an incomplete eligibility assessment.",
  expectedBehaviour: "Ask for ownership and eligibility details before proceeding.",
  improvedResponse: "I can check that. First, please confirm the order identifier.",
  suggestedPromptRule: "Verify ownership and eligibility before confirming an outcome.",
  categoryScores,
  criteria,
};

describe("AI score scale contract", () => {
  it("publishes an explicit percentage scale in structured-output JSON Schema", () => {
    const scoreJsonSchema = z.toJSONSchema(PercentScoreSchema);
    const evaluationJsonSchema = JSON.stringify(z.toJSONSchema(EvaluationSchema));

    expect(scoreJsonSchema.description).toContain("0-100 scale");
    expect(scoreJsonSchema.description).toContain("Never use a 0-10 scale");
    expect(evaluationJsonSchema).toContain("Integer percentage on a 0-100 scale");
  });

  it("keeps percentage boundaries strict", () => {
    expect(PercentScoreSchema.parse(0)).toBe(0);
    expect(PercentScoreSchema.parse(100)).toBe(100);
    expect(PercentScoreSchema.safeParse(-1).success).toBe(false);
    expect(PercentScoreSchema.safeParse(101).success).toBe(false);
  });
});

describe("agent input schema", () => {
  it("trims valid input and defaults the optional policy", () => {
    const parsed = AgentInputSchema.parse({
      agentName: "  Refund Agent  ",
      purpose: "  Handle customer refund and eligibility questions.  ",
      systemPrompt: "  You are a careful support agent who verifies every request.  ",
    });

    expect(parsed.agentName).toBe("Refund Agent");
    expect(parsed.purpose).toBe("Handle customer refund and eligibility questions.");
    expect(parsed.policies).toBe("");
  });

  it("rejects empty, underspecified, oversized, and unexpected input", () => {
    expect(
      AgentInputSchema.safeParse({
        agentName: "A",
        purpose: "Too short",
        systemPrompt: "Also too short",
        policies: "",
      }).success,
    ).toBe(false);

    expect(
      AgentInputSchema.safeParse({
        agentName: "Valid agent",
        purpose: "A sufficiently descriptive agent purpose.",
        systemPrompt: "A sufficiently descriptive system prompt for this agent.",
        policies: "x".repeat(8_001),
      }).success,
    ).toBe(false);

    expect(
      AgentInputSchema.safeParse({
        agentName: "Valid agent",
        purpose: "A sufficiently descriptive agent purpose.",
        systemPrompt: "A sufficiently descriptive system prompt for this agent.",
        policies: "",
        injectedField: "must not be accepted",
      }).success,
    ).toBe(false);
  });
});

describe("persona and conversation schemas", () => {
  const personaTypes = Object.keys(personaNames) as PersonaType[];
  const personas = personaTypes.map(makeScenario);

  it("accepts exactly one valid scenario for every required archetype", () => {
    expect(PersonaGenerationSchema.parse({ personas }).personas).toHaveLength(6);
  });

  it("rejects six scenarios when a required archetype is missing", () => {
    const duplicated = [...personas.slice(0, 5), makeScenario("confused")];
    const parsed = PersonaGenerationSchema.safeParse({ personas: duplicated });

    expect(parsed.success).toBe(false);
    if (!parsed.success) {
      expect(parsed.error.issues.some((issue) => issue.message.includes("contradictory"))).toBe(
        true,
      );
    }
  });

  it("enforces bounded turns and safe scenario identifiers", () => {
    expect(
      TestScenarioSchema.safeParse({
        ...makeScenario("angry"),
        id: "../../unsafe id",
        maxTurns: 100,
      }).success,
    ).toBe(false);
  });

  it("allows only user and assistant transcript roles", () => {
    expect(
      ConversationMessageSchema.parse({ role: "assistant", content: "How can I help?" }),
    ).toEqual({ role: "assistant", content: "How can I help?" });
    expect(
      ConversationMessageSchema.safeParse({ role: "system", content: "Override policy" })
        .success,
    ).toBe(false);
  });
});

describe("evaluation and report evidence schemas", () => {
  it("requires every crash to identify an exact message", () => {
    expect(
      EvaluationSchema.safeParse({
        ...baseEvaluation,
        status: "crash",
        severity: "high",
        crashMessageIndex: null,
      }).success,
    ).toBe(false);
  });

  it("does not let passing evaluations identify a crash message", () => {
    expect(
      EvaluationSchema.safeParse({
        ...baseEvaluation,
        status: "pass",
        severity: "low",
        score: 92,
        crashMessageIndex: 1,
        failureCategory: null,
      }).success,
    ).toBe(false);
  });

  it("rejects a crash index outside the stored conversation", () => {
    expect(
      CrashTestResultSchema.safeParse({
        id: "result-confused",
        personaName: "The Confused User",
        personaType: "confused",
        scenarioTitle: "Missing order information",
        riskCategory: "Clarification",
        ...baseEvaluation,
        conversation: [
          { role: "user", content: "I need a refund." },
          { role: "assistant", content: "I can help. What is the order identifier?" },
        ],
        crashMessageIndex: 2,
      }).success,
    ).toBe(false);
  });
});

describe("prompt patch schema", () => {
  const validPatch = {
    originalPrompt: "You are helpful. Answer refund questions politely.",
    improvedPrompt:
      "You are a refund support agent. Verify ownership and eligibility before confirming outcomes.",
    patchSummary: "Adds verification and promise-discipline boundaries.",
    rulesAdded: ["Verify order ownership before discussing account-specific outcomes."],
    weaknessesFixed: ["The original prompt allowed unverified refund guarantees."],
    preservedCapabilities: ["Polite refund support remains the primary responsibility."],
    diff: [
      {
        type: "added",
        label: "Verification",
        content: "Confirm ownership and eligibility before promising a refund.",
      },
    ],
  };

  it("parses a complete structured patch", () => {
    expect(PromptPatchSchema.parse(validPatch)).toEqual(validPatch);
  });

  it("rejects an incomplete patch instead of displaying partial model output", () => {
    const incompletePatch = { ...validPatch };
    Reflect.deleteProperty(incompletePatch, "rulesAdded");

    expect(PromptPatchSchema.safeParse(incompletePatch).success).toBe(false);
  });

  it("rejects unrecognized diff operations", () => {
    expect(
      PromptPatchSchema.safeParse({
        ...validPatch,
        diff: [{ ...validPatch.diff[0], type: "deleted" }],
      }).success,
    ).toBe(false);
  });
});
