import type { DeviceType } from "@/types/database";

export interface DeviceInfo {
  deviceType: DeviceType;
  os: string | null;
  browser: string | null;
  isIOS: boolean;
  isAndroid: boolean;
}

/**
 * Parses user agent string to detect device type, OS, and browser
 * Optimized for fast execution - uses simple string matching
 */
export function parseUserAgent(userAgent: string | null): DeviceInfo {
  if (!userAgent) {
    return {
      deviceType: "desktop",
      os: null,
      browser: null,
      isIOS: false,
      isAndroid: false,
    };
  }

  const ua = userAgent.toLowerCase();

  // Detect OS
  let os: string | null = null;
  let isIOS = false;
  let isAndroid = false;

  if (ua.includes("iphone") || ua.includes("ipad") || ua.includes("ipod")) {
    os = "iOS";
    isIOS = true;
  } else if (ua.includes("android")) {
    os = "Android";
    isAndroid = true;
  } else if (ua.includes("windows")) {
    os = "Windows";
  } else if (ua.includes("mac os") || ua.includes("macintosh")) {
    os = "macOS";
  } else if (ua.includes("linux")) {
    os = "Linux";
  } else if (ua.includes("cros")) {
    os = "Chrome OS";
  }

  // Detect device type
  let deviceType: DeviceType = "desktop";

  if (ua.includes("mobile") || ua.includes("iphone") || ua.includes("ipod")) {
    deviceType = "mobile";
  } else if (ua.includes("tablet") || ua.includes("ipad")) {
    deviceType = "tablet";
  } else if (isAndroid && !ua.includes("mobile")) {
    // Android without "mobile" is typically a tablet
    deviceType = "tablet";
  } else if (isAndroid) {
    deviceType = "mobile";
  }

  // Detect browser
  let browser: string | null = null;

  if (ua.includes("edg/") || ua.includes("edge/")) {
    browser = "Edge";
  } else if (ua.includes("opr/") || ua.includes("opera")) {
    browser = "Opera";
  } else if (ua.includes("chrome") && !ua.includes("chromium")) {
    browser = "Chrome";
  } else if (ua.includes("safari") && !ua.includes("chrome")) {
    browser = "Safari";
  } else if (ua.includes("firefox")) {
    browser = "Firefox";
  } else if (ua.includes("msie") || ua.includes("trident")) {
    browser = "Internet Explorer";
  }

  return {
    deviceType,
    os,
    browser,
    isIOS,
    isAndroid,
  };
}

/**
 * Quick check if user agent represents a mobile device
 * Optimized for redirect decision making
 */
export function isMobileDevice(userAgent: string | null): boolean {
  if (!userAgent) return false;
  const ua = userAgent.toLowerCase();
  return (
    ua.includes("mobile") ||
    ua.includes("iphone") ||
    ua.includes("ipod") ||
    ua.includes("android")
  );
}

/**
 * Quick check if user agent represents an iOS device
 */
export function isIOSDevice(userAgent: string | null): boolean {
  if (!userAgent) return false;
  const ua = userAgent.toLowerCase();
  return ua.includes("iphone") || ua.includes("ipad") || ua.includes("ipod");
}

/**
 * Quick check if user agent represents an Android device
 */
export function isAndroidDevice(userAgent: string | null): boolean {
  if (!userAgent) return false;
  return userAgent.toLowerCase().includes("android");
}
