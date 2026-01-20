import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(
  request: Request
): Promise<NextResponse<string | { error: string }>> {
  try {
    const supabase = await createClient();

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Parse query parameters for date range
    const { searchParams } = new URL(request.url);
    const startDate = searchParams.get("startDate");
    const endDate = searchParams.get("endDate");

    // Get all user's links with their short codes
    const { data: userLinks, error: linksError } = await supabase
      .from("links")
      .select("id, short_code, title, original_url")
      .eq("user_id", user.id);

    if (linksError) {
      throw linksError;
    }

    if (!userLinks || userLinks.length === 0) {
      const csv = "link_title,short_code,original_url,clicked_at,device_type,browser,os,country,city,referrer\n";
      return new NextResponse(csv, {
        headers: {
          "Content-Type": "text/csv",
          "Content-Disposition": `attachment; filename="smartlink-analytics-${new Date().toISOString().split("T")[0]}.csv"`,
        },
      });
    }

    const linkIds = userLinks.map((l) => l.id);
    const linkMap = new Map(userLinks.map((l) => [l.id, l]));

    // Build query for clicks
    let clicksQuery = supabase
      .from("clicks")
      .select("*")
      .in("link_id", linkIds)
      .order("clicked_at", { ascending: false });

    if (startDate) {
      clicksQuery = clicksQuery.gte("clicked_at", startDate);
    }
    if (endDate) {
      const endDateObj = new Date(endDate);
      endDateObj.setDate(endDateObj.getDate() + 1);
      clicksQuery = clicksQuery.lt("clicked_at", endDateObj.toISOString());
    }

    const { data: clicks, error: clicksError } = await clicksQuery;

    if (clicksError) {
      throw clicksError;
    }

    // Build CSV
    const headers = [
      "link_title",
      "short_code",
      "original_url",
      "clicked_at",
      "device_type",
      "browser",
      "os",
      "country",
      "city",
      "referrer",
    ];

    const rows = (clicks || []).map((click) => {
      const link = linkMap.get(click.link_id);
      return [
        escapeCsvField(link?.title || ""),
        escapeCsvField(link?.short_code || ""),
        escapeCsvField(link?.original_url || ""),
        escapeCsvField(click.clicked_at),
        escapeCsvField(click.device_type || ""),
        escapeCsvField(click.browser || ""),
        escapeCsvField(click.os || ""),
        escapeCsvField(click.ip_country || ""),
        escapeCsvField(click.ip_city || ""),
        escapeCsvField(click.referrer || ""),
      ].join(",");
    });

    const csv = [headers.join(","), ...rows].join("\n");

    return new NextResponse(csv, {
      headers: {
        "Content-Type": "text/csv",
        "Content-Disposition": `attachment; filename="smartlink-analytics-${new Date().toISOString().split("T")[0]}.csv"`,
      },
    });
  } catch (error) {
    console.error("Error exporting analytics:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

function escapeCsvField(field: string): string {
  if (field.includes(",") || field.includes('"') || field.includes("\n")) {
    return `"${field.replace(/"/g, '""')}"`;
  }
  return field;
}
