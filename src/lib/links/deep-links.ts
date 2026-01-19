import type { Platform } from "@/types/database";

interface DeepLinkConfig {
  ios: {
    scheme: string;
    appStoreId: string;
    universalLinkPrefix?: string;
  };
  android: {
    package: string;
    scheme: string;
  };
}

const DEEP_LINK_CONFIGS: Record<Exclude<Platform, "unknown">, DeepLinkConfig> = {
  youtube: {
    ios: {
      scheme: "youtube://",
      appStoreId: "544007664",
      universalLinkPrefix: "https://www.youtube.com",
    },
    android: {
      package: "com.google.android.youtube",
      scheme: "youtube://",
    },
  },
  spotify: {
    ios: {
      scheme: "spotify://",
      appStoreId: "324684580",
      universalLinkPrefix: "https://open.spotify.com",
    },
    android: {
      package: "com.spotify.music",
      scheme: "spotify://",
    },
  },
  apple_music: {
    ios: {
      scheme: "music://",
      appStoreId: "1108187390",
      universalLinkPrefix: "https://music.apple.com",
    },
    android: {
      package: "com.apple.android.music",
      scheme: "music://",
    },
  },
  soundcloud: {
    ios: {
      scheme: "soundcloud://",
      appStoreId: "336353151",
      universalLinkPrefix: "https://soundcloud.com",
    },
    android: {
      package: "com.soundcloud.android",
      scheme: "soundcloud://",
    },
  },
  tidal: {
    ios: {
      scheme: "tidal://",
      appStoreId: "913943275",
      universalLinkPrefix: "https://tidal.com",
    },
    android: {
      package: "com.aspiro.tidal",
      scheme: "tidal://",
    },
  },
  amazon_music: {
    ios: {
      scheme: "amznmp3://",
      appStoreId: "510855668",
      universalLinkPrefix: "https://music.amazon.com",
    },
    android: {
      package: "com.amazon.mp3",
      scheme: "amznmp3://",
    },
  },
  deezer: {
    ios: {
      scheme: "deezer://",
      appStoreId: "292738169",
      universalLinkPrefix: "https://www.deezer.com",
    },
    android: {
      package: "deezer.android.app",
      scheme: "deezer://",
    },
  },
};

interface ExtractedContent {
  type: "video" | "playlist" | "channel" | "track" | "album" | "artist" | "user" | "unknown";
  id: string;
  extra?: Record<string, string>;
}

/**
 * Extracts content identifier from platform URLs
 */
function extractContent(url: string, platform: Platform): ExtractedContent | null {
  try {
    const parsed = new URL(url);

    switch (platform) {
      case "youtube": {
        // Video: youtube.com/watch?v=VIDEO_ID or youtu.be/VIDEO_ID
        const videoId = parsed.searchParams.get("v") ||
          (parsed.hostname === "youtu.be" ? parsed.pathname.slice(1) : null);
        if (videoId) {
          return { type: "video", id: videoId };
        }
        // Playlist: youtube.com/playlist?list=PLAYLIST_ID
        const playlistId = parsed.searchParams.get("list");
        if (playlistId && parsed.pathname === "/playlist") {
          return { type: "playlist", id: playlistId };
        }
        // Channel: youtube.com/channel/CHANNEL_ID or youtube.com/@handle
        const channelMatch = parsed.pathname.match(/^\/(?:channel\/|@)([^/]+)/);
        if (channelMatch) {
          return { type: "channel", id: channelMatch[1] };
        }
        break;
      }

      case "spotify": {
        // Track: open.spotify.com/track/TRACK_ID
        // Album: open.spotify.com/album/ALBUM_ID
        // Artist: open.spotify.com/artist/ARTIST_ID
        // Playlist: open.spotify.com/playlist/PLAYLIST_ID
        const spotifyMatch = parsed.pathname.match(/^\/(track|album|artist|playlist)\/([a-zA-Z0-9]+)/);
        if (spotifyMatch) {
          const typeMap: Record<string, ExtractedContent["type"]> = {
            track: "track",
            album: "album",
            artist: "artist",
            playlist: "playlist",
          };
          return { type: typeMap[spotifyMatch[1]] || "unknown", id: spotifyMatch[2] };
        }
        break;
      }

      case "apple_music": {
        // music.apple.com/REGION/album/ALBUM_NAME/ALBUM_ID
        // music.apple.com/REGION/playlist/PLAYLIST_NAME/PLAYLIST_ID
        const appleMatch = parsed.pathname.match(/^\/\w+\/(album|playlist|artist)\/[^/]+\/(\d+)/);
        if (appleMatch) {
          const typeMap: Record<string, ExtractedContent["type"]> = {
            album: "album",
            playlist: "playlist",
            artist: "artist",
          };
          return { type: typeMap[appleMatch[1]] || "unknown", id: appleMatch[2] };
        }
        // Song within album: ?i=SONG_ID
        const songId = parsed.searchParams.get("i");
        if (songId) {
          return { type: "track", id: songId };
        }
        break;
      }

      case "soundcloud": {
        // soundcloud.com/USER/TRACK
        const scMatch = parsed.pathname.match(/^\/([^/]+)(?:\/([^/]+))?/);
        if (scMatch) {
          if (scMatch[2] && scMatch[2] !== "sets") {
            return { type: "track", id: `${scMatch[1]}/${scMatch[2]}` };
          }
          if (scMatch[2] === "sets") {
            return { type: "playlist", id: parsed.pathname.slice(1) };
          }
          return { type: "user", id: scMatch[1] };
        }
        break;
      }

      case "tidal": {
        // tidal.com/browse/track/TRACK_ID
        // tidal.com/browse/album/ALBUM_ID
        const tidalMatch = parsed.pathname.match(/^\/(?:browse\/)?(track|album|artist|playlist)\/(\d+)/);
        if (tidalMatch) {
          return { type: tidalMatch[1] as ExtractedContent["type"], id: tidalMatch[2] };
        }
        break;
      }

      case "amazon_music": {
        // music.amazon.com/albums/ALBUM_ID
        // music.amazon.com/tracks/TRACK_ID
        const amazonMatch = parsed.pathname.match(/^\/(albums|tracks|artists|playlists)\/([A-Z0-9]+)/i);
        if (amazonMatch) {
          const typeMap: Record<string, ExtractedContent["type"]> = {
            albums: "album",
            tracks: "track",
            artists: "artist",
            playlists: "playlist",
          };
          return { type: typeMap[amazonMatch[1].toLowerCase()] || "unknown", id: amazonMatch[2] };
        }
        break;
      }

      case "deezer": {
        // deezer.com/track/TRACK_ID
        // deezer.com/album/ALBUM_ID
        const deezerMatch = parsed.pathname.match(/^\/(track|album|artist|playlist)\/(\d+)/);
        if (deezerMatch) {
          return { type: deezerMatch[1] as ExtractedContent["type"], id: deezerMatch[2] };
        }
        break;
      }
    }
  } catch {
    // Invalid URL
  }

  return null;
}

export interface DeepLinks {
  ios: {
    universalLink: string;
    fallbackUrl: string;
  };
  android: {
    intentUrl: string;
    fallbackUrl: string;
  };
  web: string;
}

/**
 * Generates deep links for iOS and Android platforms
 * @param originalUrl - The original web URL
 * @param platform - The detected platform
 * @returns Deep link configurations for iOS and Android with fallbacks
 */
export function generateDeepLinks(originalUrl: string, platform: Platform): DeepLinks {
  const fallback: DeepLinks = {
    ios: {
      universalLink: originalUrl,
      fallbackUrl: originalUrl,
    },
    android: {
      intentUrl: originalUrl,
      fallbackUrl: originalUrl,
    },
    web: originalUrl,
  };

  if (platform === "unknown") {
    return fallback;
  }

  const config = DEEP_LINK_CONFIGS[platform];
  const content = extractContent(originalUrl, platform);

  if (!content) {
    return fallback;
  }

  // Generate iOS Universal Link
  // Universal links use the web URL format but open in app when available
  const iosUniversalLink = config.ios.universalLinkPrefix
    ? originalUrl.replace(/^https?:\/\/[^/]+/, config.ios.universalLinkPrefix)
    : originalUrl;

  // Generate Android Intent URL
  // Format: intent://PATH#Intent;scheme=SCHEME;package=PACKAGE;S.browser_fallback_url=URL;end
  const androidIntentUrl = buildAndroidIntent(originalUrl, config.android);

  return {
    ios: {
      universalLink: iosUniversalLink,
      fallbackUrl: originalUrl,
    },
    android: {
      intentUrl: androidIntentUrl,
      fallbackUrl: originalUrl,
    },
    web: originalUrl,
  };
}

/**
 * Builds an Android Intent URL for deep linking
 */
function buildAndroidIntent(
  originalUrl: string,
  config: DeepLinkConfig["android"]
): string {
  try {
    const parsed = new URL(originalUrl);
    const path = parsed.pathname + parsed.search;
    const encodedFallback = encodeURIComponent(originalUrl);

    return `intent://${parsed.host}${path}#Intent;scheme=https;package=${config.package};S.browser_fallback_url=${encodedFallback};end`;
  } catch {
    return originalUrl;
  }
}

/**
 * Gets the App Store URL for a platform
 */
export function getAppStoreUrl(platform: Platform): string | null {
  if (platform === "unknown") {
    return null;
  }
  const config = DEEP_LINK_CONFIGS[platform];
  return `https://apps.apple.com/app/id${config.ios.appStoreId}`;
}

/**
 * Gets the Play Store URL for a platform
 */
export function getPlayStoreUrl(platform: Platform): string | null {
  if (platform === "unknown") {
    return null;
  }
  const config = DEEP_LINK_CONFIGS[platform];
  return `https://play.google.com/store/apps/details?id=${config.android.package}`;
}
