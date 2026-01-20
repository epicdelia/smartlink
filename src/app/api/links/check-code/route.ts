import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { isValidShortCode } from "@/lib/links";

interface CheckCodeRequest {
  code: string;
}

interface CheckCodeResponse {
  available: boolean;
  error?: string;
  code?: string;
}

export async function POST(
  request: Request
): Promise<NextResponse<CheckCodeResponse>> {
  try {
    const supabase = await createClient();

    // Check authentication
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json(
        { available: false, error: "Unauthorized", code: "UNAUTHORIZED" },
        { status: 401 }
      );
    }

    // Parse request body
    let body: CheckCodeRequest;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { available: false, error: "Invalid JSON body", code: "INVALID_BODY" },
        { status: 400 }
      );
    }

    const { code } = body;

    // Validate code format
    if (!code || typeof code !== "string") {
      return NextResponse.json(
        { available: false, error: "Code is required", code: "MISSING_CODE" },
        { status: 400 }
      );
    }

    if (!isValidShortCode(code)) {
      if (code.length < 3) {
        return NextResponse.json({
          available: false,
          error: "Code must be at least 3 characters",
          code: "CODE_TOO_SHORT",
        });
      }
      if (code.length > 32) {
        return NextResponse.json({
          available: false,
          error: "Code must be 32 characters or less",
          code: "CODE_TOO_LONG",
        });
      }
      return NextResponse.json({
        available: false,
        error: "Code must contain only letters and numbers",
        code: "INVALID_CHARACTERS",
      });
    }

    // Check if code exists in database
    const { data: existing } = await supabase
      .from("links")
      .select("id")
      .eq("short_code", code)
      .single();

    if (existing) {
      return NextResponse.json({
        available: false,
        error: "This short code is already taken",
        code: "CODE_EXISTS",
      });
    }

    return NextResponse.json({ available: true });
  } catch (error) {
    console.error("Error checking code availability:", error);
    return NextResponse.json(
      { available: false, error: "Internal server error", code: "INTERNAL_ERROR" },
      { status: 500 }
    );
  }
}
