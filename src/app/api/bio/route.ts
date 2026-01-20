import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import type { BioPage, BioPageInsert, BioPageUpdate } from "@/types/database";

interface GetBioPageResponse {
  bioPage: BioPage | null;
}

interface ErrorResponse {
  error: string;
  code?: string;
}

export async function GET(): Promise<NextResponse<GetBioPageResponse | ErrorResponse>> {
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

    const { data: bioPage, error } = await supabase
      .from("bio_pages")
      .select("*")
      .eq("user_id", user.id)
      .single();

    if (error && error.code !== "PGRST116") {
      throw error;
    }

    return NextResponse.json({ bioPage: bioPage || null });
  } catch (error) {
    console.error("Error fetching bio page:", error);
    return NextResponse.json(
      { error: "Internal server error", code: "INTERNAL_ERROR" },
      { status: 500 }
    );
  }
}

interface CreateBioPageRequest {
  username?: string;
  displayName?: string;
  bio?: string;
  avatarUrl?: string;
  backgroundType?: string;
  backgroundColor?: string;
  backgroundColorEnd?: string;
}

interface CreateBioPageResponse {
  bioPage: BioPage;
}

export async function POST(
  request: Request
): Promise<NextResponse<CreateBioPageResponse | ErrorResponse>> {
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

    // Check if user already has a bio page
    const { data: existing } = await supabase
      .from("bio_pages")
      .select("id")
      .eq("user_id", user.id)
      .single();

    if (existing) {
      return NextResponse.json(
        { error: "Bio page already exists", code: "BIO_PAGE_EXISTS" },
        { status: 409 }
      );
    }

    let body: CreateBioPageRequest = {};
    try {
      body = await request.json();
    } catch {
      // Empty body is okay for creation
    }

    const { username, displayName, bio, avatarUrl, backgroundType, backgroundColor, backgroundColorEnd } = body;

    // Validate username if provided
    if (username) {
      if (!/^[a-z0-9_-]{3,30}$/.test(username)) {
        return NextResponse.json(
          { error: "Username must be 3-30 lowercase letters, numbers, underscores, or hyphens", code: "INVALID_USERNAME" },
          { status: 400 }
        );
      }

      // Check if username is taken
      const { data: usernameExists } = await supabase
        .from("bio_pages")
        .select("id")
        .eq("username", username)
        .single();

      if (usernameExists) {
        return NextResponse.json(
          { error: "This username is already taken", code: "USERNAME_EXISTS" },
          { status: 409 }
        );
      }
    }

    const bioPageData: BioPageInsert = {
      user_id: user.id,
      username: username || null,
      display_name: displayName || null,
      bio: bio || null,
      avatar_url: avatarUrl || null,
      background_type: backgroundType || "solid",
      background_color: backgroundColor || "#3b82f6",
      background_color_end: backgroundColorEnd || null,
    };

    const { data: bioPage, error } = await supabase
      .from("bio_pages")
      .insert(bioPageData)
      .select()
      .single();

    if (error) {
      throw error;
    }

    return NextResponse.json({ bioPage }, { status: 201 });
  } catch (error) {
    console.error("Error creating bio page:", error);
    return NextResponse.json(
      { error: "Internal server error", code: "INTERNAL_ERROR" },
      { status: 500 }
    );
  }
}

interface UpdateBioPageRequest {
  username?: string;
  displayName?: string;
  bio?: string;
  avatarUrl?: string;
  backgroundType?: string;
  backgroundColor?: string;
  backgroundColorEnd?: string;
  isActive?: boolean;
}

interface UpdateBioPageResponse {
  bioPage: BioPage;
}

export async function PUT(
  request: Request
): Promise<NextResponse<UpdateBioPageResponse | ErrorResponse>> {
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

    let body: UpdateBioPageRequest;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { error: "Invalid JSON body", code: "INVALID_BODY" },
        { status: 400 }
      );
    }

    const { username, displayName, bio, avatarUrl, backgroundType, backgroundColor, backgroundColorEnd, isActive } = body;

    // Validate username if provided
    if (username !== undefined) {
      if (username && !/^[a-z0-9_-]{3,30}$/.test(username)) {
        return NextResponse.json(
          { error: "Username must be 3-30 lowercase letters, numbers, underscores, or hyphens", code: "INVALID_USERNAME" },
          { status: 400 }
        );
      }

      if (username) {
        // Check if username is taken by another user
        const { data: usernameExists } = await supabase
          .from("bio_pages")
          .select("id, user_id")
          .eq("username", username)
          .single();

        if (usernameExists && usernameExists.user_id !== user.id) {
          return NextResponse.json(
            { error: "This username is already taken", code: "USERNAME_EXISTS" },
            { status: 409 }
          );
        }
      }
    }

    const updateData: BioPageUpdate = {};
    if (username !== undefined) updateData.username = username || null;
    if (displayName !== undefined) updateData.display_name = displayName || null;
    if (bio !== undefined) updateData.bio = bio || null;
    if (avatarUrl !== undefined) updateData.avatar_url = avatarUrl || null;
    if (backgroundType !== undefined) updateData.background_type = backgroundType;
    if (backgroundColor !== undefined) updateData.background_color = backgroundColor;
    if (backgroundColorEnd !== undefined) updateData.background_color_end = backgroundColorEnd || null;
    if (isActive !== undefined) updateData.is_active = isActive;

    const { data: bioPage, error } = await supabase
      .from("bio_pages")
      .update(updateData)
      .eq("user_id", user.id)
      .select()
      .single();

    if (error) {
      if (error.code === "PGRST116") {
        return NextResponse.json(
          { error: "Bio page not found", code: "NOT_FOUND" },
          { status: 404 }
        );
      }
      throw error;
    }

    return NextResponse.json({ bioPage });
  } catch (error) {
    console.error("Error updating bio page:", error);
    return NextResponse.json(
      { error: "Internal server error", code: "INTERNAL_ERROR" },
      { status: 500 }
    );
  }
}
