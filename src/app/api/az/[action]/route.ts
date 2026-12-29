import { NextResponse, type NextRequest } from "next/server";
import { actionPayload } from "@/lib/api/action-payload";
import { trustedWriteOrigin } from "@/lib/api/request-origin";

/**
 * Server-side proxy to the Arizona API.
 *
 * The browser never talks to the backend directly and never sees a session
 * token: this route forwards the httpOnly cookie and stores the token the API
 * returns. All validation and authorisation still happen in the API.
 */

const API_URL = process.env.ARIZONA_API_URL ?? "https://superagent-6470aad4.base44.app/functions/arizonaApi";
const COOKIE = "arizona_session";
const MAX_AGE = 60 * 60 * 24 * 14;

export async function POST(request: NextRequest, context: { params: Promise<{ action: string }> }) {
  const { action } = await context.params;
  if (!action) return NextResponse.json({ ok: false, error: { code: "bad_request", message: "Missing action" } }, { status: 400 });
  if (!trustedWriteOrigin(request.headers.get("origin"), request.nextUrl.origin, request.headers.get("sec-fetch-site"))) {
    return NextResponse.json({ ok: false, error: { code: "forbidden", message: "Cross-origin API requests are not permitted." } }, { status: 403 });
  }

  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: { code: "bad_request", message: "Expected a JSON object." } }, { status: 400 });
  }
  const payload = actionPayload(action, raw);
  if (!payload) {
    return NextResponse.json({ ok: false, error: { code: "bad_request", message: "Invalid action or JSON payload." } }, { status: 400 });
  }

  const token = request.cookies.get(COOKIE)?.value;
  let upstream: Response;
  try {
    upstream = await fetch(API_URL, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "user-agent": request.headers.get("user-agent") ?? "arizona-web",
        "x-forwarded-for": request.headers.get("x-forwarded-for") ?? "0.0.0.0",
        ...(token ? { "x-arizona-session": token } : {}),
      },
      body: JSON.stringify(payload),
      cache: "no-store",
    });
  } catch {
    return NextResponse.json(
      { ok: false, error: { code: "unavailable", message: "The marketplace service is unreachable. Try again shortly." } },
      { status: 503 },
    );
  }

  const data = (await upstream.json().catch(() => ({ ok: false, error: { code: "bad_response", message: "Unexpected response" } }))) as unknown;
  const response = NextResponse.json(data, {
    status: upstream.status,
    headers: { "cache-control": "no-store, private" },
  });
  const session = typeof data === "object" && data !== null ? (data as { session?: unknown }).session : undefined;

  if (typeof session === "string" && session.length > 20) {
    response.cookies.set(COOKIE, session, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: MAX_AGE,
    });
  }
  if (action === "auth.logout") response.cookies.delete(COOKIE);

  return response;
}
