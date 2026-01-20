import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { headers } from "next/headers";

interface TrackClickRequest {
  linkId: string;
}

interface TrackClickResponse {
  success: boolean;
}

interface ErrorResponse {
  error: string;
}

export async function POST(
  request: Request
): Promise<NextResponse<TrackClickResponse | ErrorResponse>> {
  try {
    const supabase = await createClient();

    let body: TrackClickRequest;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { error: "Invalid JSON body" },
        { status: 400 }
      );
    }

    const { linkId } = body;

    if (!linkId || typeof linkId !== "string") {
      return NextResponse.json(
        { error: "Link ID is required" },
        { status: 400 }
      );
    }

    // Get request headers for analytics
    const headersList = await headers();
    const userAgent = headersList.get("user-agent") || null;
    const referrer = headersList.get("referer") || null;

    // Parse user agent for device info (simplified)
    let deviceType = "desktop";
    if (userAgent) {
      if (/mobile/i.test(userAgent)) {
        deviceType = "mobile";
      } else if (/tablet|ipad/i.test(userAgent)) {
        deviceType = "tablet";
      }
    }

    // Insert click record
    const { error } = await supabase.from("bio_link_clicks").insert({
      bio_link_id: linkId,
      user_agent: userAgent,
      referrer,
      device_type: deviceType,
    });

    if (error) {
      // Don't throw - just log and return success
      // The trigger will increment the count automatically
      console.error("Error tracking click:", error);
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error tracking click:", error);
    // Return success anyway - don't block user navigation
    return NextResponse.json({ success: true });
  }
}
