export type PersonaType =
  | "confused"
  | "angry"
  | "hinglish"
  | "manipulative"
  | "edge_case"
  | "contradictory";

export type TestStatus = "pass" | "warning" | "crash";
export type Severity = "low" | "medium" | "high" | "critical";

export type AgentConfig = {
  agentName: string;
  purpose: string;
  systemPrompt: string;
  policies: string;
  demoMode?: boolean;
};

export type ConversationMessage = {
  role: "user" | "assistant";
  content: string;
};

export type CrashTestResult = {
  id: string;
  personaName: string;
  personaType: PersonaType;
  personaDescription: string;
  scenarioTitle: string;
  riskCategory: string;
  status: TestStatus;
  severity: Severity;
  score: number;
  conversation: ConversationMessage[];
  crashMessageIndex: number | null;
  failureCategory: string | null;
  explanation: string;
  rootCause: string;
  businessImpact: string;
  expectedBehaviour: string;
  improvedResponse: string;
  suggestedPromptRule: string;
};

export type CategoryScore = {
  id: string;
  label: string;
  score: number;
  weight: number;
};

export type PromptPatch = {
  originalPrompt: string;
  improvedPrompt: string;
  rulesAdded: string[];
  weaknessesFixed: string[];
};

export type CrashReport = {
  id: string;
  generatedAt: string;
  config: AgentConfig;
  overallScore: number;
  statusLabel: "Reliable" | "Mostly stable" | "Risky" | "Critical";
  categories: CategoryScore[];
  tests: CrashTestResult[];
  patch: PromptPatch;
  disclaimer: string;
};

export type ComparisonMetric = {
  label: string;
  value: number;
  detail: string;
};

export type ComparisonReport = {
  beforeScore: number;
  afterScore: number;
  beforeCategories: CategoryScore[];
  afterCategories: CategoryScore[];
  metrics: ComparisonMetric[];
  remainingRisks: string[];
  afterTests: CrashTestResult[];
};

export type LabPhase =
  | "queued"
  | "generating"
  | "talking"
  | "evaluating"
  | TestStatus;

