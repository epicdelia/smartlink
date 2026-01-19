import type { Platform } from "@/types/database";

interface PlatformPattern {
  platform: Platform;
  patterns: RegExp[];
}

const PLATFORM_PATTERNS: PlatformPattern[] = [
  {
    platform: "youtube",
    patterns: [
      /^https?:\/\/(www\.)?(youtube\.com|youtu\.be)/i,
      /^https?:\/\/m\.youtube\.com/i,
      /^https?:\/\/music\.youtube\.com/i,
    ],
  },
  {
    platform: "spotify",
    patterns: [
      /^https?:\/\/(open\.|www\.)?spotify\.com/i,
    ],
  },
  {
    platform: "apple_music",
    patterns: [
      /^https?:\/\/music\.apple\.com/i,
      /^https?:\/\/itunes\.apple\.com\/.*\/album/i,
    ],
  },
  {
    platform: "soundcloud",
    patterns: [
      /^https?:\/\/(www\.|m\.)?soundcloud\.com/i,
    ],
  },
  {
    platform: "tidal",
    patterns: [
      /^https?:\/\/(www\.|listen\.)?tidal\.com/i,
    ],
  },
  {
    platform: "amazon_music",
    patterns: [
      /^https?:\/\/music\.amazon\.(com|co\.\w+|de|fr|it|es)/i,
      /^https?:\/\/(www\.)?amazon\.(com|co\.\w+|de|fr|it|es)\/music/i,
    ],
  },
  {
    platform: "deezer",
    patterns: [
      /^https?:\/\/(www\.)?deezer\.com/i,
    ],
  },
];

/**
 * Detects the platform from a given URL
 * @param url - The URL to analyze
 * @returns The detected platform or "unknown" if not recognized
 */
export function detectPlatform(url: string): Platform {
  for (const { platform, patterns } of PLATFORM_PATTERNS) {
    for (const pattern of patterns) {
      if (pattern.test(url)) {
        return platform;
      }
    }
  }
  return "unknown";
}

/**
 * Validates if a string is a valid URL
 * @param url - The string to validate
 * @returns true if valid URL, false otherwise
 */
export function isValidUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}
