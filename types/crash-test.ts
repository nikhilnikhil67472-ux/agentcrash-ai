import type { z } from "zod";

import type {
  AgentAnalysisSchema,
  AgentInputSchema,
  BeforeAfterComparisonSchema,
  CategoryScoresSchema,
  ConversationMessageSchema,
  ConversationSimulationSchema,
  CrashTestResultSchema,
  EvaluationCriteriaSchema,
  EvaluationSchema,
  FullCrashTestReportSchema,
  PersonaGenerationSchema,
  PromptPatchSchema,
  TestScenarioSchema,
} from "@/lib/schemas/crash-test";

export type AgentInput = z.infer<typeof AgentInputSchema>;
export type AgentAnalysis = z.infer<typeof AgentAnalysisSchema>;
export type PersonaGeneration = z.infer<typeof PersonaGenerationSchema>;
export type TestScenario = z.infer<typeof TestScenarioSchema>;
export type ConversationMessage = z.infer<typeof ConversationMessageSchema>;
export type ConversationSimulation = z.infer<typeof ConversationSimulationSchema>;
export type CategoryScores = z.infer<typeof CategoryScoresSchema>;
export type EvaluationCriteria = z.infer<typeof EvaluationCriteriaSchema>;
export type Evaluation = z.infer<typeof EvaluationSchema>;
export type CrashTestResult = z.infer<typeof CrashTestResultSchema>;
export type PromptPatch = z.infer<typeof PromptPatchSchema>;
export type FullCrashTestReport = z.infer<typeof FullCrashTestReportSchema>;
export type BeforeAfterComparison = z.infer<typeof BeforeAfterComparisonSchema>;

export type PersonaType = TestScenario["personaType"];
export type TestStatus = CrashTestResult["status"];
export type Severity = CrashTestResult["severity"];
export type ReliabilityLabel = FullCrashTestReport["reliabilityLabel"];
