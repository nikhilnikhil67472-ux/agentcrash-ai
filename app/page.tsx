import type { Metadata } from "next";
import { LandingPage } from "@/components/landing/landing-page";

export const metadata: Metadata = {
  title: "AgentCrash — Crash-test your AI agent",
  description: "Generate adversarial users, locate exact AI-agent failure points, patch the system prompt, and prove the improvement with a fair re-test.",
};

export default function HomePage() {
  return <LandingPage />;
}

