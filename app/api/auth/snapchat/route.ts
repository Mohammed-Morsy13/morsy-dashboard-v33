import { NextRequest, NextResponse } from "next/server";

// Snapchat Marketing API — OAuth2 token generation
// Uses client_credentials grant with your app's Client ID + Secret

const SNAP_TOKEN_URL = "https://accounts.snapchat.com/login/oauth2/access_token";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));

    // Accept credentials from body (Direct Token mode) or fall back to env vars
    const clientId = body.clientId || process.env.SNAPCHAT_CLIENT_ID;
    const clientSecret = body.clientSecret || process.env.SNAPCHAT_CLIENT_SECRET;

    if (!clientId || !clientSecret) {
      return NextResponse.json(
        { error: "SNAPCHAT_CLIENT_ID and SNAPCHAT_CLIENT_SECRET are required." },
        { status: 400 }
      );
    }

    const basicAuth = Buffer.from(`${clientId}:${clientSecret}`).toString("base64");
    const params = new URLSearchParams({ grant_type: "client_credentials" });

    const response = await fetch(SNAP_TOKEN_URL, {
      method: "POST",
      headers: {
        Authorization: `Basic ${basicAuth}`,
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: params.toString(),
      signal: AbortSignal.timeout(10000),
    });

    const result = await response.json();

    if (!response.ok) {
      return NextResponse.json(
        { error: result?.error_description || result?.error || `Snapchat returned ${response.status}` },
        { status: 400 }
      );
    }

    return NextResponse.json({
      success: true,
      access_token: result.access_token,
      expires_in: result.expires_in,
      token_type: result.token_type,
    });
  } catch (error: any) {
    console.error("Snapchat token error:", error);
    return NextResponse.json(
      { error: error?.message || "Failed to generate Snapchat token." },
      { status: 500 }
    );
  }
}
