import type { Metadata } from "next";
import { ResultsShell } from "@/components/crash-map/results-shell";

export const metadata: Metadata = {
  title: "Crash map report",
  description: "Inspect AI-agent failures, review the generated prompt patch, and compare reliability after re-testing.",
  robots: { index: false, follow: false },
};

export default function ResultsPage() {
  return <ResultsShell />;
}

