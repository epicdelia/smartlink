import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

interface CheckUsernameRequest {
  username: string;
}

interface CheckUsernameResponse {
  available: boolean;
}

interface ErrorResponse {
  error: string;
  code?: string;
}

export async function POST(
  request: Request
): Promise<NextResponse<CheckUsernameResponse | ErrorResponse>> {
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

    let body: CheckUsernameRequest;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { error: "Invalid JSON body", code: "INVALID_BODY" },
        { status: 400 }
      );
    }

    const { username } = body;

    if (!username || typeof username !== "string") {
      return NextResponse.json(
        { error: "Username is required", code: "MISSING_USERNAME" },
        { status: 400 }
      );
    }

    // Validate username format
    if (!/^[a-z0-9_-]{3,30}$/.test(username)) {
      return NextResponse.json(
        { error: "Username must be 3-30 lowercase letters, numbers, underscores, or hyphens", code: "INVALID_USERNAME" },
        { status: 400 }
      );
    }

    // Check if username is taken by another user
    const { data: existing } = await supabase
      .from("bio_pages")
      .select("id, user_id")
      .eq("username", username)
      .single();

    // Available if not found or if it belongs to the current user
    const available = !existing || existing.user_id === user.id;

    return NextResponse.json({ available });
  } catch (error) {
    console.error("Error checking username:", error);
    return NextResponse.json(
      { error: "Internal server error", code: "INTERNAL_ERROR" },
      { status: 500 }
    );
  }
}
