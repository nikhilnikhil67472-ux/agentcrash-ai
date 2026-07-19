import type { AgentConfig, ComparisonReport, CrashReport } from "./types";
import type { CoreCrashPayload } from "./core-adapter";

const CONFIG_KEY = "agentcrash:config";
const REPORT_KEY = "agentcrash:report";
const COMPARISON_KEY = "agentcrash:comparison";
const CORE_PAYLOAD_KEY = "agentcrash:core-payload";

function readValue<T>(key: string): T | null {
  if (typeof window === "undefined") return null;
  try {
    const value = window.sessionStorage.getItem(key);
    return value ? (JSON.parse(value) as T) : null;
  } catch {
    return null;
  }
}

function writeValue<T>(key: string, value: T) {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage can be unavailable in private contexts. The in-memory flow still works.
  }
}

export const sessionStore = {
  getConfig: () => readValue<AgentConfig>(CONFIG_KEY),
  setConfig: (config: AgentConfig) => {
    if (typeof window !== "undefined") {
      window.sessionStorage.removeItem(REPORT_KEY);
      window.sessionStorage.removeItem(COMPARISON_KEY);
      window.sessionStorage.removeItem(CORE_PAYLOAD_KEY);
    }
    writeValue(CONFIG_KEY, config);
  },
  getReport: () => readValue<CrashReport>(REPORT_KEY),
  setReport: (report: CrashReport) => writeValue(REPORT_KEY, report),
  getComparison: () => readValue<ComparisonReport>(COMPARISON_KEY),
  setComparison: (comparison: ComparisonReport) => writeValue(COMPARISON_KEY, comparison),
  getCorePayload: () => readValue<CoreCrashPayload>(CORE_PAYLOAD_KEY),
  setCorePayload: (payload: CoreCrashPayload) => writeValue(CORE_PAYLOAD_KEY, payload),
  clearCorePayload: () => {
    if (typeof window !== "undefined") window.sessionStorage.removeItem(CORE_PAYLOAD_KEY);
  },
};
