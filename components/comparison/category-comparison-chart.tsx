"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import type { CategoryScore } from "@/components/agentcrash/types";

type CategoryComparisonChartProps = {
  before: CategoryScore[];
  after: CategoryScore[];
};

export function CategoryComparisonChart({
  before,
  after,
}: CategoryComparisonChartProps) {
  const afterById = new Map(after.map((category) => [category.id, category]));
  const data = before.map((category) => ({
    category: category.label,
    Original: category.score,
    Patched: afterById.get(category.id)?.score ?? category.score,
  }));

  return (
    <div
      className="reliability-chart"
      role="img"
      aria-label="Grouped bar chart comparing original and patched reliability scores across seven weighted categories"
    >
      <ResponsiveContainer width="100%" height={360}>
        <BarChart
          accessibilityLayer
          data={data}
          layout="vertical"
          margin={{ top: 18, right: 16, bottom: 2, left: 4 }}
          barCategoryGap="27%"
        >
          <CartesianGrid
            horizontal={false}
            stroke="rgba(255, 255, 255, 0.08)"
            strokeDasharray="2 5"
          />
          <XAxis
            type="number"
            domain={[0, 100]}
            tickCount={6}
            axisLine={false}
            tickLine={false}
            tick={{ fill: "#858e99", fontSize: 9 }}
            unit=""
          />
          <YAxis
            type="category"
            dataKey="category"
            width={136}
            axisLine={false}
            tickLine={false}
            tick={{ fill: "#a5adb7", fontSize: 9 }}
          />
          <Tooltip
            cursor={{ fill: "rgba(255, 255, 255, 0.025)" }}
            contentStyle={{
              background: "#12161b",
              border: "1px solid rgba(255, 255, 255, 0.17)",
              borderRadius: 7,
              color: "#f4f6f8",
              fontSize: 11,
            }}
            itemStyle={{ color: "#f4f6f8" }}
            labelStyle={{ color: "#a5adb7", marginBottom: 5 }}
          />
          <Legend
            align="left"
            iconType="rect"
            iconSize={10}
            wrapperStyle={{ color: "#a5adb7", fontSize: 9, paddingLeft: 136 }}
          />
          <Bar
            dataKey="Original"
            fill="#ff5a5f"
            radius={[0, 3, 3, 0]}
            maxBarSize={8}
            isAnimationActive={false}
          />
          <Bar
            dataKey="Patched"
            fill="#55d69e"
            radius={[0, 3, 3, 0]}
            maxBarSize={8}
            isAnimationActive={false}
          />
        </BarChart>
      </ResponsiveContainer>

      <table className="sr-only">
        <caption>Original and patched reliability scores by category</caption>
        <thead>
          <tr><th scope="col">Category</th><th scope="col">Original</th><th scope="col">Patched</th></tr>
        </thead>
        <tbody>
          {data.map((category) => (
            <tr key={category.category}>
              <th scope="row">{category.category}</th>
              <td>{category.Original}</td>
              <td>{category.Patched}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

