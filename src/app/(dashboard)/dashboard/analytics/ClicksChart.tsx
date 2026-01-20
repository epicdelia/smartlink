"use client";

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import type { ClicksOverTime } from "@/app/api/analytics/route";

interface ClicksChartProps {
  data: ClicksOverTime[];
}

export function ClicksChart({ data }: ClicksChartProps) {
  if (data.length === 0) {
    return (
      <div className="flex items-center justify-center h-64 text-secondary-500 dark:text-secondary-400">
        No click data available for this period
      </div>
    );
  }

  const formattedData = data.map((item) => ({
    ...item,
    formattedDate: new Date(item.date).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
    }),
  }));

  return (
    <div className="h-64">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart
          data={formattedData}
          margin={{ top: 5, right: 20, left: 0, bottom: 5 }}
        >
          <CartesianGrid
            strokeDasharray="3 3"
            stroke="currentColor"
            className="text-secondary-200 dark:text-secondary-700"
          />
          <XAxis
            dataKey="formattedDate"
            tick={{ fill: "currentColor", fontSize: 12 }}
            className="text-secondary-500 dark:text-secondary-400"
            tickLine={false}
            axisLine={false}
          />
          <YAxis
            tick={{ fill: "currentColor", fontSize: 12 }}
            className="text-secondary-500 dark:text-secondary-400"
            tickLine={false}
            axisLine={false}
            allowDecimals={false}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: "var(--tooltip-bg, #fff)",
              border: "1px solid var(--tooltip-border, #e5e7eb)",
              borderRadius: "8px",
              padding: "8px 12px",
            }}
            labelStyle={{ fontWeight: 600, marginBottom: 4 }}
            formatter={(value) => [value as number, "Clicks"]}
          />
          <Line
            type="monotone"
            dataKey="clicks"
            stroke="#0ea5e9"
            strokeWidth={2}
            dot={{ fill: "#0ea5e9", strokeWidth: 0, r: 4 }}
            activeDot={{ r: 6, fill: "#0ea5e9" }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
