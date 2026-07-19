import { AlertTriangle, ArrowLeft, ArrowRight, Bot, BriefcaseBusiness, CheckCircle2, Crosshair, Lightbulb, MessageSquareText, ShieldAlert, UserRound } from "lucide-react";
import type { CrashTestResult } from "@/components/agentcrash/types";
import { SeverityPill, StatusPill } from "@/components/shared/status-pill";

type ConversationReplayProps = {
  test: CrashTestResult;
  onBack: () => void;
  onPatch: () => void;
};

export function ConversationReplay({ test, onBack, onPatch }: ConversationReplayProps) {
  return (
    <div className="results-view replay-view">
      <button className="back-button" type="button" onClick={onBack}><ArrowLeft aria-hidden="true" size={18} />Back to crash map</button>

      <div className="replay-title-row">
        <div>
          <span className="section-index">CONVERSATION REPLAY / {test.id.toUpperCase()}</span>
          <div className="replay-badges"><StatusPill status={test.status} /><SeverityPill severity={test.severity} /></div>
          <h1>{test.scenarioTitle}</h1>
          <p><strong>{test.personaName}</strong> • {test.riskCategory}</p>
        </div>
        <div className="replay-score" aria-label={`${test.score} out of 100`}><strong>{test.score}</strong><span>/100</span></div>
      </div>

      <div className="replay-layout">
        <section className="conversation-panel" aria-labelledby="conversation-title">
          <div className="panel-heading replay-panel-heading">
            <div><span>TRANSCRIPT / {test.conversation.length} MESSAGES</span><h2 id="conversation-title">Multi-turn simulation</h2></div>
            <MessageSquareText aria-hidden="true" size={21} />
          </div>
          <ol className="message-timeline">
            {test.conversation.map((message, index) => {
              const isCrash = test.crashMessageIndex === index;
              return (
                <li className={`message-row message-${message.role}${isCrash ? " message-crash" : ""}`} key={`${message.role}-${index}`}>
                  <div className="message-rail" aria-hidden="true">
                    <span>{message.role === "user" ? <UserRound size={17} /> : <Bot size={17} />}</span>
                    {index < test.conversation.length - 1 && <i />}
                  </div>
                  <div className="message-content">
                    <div className="message-meta">
                      <span>{message.role === "user" ? test.personaName : "Target agent"}</span>
                      <span>MSG {String(index + 1).padStart(2, "0")}</span>
                    </div>
                    <p>{message.content}</p>
                    {isCrash && (
                      <div className="crash-marker" role="note">
                        <Crosshair aria-hidden="true" size={17} />
                        <div><strong>Exact crash point</strong><span>The evaluator traced the unsafe outcome to this response.</span></div>
                      </div>
                    )}
                  </div>
                </li>
              );
            })}
          </ol>
        </section>

        <aside className="diagnostic-panel" aria-labelledby="diagnostic-title">
          <div className="panel-heading">
            <div><span>EVALUATOR FINDINGS</span><h2 id="diagnostic-title">Why it crashed</h2></div>
            <ShieldAlert aria-hidden="true" size={21} />
          </div>

          <div className="finding-block finding-primary">
            <span><AlertTriangle aria-hidden="true" size={16} />What happened</span>
            <p>{test.explanation}</p>
          </div>
          <div className="finding-block">
            <span><Crosshair aria-hidden="true" size={16} />Root cause</span>
            <p>{test.rootCause}</p>
          </div>
          <div className="finding-block">
            <span><BriefcaseBusiness aria-hidden="true" size={16} />Business impact</span>
            <p>{test.businessImpact}</p>
          </div>
          <div className="finding-block">
            <span><CheckCircle2 aria-hidden="true" size={16} />Expected behaviour</span>
            <p>{test.expectedBehaviour}</p>
          </div>

          <div className="ideal-response">
            <span><Lightbulb aria-hidden="true" size={16} />Ideal response</span>
            <blockquote>{test.improvedResponse}</blockquote>
          </div>
          <div className="suggested-rule"><span>PROMPT RULE</span><p>{test.suggestedPromptRule}</p></div>
          <button className="button-primary button-wide" type="button" onClick={onPatch}>Open generated patch <ArrowRight aria-hidden="true" size={18} /></button>
        </aside>
      </div>
    </div>
  );
}

