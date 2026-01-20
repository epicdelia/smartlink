import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import {
  detectPlatform,
  isValidUrl,
  generateDeepLinks,
  generateShortCode,
} from "@/lib/links";
import {
  checkRateLimit,
  getRateLimitHeaders,
  validateUrlSecurity,
  getCorsHeaders,
  handleCorsPreflightRequest,
} from "@/lib/security";
import type { Link, LinkInsert } from "@/types/database";

interface GetLinksResponse {
  links: Link[];
  totalClicks: number;
  activeCount: number;
}

// Handle CORS preflight requests
export async function OPTIONS(request: NextRequest): Promise<NextResponse> {
  const origin = request.headers.get("origin");
  return handleCorsPreflightRequest(origin);
}

export async function GET(
  request: NextRequest
): Promise<NextResponse<GetLinksResponse | { error: string }>> {
  const origin = request.headers.get("origin");
  const corsHeaders = getCorsHeaders(origin);

  try {
    const supabase = await createClient();

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401, headers: corsHeaders }
      );
    }

    const { data: links, error } = await supabase
      .from("links")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });

    if (error) {
      throw error;
    }

    const totalClicks = links?.reduce((sum, link) => sum + link.click_count, 0) || 0;
    const activeCount = links?.filter((link) => link.is_active).length || 0;

    return NextResponse.json({
      links: links || [],
      totalClicks,
      activeCount,
    }, { headers: corsHeaders });
  } catch (error) {
    console.error("Error fetching links:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500, headers: corsHeaders }
    );
  }
}

interface CreateLinkRequest {
  url: string;
  title?: string;
  customCode?: string;
  expiresAt?: string;
}

interface CreateLinkResponse {
  link: Link;
  deepLinks: ReturnType<typeof generateDeepLinks>;
  shortUrl: string;
}

interface ErrorResponse {
  error: string;
  code?: string;
}

const MAX_RETRIES = 3;

export async function POST(
  request: NextRequest
): Promise<NextResponse<CreateLinkResponse | ErrorResponse>> {
  const origin = request.headers.get("origin");
  const corsHeaders = getCorsHeaders(origin);

  try {
    const supabase = await createClient();

    // Check authentication
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json(
        { error: "Unauthorized", code: "UNAUTHORIZED" },
        { status: 401, headers: corsHeaders }
      );
    }

    // Apply rate limiting: 10 links per minute for free users
    const rateLimitResult = checkRateLimit("LINK_CREATION", user.id);
    const rateLimitHeaders = getRateLimitHeaders(rateLimitResult);

    if (!rateLimitResult.allowed) {
      return NextResponse.json(
        {
          error: "Rate limit exceeded. Please wait before creating more links.",
          code: "RATE_LIMIT_EXCEEDED",
        },
        {
          status: 429,
          headers: { ...corsHeaders, ...rateLimitHeaders },
        }
      );
    }

    // Parse and validate request body
    let body: CreateLinkRequest;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { error: "Invalid JSON body", code: "INVALID_BODY" },
        { status: 400, headers: { ...corsHeaders, ...rateLimitHeaders } }
      );
    }

    const { url, title, customCode, expiresAt } = body;

    // Validate URL
    if (!url || typeof url !== "string") {
      return NextResponse.json(
        { error: "URL is required", code: "MISSING_URL" },
        { status: 400, headers: { ...corsHeaders, ...rateLimitHeaders } }
      );
    }

    if (!isValidUrl(url)) {
      return NextResponse.json(
        { error: "Invalid URL format", code: "INVALID_URL" },
        { status: 400, headers: { ...corsHeaders, ...rateLimitHeaders } }
      );
    }

    // Security check: Validate URL for malicious content
    const securityResult = validateUrlSecurity(url);
    if (!securityResult.isValid || securityResult.isMalicious) {
      return NextResponse.json(
        {
          error: "URL rejected for security reasons",
          code: "MALICIOUS_URL",
        },
        { status: 400, headers: { ...corsHeaders, ...rateLimitHeaders } }
      );
    }

    // Use the sanitized URL
    const sanitizedUrl = securityResult.sanitizedUrl || url;

    // Validate custom code if provided
    if (customCode) {
      if (!/^[a-zA-Z0-9]+$/.test(customCode)) {
        return NextResponse.json(
          { error: "Custom code must be alphanumeric", code: "INVALID_CODE" },
          { status: 400, headers: { ...corsHeaders, ...rateLimitHeaders } }
        );
      }
      if (customCode.length < 3 || customCode.length > 32) {
        return NextResponse.json(
          { error: "Custom code must be 3-32 characters", code: "INVALID_CODE_LENGTH" },
          { status: 400, headers: { ...corsHeaders, ...rateLimitHeaders } }
        );
      }

      // Check if custom code is already taken
      const { data: existing } = await supabase
        .from("links")
        .select("id")
        .eq("short_code", customCode)
        .single();

      if (existing) {
        return NextResponse.json(
          { error: "This short code is already taken", code: "CODE_EXISTS" },
          { status: 409, headers: { ...corsHeaders, ...rateLimitHeaders } }
        );
      }
    }

    // Validate expires_at if provided
    if (expiresAt) {
      const expiryDate = new Date(expiresAt);
      if (isNaN(expiryDate.getTime())) {
        return NextResponse.json(
          { error: "Invalid expiration date", code: "INVALID_EXPIRY" },
          { status: 400, headers: { ...corsHeaders, ...rateLimitHeaders } }
        );
      }
      if (expiryDate <= new Date()) {
        return NextResponse.json(
          { error: "Expiration date must be in the future", code: "EXPIRY_IN_PAST" },
          { status: 400, headers: { ...corsHeaders, ...rateLimitHeaders } }
        );
      }
    }

    // Detect platform from sanitized URL
    const platform = detectPlatform(sanitizedUrl);

    // Generate short code with retry logic for collisions
    let shortCode = customCode || generateShortCode();
    let retries = 0;
    let link: Link | null = null;

    while (retries < MAX_RETRIES) {
      const linkData: LinkInsert = {
        user_id: user.id,
        short_code: shortCode,
        original_url: sanitizedUrl,
        platform,
        title: title || null,
        expires_at: expiresAt || null,
      };

      const { data, error } = await supabase
        .from("links")
        .insert(linkData)
        .select()
        .single();

      if (error) {
        // Check for unique constraint violation on short_code
        if (error.code === "23505" && !customCode) {
          // Generate a new code and retry
          shortCode = generateShortCode();
          retries++;
          continue;
        }
        throw error;
      }

      link = data;
      break;
    }

    if (!link) {
      return NextResponse.json(
        { error: "Failed to generate unique short code", code: "CODE_GENERATION_FAILED" },
        { status: 500, headers: { ...corsHeaders, ...rateLimitHeaders } }
      );
    }

    // Generate deep links for the sanitized URL
    const deepLinks = generateDeepLinks(sanitizedUrl, platform);

    // Build the short URL
    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000";
    const shortUrl = `${baseUrl}/${link.short_code}`;

    return NextResponse.json(
      {
        link,
        deepLinks,
        shortUrl,
      },
      { status: 201, headers: { ...corsHeaders, ...rateLimitHeaders } }
    );
  } catch (error) {
    console.error("Error creating link:", error);
    return NextResponse.json(
      { error: "Internal server error", code: "INTERNAL_ERROR" },
      { status: 500, headers: corsHeaders }
    );
  }
}
