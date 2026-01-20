import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import type { BioLink, BioLinkUpdate } from "@/types/database";

interface ErrorResponse {
  error: string;
  code?: string;
}

interface UpdateBioLinkRequest {
  title?: string;
  url?: string;
  icon?: string;
  isActive?: boolean;
}

interface UpdateBioLinkResponse {
  link: BioLink;
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
): Promise<NextResponse<UpdateBioLinkResponse | ErrorResponse>> {
  try {
    const supabase = await createClient();
    const { id } = await params;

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
        { error: "Bio page not found", code: "BIO_PAGE_NOT_FOUND" },
        { status: 404 }
      );
    }

    let body: UpdateBioLinkRequest;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { error: "Invalid JSON body", code: "INVALID_BODY" },
        { status: 400 }
      );
    }

    const { title, url, icon, isActive } = body;

    // Validate URL if provided
    if (url !== undefined) {
      try {
        new URL(url);
      } catch {
        return NextResponse.json(
          { error: "Invalid URL format", code: "INVALID_URL" },
          { status: 400 }
        );
      }
    }

    const updateData: BioLinkUpdate = {};
    if (title !== undefined) updateData.title = title.trim();
    if (url !== undefined) updateData.url = url;
    if (icon !== undefined) updateData.icon = icon || null;
    if (isActive !== undefined) updateData.is_active = isActive;

    const { data: link, error } = await supabase
      .from("bio_links")
      .update(updateData)
      .eq("id", id)
      .eq("bio_page_id", bioPage.id)
      .select()
      .single();

    if (error) {
      if (error.code === "PGRST116") {
        return NextResponse.json(
          { error: "Link not found", code: "NOT_FOUND" },
          { status: 404 }
        );
      }
      throw error;
    }

    return NextResponse.json({ link });
  } catch (error) {
    console.error("Error updating bio link:", error);
    return NextResponse.json(
      { error: "Internal server error", code: "INTERNAL_ERROR" },
      { status: 500 }
    );
  }
}

interface DeleteBioLinkResponse {
  success: boolean;
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
): Promise<NextResponse<DeleteBioLinkResponse | ErrorResponse>> {
  try {
    const supabase = await createClient();
    const { id } = await params;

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
        { error: "Bio page not found", code: "BIO_PAGE_NOT_FOUND" },
        { status: 404 }
      );
    }

    const { error } = await supabase
      .from("bio_links")
      .delete()
      .eq("id", id)
      .eq("bio_page_id", bioPage.id);

    if (error) {
      throw error;
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error deleting bio link:", error);
    return NextResponse.json(
      { error: "Internal server error", code: "INTERNAL_ERROR" },
      { status: 500 }
    );
  }
}
