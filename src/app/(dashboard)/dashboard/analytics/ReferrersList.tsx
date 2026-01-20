"use client";

import type { ReferrerBreakdown } from "@/app/api/analytics/route";

interface ReferrersListProps {
  data: ReferrerBreakdown[];
}

const REFERRER_ICONS: Record<string, string> = {
  "google.com": "\u{1F50D}",
  "www.google.com": "\u{1F50D}",
  "facebook.com": "\u{1F4D8}",
  "www.facebook.com": "\u{1F4D8}",
  "twitter.com": "\u{1F426}",
  "x.com": "\u{1F426}",
  "instagram.com": "\u{1F4F7}",
  "www.instagram.com": "\u{1F4F7}",
  "linkedin.com": "\u{1F4BC}",
  "www.linkedin.com": "\u{1F4BC}",
  "youtube.com": "\u{1F3AC}",
  "www.youtube.com": "\u{1F3AC}",
  "tiktok.com": "\u{1F3B5}",
  "www.tiktok.com": "\u{1F3B5}",
  "reddit.com": "\u{1F4AC}",
  "www.reddit.com": "\u{1F4AC}",
  Direct: "\u{1F3AF}",
};

export function ReferrersList({ data }: ReferrersListProps) {
  if (data.length === 0) {
    return (
      <div className="flex items-center justify-center h-32 text-secondary-500 dark:text-secondary-400">
        No referrer data available for this period
      </div>
    );
  }

  const total = data.reduce((sum, item) => sum + item.count, 0);
  const topReferrers = data.slice(0, 8);
  const maxCount = topReferrers[0]?.count || 1;

  return (
    <div className="space-y-3">
      {topReferrers.map((item, index) => {
        const percentage = ((item.count / total) * 100).toFixed(1);
        const barWidth = (item.count / maxCount) * 100;
        const icon = REFERRER_ICONS[item.referrer] || "\u{1F517}";

        return (
          <div key={item.referrer} className="relative">
            <div className="flex items-center justify-between mb-1">
              <div className="flex items-center gap-2">
                <span className="text-sm">{icon}</span>
                <span className="text-sm font-medium text-secondary-900 dark:text-white truncate max-w-[180px]">
                  {item.referrer}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium text-secondary-900 dark:text-white">
                  {item.count.toLocaleString()}
                </span>
                <span className="text-xs text-secondary-500 dark:text-secondary-400 w-12 text-right">
                  {percentage}%
                </span>
              </div>
            </div>
            <div className="h-2 bg-secondary-100 dark:bg-secondary-800 rounded-full overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-500"
                style={{
                  width: `${barWidth}%`,
                  backgroundColor: getColorForIndex(index),
                }}
              />
            </div>
          </div>
        );
      })}
      {data.length > 8 && (
        <p className="text-sm text-secondary-500 dark:text-secondary-400 pt-2">
          And {data.length - 8} more sources...
        </p>
      )}
    </div>
  );
}

function getColorForIndex(index: number): string {
  const colors = [
    "#0ea5e9", // sky-500
    "#8b5cf6", // violet-500
    "#10b981", // emerald-500
    "#f59e0b", // amber-500
    "#ef4444", // red-500
    "#ec4899", // pink-500
    "#6366f1", // indigo-500
    "#14b8a6", // teal-500
  ];
  return colors[index % colors.length];
}
