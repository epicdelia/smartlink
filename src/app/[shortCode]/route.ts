import { NextRequest, NextResponse } from "next/server";
import { createClient, SupabaseClient } from "@supabase/supabase-js";
import { generateDeepLinks } from "@/lib/links/deep-links";
import { parseUserAgent, isIOSDevice, isAndroidDevice } from "@/lib/device-detection";
import { checkRateLimit, getRateLimitHeaders } from "@/lib/security";
import type { Database, Platform, ClickInsert } from "@/types/database";

// Lazy-loaded Supabase client for click tracking (bypasses RLS)
let supabaseInstance: SupabaseClient<Database> | null = null;

function getSupabase(): SupabaseClient<Database> {
  if (!supabaseInstance) {
    if (!process.env.NEXT_PUBLIC_SUPABASE_URL) {
      throw new Error("NEXT_PUBLIC_SUPABASE_URL is not set");
    }
    supabaseInstance = createClient<Database>(
      process.env.NEXT_PUBLIC_SUPABASE_URL,
      process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
    );
  }
  return supabaseInstance;
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ shortCode: string }> }
) {
  const startTime = Date.now();
  const { shortCode } = await params;

  // Get user agent and referrer from request headers
  const userAgent = request.headers.get("user-agent");
  const referrer = request.headers.get("referer");

  // Look up the link by short code
  // Only fetch active, non-expired links
  const { data: link, error } = await getSupabase()
    .from("links")
    .select("id, original_url, platform, is_active, expires_at")
    .eq("short_code", shortCode)
    .eq("is_active", true)
    .single();

  // Handle link not found or error
  if (error || !link) {
    return NextResponse.redirect(new URL("/", request.url), { status: 302 });
  }

  // Check if link has expired
  if (link.expires_at && new Date(link.expires_at) < new Date()) {
    return NextResponse.redirect(new URL("/", request.url), { status: 302 });
  }

  // Apply rate limiting: 1000 redirects per minute per link
  const rateLimitResult = checkRateLimit("REDIRECT", link.id);
  if (!rateLimitResult.allowed) {
    const rateLimitHeaders = getRateLimitHeaders(rateLimitResult);
    return new NextResponse(
      JSON.stringify({
        error: "Too many requests. Please try again later.",
        code: "RATE_LIMIT_EXCEEDED",
      }),
      {
        status: 429,
        headers: {
          "Content-Type": "application/json",
          ...rateLimitHeaders,
        },
      }
    );
  }

  // Parse device info for click tracking and routing
  const deviceInfo = parseUserAgent(userAgent);

  // Track click asynchronously (don't block redirect)
  // Using void to explicitly ignore the promise
  void trackClick(link.id, userAgent, referrer, deviceInfo);

  // Determine redirect URL based on device type
  const redirectUrl = getRedirectUrl(
    link.original_url,
    link.platform as Platform | null,
    userAgent
  );

  // Log performance (in development)
  if (process.env.NODE_ENV === "development") {
    console.log(`Redirect completed in ${Date.now() - startTime}ms`);
  }

  // Use 302 redirect for better caching behavior
  return NextResponse.redirect(redirectUrl, { status: 302 });
}

/**
 * Determines the appropriate redirect URL based on device type and platform
 */
function getRedirectUrl(
  originalUrl: string,
  platform: Platform | null,
  userAgent: string | null
): string {
  // For desktop or unknown platforms, use the original web URL
  if (!platform || platform === "unknown") {
    return originalUrl;
  }

  const deepLinks = generateDeepLinks(originalUrl, platform);

  // iOS devices - use universal link (opens in app if installed)
  if (isIOSDevice(userAgent)) {
    return deepLinks.ios.universalLink;
  }

  // Android devices - use intent URL (opens in app if installed, falls back to browser)
  if (isAndroidDevice(userAgent)) {
    return deepLinks.android.intentUrl;
  }

  // Desktop/unknown - use web URL
  return deepLinks.web;
}

/**
 * Tracks a click in the database asynchronously
 * Errors are logged but don't affect the redirect
 */
async function trackClick(
  linkId: string,
  userAgent: string | null,
  referrer: string | null,
  deviceInfo: ReturnType<typeof parseUserAgent>
): Promise<void> {
  try {
    const clickData: ClickInsert = {
      link_id: linkId,
      user_agent: userAgent,
      referrer: referrer,
      device_type: deviceInfo.deviceType,
      browser: deviceInfo.browser,
      os: deviceInfo.os,
    };

    const { error } = await getSupabase()
      .from("clicks")
      .insert(clickData);

    if (error) {
      console.error("Failed to track click:", error.message);
    }
  } catch (err) {
    console.error("Error tracking click:", err);
  }
}
