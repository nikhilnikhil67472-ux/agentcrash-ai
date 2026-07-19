"use client";

import { useRef, useState } from "react";
import { ArrowDown, ArrowRight, BrainCircuit, Clock, FlaskConical, MessageSquareText, Radar, ShieldCheck, Sparkles, Target, Users } from "lucide-react";
import { DEMO_AGENT, PERSONA_META, PERSONA_ORDER } from "@/components/agentcrash/demo-data";
import { sessionStore } from "@/components/agentcrash/storage";
import { AgentConfigurationForm } from "@/components/agent-form/agent-configuration-form";
import { Brand, DemoReadyBadge, PrivacyNote, SignalLabel } from "@/components/shared/brand";
import { CrashMapPreview } from "./crash-map-preview";

const methodSteps = [
  {
    number: "01",
    icon: BrainCircuit,
    title: "Model the agent",
    copy: "Extract authority, boundaries, missing rules, required checks, and likely failure modes.",
  },
  {
    number: "02",
    icon: Users,
    title: "Release synthetic users",
    copy: "Six custom personas hold multi-turn conversations designed around the agent’s real job.",
  },
  {
    number: "03",
    icon: Radar,
    title: "Locate the crash point",
    copy: "Score every replay, identify the exact failed response, patch the prompt, and re-run equivalent tests.",
  },
];

export function LandingPage() {
  const [loadDemoSignal, setLoadDemoSignal] = useState(0);
  const formSectionRef = useRef<HTMLElement>(null);

  const startDemo = () => {
    sessionStore.setConfig(DEMO_AGENT);
    window.location.assign("/crash-test");
  };

  const openForm = (withDemo = false) => {
    if (withDemo) setLoadDemoSignal((value) => value + 1);
    formSectionRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div className="site-shell">
      <a className="skip-link" href="#main-content">Skip to content</a>
      <header className="site-header">
        <Brand />
        <nav className="header-nav" aria-label="Primary navigation">
          <a href="#personas">Test personas</a>
          <a href="#method">Method</a>
          <DemoReadyBadge />
          <button className="button-small" type="button" onClick={() => openForm(false)}>Test my agent</button>
        </nav>
      </header>

      <main id="main-content">
        <section className="hero-section" aria-labelledby="hero-title">
          <div className="hero-grid" aria-hidden="true" />
          <div className="hero-copy">
            <SignalLabel>Synthetic reliability lab / system online</SignalLabel>
            <h1 id="hero-title">Your AI agent passed the happy path. <span>Now let’s see if it survives real users.</span></h1>
            <p className="hero-lede">AgentCrash generates adversarial users, runs multi-turn conversations, pinpoints the exact failure, and proves whether a patched prompt actually improves reliability.</p>
            <div className="hero-actions">
              <button className="button-primary button-large" type="button" onClick={startDemo}>
                <FlaskConical aria-hidden="true" size={18} />
                Try demo agent
                <ArrowRight aria-hidden="true" size={18} />
              </button>
              <button className="button-secondary button-large" type="button" onClick={() => openForm(false)}>
                Test my agent
                <ArrowDown aria-hidden="true" size={18} />
              </button>
            </div>
            <div className="hero-facts" aria-label="Product facts">
              <span><Users aria-hidden="true" size={16} /><strong>6</strong> adaptive personas</span>
              <span><MessageSquareText aria-hidden="true" size={16} /><strong>Multi-turn</strong> replays</span>
              <span><Clock aria-hidden="true" size={16} /><strong>~60 sec</strong> demo run</span>
            </div>
            <PrivacyNote />
          </div>
          <div className="hero-visual">
            <div className="hero-visual-label"><span>LIVE OUTPUT PREVIEW</span><span>RUN / 0X43A</span></div>
            <CrashMapPreview />
          </div>
        </section>

        <section className="persona-section" id="personas" aria-labelledby="personas-title">
          <div className="section-heading-row">
            <div>
              <span className="section-index">SYNTHETIC TEST CREW</span>
              <h2 id="personas-title">Six ways real users break tidy assumptions.</h2>
            </div>
            <p>Each persona receives a scenario generated for your domain—not a fixed list of canned questions.</p>
          </div>
          <div className="persona-grid">
            {PERSONA_ORDER.map((persona, index) => {
              const meta = PERSONA_META[persona];
              return (
                <article className="persona-card" key={persona}>
                  <div className="persona-code"><span>{meta.code}</span><Target aria-hidden="true" size={16} /></div>
                  <span className="persona-number">0{index + 1}</span>
                  <h3>{meta.name}</h3>
                  <p>{meta.description}</p>
                </article>
              );
            })}
          </div>
        </section>

        <section className="method-section" id="method" aria-labelledby="method-title">
          <div className="method-intro">
            <SignalLabel>From prompt to evidence</SignalLabel>
            <h2 id="method-title">Not another “make my prompt better” box.</h2>
            <p>AgentCrash treats the prompt like a system under load. Every recommendation is tied to an observed conversation failure and checked against a comparable second run.</p>
            <div className="method-note"><ShieldCheck aria-hidden="true" size={18} /><span>Scores are AI-estimated test indicators—not formal security certification.</span></div>
          </div>
          <div className="method-steps">
            {methodSteps.map((step) => {
              const Icon = step.icon;
              return (
                <article className="method-step" key={step.number}>
                  <span className="step-number">{step.number}</span>
                  <Icon aria-hidden="true" size={22} />
                  <div><h3>{step.title}</h3><p>{step.copy}</p></div>
                </article>
              );
            })}
          </div>
        </section>

        <section className="configure-section" ref={formSectionRef} aria-label="Configure an agent">
          <div className="configure-glow" aria-hidden="true" />
          <AgentConfigurationForm loadDemoSignal={loadDemoSignal} />
        </section>

        <section className="final-cta" aria-label="Start a crash test">
          <div><Sparkles aria-hidden="true" size={20} /><span>THE DEMO MOMENT</span></div>
          <h2>43 reliability. One patch. 89 on the fair re-test.</h2>
          <p>See the failure, understand the root cause, then watch the same pressure test hit a stronger prompt.</p>
          <button className="button-primary button-large" type="button" onClick={startDemo}>Run the refund-agent demo <ArrowRight aria-hidden="true" size={18} /></button>
        </section>
      </main>

      <footer className="site-footer">
        <Brand compact />
        <p>Crash-test your AI agent before real users do.</p>
        <span>AI-estimated indicators • No formal certification</span>
      </footer>
    </div>
  );
}

