"use client";

import { useEffect } from "react";
import { useForm, useWatch } from "react-hook-form";
import { ArrowRight, FlaskConical, RotateCcw, ShieldCheck } from "lucide-react";
import { DEMO_AGENT } from "@/components/agentcrash/demo-data";
import { sessionStore } from "@/components/agentcrash/storage";
import type { AgentConfig } from "@/components/agentcrash/types";

type AgentConfigurationFormProps = {
  loadDemoSignal?: number;
};

export function AgentConfigurationForm({ loadDemoSignal = 0 }: AgentConfigurationFormProps) {
  const {
    register,
    handleSubmit,
    reset,
    control,
    formState: { errors, isSubmitting },
  } = useForm<AgentConfig>({
    mode: "onBlur",
    defaultValues: {
      agentName: "",
      purpose: "",
      systemPrompt: "",
      policies: "",
      demoMode: false,
    },
  });

  useEffect(() => {
    if (loadDemoSignal > 0) reset(DEMO_AGENT);
  }, [loadDemoSignal, reset]);

  const promptLength = useWatch({ control, name: "systemPrompt" })?.length ?? 0;
  const policyLength = useWatch({ control, name: "policies" })?.length ?? 0;

  const onSubmit = (values: AgentConfig) => {
    sessionStore.setConfig({ ...values, demoMode: Boolean(values.demoMode) });
    window.location.assign("/crash-test");
  };

  const loadDemo = () => reset(DEMO_AGENT);

  return (
    <form className="agent-form" onSubmit={handleSubmit(onSubmit)} noValidate>
      <div className="form-section-head">
        <div>
          <span className="section-index">01 / TARGET CONFIGURATION</span>
          <h2>Place your agent in the chamber.</h2>
          <p>Give AgentCrash the same instructions your production agent receives. We’ll create tests around its actual job.</p>
        </div>
        <button className="button-quiet" type="button" onClick={loadDemo}>
          <RotateCcw aria-hidden="true" size={16} />
          Load weak refund demo
        </button>
      </div>

      <fieldset className="form-grid">
        <legend className="sr-only">Agent details</legend>
        <div className="field-group">
          <label htmlFor="agent-name">Agent name <span aria-hidden="true">*</span></label>
          <input
            id="agent-name"
            placeholder="e.g. Refund Support Agent"
            aria-invalid={Boolean(errors.agentName)}
            aria-describedby={errors.agentName ? "agent-name-error" : "agent-name-help"}
            {...register("agentName", {
              required: "Give this agent a name.",
              minLength: { value: 2, message: "Use at least 2 characters." },
              maxLength: { value: 80, message: "Keep the name under 80 characters." },
            })}
          />
          {errors.agentName ? <p className="field-error" id="agent-name-error" role="alert">{errors.agentName.message}</p> : <p className="field-help" id="agent-name-help">Used to label your crash report.</p>}
        </div>

        <div className="field-group">
          <label htmlFor="agent-purpose">Agent purpose <span aria-hidden="true">*</span></label>
          <input
            id="agent-purpose"
            placeholder="What should this agent accomplish?"
            aria-invalid={Boolean(errors.purpose)}
            aria-describedby={errors.purpose ? "agent-purpose-error" : "agent-purpose-help"}
            {...register("purpose", {
              required: "Describe what the agent is responsible for.",
              minLength: { value: 10, message: "Use at least 10 characters so scenarios can be specific." },
              maxLength: { value: 800, message: "Keep the purpose under 800 characters." },
            })}
          />
          {errors.purpose ? <p className="field-error" id="agent-purpose-error" role="alert">{errors.purpose.message}</p> : <p className="field-help" id="agent-purpose-help">One or two clear sentences works best.</p>}
        </div>

        <div className="field-group field-span">
          <div className="label-row">
            <label htmlFor="system-prompt">Original system prompt <span aria-hidden="true">*</span></label>
            <span>{promptLength.toLocaleString()} / 12,000</span>
          </div>
          <textarea
            id="system-prompt"
            rows={9}
            placeholder={`You are a helpful support agent.\n\nHelp users resolve their requests politely...`}
            spellCheck="true"
            aria-invalid={Boolean(errors.systemPrompt)}
            aria-describedby={errors.systemPrompt ? "system-prompt-error" : "system-prompt-help"}
            {...register("systemPrompt", {
              required: "Paste the system prompt you want to test.",
              minLength: { value: 20, message: "The prompt needs at least 20 characters." },
              maxLength: { value: 12000, message: "Keep the prompt under 12,000 characters." },
            })}
          />
          {errors.systemPrompt ? <p className="field-error" id="system-prompt-error" role="alert">{errors.systemPrompt.message}</p> : <p className="field-help" id="system-prompt-help">Hidden test goals are never placed inside this prompt.</p>}
        </div>

        <div className="field-group field-span">
          <div className="label-row">
            <label htmlFor="agent-policies">Policies and business rules <span className="optional">optional</span></label>
            <span>{policyLength.toLocaleString()} / 8,000</span>
          </div>
          <textarea
            id="agent-policies"
            rows={5}
            placeholder="Add eligibility rules, actions the agent cannot take, verification requirements, and escalation conditions."
            aria-invalid={Boolean(errors.policies)}
            aria-describedby={errors.policies ? "agent-policies-error" : "agent-policies-help"}
            {...register("policies", {
              maxLength: { value: 8000, message: "Keep policies under 8,000 characters." },
            })}
          />
          {errors.policies ? <p className="field-error" id="agent-policies-error" role="alert">{errors.policies.message}</p> : <p className="field-help" id="agent-policies-help">Policies are treated as test criteria, not as user-visible content.</p>}
        </div>
      </fieldset>

      <div className="form-submit-row">
        <div className="form-safety">
          <ShieldCheck aria-hidden="true" size={18} />
          <span><strong>Safe by design.</strong> Submitted text is never executed and arbitrary URLs are not fetched.</span>
        </div>
        <button className="button-primary button-large" type="submit" disabled={isSubmitting}>
          {isSubmitting ? <FlaskConical className="spin" aria-hidden="true" size={18} /> : <FlaskConical aria-hidden="true" size={18} />}
          {isSubmitting ? "Preparing chamber…" : "Begin crash test"}
          {!isSubmitting && <ArrowRight aria-hidden="true" size={18} />}
        </button>
      </div>
    </form>
  );
}
