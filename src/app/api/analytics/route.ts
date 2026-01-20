import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export interface ClicksOverTime {
  date: string;
  clicks: number;
}

export interface DeviceBreakdown {
  device_type: string;
  count: number;
}

export interface CountryBreakdown {
  country: string;
  count: number;
}

export interface ReferrerBreakdown {
  referrer: string;
  count: number;
}

export interface AnalyticsData {
  clicksOverTime: ClicksOverTime[];
  deviceBreakdown: DeviceBreakdown[];
  countryBreakdown: CountryBreakdown[];
  referrerBreakdown: ReferrerBreakdown[];
  totalClicks: number;
  uniqueCountries: number;
  topDevice: string;
  topReferrer: string;
}

export async function GET(
  request: Request
): Promise<NextResponse<AnalyticsData | { error: string }>> {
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

    // Get all user's link IDs first
    const { data: userLinks, error: linksError } = await supabase
      .from("links")
      .select("id")
      .eq("user_id", user.id);

    if (linksError) {
      throw linksError;
    }

    const linkIds = userLinks?.map((l) => l.id) || [];

    if (linkIds.length === 0) {
      return NextResponse.json({
        clicksOverTime: [],
        deviceBreakdown: [],
        countryBreakdown: [],
        referrerBreakdown: [],
        totalClicks: 0,
        uniqueCountries: 0,
        topDevice: "N/A",
        topReferrer: "N/A",
      });
    }

    // Build base query for clicks
    let clicksQuery = supabase
      .from("clicks")
      .select("*")
      .in("link_id", linkIds);

    if (startDate) {
      clicksQuery = clicksQuery.gte("clicked_at", startDate);
    }
    if (endDate) {
      // Add one day to endDate to include the entire end day
      const endDateObj = new Date(endDate);
      endDateObj.setDate(endDateObj.getDate() + 1);
      clicksQuery = clicksQuery.lt("clicked_at", endDateObj.toISOString());
    }

    const { data: clicks, error: clicksError } = await clicksQuery;

    if (clicksError) {
      throw clicksError;
    }

    const allClicks = clicks || [];

    // Process clicks over time (group by date)
    const clicksByDate = new Map<string, number>();
    allClicks.forEach((click) => {
      const date = click.clicked_at.split("T")[0];
      clicksByDate.set(date, (clicksByDate.get(date) || 0) + 1);
    });

    const clicksOverTime: ClicksOverTime[] = Array.from(clicksByDate.entries())
      .map(([date, clicks]) => ({ date, clicks }))
      .sort((a, b) => a.date.localeCompare(b.date));

    // Process device breakdown
    const deviceCounts = new Map<string, number>();
    allClicks.forEach((click) => {
      const device = click.device_type || "Unknown";
      deviceCounts.set(device, (deviceCounts.get(device) || 0) + 1);
    });

    const deviceBreakdown: DeviceBreakdown[] = Array.from(
      deviceCounts.entries()
    )
      .map(([device_type, count]) => ({ device_type, count }))
      .sort((a, b) => b.count - a.count);

    // Process country breakdown
    const countryCounts = new Map<string, number>();
    allClicks.forEach((click) => {
      const country = click.ip_country || "Unknown";
      countryCounts.set(country, (countryCounts.get(country) || 0) + 1);
    });

    const countryBreakdown: CountryBreakdown[] = Array.from(
      countryCounts.entries()
    )
      .map(([country, count]) => ({ country, count }))
      .sort((a, b) => b.count - a.count);

    // Process referrer breakdown
    const referrerCounts = new Map<string, number>();
    allClicks.forEach((click) => {
      let referrer = click.referrer || "Direct";
      // Extract domain from referrer URL
      if (referrer !== "Direct") {
        try {
          const url = new URL(referrer);
          referrer = url.hostname;
        } catch {
          // Keep as is if not a valid URL
        }
      }
      referrerCounts.set(referrer, (referrerCounts.get(referrer) || 0) + 1);
    });

    const referrerBreakdown: ReferrerBreakdown[] = Array.from(
      referrerCounts.entries()
    )
      .map(([referrer, count]) => ({ referrer, count }))
      .sort((a, b) => b.count - a.count);

    // Calculate summary stats
    const totalClicks = allClicks.length;
    const uniqueCountries = countryCounts.size;
    const topDevice = deviceBreakdown[0]?.device_type || "N/A";
    const topReferrer = referrerBreakdown[0]?.referrer || "N/A";

    return NextResponse.json({
      clicksOverTime,
      deviceBreakdown,
      countryBreakdown,
      referrerBreakdown,
      totalClicks,
      uniqueCountries,
      topDevice,
      topReferrer,
    });
  } catch (error) {
    console.error("Error fetching analytics:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
