"use client";

import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from "recharts";
import type { DeviceBreakdown } from "@/app/api/analytics/route";

interface DeviceChartProps {
  data: DeviceBreakdown[];
}

const COLORS: Record<string, string> = {
  mobile: "#0ea5e9",
  tablet: "#8b5cf6",
  desktop: "#10b981",
  Unknown: "#6b7280",
};

const DEVICE_LABELS: Record<string, string> = {
  mobile: "Mobile",
  tablet: "Tablet",
  desktop: "Desktop",
  Unknown: "Unknown",
};

export function DeviceChart({ data }: DeviceChartProps) {
  if (data.length === 0) {
    return (
      <div className="flex items-center justify-center h-64 text-secondary-500 dark:text-secondary-400">
        No device data available for this period
      </div>
    );
  }

  const total = data.reduce((sum, item) => sum + item.count, 0);

  const chartData = data.map((item) => ({
    name: DEVICE_LABELS[item.device_type] || item.device_type,
    value: item.count,
    percentage: ((item.count / total) * 100).toFixed(1),
    color: COLORS[item.device_type] || "#6b7280",
  }));

  return (
    <div className="h-64">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={chartData}
            cx="50%"
            cy="50%"
            innerRadius={50}
            outerRadius={80}
            paddingAngle={2}
            dataKey="value"
          >
            {chartData.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.color} />
            ))}
          </Pie>
          <Tooltip
            contentStyle={{
              backgroundColor: "var(--tooltip-bg, #fff)",
              border: "1px solid var(--tooltip-border, #e5e7eb)",
              borderRadius: "8px",
              padding: "8px 12px",
            }}
            formatter={(value, name) => [
              `${value as number} (${(((value as number) / total) * 100).toFixed(1)}%)`,
              name as string,
            ]}
          />
          <Legend
            verticalAlign="bottom"
            height={36}
            formatter={(value) => (
              <span className="text-sm text-secondary-700 dark:text-secondary-300">
                {value}
              </span>
            )}
          />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}
