import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import type { BioSocialLink, BioSocialLinkInsert } from "@/types/database";

interface GetSocialLinksResponse {
  socialLinks: BioSocialLink[];
}

interface ErrorResponse {
  error: string;
  code?: string;
}

export async function GET(): Promise<NextResponse<GetSocialLinksResponse | ErrorResponse>> {
  try {
    const supabase = await createClient();

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json(
        { error: "Unauthorized", code: "UNAUTHORIZED" },
        { status: 401 }
      );
    }

    // First get the user's bio page
    const { data: bioPage, error: bioPageError } = await supabase
      .from("bio_pages")
      .select("id")
      .eq("user_id", user.id)
      .single();

    if (bioPageError || !bioPage) {
      return NextResponse.json({ socialLinks: [] });
    }

    const { data: socialLinks, error } = await supabase
      .from("bio_social_links")
      .select("*")
      .eq("bio_page_id", bioPage.id)
      .order("position", { ascending: true });

    if (error) {
      throw error;
    }

    return NextResponse.json({ socialLinks: socialLinks || [] });
  } catch (error) {
    console.error("Error fetching social links:", error);
    return NextResponse.json(
      { error: "Internal server error", code: "INTERNAL_ERROR" },
      { status: 500 }
    );
  }
}

interface CreateSocialLinkRequest {
  platform: string;
  url: string;
}

interface CreateSocialLinkResponse {
  socialLink: BioSocialLink;
}

const VALID_PLATFORMS = [
  "twitter",
  "instagram",
  "youtube",
  "tiktok",
  "linkedin",
  "facebook",
  "github",
  "twitch",
  "discord",
  "spotify",
  "snapchat",
  "pinterest",
  "telegram",
  "whatsapp",
  "email",
  "website",
];

export async function POST(
  request: Request
): Promise<NextResponse<CreateSocialLinkResponse | ErrorResponse>> {
  try {
    const supabase = await createClient();

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json(
        { error: "Unauthorized", code: "UNAUTHORIZED" },
        { status: 401 }
      );
    }

    // Get the user's bio page
    const { data: bioPage, error: bioPageError } = await supabase
      .from("bio_pages")
      .select("id")
      .eq("user_id", user.id)
      .single();

    if (bioPageError || !bioPage) {
      return NextResponse.json(
        { error: "Bio page not found. Please create a bio page first.", code: "BIO_PAGE_NOT_FOUND" },
        { status: 404 }
      );
    }

    let body: CreateSocialLinkRequest;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { error: "Invalid JSON body", code: "INVALID_BODY" },
        { status: 400 }
      );
    }

    const { platform, url } = body;

    if (!platform || typeof platform !== "string") {
      return NextResponse.json(
        { error: "Platform is required", code: "MISSING_PLATFORM" },
        { status: 400 }
      );
    }

    if (!VALID_PLATFORMS.includes(platform)) {
      return NextResponse.json(
        { error: "Invalid platform", code: "INVALID_PLATFORM" },
        { status: 400 }
      );
    }

    if (!url || typeof url !== "string") {
      return NextResponse.json(
        { error: "URL is required", code: "MISSING_URL" },
        { status: 400 }
      );
    }

    // Basic URL validation (allow mailto: for email)
    if (platform !== "email") {
      try {
        new URL(url);
      } catch {
        return NextResponse.json(
          { error: "Invalid URL format", code: "INVALID_URL" },
          { status: 400 }
        );
      }
    }

    // Check if platform already exists for this bio page
    const { data: existing } = await supabase
      .from("bio_social_links")
      .select("id")
      .eq("bio_page_id", bioPage.id)
      .eq("platform", platform)
      .single();

    if (existing) {
      return NextResponse.json(
        { error: "This social platform already exists on your bio page", code: "PLATFORM_EXISTS" },
        { status: 409 }
      );
    }

    // Get the highest position to add new link at the end
    const { data: existingLinks } = await supabase
      .from("bio_social_links")
      .select("position")
      .eq("bio_page_id", bioPage.id)
      .order("position", { ascending: false })
      .limit(1);

    const nextPosition = existingLinks && existingLinks.length > 0
      ? existingLinks[0].position + 1
      : 0;

    const socialLinkData: BioSocialLinkInsert = {
      bio_page_id: bioPage.id,
      platform,
      url,
      position: nextPosition,
    };

    const { data: socialLink, error } = await supabase
      .from("bio_social_links")
      .insert(socialLinkData)
      .select()
      .single();

    if (error) {
      throw error;
    }

    return NextResponse.json({ socialLink }, { status: 201 });
  } catch (error) {
    console.error("Error creating social link:", error);
    return NextResponse.json(
      { error: "Internal server error", code: "INTERNAL_ERROR" },
      { status: 500 }
    );
  }
}
