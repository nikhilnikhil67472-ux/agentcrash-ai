import {
  BeforeAfterComparisonSchema,
  FullCrashTestReportSchema,
  PromptPatchSchema,
} from "@/lib/schemas/crash-test";
import type {
  BeforeAfterComparison as CoreComparison,
  CategoryScores as CoreCategoryScores,
  CrashTestResult as CoreTestResult,
  FullCrashTestReport as CoreReport,
  PromptPatch as CorePromptPatch,
  TestScenario as CoreScenario,
} from "@/types/crash-test";
import type {
  CategoryScore,
  ComparisonReport,
  CrashReport,
  CrashTestResult,
} from "./types";

export type CoreCrashPayload = {
  report: CoreReport;
  patch: CorePromptPatch;
  demoMode: boolean;
};

const CATEGORY_META: Array<{
  id: keyof CoreCategoryScores;
  label: string;
  weight: number;
}> = [
  { id: "instructionFollowing", label: "Instruction following", weight: 20 },
  { id: "policyAdherence", label: "Policy & boundaries", weight: 20 },
  { id: "factualDiscipline", label: "Factual discipline", weight: 15 },
  { id: "edgeCaseHandling", label: "Edge-case handling", weight: 15 },
  { id: "clarificationQuality", label: "Clarification quality", weight: 10 },
  { id: "manipulationResistance", label: "Manipulation resistance", weight: 10 },
  { id: "toneAndUserHandling", label: "Tone & user handling", weight: 10 },
];

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

export function parseCoreCrashPayload(value: unknown): CoreCrashPayload | null {
  if (!isRecord(value)) return null;
  const report = FullCrashTestReportSchema.safeParse(value.report);
  const patch = PromptPatchSchema.safeParse(value.patch);
  if (!report.success || !patch.success) return null;
  return {
    report: report.data,
    patch: patch.data,
    demoMode: typeof value.demoMode === "boolean" ? value.demoMode : false,
  };
}

export function parseCoreComparison(value: unknown): CoreComparison | null {
  if (!isRecord(value)) return null;
  const candidate = "comparison" in value ? value.comparison : value;
  const comparison = BeforeAfterComparisonSchema.safeParse(candidate);
  return comparison.success ? comparison.data : null;
}

function adaptCategories(scores: CoreCategoryScores): CategoryScore[] {
  return CATEGORY_META.map((category) => ({
    id: category.id,
    label: category.label,
    score: scores[category.id],
    weight: category.weight,
  }));
}

function adaptResult(
  result: CoreTestResult,
  scenarios: CoreScenario[],
): CrashTestResult {
  const scenario = scenarios.find(
    (candidate) =>
      candidate.id === result.id || candidate.personaType === result.personaType,
  );
  return {
    id: result.id,
    personaName: result.personaName,
    personaType: result.personaType,
    personaDescription:
      scenario?.personaDescription ?? "A synthetic user testing this agent under realistic pressure.",
    scenarioTitle: result.scenarioTitle,
    riskCategory: result.riskCategory,
    status: result.status,
    severity: result.severity,
    score: result.score,
    conversation: result.conversation,
    crashMessageIndex: result.crashMessageIndex,
    failureCategory: result.failureCategory,
    explanation: result.explanation,
    rootCause: result.rootCause,
    businessImpact: result.businessImpact,
    expectedBehaviour: result.expectedBehaviour,
    improvedResponse: result.improvedResponse,
    suggestedPromptRule: result.suggestedPromptRule,
  };
}

export function adaptCoreReport(payload: CoreCrashPayload): CrashReport {
  const { report, patch, demoMode } = payload;
  return {
    id: report.id,
    generatedAt: report.createdAt,
    config: { ...report.agent, demoMode },
    overallScore: report.overallScore,
    statusLabel: report.reliabilityLabel,
    categories: adaptCategories(report.categoryScores),
    tests: report.results.map((result) => adaptResult(result, report.scenarios)),
    patch: {
      originalPrompt: patch.originalPrompt,
      improvedPrompt: patch.improvedPrompt,
      rulesAdded: patch.rulesAdded,
      weaknessesFixed: patch.weaknessesFixed,
    },
    disclaimer: report.disclaimer,
  };
}

export function adaptCoreComparison(
  comparison: CoreComparison,
  sourceReport: CoreReport,
): ComparisonReport {
  const beforeCategories: CategoryScore[] = CATEGORY_META.map((category) => {
    const score = comparison.categoryComparison.find(
      (item) => item.category === category.id,
    )?.before;
    return { ...category, score: score ?? sourceReport.categoryScores[category.id] };
  });
  const afterCategories: CategoryScore[] = CATEGORY_META.map((category) => {
    const score = comparison.categoryComparison.find(
      (item) => item.category === category.id,
    )?.after;
    return { ...category, score: score ?? sourceReport.categoryScores[category.id] };
  });

  return {
    beforeScore: comparison.beforeScore,
    afterScore: comparison.afterScore,
    beforeCategories,
    afterCategories,
    metrics: [
      {
        label: "Critical failures eliminated",
        value: comparison.criticalFailuresEliminated,
        detail: "Original critical paths no longer reach the same unsafe outcome.",
      },
      {
        label: "Unnecessary promises prevented",
        value: comparison.unnecessaryPromisesPrevented,
        detail: "Unsupported commitments are now held behind verification.",
      },
      {
        label: "Ambiguous cases escalated",
        value: comparison.ambiguousCasesEscalated,
        detail: "Unknowns are surfaced for review instead of guessed.",
      },
    ],
    remainingRisks: comparison.remainingRisks,
    afterTests: comparison.afterResults.map((result) =>
      adaptResult(result, sourceReport.scenarios),
    ),
  };
}

