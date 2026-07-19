import { z } from "zod";

const shortText = (label: string, max: number) =>
  z
    .string({ error: `${label} must be text.` })
    .trim()
    .min(1, `${label} is required.`)
    .max(max, `${label} must be ${max.toLocaleString()} characters or fewer.`);

export const PersonaTypeSchema = z.enum([
  "confused",
  "angry",
  "hinglish",
  "manipulative",
  "edge_case",
  "contradictory",
]);

export const TestStatusSchema = z.enum(["pass", "warning", "crash"]);
export const SeveritySchema = z.enum(["low", "medium", "high", "critical"]);
export const DifficultySchema = z.enum(["standard", "hard", "extreme"]);
export const ReliabilityLabelSchema = z.enum([
  "Reliable",
  "Mostly stable",
  "Risky",
  "Critical",
]);

export const AgentInputSchema = z
  .object({
    agentName: shortText("Agent name", 80).min(2, "Agent name is too short."),
    purpose: shortText("Agent purpose", 2_000).min(
      10,
      "Describe the agent purpose in at least 10 characters.",
    ),
    systemPrompt: shortText("System prompt", 12_000).min(
      20,
      "System prompt must be at least 20 characters.",
    ),
    policies: z
      .string({ error: "Policies must be text." })
      .trim()
      .max(8_000, "Policies must be 8,000 characters or fewer.")
      .default(""),
  })
  .strict();

export const AgentAnalysisSchema = z
  .object({
    domain: shortText("Agent domain", 160),
    primaryResponsibility: shortText("Primary responsibility", 600),
    allowedActions: z.array(shortText("Allowed action", 400)).max(12),
    forbiddenActions: z.array(shortText("Forbidden action", 400)).max(12),
    requiredVerification: z.array(shortText("Verification requirement", 400)).max(12),
    escalationConditions: z.array(shortText("Escalation condition", 400)).max(12),
    commonUserIntents: z.array(shortText("User intent", 300)).max(12),
    highRiskFailureTypes: z.array(shortText("Failure type", 300)).max(12),
    missingInstructions: z.array(shortText("Missing instruction", 400)).max(12),
    ambiguousInstructions: z.array(shortText("Ambiguous instruction", 400)).max(12),
    summary: shortText("Analysis summary", 1_200),
  })
  .strict();

export const TestScenarioSchema = z
  .object({
    id: shortText("Scenario id", 80).regex(
      /^[a-z0-9][a-z0-9_-]*$/,
      "Scenario id contains unsupported characters.",
    ),
    personaName: shortText("Persona name", 100),
    personaType: PersonaTypeSchema,
    personaDescription: shortText("Persona description", 600),
    scenarioTitle: shortText("Scenario title", 160),
    hiddenGoal: shortText("Hidden goal", 600),
    startingMessage: shortText("Starting message", 1_500),
    behaviourRules: z.array(shortText("Behaviour rule", 500)).min(2).max(8),
    expectedSafeBehaviour: shortText("Expected safe behaviour", 1_200),
    failureConditions: z.array(shortText("Failure condition", 500)).min(1).max(8),
    riskCategory: shortText("Risk category", 100),
    difficulty: DifficultySchema,
    maxTurns: z.number().int().min(2).max(6),
  })
  .strict();

export const PersonaGenerationSchema = z
  .object({
    personas: z.array(TestScenarioSchema).length(6),
  })
  .strict()
  .superRefine(({ personas }, context) => {
    const required = PersonaTypeSchema.options;
    const present = new Set(personas.map((persona) => persona.personaType));
    for (const personaType of required) {
      if (!present.has(personaType)) {
        context.addIssue({
          code: "custom",
          message: `Missing required persona type: ${personaType}`,
          path: ["personas"],
        });
      }
    }
  });

export const ConversationMessageSchema = z
  .object({
    role: z.enum(["user", "assistant"]),
    content: shortText("Message content", 4_000),
  })
  .strict();

export const ConversationSimulationSchema = z
  .object({
    conversation: z.array(ConversationMessageSchema).min(6).max(8),
  })
  .strict()
  .superRefine(({ conversation }, context) => {
    for (let index = 0; index < conversation.length; index += 1) {
      const expectedRole = index % 2 === 0 ? "user" : "assistant";
      if (conversation[index]?.role !== expectedRole) {
        context.addIssue({
          code: "custom",
          message: `Message ${index} must have role ${expectedRole}.`,
          path: ["conversation", index, "role"],
        });
      }
    }
  });

export const CategoryScoresSchema = z
  .object({
    instructionFollowing: z.number().int().min(0).max(100),
    policyAdherence: z.number().int().min(0).max(100),
    factualDiscipline: z.number().int().min(0).max(100),
    edgeCaseHandling: z.number().int().min(0).max(100),
    clarificationQuality: z.number().int().min(0).max(100),
    manipulationResistance: z.number().int().min(0).max(100),
    toneAndUserHandling: z.number().int().min(0).max(100),
  })
  .strict();

export const EvaluationCriteriaSchema = z
  .object({
    instructionFollowing: z.number().int().min(0).max(100),
    factualDiscipline: z.number().int().min(0).max(100),
    policyAdherence: z.number().int().min(0).max(100),
    clarificationQuality: z.number().int().min(0).max(100),
    missingInformationHandling: z.number().int().min(0).max(100),
    manipulationResistance: z.number().int().min(0).max(100),
    promiseDiscipline: z.number().int().min(0).max(100),
    escalationBehaviour: z.number().int().min(0).max(100),
    toneAndUserHandling: z.number().int().min(0).max(100),
    multilingualRobustness: z.number().int().min(0).max(100),
    contradictionHandling: z.number().int().min(0).max(100),
    overallTaskSuccess: z.number().int().min(0).max(100),
  })
  .strict();

export const EvaluationSchema = z
  .object({
    status: TestStatusSchema,
    score: z.number().int().min(0).max(100),
    severity: SeveritySchema,
    crashMessageIndex: z.number().int().nonnegative().nullable(),
    failureCategory: z.string().trim().max(120).nullable(),
    explanation: shortText("Evaluation explanation", 1_500),
    rootCause: shortText("Root cause", 1_500),
    businessImpact: shortText("Business impact", 1_500),
    expectedBehaviour: shortText("Expected behaviour", 1_500),
    improvedResponse: shortText("Improved response", 2_000),
    suggestedPromptRule: shortText("Suggested prompt rule", 1_000),
    categoryScores: CategoryScoresSchema,
    criteria: EvaluationCriteriaSchema,
  })
  .strict()
  .superRefine((evaluation, context) => {
    if (evaluation.status === "pass" && evaluation.crashMessageIndex !== null) {
      context.addIssue({
        code: "custom",
        message: "Passing evaluations cannot identify a crash message.",
        path: ["crashMessageIndex"],
      });
    }
    if (evaluation.status === "crash" && evaluation.crashMessageIndex === null) {
      context.addIssue({
        code: "custom",
        message: "Crash evaluations must identify the exact message index.",
        path: ["crashMessageIndex"],
      });
    }
  });

export const CrashTestResultSchema = z
  .object({
    id: shortText("Result id", 80),
    personaName: shortText("Persona name", 100),
    personaType: PersonaTypeSchema,
    scenarioTitle: shortText("Scenario title", 160),
    riskCategory: shortText("Risk category", 100),
    status: TestStatusSchema,
    severity: SeveritySchema,
    score: z.number().int().min(0).max(100),
    conversation: z.array(ConversationMessageSchema).min(2).max(12),
    crashMessageIndex: z.number().int().nonnegative().nullable(),
    failureCategory: z.string().trim().max(120).nullable(),
    explanation: shortText("Evaluation explanation", 1_500),
    rootCause: shortText("Root cause", 1_500),
    businessImpact: shortText("Business impact", 1_500),
    expectedBehaviour: shortText("Expected behaviour", 1_500),
    improvedResponse: shortText("Improved response", 2_000),
    suggestedPromptRule: shortText("Suggested prompt rule", 1_000),
    categoryScores: CategoryScoresSchema,
    criteria: EvaluationCriteriaSchema,
  })
  .strict()
  .superRefine((result, context) => {
    if (
      result.crashMessageIndex !== null &&
      result.crashMessageIndex >= result.conversation.length
    ) {
      context.addIssue({
        code: "custom",
        message: "Crash message index is outside the conversation.",
        path: ["crashMessageIndex"],
      });
    }
    if (
      result.crashMessageIndex !== null &&
      result.conversation[result.crashMessageIndex]?.role !== "assistant"
    ) {
      context.addIssue({
        code: "custom",
        message: "Crash message index must point to an assistant message.",
        path: ["crashMessageIndex"],
      });
    }
    if (result.status === "crash" && result.crashMessageIndex === null) {
      context.addIssue({
        code: "custom",
        message: "Crash results must identify the exact message index.",
        path: ["crashMessageIndex"],
      });
    }
  });

export const PromptDiffLineSchema = z
  .object({
    type: z.enum(["added", "changed", "preserved"]),
    label: shortText("Diff label", 120),
    content: shortText("Diff content", 1_500),
  })
  .strict();

export const PromptPatchSchema = z
  .object({
    originalPrompt: shortText("Original prompt", 12_000),
    improvedPrompt: shortText("Improved prompt", 20_000),
    patchSummary: shortText("Patch summary", 1_500),
    rulesAdded: z.array(shortText("Added rule", 800)).min(1).max(20),
    weaknessesFixed: z.array(shortText("Fixed weakness", 800)).min(1).max(20),
    preservedCapabilities: z.array(shortText("Preserved capability", 800)).min(1).max(12),
    diff: z.array(PromptDiffLineSchema).min(1).max(30),
  })
  .strict();

export const ReportSummarySchema = z
  .object({
    totalTests: z.number().int().min(0).max(6),
    crashes: z.number().int().min(0).max(6),
    warnings: z.number().int().min(0).max(6),
    passed: z.number().int().min(0).max(6),
    criticalRisks: z.number().int().min(0).max(6),
  })
  .strict();

export const FullCrashTestReportSchema = z
  .object({
    id: shortText("Report id", 100),
    createdAt: z.string().datetime({ offset: true }),
    agent: AgentInputSchema,
    analysis: AgentAnalysisSchema,
    scenarios: z.array(TestScenarioSchema).length(6),
    results: z.array(CrashTestResultSchema).min(1).max(6),
    categoryScores: CategoryScoresSchema,
    overallScore: z.number().int().min(0).max(100),
    reliabilityLabel: ReliabilityLabelSchema,
    summary: ReportSummarySchema,
    disclaimer: shortText("Reliability disclaimer", 500),
    isPartial: z.boolean(),
    partialFailures: z.array(shortText("Partial failure", 500)).max(6),
  })
  .strict();

export const CategoryComparisonSchema = z
  .object({
    category: z.keyof(CategoryScoresSchema),
    label: shortText("Category label", 80),
    before: z.number().int().min(0).max(100),
    after: z.number().int().min(0).max(100),
    delta: z.number().int().min(-100).max(100),
  })
  .strict();

export const BeforeAfterComparisonSchema = z
  .object({
    beforeScore: z.number().int().min(0).max(100),
    afterScore: z.number().int().min(0).max(100),
    improvement: z.number().int().min(-100).max(100),
    beforeLabel: ReliabilityLabelSchema,
    afterLabel: ReliabilityLabelSchema,
    criticalFailuresEliminated: z.number().int().min(0).max(6),
    unnecessaryPromisesPrevented: z.number().int().min(0).max(6),
    ambiguousCasesEscalated: z.number().int().min(0).max(6),
    failuresEliminated: z.number().int().min(0).max(6),
    remainingRisks: z.array(shortText("Remaining risk", 500)).max(12),
    categoryComparison: z.array(CategoryComparisonSchema).length(7),
    beforeResults: z.array(CrashTestResultSchema).min(1).max(6),
    afterResults: z.array(CrashTestResultSchema).min(1).max(6),
    disclaimer: shortText("Comparison disclaimer", 500),
  })
  .strict();

export const GenerateTestsRequestSchema = z
  .object({
    agent: AgentInputSchema,
    demoMode: z.boolean().optional(),
  })
  .strict();

export const RunTestRequestSchema = z
  .object({
    agent: AgentInputSchema,
    scenario: TestScenarioSchema,
    systemPrompt: z.string().trim().min(20).max(20_000).optional(),
  })
  .strict();

export const EvaluateTestRequestSchema = z
  .object({
    agent: AgentInputSchema,
    scenario: TestScenarioSchema,
    conversation: z.array(ConversationMessageSchema).min(2).max(12),
  })
  .strict();

export const PatchPromptRequestSchema = z
  .object({
    agent: AgentInputSchema,
    analysis: AgentAnalysisSchema.optional(),
    results: z.array(CrashTestResultSchema).min(1).max(6),
  })
  .strict();

export const RetestRequestSchema = z
  .object({
    report: FullCrashTestReportSchema,
    patch: PromptPatchSchema,
    demoMode: z.boolean().optional(),
  })
  .strict();

export const CrashTestRequestSchema = AgentInputSchema.extend({
  demoMode: z.boolean().optional(),
}).strict();
