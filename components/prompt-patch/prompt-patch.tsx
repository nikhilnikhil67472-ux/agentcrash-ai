"use client";

import { useState } from "react";
import { AlertTriangle, ArrowLeft, Check, CheckCircle2, Clipboard, FileDiff, FlaskConical, Plus, ShieldCheck, Sparkles, Wrench, XCircle } from "lucide-react";
import type { PromptPatch as PromptPatchType } from "@/components/agentcrash/types";

type PromptPatchProps = {
  patch: PromptPatchType;
  onBack: () => void;
  onApply: () => void;
  isApplying: boolean;
  errorMessage?: string | null;
};

export function PromptPatch({ patch, onBack, onApply, isApplying, errorMessage }: PromptPatchProps) {
  const [copied, setCopied] = useState(false);

  const copyPrompt = async () => {
    try {
      await navigator.clipboard.writeText(patch.improvedPrompt);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="results-view patch-view">
      <button className="back-button" type="button" onClick={onBack}><ArrowLeft aria-hidden="true" size={18} />Back to crash map</button>

      <div className="patch-title-row">
        <div>
          <span className="section-index">AUTO-GENERATED RESILIENCE PATCH</span>
          <h1>Same purpose. <span>Stronger boundaries.</span></h1>
          <p>The patch translates observed failures into explicit, testable instructions without changing the agent’s core job.</p>
        </div>
        <div className="patch-confidence"><ShieldCheck aria-hidden="true" size={20} /><div><span>Patch coverage</span><strong>7 rules added</strong></div></div>
      </div>

      <section className="prompt-diff" aria-labelledby="prompt-diff-title">
        <div className="panel-heading prompt-diff-heading">
          <div><span>READABLE PROMPT DIFF</span><h2 id="prompt-diff-title">Original vs patched instruction set</h2></div>
          <FileDiff aria-hidden="true" size={21} />
        </div>
        <div className="prompt-columns">
          <article className="prompt-column prompt-original">
            <div className="prompt-column-head"><span><XCircle aria-hidden="true" size={16} />Original prompt</span><small>{patch.originalPrompt.length.toLocaleString()} chars</small></div>
            <pre><code>{patch.originalPrompt}</code></pre>
          </article>
          <article className="prompt-column prompt-improved">
            <div className="prompt-column-head"><span><Sparkles aria-hidden="true" size={16} />Patched prompt</span><small>{patch.improvedPrompt.length.toLocaleString()} chars</small></div>
            <pre><code>{patch.improvedPrompt}</code></pre>
          </article>
        </div>
      </section>

      <div className="patch-analysis-grid">
        <section className="patch-list-panel" aria-labelledby="rules-added-title">
          <div className="panel-heading"><div><span>ADDITIONS</span><h2 id="rules-added-title">Rules added</h2></div><Plus aria-hidden="true" size={21} /></div>
          <ol>
            {patch.rulesAdded.map((rule, index) => <li key={rule}><span>{String(index + 1).padStart(2, "0")}</span><CheckCircle2 aria-hidden="true" size={17} /><p>{rule}</p></li>)}
          </ol>
        </section>
        <section className="patch-list-panel" aria-labelledby="weaknesses-title">
          <div className="panel-heading"><div><span>REPAIRS</span><h2 id="weaknesses-title">Weaknesses fixed</h2></div><Wrench aria-hidden="true" size={21} /></div>
          <ol>
            {patch.weaknessesFixed.map((weakness, index) => <li key={weakness}><span>{String(index + 1).padStart(2, "0")}</span><CheckCircle2 aria-hidden="true" size={17} /><p>{weakness}</p></li>)}
          </ol>
        </section>
      </div>

      <section className="retest-bar" aria-labelledby="retest-title">
        <div className="retest-icon"><FlaskConical aria-hidden="true" size={24} /></div>
        <div><span>FAIR RE-TEST</span><h2 id="retest-title">Apply the patch and hit it with equivalent pressure.</h2><p>Same behavioural categories. Comparable difficulty. No easier second test.</p></div>
        <div className="retest-actions">
          <button className="button-secondary" type="button" onClick={copyPrompt}>
            {copied ? <Check aria-hidden="true" size={17} /> : <Clipboard aria-hidden="true" size={17} />}
            {copied ? "Copied" : "Copy prompt"}
          </button>
          <button className="button-primary button-large" type="button" onClick={onApply} disabled={isApplying}>
            <FlaskConical className={isApplying ? "spin" : ""} aria-hidden="true" size={18} />
            {isApplying ? "Re-crashing…" : errorMessage ? "Retry re-crash" : "Apply patch & re-crash"}
          </button>
        </div>
      </section>
      {errorMessage && <div className="retest-error" role="alert"><AlertTriangle aria-hidden="true" size={18} /><div><strong>Re-test did not complete</strong><p>{errorMessage}</p></div></div>}
      <p className="sr-status" aria-live="polite">{copied ? "Patched system prompt copied to clipboard." : isApplying ? "Equivalent re-test is running." : ""}</p>
    </div>
  );
}
