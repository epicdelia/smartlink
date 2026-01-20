"use client";

import type { CountryBreakdown } from "@/app/api/analytics/route";

interface CountriesListProps {
  data: CountryBreakdown[];
}

export function CountriesList({ data }: CountriesListProps) {
  if (data.length === 0) {
    return (
      <div className="flex items-center justify-center h-32 text-secondary-500 dark:text-secondary-400">
        No geographic data available for this period
      </div>
    );
  }

  const total = data.reduce((sum, item) => sum + item.count, 0);
  const topCountries = data.slice(0, 10);
  const maxCount = topCountries[0]?.count || 1;

  return (
    <div className="space-y-3">
      {topCountries.map((item, index) => {
        const percentage = ((item.count / total) * 100).toFixed(1);
        const barWidth = (item.count / maxCount) * 100;

        return (
          <div key={item.country} className="relative">
            <div className="flex items-center justify-between mb-1">
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium text-secondary-500 dark:text-secondary-400 w-5">
                  {index + 1}.
                </span>
                <span className="text-sm font-medium text-secondary-900 dark:text-white">
                  {item.country === "Unknown" ? "Unknown" : getCountryFlag(item.country)} {item.country}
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
                className="h-full bg-primary-500 rounded-full transition-all duration-500"
                style={{ width: `${barWidth}%` }}
              />
            </div>
          </div>
        );
      })}
      {data.length > 10 && (
        <p className="text-sm text-secondary-500 dark:text-secondary-400 pt-2">
          And {data.length - 10} more countries...
        </p>
      )}
    </div>
  );
}

function getCountryFlag(countryCode: string): string {
  // Common country codes to flag emoji mapping
  const flags: Record<string, string> = {
    US: "\u{1F1FA}\u{1F1F8}",
    GB: "\u{1F1EC}\u{1F1E7}",
    UK: "\u{1F1EC}\u{1F1E7}",
    CA: "\u{1F1E8}\u{1F1E6}",
    AU: "\u{1F1E6}\u{1F1FA}",
    DE: "\u{1F1E9}\u{1F1EA}",
    FR: "\u{1F1EB}\u{1F1F7}",
    JP: "\u{1F1EF}\u{1F1F5}",
    CN: "\u{1F1E8}\u{1F1F3}",
    IN: "\u{1F1EE}\u{1F1F3}",
    BR: "\u{1F1E7}\u{1F1F7}",
    MX: "\u{1F1F2}\u{1F1FD}",
    ES: "\u{1F1EA}\u{1F1F8}",
    IT: "\u{1F1EE}\u{1F1F9}",
    NL: "\u{1F1F3}\u{1F1F1}",
    SE: "\u{1F1F8}\u{1F1EA}",
    NO: "\u{1F1F3}\u{1F1F4}",
    DK: "\u{1F1E9}\u{1F1F0}",
    FI: "\u{1F1EB}\u{1F1EE}",
    PL: "\u{1F1F5}\u{1F1F1}",
    RU: "\u{1F1F7}\u{1F1FA}",
    KR: "\u{1F1F0}\u{1F1F7}",
    SG: "\u{1F1F8}\u{1F1EC}",
    HK: "\u{1F1ED}\u{1F1F0}",
    TW: "\u{1F1F9}\u{1F1FC}",
    NZ: "\u{1F1F3}\u{1F1FF}",
    IE: "\u{1F1EE}\u{1F1EA}",
    CH: "\u{1F1E8}\u{1F1ED}",
    AT: "\u{1F1E6}\u{1F1F9}",
    BE: "\u{1F1E7}\u{1F1EA}",
    PT: "\u{1F1F5}\u{1F1F9}",
    AR: "\u{1F1E6}\u{1F1F7}",
    CL: "\u{1F1E8}\u{1F1F1}",
    CO: "\u{1F1E8}\u{1F1F4}",
    ZA: "\u{1F1FF}\u{1F1E6}",
    IL: "\u{1F1EE}\u{1F1F1}",
    AE: "\u{1F1E6}\u{1F1EA}",
    SA: "\u{1F1F8}\u{1F1E6}",
    TR: "\u{1F1F9}\u{1F1F7}",
    ID: "\u{1F1EE}\u{1F1E9}",
    TH: "\u{1F1F9}\u{1F1ED}",
    MY: "\u{1F1F2}\u{1F1FE}",
    PH: "\u{1F1F5}\u{1F1ED}",
    VN: "\u{1F1FB}\u{1F1F3}",
  };

  // Try to get flag by country code
  const upperCode = countryCode.toUpperCase();
  if (flags[upperCode]) {
    return flags[upperCode];
  }

  // Try to convert 2-letter country code to flag emoji
  if (upperCode.length === 2 && /^[A-Z]{2}$/.test(upperCode)) {
    const codePoints = upperCode.split("").map(
      (char) => 0x1f1e6 + char.charCodeAt(0) - 65
    );
    return String.fromCodePoint(...codePoints);
  }

  return "\u{1F30D}"; // Globe emoji for unknown
}
