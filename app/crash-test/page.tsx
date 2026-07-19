import type { Metadata } from "next";
import { TestLab } from "@/components/test-lab/test-lab";

export const metadata: Metadata = {
  title: "Crash test in progress",
  description: "Six synthetic users are stress-testing the target AI agent.",
  robots: { index: false, follow: false },
};

export default function CrashTestPage() {
  return <TestLab />;
}

