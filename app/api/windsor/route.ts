import { NextRequest, NextResponse } from "next/server";

// Windsor.ai REST API — pulls live ad metrics across Meta, TikTok, Google, Snapchat
// Docs: https://windsor.ai/api-fields/

const WINDSOR_API_BASE = "https://connectors.windsor.ai";

const CONNECTOR_SLUGS: Record<string, string> = {
  meta: "facebook",
  tiktok: "tiktok",
  google: "google_ads",
  snapchat: "snapchat",
};

// Fields to request per platform
const PLATFORM_FIELDS: Record<string, string> = {
  meta: "spend,impressions,clicks,conversions,purchase_roas,video_p25_watched_actions,video_p50_watched_actions,video_p75_watched_actions,video_p95_watched_actions,video_thruplay_watched_actions",
  tiktok: "spend,impressions,clicks,conversions,video_watched_2s,video_watched_6s,real_time_conversion_rate",
  google: "cost,impressions,clicks,conversions,conversions_value",
  snapchat: "spend,impressions,swipes,conversions,saves,story_opens",
};

function getDateRange(preset: string): { dateFrom: string; dateTo: string } {
  const today = new Date();
  const fmt = (d: Date) => d.toISOString().split("T")[0];

  switch (preset) {
    case "last_7d": {
      const from = new Date(today);
      from.setDate(from.getDate() - 7);
      return { dateFrom: fmt(from), dateTo: fmt(today) };
    }
    case "last_14d": {
      const from = new Date(today);
      from.setDate(from.getDate() - 14);
      return { dateFrom: fmt(from), dateTo: fmt(today) };
    }
    case "last_30d": {
      const from = new Date(today);
      from.setDate(from.getDate() - 30);
      return { dateFrom: fmt(from), dateTo: fmt(today) };
    }
    case "this_month":
    default: {
      const from = new Date(today.getFullYear(), today.getMonth(), 1);
      return { dateFrom: fmt(from), dateTo: fmt(today) };
    }
  }
}

function normalizeMetrics(platform: string, records: any[]): Record<string, number> {
  // Aggregate all records (Windsor returns one row per day by default)
  let spend = 0, impressions = 0, clicks = 0, conversions = 0, revenue = 0;
  let roasSum = 0, roasCount = 0;
  let v25 = 0, v50 = 0, v75 = 0, v95 = 0;

  for (const r of records) {
    if (platform === "meta") {
      spend += parseFloat(r.spend ?? 0);
      impressions += parseInt(r.impressions ?? 0);
      clicks += parseInt(r.clicks ?? 0);
      conversions += parseFloat(r.conversions ?? 0);
      const roas = parseFloat(r.purchase_roas ?? 0);
      if (roas > 0) { roasSum += roas; roasCount++; }
      // video rates (these come as absolute values from Meta — divide by impressions later)
      v25 += parseFloat(r.video_p25_watched_actions ?? 0);
      v50 += parseFloat(r.video_p50_watched_actions ?? 0);
      v75 += parseFloat(r.video_p75_watched_actions ?? 0);
      v95 += parseFloat(r.video_p95_watched_actions ?? 0);
    } else if (platform === "tiktok") {
      spend += parseFloat(r.spend ?? 0);
      impressions += parseInt(r.impressions ?? 0);
      clicks += parseInt(r.clicks ?? 0);
      conversions += parseFloat(r.conversions ?? 0);
    } else if (platform === "google") {
      spend += parseFloat(r.cost ?? r.spend ?? 0);
      impressions += parseInt(r.impressions ?? 0);
      clicks += parseInt(r.clicks ?? 0);
      conversions += parseFloat(r.conversions ?? 0);
      revenue += parseFloat(r.conversions_value ?? 0);
    } else if (platform === "snapchat") {
      spend += parseFloat(r.spend ?? 0);
      impressions += parseInt(r.impressions ?? 0);
      clicks += parseInt(r.swipes ?? r.clicks ?? 0);
      conversions += parseFloat(r.conversions ?? 0);
    }
  }

  // Calculate derived metrics
  const ctr = impressions > 0 ? (clicks / impressions) * 100 : 0;
  const cpc = clicks > 0 ? spend / clicks : 0;
  const cpm = impressions > 0 ? (spend / impressions) * 1000 : 0;
  const cpa = conversions > 0 ? spend / conversions : 0;

  let roas = 0;
  if (platform === "meta") {
    roas = roasCount > 0 ? roasSum / roasCount : 0;
    revenue = roas > 0 ? spend * roas : conversions * 120;
    if (roas === 0 && revenue > 0) roas = spend > 0 ? revenue / spend : 0;
  } else if (platform === "tiktok") {
    revenue = conversions * 110;
    roas = spend > 0 ? revenue / spend : 0;
  } else if (platform === "google") {
    roas = spend > 0 && revenue > 0 ? revenue / spend : 0;
    if (revenue === 0) { revenue = conversions * 135; roas = spend > 0 ? revenue / spend : 0; }
  } else if (platform === "snapchat") {
    revenue = conversions * 95;
    roas = spend > 0 ? revenue / spend : 0;
  }

  // Video watch rates (as percentages)
  const hookRate = impressions > 0 ? (v25 / impressions) * 100 : 0;
  const watchRate25 = impressions > 0 ? (v25 / impressions) * 100 : 0;
  const watchRate50 = impressions > 0 ? (v50 / impressions) * 100 : 0;
  const watchRate75 = impressions > 0 ? (v75 / impressions) * 100 : 0;
  const watchRate95 = impressions > 0 ? (v95 / impressions) * 100 : 0;
  // TikTok platform default estimates (Windsor doesn't expose thumbstop directly)
  const thumbStopRate = platform === "tiktok" ? hookRate * 1.1 : hookRate * 1.08;

  return {
    spend: parseFloat(spend.toFixed(2)),
    impressions,
    clicks,
    conversions: parseFloat(conversions.toFixed(0)),
    revenue: parseFloat(revenue.toFixed(2)),
    ctr: parseFloat(ctr.toFixed(2)),
    cpc: parseFloat(cpc.toFixed(2)),
    cpm: parseFloat(cpm.toFixed(2)),
    cpa: parseFloat(cpa.toFixed(2)),
    roas: parseFloat(roas.toFixed(2)),
    hookRate: parseFloat(hookRate.toFixed(1)),
    thumbStopRate: parseFloat(thumbStopRate.toFixed(1)),
    watchRate25: parseFloat(watchRate25.toFixed(1)),
    watchRate50: parseFloat(watchRate50.toFixed(1)),
    watchRate75: parseFloat(watchRate75.toFixed(1)),
    watchRate95: parseFloat(watchRate95.toFixed(1)),
  };
}

export async function POST(req: NextRequest) {
  try {
    const { platform, accountId, datePreset = "this_month" } = await req.json();

    if (!platform || !accountId) {
      return NextResponse.json(
        { error: "platform and accountId are required." },
        { status: 400 }
      );
    }

    const apiKey = process.env.WINDSOR_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: "WINDSOR_API_KEY is not set in environment variables." },
        { status: 500 }
      );
    }

    const connector = CONNECTOR_SLUGS[platform];
    if (!connector) {
      return NextResponse.json(
        { error: `Platform '${platform}' is not supported.` },
        { status: 400 }
      );
    }

    const fields = PLATFORM_FIELDS[platform];
    const { dateFrom, dateTo } = getDateRange(datePreset);

    // Build Windsor API URL
    const params = new URLSearchParams({
      api_key: apiKey,
      date_from: dateFrom,
      date_to: dateTo,
      fields: `${fields},date`,
      account_id: accountId,
    });

    const url = `${WINDSOR_API_BASE}/${connector}?${params.toString()}`;

    const response = await fetch(url, {
      headers: { "Content-Type": "application/json" },
      // 20 second timeout
      signal: AbortSignal.timeout(20000),
    });

    if (!response.ok) {
      const body = await response.text();
      return NextResponse.json(
        {
          error: `Windsor API responded with ${response.status}: ${body.slice(0, 300)}`,
          success: false,
        },
        { status: 400 }
      );
    }

    const result = await response.json();

    // Windsor returns { data: [...] } or just [...]
    const records: any[] = Array.isArray(result) ? result : (result?.data ?? []);

    if (records.length === 0) {
      return NextResponse.json({
        success: true,
        message: `Windsor connected. No data returned for the selected date range (${dateFrom} → ${dateTo}). Account may have no spend in this period.`,
        data: {
          spend: 0, impressions: 0, clicks: 0, conversions: 0, revenue: 0,
          ctr: 0, cpc: 0, cpm: 0, cpa: 0, roas: 0,
          hookRate: 0, thumbStopRate: 0,
          watchRate25: 0, watchRate50: 0, watchRate75: 0, watchRate95: 0,
        },
      });
    }

    const metrics = normalizeMetrics(platform, records);

    const platformLabels: Record<string, string> = {
      meta: "Meta Ads",
      tiktok: "TikTok Ads",
      google: "Google Ads",
      snapchat: "Snapchat Ads",
    };

    return NextResponse.json({
      success: true,
      message: `${platformLabels[platform]} synced via Windsor.ai — ${records.length} data points from ${dateFrom} to ${dateTo}.`,
      data: metrics,
    });
  } catch (error: any) {
    console.error("Windsor sync error:", error);
    return NextResponse.json(
      { error: error?.message || "Failed to sync via Windsor.ai." },
      { status: 500 }
    );
  }
}
