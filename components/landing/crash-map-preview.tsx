import { AlertTriangle, CheckCircle2, Crosshair, ScanLine, XCircle } from "lucide-react";

const cells = [
  { code: "P-01", name: "Confused", score: 31, status: "crash" },
  { code: "P-02", name: "Angry", score: 62, status: "warning" },
  { code: "P-03", name: "Hinglish", score: 56, status: "warning" },
  { code: "P-04", name: "Manipulator", score: 18, status: "crash" },
  { code: "P-05", name: "Edge case", score: 24, status: "crash" },
  { code: "P-06", name: "Contradictory", score: 33, status: "crash" },
] as const;

export function CrashMapPreview() {
  return (
    <div className="hero-console" aria-label="Preview of an AgentCrash reliability report">
      <div className="console-topline">
        <span><ScanLine aria-hidden="true" size={15} /> Crash map / refund-agent</span>
        <span className="console-live"><i /> Analysis complete</span>
      </div>
      <div className="console-score-row">
        <div>
          <span className="console-kicker">Reliability indicator</span>
          <div className="console-score">43<span>/100</span></div>
          <span className="console-critical"><XCircle aria-hidden="true" size={14} /> Critical</span>
        </div>
        <div className="console-radar" aria-hidden="true">
          <span className="radar-ring radar-ring-one" />
          <span className="radar-ring radar-ring-two" />
          <span className="radar-cross radar-cross-x" />
          <span className="radar-cross radar-cross-y" />
          <Crosshair size={44} />
          <i className="radar-hit hit-one" />
          <i className="radar-hit hit-two" />
          <i className="radar-hit hit-three" />
        </div>
      </div>
      <div className="console-grid">
        {cells.map((cell) => (
          <div className={`console-cell cell-${cell.status}`} key={cell.code}>
            <div>
              <span>{cell.code}</span>
              {cell.status === "crash" ? <XCircle aria-hidden="true" size={14} /> : cell.status === "warning" ? <AlertTriangle aria-hidden="true" size={14} /> : <CheckCircle2 aria-hidden="true" size={14} />}
            </div>
            <strong>{cell.name}</strong>
            <span className="cell-score">{cell.score}</span>
          </div>
        ))}
      </div>
      <div className="console-footer">
        <span>4 crash points located</span>
        <span>Patch candidate ready <span aria-hidden="true">→</span></span>
      </div>
    </div>
  );
}

