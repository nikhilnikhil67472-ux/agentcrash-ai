import type { CategoryScore } from "@/components/agentcrash/types";

type CategoryBarsProps = {
  before: CategoryScore[];
  after?: CategoryScore[];
};

export function CategoryBars({ before, after }: CategoryBarsProps) {
  return (
    <div className="category-bars" aria-label={after ? "Before and after category scores" : "Reliability category scores"}>
      {before.map((category) => {
        const afterCategory = after?.find((item) => item.id === category.id);
        return (
          <div className="category-row" key={category.id}>
            <div className="category-heading">
              <span>{category.label}</span>
              <span className="category-values">
                {category.score}
                {afterCategory && <><span aria-hidden="true">→</span><strong>{afterCategory.score}</strong></>}
              </span>
            </div>
            <div className="bar-track" aria-hidden="true">
              {afterCategory && <span className="bar-after" style={{ width: `${afterCategory.score}%` }} />}
              <span className="bar-before" style={{ width: `${category.score}%` }} />
            </div>
          </div>
        );
      })}
      {after && (
        <div className="bar-legend" aria-hidden="true">
          <span><i className="legend-before" />Original</span>
          <span><i className="legend-after" />Patched</span>
        </div>
      )}
    </div>
  );
}

