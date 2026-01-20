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
  instagram: {
    ios: {
      scheme: "instagram://",
      appStoreId: "389801252",
      universalLinkPrefix: "https://www.instagram.com",
    },
    android: {
      package: "com.instagram.android",
      scheme: "instagram://",
    },
  },
  tiktok: {
    ios: {
      scheme: "snssdk1233://",
      appStoreId: "835599320",
      universalLinkPrefix: "https://www.tiktok.com",
    },
    android: {
      package: "com.zhiliaoapp.musically",
      scheme: "snssdk1233://",
    },
  },
  twitter: {
    ios: {
      scheme: "twitter://",
      appStoreId: "333903271",
      universalLinkPrefix: "https://twitter.com",
    },
    android: {
      package: "com.twitter.android",
      scheme: "twitter://",
    },
  },
  linkedin: {
    ios: {
      scheme: "linkedin://",
      appStoreId: "288429040",
      universalLinkPrefix: "https://www.linkedin.com",
    },
    android: {
      package: "com.linkedin.android",
      scheme: "linkedin://",
    },
  },
  facebook: {
    ios: {
      scheme: "fb://",
      appStoreId: "284882215",
      universalLinkPrefix: "https://www.facebook.com",
    },
    android: {
      package: "com.facebook.katana",
      scheme: "fb://",
    },
  },
  telegram: {
    ios: {
      scheme: "tg://",
      appStoreId: "686449807",
      universalLinkPrefix: "https://t.me",
    },
    android: {
      package: "org.telegram.messenger",
      scheme: "tg://",
    },
  },
  discord: {
    ios: {
      scheme: "discord://",
      appStoreId: "985746746",
      universalLinkPrefix: "https://discord.com",
    },
    android: {
      package: "com.discord",
      scheme: "discord://",
    },
  },
  whatsapp: {
    ios: {
      scheme: "whatsapp://",
      appStoreId: "310633997",
      universalLinkPrefix: "https://wa.me",
    },
    android: {
      package: "com.whatsapp",
      scheme: "whatsapp://",
    },
  },
  amazon: {
    ios: {
      scheme: "com.amazon.mobile.shopping://",
      appStoreId: "297606951",
      universalLinkPrefix: "https://www.amazon.com",
    },
    android: {
      package: "com.amazon.mShop.android.shopping",
      scheme: "com.amazon.mobile.shopping://",
    },
  },
  netflix: {
    ios: {
      scheme: "nflx://",
      appStoreId: "363590051",
      universalLinkPrefix: "https://www.netflix.com",
    },
    android: {
      package: "com.netflix.mediaclient",
      scheme: "nflx://",
    },
  },
  twitch: {
    ios: {
      scheme: "twitch://",
      appStoreId: "460177396",
      universalLinkPrefix: "https://www.twitch.tv",
    },
    android: {
      package: "tv.twitch.android.app",
      scheme: "twitch://",
    },
  },
  pinterest: {
    ios: {
      scheme: "pinterest://",
      appStoreId: "429047995",
      universalLinkPrefix: "https://www.pinterest.com",
    },
    android: {
      package: "com.pinterest",
      scheme: "pinterest://",
    },
  },
  snapchat: {
    ios: {
      scheme: "snapchat://",
      appStoreId: "447188370",
      universalLinkPrefix: "https://www.snapchat.com",
    },
    android: {
      package: "com.snapchat.android",
      scheme: "snapchat://",
    },
  },
  reddit: {
    ios: {
      scheme: "reddit://",
      appStoreId: "1064216828",
      universalLinkPrefix: "https://www.reddit.com",
    },
    android: {
      package: "com.reddit.frontpage",
      scheme: "reddit://",
    },
  },
  medium: {
    ios: {
      scheme: "medium://",
      appStoreId: "828256236",
      universalLinkPrefix: "https://medium.com",
    },
    android: {
      package: "com.medium.reader",
      scheme: "medium://",
    },
  },
  substack: {
    ios: {
      scheme: "substack://",
      appStoreId: "1234617892",
      universalLinkPrefix: "https://substack.com",
    },
    android: {
      package: "com.substack.app",
      scheme: "substack://",
    },
  },
  github: {
    ios: {
      scheme: "github://",
      appStoreId: "1477376905",
      universalLinkPrefix: "https://github.com",
    },
    android: {
      package: "com.github.android",
      scheme: "github://",
    },
  },
};

interface ExtractedContent {
  type: "video" | "playlist" | "channel" | "track" | "album" | "artist" | "user" | "post" | "profile" | "reel" | "story" | "tweet" | "thread" | "subreddit" | "repo" | "gist" | "article" | "stream" | "pin" | "title" | "invite" | "chat" | "product" | "unknown";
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

      case "instagram": {
        // instagram.com/p/POST_ID - post
        // instagram.com/reel/REEL_ID - reel
        // instagram.com/stories/USER/STORY_ID - story
        // instagram.com/USERNAME - profile
        const postMatch = parsed.pathname.match(/^\/p\/([A-Za-z0-9_-]+)/);
        if (postMatch) {
          return { type: "post", id: postMatch[1] };
        }
        const reelMatch = parsed.pathname.match(/^\/reel\/([A-Za-z0-9_-]+)/);
        if (reelMatch) {
          return { type: "reel", id: reelMatch[1] };
        }
        const storyMatch = parsed.pathname.match(/^\/stories\/([^/]+)\/(\d+)/);
        if (storyMatch) {
          return { type: "story", id: storyMatch[2], extra: { user: storyMatch[1] } };
        }
        const userMatch = parsed.pathname.match(/^\/([A-Za-z0-9_.]+)\/?$/);
        if (userMatch && !["p", "reel", "stories", "explore", "direct", "accounts"].includes(userMatch[1])) {
          return { type: "profile", id: userMatch[1] };
        }
        break;
      }

      case "tiktok": {
        // tiktok.com/@USER/video/VIDEO_ID
        // tiktok.com/@USER - profile
        // vm.tiktok.com/SHORT_ID
        const videoMatch = parsed.pathname.match(/^\/@([^/]+)\/video\/(\d+)/);
        if (videoMatch) {
          return { type: "video", id: videoMatch[2], extra: { user: videoMatch[1] } };
        }
        const tiktokUserMatch = parsed.pathname.match(/^\/@([^/]+)\/?$/);
        if (tiktokUserMatch) {
          return { type: "profile", id: tiktokUserMatch[1] };
        }
        const shortMatch = parsed.pathname.match(/^\/([A-Za-z0-9]+)\/?$/);
        if (shortMatch && (parsed.hostname.includes("vm.tiktok") || parsed.hostname.includes("vt.tiktok"))) {
          return { type: "video", id: shortMatch[1] };
        }
        break;
      }

      case "twitter": {
        // twitter.com/USER/status/TWEET_ID
        // x.com/USER/status/TWEET_ID
        // twitter.com/USER - profile
        const tweetMatch = parsed.pathname.match(/^\/([^/]+)\/status\/(\d+)/);
        if (tweetMatch) {
          return { type: "tweet", id: tweetMatch[2], extra: { user: tweetMatch[1] } };
        }
        const twitterUserMatch = parsed.pathname.match(/^\/([A-Za-z0-9_]+)\/?$/);
        if (twitterUserMatch && !["home", "explore", "notifications", "messages", "settings", "i"].includes(twitterUserMatch[1])) {
          return { type: "profile", id: twitterUserMatch[1] };
        }
        break;
      }

      case "linkedin": {
        // linkedin.com/in/USER - profile
        // linkedin.com/company/COMPANY - company page
        // linkedin.com/posts/USER_POST_ID - post
        const profileMatch = parsed.pathname.match(/^\/in\/([^/]+)/);
        if (profileMatch) {
          return { type: "profile", id: profileMatch[1] };
        }
        const companyMatch = parsed.pathname.match(/^\/company\/([^/]+)/);
        if (companyMatch) {
          return { type: "channel", id: companyMatch[1] };
        }
        const linkedinPostMatch = parsed.pathname.match(/^\/posts\/([^/]+)/);
        if (linkedinPostMatch) {
          return { type: "post", id: linkedinPostMatch[1] };
        }
        break;
      }

      case "facebook": {
        // facebook.com/USER - profile/page
        // facebook.com/USER/posts/POST_ID
        // facebook.com/watch?v=VIDEO_ID
        // fb.watch/VIDEO_ID
        const fbVideoMatch = parsed.searchParams.get("v");
        if (fbVideoMatch) {
          return { type: "video", id: fbVideoMatch };
        }
        const fbPostMatch = parsed.pathname.match(/^\/([^/]+)\/posts\/([^/]+)/);
        if (fbPostMatch) {
          return { type: "post", id: fbPostMatch[2], extra: { user: fbPostMatch[1] } };
        }
        const fbUserMatch = parsed.pathname.match(/^\/([A-Za-z0-9.]+)\/?$/);
        if (fbUserMatch && !["watch", "marketplace", "groups", "gaming", "events"].includes(fbUserMatch[1])) {
          return { type: "profile", id: fbUserMatch[1] };
        }
        break;
      }

      case "telegram": {
        // t.me/USERNAME - channel/user
        // t.me/USERNAME/POST_ID - post
        // t.me/joinchat/INVITE_HASH
        const joinMatch = parsed.pathname.match(/^\/joinchat\/([A-Za-z0-9_-]+)/);
        if (joinMatch) {
          return { type: "invite", id: joinMatch[1] };
        }
        const tgPostMatch = parsed.pathname.match(/^\/([A-Za-z0-9_]+)\/(\d+)/);
        if (tgPostMatch) {
          return { type: "post", id: tgPostMatch[2], extra: { channel: tgPostMatch[1] } };
        }
        const tgChannelMatch = parsed.pathname.match(/^\/([A-Za-z0-9_]+)\/?$/);
        if (tgChannelMatch) {
          return { type: "channel", id: tgChannelMatch[1] };
        }
        break;
      }

      case "discord": {
        // discord.com/invite/INVITE_CODE
        // discord.gg/INVITE_CODE
        // discord.com/channels/SERVER_ID/CHANNEL_ID
        const inviteMatch = parsed.pathname.match(/^\/invite\/([A-Za-z0-9]+)/);
        if (inviteMatch) {
          return { type: "invite", id: inviteMatch[1] };
        }
        if (parsed.hostname === "discord.gg") {
          const ggMatch = parsed.pathname.match(/^\/([A-Za-z0-9]+)/);
          if (ggMatch) {
            return { type: "invite", id: ggMatch[1] };
          }
        }
        const channelsMatch = parsed.pathname.match(/^\/channels\/(\d+)\/(\d+)/);
        if (channelsMatch) {
          return { type: "channel", id: channelsMatch[2], extra: { server: channelsMatch[1] } };
        }
        break;
      }

      case "whatsapp": {
        // wa.me/PHONE_NUMBER
        // chat.whatsapp.com/INVITE_CODE
        const phoneMatch = parsed.pathname.match(/^\/(\d+)/);
        if (phoneMatch) {
          return { type: "chat", id: phoneMatch[1] };
        }
        if (parsed.hostname === "chat.whatsapp.com") {
          const waInviteMatch = parsed.pathname.match(/^\/([A-Za-z0-9]+)/);
          if (waInviteMatch) {
            return { type: "invite", id: waInviteMatch[1] };
          }
        }
        break;
      }

      case "amazon": {
        // amazon.com/dp/PRODUCT_ID
        // amazon.com/gp/product/PRODUCT_ID
        // amzn.to/SHORT_ID
        const dpMatch = parsed.pathname.match(/\/dp\/([A-Z0-9]+)/i);
        if (dpMatch) {
          return { type: "product", id: dpMatch[1] };
        }
        const gpMatch = parsed.pathname.match(/\/gp\/product\/([A-Z0-9]+)/i);
        if (gpMatch) {
          return { type: "product", id: gpMatch[1] };
        }
        const amznMatch = parsed.pathname.match(/^\/([A-Za-z0-9]+)/);
        if (amznMatch && parsed.hostname.includes("amzn")) {
          return { type: "product", id: amznMatch[1] };
        }
        break;
      }

      case "netflix": {
        // netflix.com/title/TITLE_ID
        // netflix.com/watch/VIDEO_ID
        const titleMatch = parsed.pathname.match(/^\/title\/(\d+)/);
        if (titleMatch) {
          return { type: "title", id: titleMatch[1] };
        }
        const watchMatch = parsed.pathname.match(/^\/watch\/(\d+)/);
        if (watchMatch) {
          return { type: "video", id: watchMatch[1] };
        }
        break;
      }

      case "twitch": {
        // twitch.tv/CHANNEL - stream
        // twitch.tv/videos/VIDEO_ID
        // clips.twitch.tv/CLIP_ID
        const twitchVideoMatch = parsed.pathname.match(/^\/videos\/(\d+)/);
        if (twitchVideoMatch) {
          return { type: "video", id: twitchVideoMatch[1] };
        }
        if (parsed.hostname === "clips.twitch.tv") {
          const clipMatch = parsed.pathname.match(/^\/([A-Za-z0-9_-]+)/);
          if (clipMatch) {
            return { type: "video", id: clipMatch[1] };
          }
        }
        const twitchChannelMatch = parsed.pathname.match(/^\/([A-Za-z0-9_]+)\/?$/);
        if (twitchChannelMatch && !["directory", "downloads", "jobs", "turbo", "settings"].includes(twitchChannelMatch[1])) {
          return { type: "stream", id: twitchChannelMatch[1] };
        }
        break;
      }

      case "pinterest": {
        // pinterest.com/pin/PIN_ID
        // pinterest.com/USER - profile
        // pinterest.com/USER/BOARD - board
        const pinMatch = parsed.pathname.match(/^\/pin\/(\d+)/);
        if (pinMatch) {
          return { type: "pin", id: pinMatch[1] };
        }
        const boardMatch = parsed.pathname.match(/^\/([^/]+)\/([^/]+)\/?$/);
        if (boardMatch && !["pin", "search", "categories", "ideas"].includes(boardMatch[1])) {
          return { type: "playlist", id: `${boardMatch[1]}/${boardMatch[2]}` };
        }
        const pinterestUserMatch = parsed.pathname.match(/^\/([^/]+)\/?$/);
        if (pinterestUserMatch && !["pin", "search", "categories", "ideas", "settings"].includes(pinterestUserMatch[1])) {
          return { type: "profile", id: pinterestUserMatch[1] };
        }
        break;
      }

      case "snapchat": {
        // snapchat.com/add/USERNAME
        // story.snapchat.com/s/STORY_ID
        const addMatch = parsed.pathname.match(/^\/add\/([A-Za-z0-9._-]+)/);
        if (addMatch) {
          return { type: "profile", id: addMatch[1] };
        }
        const snapStoryMatch = parsed.pathname.match(/^\/s\/([^/]+)/);
        if (snapStoryMatch) {
          return { type: "story", id: snapStoryMatch[1] };
        }
        break;
      }

      case "reddit": {
        // reddit.com/r/SUBREDDIT
        // reddit.com/r/SUBREDDIT/comments/POST_ID/TITLE
        // reddit.com/user/USERNAME
        const redditPostMatch = parsed.pathname.match(/^\/r\/([^/]+)\/comments\/([^/]+)/);
        if (redditPostMatch) {
          return { type: "post", id: redditPostMatch[2], extra: { subreddit: redditPostMatch[1] } };
        }
        const subredditMatch = parsed.pathname.match(/^\/r\/([^/]+)\/?$/);
        if (subredditMatch) {
          return { type: "subreddit", id: subredditMatch[1] };
        }
        const redditUserMatch = parsed.pathname.match(/^\/user\/([^/]+)/);
        if (redditUserMatch) {
          return { type: "profile", id: redditUserMatch[1] };
        }
        break;
      }

      case "medium": {
        // medium.com/@USER/ARTICLE_SLUG
        // USER.medium.com/ARTICLE_SLUG
        // medium.com/@USER - profile
        const mediumArticleMatch = parsed.pathname.match(/^\/@([^/]+)\/([^/]+)/);
        if (mediumArticleMatch) {
          return { type: "article", id: mediumArticleMatch[2], extra: { author: mediumArticleMatch[1] } };
        }
        const mediumUserMatch = parsed.pathname.match(/^\/@([^/]+)\/?$/);
        if (mediumUserMatch) {
          return { type: "profile", id: mediumUserMatch[1] };
        }
        // Subdomain articles
        if (parsed.hostname !== "medium.com" && parsed.hostname.endsWith(".medium.com")) {
          const subdomainArticle = parsed.pathname.match(/^\/([^/]+)/);
          if (subdomainArticle && subdomainArticle[1] !== "") {
            return { type: "article", id: subdomainArticle[1] };
          }
        }
        break;
      }

      case "substack": {
        // USER.substack.com/p/ARTICLE_SLUG
        // substack.com/@USER
        const substackArticleMatch = parsed.pathname.match(/^\/p\/([^/]+)/);
        if (substackArticleMatch) {
          const author = parsed.hostname.replace(".substack.com", "");
          return { type: "article", id: substackArticleMatch[1], extra: { author } };
        }
        const substackUserMatch = parsed.pathname.match(/^\/@([^/]+)/);
        if (substackUserMatch) {
          return { type: "profile", id: substackUserMatch[1] };
        }
        break;
      }

      case "github": {
        // github.com/USER/REPO
        // github.com/USER
        // gist.github.com/USER/GIST_ID
        if (parsed.hostname === "gist.github.com") {
          const gistMatch = parsed.pathname.match(/^\/([^/]+)\/([a-f0-9]+)/);
          if (gistMatch) {
            return { type: "gist", id: gistMatch[2], extra: { user: gistMatch[1] } };
          }
        }
        const repoMatch = parsed.pathname.match(/^\/([^/]+)\/([^/]+)/);
        if (repoMatch && !["settings", "notifications", "pulls", "issues", "marketplace", "explore", "topics", "trending", "collections", "sponsors", "features", "enterprise", "pricing", "login", "join"].includes(repoMatch[1])) {
          return { type: "repo", id: `${repoMatch[1]}/${repoMatch[2]}` };
        }
        const githubUserMatch = parsed.pathname.match(/^\/([^/]+)\/?$/);
        if (githubUserMatch && !["settings", "notifications", "pulls", "issues", "marketplace", "explore", "topics", "trending", "collections", "sponsors", "features", "enterprise", "pricing", "login", "join"].includes(githubUserMatch[1])) {
          return { type: "profile", id: githubUserMatch[1] };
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
