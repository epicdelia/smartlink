import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import type { BioLink, BioLinkInsert } from "@/types/database";

interface GetBioLinksResponse {
  links: BioLink[];
}

interface ErrorResponse {
  error: string;
  code?: string;
}

export async function GET(): Promise<NextResponse<GetBioLinksResponse | ErrorResponse>> {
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
      return NextResponse.json({ links: [] });
    }

    const { data: links, error } = await supabase
      .from("bio_links")
      .select("*")
      .eq("bio_page_id", bioPage.id)
      .order("position", { ascending: true });

    if (error) {
      throw error;
    }

    return NextResponse.json({ links: links || [] });
  } catch (error) {
    console.error("Error fetching bio links:", error);
    return NextResponse.json(
      { error: "Internal server error", code: "INTERNAL_ERROR" },
      { status: 500 }
    );
  }
}

interface CreateBioLinkRequest {
  title: string;
  url: string;
  icon?: string;
}

interface CreateBioLinkResponse {
  link: BioLink;
}

export async function POST(
  request: Request
): Promise<NextResponse<CreateBioLinkResponse | ErrorResponse>> {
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

    let body: CreateBioLinkRequest;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { error: "Invalid JSON body", code: "INVALID_BODY" },
        { status: 400 }
      );
    }

    const { title, url, icon } = body;

    if (!title || typeof title !== "string" || title.trim().length === 0) {
      return NextResponse.json(
        { error: "Title is required", code: "MISSING_TITLE" },
        { status: 400 }
      );
    }

    if (!url || typeof url !== "string") {
      return NextResponse.json(
        { error: "URL is required", code: "MISSING_URL" },
        { status: 400 }
      );
    }

    // Basic URL validation
    try {
      new URL(url);
    } catch {
      return NextResponse.json(
        { error: "Invalid URL format", code: "INVALID_URL" },
        { status: 400 }
      );
    }

    // Get the highest position to add new link at the end
    const { data: existingLinks } = await supabase
      .from("bio_links")
      .select("position")
      .eq("bio_page_id", bioPage.id)
      .order("position", { ascending: false })
      .limit(1);

    const nextPosition = existingLinks && existingLinks.length > 0
      ? existingLinks[0].position + 1
      : 0;

    const linkData: BioLinkInsert = {
      bio_page_id: bioPage.id,
      title: title.trim(),
      url,
      icon: icon || null,
      position: nextPosition,
    };

    const { data: link, error } = await supabase
      .from("bio_links")
      .insert(linkData)
      .select()
      .single();

    if (error) {
      throw error;
    }

    return NextResponse.json({ link }, { status: 201 });
  } catch (error) {
    console.error("Error creating bio link:", error);
    return NextResponse.json(
      { error: "Internal server error", code: "INTERNAL_ERROR" },
      { status: 500 }
    );
  }
}

interface ReorderLinksRequest {
  linkIds: string[];
}

interface ReorderLinksResponse {
  success: boolean;
}

export async function PUT(
  request: Request
): Promise<NextResponse<ReorderLinksResponse | ErrorResponse>> {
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

    let body: ReorderLinksRequest;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { error: "Invalid JSON body", code: "INVALID_BODY" },
        { status: 400 }
      );
    }

    const { linkIds } = body;

    if (!Array.isArray(linkIds)) {
      return NextResponse.json(
        { error: "linkIds must be an array", code: "INVALID_LINK_IDS" },
        { status: 400 }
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
        { error: "Bio page not found", code: "BIO_PAGE_NOT_FOUND" },
        { status: 404 }
      );
    }

    // Update positions for each link
    for (let i = 0; i < linkIds.length; i++) {
      const { error } = await supabase
        .from("bio_links")
        .update({ position: i })
        .eq("id", linkIds[i])
        .eq("bio_page_id", bioPage.id);

      if (error) {
        throw error;
      }
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error reordering bio links:", error);
    return NextResponse.json(
      { error: "Internal server error", code: "INTERNAL_ERROR" },
      { status: 500 }
    );
  }
}
