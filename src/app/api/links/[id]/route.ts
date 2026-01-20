import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { detectPlatform, isValidUrl } from "@/lib/links";
import type { Link, LinkUpdate } from "@/types/database";

interface RouteParams {
  params: Promise<{ id: string }>;
}

interface UpdateLinkRequest {
  original_url?: string;
  title?: string | null;
  is_active?: boolean;
}

export async function PATCH(
  request: Request,
  { params }: RouteParams
): Promise<NextResponse<{ link: Link } | { error: string }>> {
  try {
    const { id } = await params;
    const supabase = await createClient();

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    // Verify link belongs to user
    const { data: existingLink } = await supabase
      .from("links")
      .select("id, user_id")
      .eq("id", id)
      .single();

    if (!existingLink) {
      return NextResponse.json(
        { error: "Link not found" },
        { status: 404 }
      );
    }

    if (existingLink.user_id !== user.id) {
      return NextResponse.json(
        { error: "Forbidden" },
        { status: 403 }
      );
    }

    let body: UpdateLinkRequest;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { error: "Invalid JSON body" },
        { status: 400 }
      );
    }

    const { original_url, title, is_active } = body;

    // Validate URL if provided
    if (original_url !== undefined) {
      if (!original_url || typeof original_url !== "string") {
        return NextResponse.json(
          { error: "URL cannot be empty" },
          { status: 400 }
        );
      }

      if (!isValidUrl(original_url)) {
        return NextResponse.json(
          { error: "Invalid URL format" },
          { status: 400 }
        );
      }
    }

    // Build update object
    const updateData: LinkUpdate = {};

    if (original_url !== undefined) {
      updateData.original_url = original_url;
      updateData.platform = detectPlatform(original_url);
    }

    if (title !== undefined) {
      updateData.title = title;
    }

    if (is_active !== undefined) {
      updateData.is_active = is_active;
    }

    const { data: link, error } = await supabase
      .from("links")
      .update(updateData)
      .eq("id", id)
      .select()
      .single();

    if (error) {
      throw error;
    }

    return NextResponse.json({ link });
  } catch (error) {
    console.error("Error updating link:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: Request,
  { params }: RouteParams
): Promise<NextResponse<{ success: boolean } | { error: string }>> {
  try {
    const { id } = await params;
    const supabase = await createClient();

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    // Verify link belongs to user
    const { data: existingLink } = await supabase
      .from("links")
      .select("id, user_id")
      .eq("id", id)
      .single();

    if (!existingLink) {
      return NextResponse.json(
        { error: "Link not found" },
        { status: 404 }
      );
    }

    if (existingLink.user_id !== user.id) {
      return NextResponse.json(
        { error: "Forbidden" },
        { status: 403 }
      );
    }

    // Delete related clicks first (if not using CASCADE)
    await supabase.from("clicks").delete().eq("link_id", id);

    // Delete the link
    const { error } = await supabase.from("links").delete().eq("id", id);

    if (error) {
      throw error;
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error deleting link:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
