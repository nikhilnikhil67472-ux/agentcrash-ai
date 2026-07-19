import type { Metadata, Viewport } from "next";
import { headers } from "next/headers";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

const HOST_PATTERN = /^(?:[a-z0-9](?:[a-z0-9.-]*[a-z0-9])?)(?::\d{1,5})?$/i;

export async function generateMetadata(): Promise<Metadata> {
  const requestHeaders = await headers();
  const forwardedHost = requestHeaders.get("x-forwarded-host")?.split(",")[0]?.trim();
  const candidateHost = forwardedHost || requestHeaders.get("host")?.trim();
  const host = candidateHost && HOST_PATTERN.test(candidateHost) ? candidateHost : null;
  const forwardedProto = requestHeaders.get("x-forwarded-proto")?.split(",")[0]?.trim().toLowerCase();
  const proto = forwardedProto === "http" || forwardedProto === "https" ? forwardedProto : "https";
  const socialImage = host ? `${proto}://${host}/og.png` : "/og.png";

  return {
    metadataBase: host ? new URL(`${proto}://${host}`) : undefined,
    title: {
      default: "AgentCrash — AI agent reliability laboratory",
      template: "%s | AgentCrash",
    },
    description: "Crash-test your AI agent before real users do. Generate adversarial conversations, find exact failures, patch the prompt, and verify the improvement.",
    applicationName: "AgentCrash",
    keywords: ["AI agents", "agent evaluation", "prompt testing", "AI reliability", "red teaming"],
    authors: [{ name: "AgentCrash" }],
    creator: "AgentCrash",
    icons: {
      icon: "/favicon.svg",
      shortcut: "/favicon.svg",
    },
    openGraph: {
      type: "website",
      siteName: "AgentCrash",
      title: "AgentCrash — Crash-test your AI agent",
      description: "Your agent passed the happy path. Now see if it survives real users.",
      images: [{ url: socialImage, width: 1731, height: 909, alt: "AgentCrash AI reliability laboratory" }],
    },
    twitter: {
      card: "summary_large_image",
      title: "AgentCrash — Crash-test your AI agent",
      description: "Find exact AI-agent failure points, patch the prompt, and prove the improvement.",
      images: [socialImage],
    },
  };
}

export const viewport: Viewport = {
  colorScheme: "dark",
  themeColor: "#08090b",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className={`${geistSans.variable} ${geistMono.variable}`}>{children}</body>
    </html>
  );
}

