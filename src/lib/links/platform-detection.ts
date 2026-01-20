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
  {
    platform: "instagram",
    patterns: [
      /^https?:\/\/(www\.)?instagram\.com/i,
      /^https?:\/\/instagr\.am/i,
    ],
  },
  {
    platform: "tiktok",
    patterns: [
      /^https?:\/\/(www\.|vm\.)?tiktok\.com/i,
      /^https?:\/\/vt\.tiktok\.com/i,
    ],
  },
  {
    platform: "twitter",
    patterns: [
      /^https?:\/\/(www\.|mobile\.)?twitter\.com/i,
      /^https?:\/\/(www\.)?x\.com/i,
    ],
  },
  {
    platform: "linkedin",
    patterns: [
      /^https?:\/\/(www\.)?linkedin\.com/i,
      /^https?:\/\/lnkd\.in/i,
    ],
  },
  {
    platform: "facebook",
    patterns: [
      /^https?:\/\/(www\.|m\.|web\.)?facebook\.com/i,
      /^https?:\/\/fb\.me/i,
      /^https?:\/\/fb\.watch/i,
    ],
  },
  {
    platform: "telegram",
    patterns: [
      /^https?:\/\/(www\.)?t\.me/i,
      /^https?:\/\/(www\.)?telegram\.(me|org)/i,
    ],
  },
  {
    platform: "discord",
    patterns: [
      /^https?:\/\/(www\.)?discord\.(com|gg)/i,
      /^https?:\/\/discordapp\.com/i,
    ],
  },
  {
    platform: "whatsapp",
    patterns: [
      /^https?:\/\/(www\.|web\.)?whatsapp\.com/i,
      /^https?:\/\/wa\.me/i,
      /^https?:\/\/chat\.whatsapp\.com/i,
    ],
  },
  {
    platform: "amazon",
    patterns: [
      /^https?:\/\/(www\.)?amazon\.(com|co\.\w+|de|fr|it|es|ca|com\.au|com\.br|in|jp|com\.mx|nl|pl|sa|se|sg|com\.tr|ae)(?!\/music)/i,
      /^https?:\/\/amzn\.(to|com)/i,
    ],
  },
  {
    platform: "netflix",
    patterns: [
      /^https?:\/\/(www\.)?netflix\.com/i,
    ],
  },
  {
    platform: "twitch",
    patterns: [
      /^https?:\/\/(www\.|m\.)?twitch\.tv/i,
      /^https?:\/\/clips\.twitch\.tv/i,
    ],
  },
  {
    platform: "pinterest",
    patterns: [
      /^https?:\/\/(www\.)?pinterest\.(com|co\.\w+|de|fr|it|es|ca|com\.au|jp|co\.kr)/i,
      /^https?:\/\/pin\.it/i,
    ],
  },
  {
    platform: "snapchat",
    patterns: [
      /^https?:\/\/(www\.)?snapchat\.com/i,
      /^https?:\/\/story\.snapchat\.com/i,
    ],
  },
  {
    platform: "reddit",
    patterns: [
      /^https?:\/\/(www\.|old\.|new\.)?reddit\.com/i,
      /^https?:\/\/redd\.it/i,
    ],
  },
  {
    platform: "medium",
    patterns: [
      /^https?:\/\/(www\.)?medium\.com/i,
      /^https?:\/\/[a-zA-Z0-9-]+\.medium\.com/i,
    ],
  },
  {
    platform: "substack",
    patterns: [
      /^https?:\/\/(www\.)?substack\.com/i,
      /^https?:\/\/[a-zA-Z0-9-]+\.substack\.com/i,
    ],
  },
  {
    platform: "github",
    patterns: [
      /^https?:\/\/(www\.)?github\.com/i,
      /^https?:\/\/gist\.github\.com/i,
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
