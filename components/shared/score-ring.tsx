type ScoreRingProps = {
  score: number;
  size?: "small" | "large";
  label?: string;
};

function scoreTone(score: number) {
  if (score >= 85) return "var(--pass)";
  if (score >= 70) return "var(--signal)";
  if (score >= 50) return "var(--warning)";
  return "var(--crash)";
}

export function ScoreRing({ score, size = "large", label = "reliability" }: ScoreRingProps) {
  const safeScore = Math.max(0, Math.min(100, score));
  return (
    <div
      className={`score-ring score-ring-${size}`}
      role="img"
      aria-label={`${safeScore} out of 100 ${label}`}
      style={{
        background: `conic-gradient(${scoreTone(safeScore)} ${safeScore * 3.6}deg, var(--track) 0deg)`,
      }}
    >
      <div className="score-ring-core">
        <span className="score-ring-value">{safeScore}</span>
        <span className="score-ring-denominator">/100</span>
      </div>
    </div>
  );
}

