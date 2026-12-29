/** Shared contracts and transport for the Arizona API. */

export type ApiResult<T> =
  | { ok: true; data: T }
  | { ok: false; code: string; message: string; fields?: Record<string, string> };

export type BusinessCard = {
  id: string;
  slug: string;
  name: string;
  description: string;
  category_slug: string;
  category_name: string;
  icon: string;
  tint: string[];
  area: string;
  city: string;
  city_id: string;
  lat: number | null;
  lng: number | null;
  phone: string;
  email: string;
  website: string;
  rating_avg: number;
  rating_count: number;
  is_sample?: boolean;
  price_from_inr: number | null;
  price_unit: string;
  offering_kind: "product" | "service";
  offering_count: number;
  distance_km: number | null;
};

export type SessionUser = {
  id: string;
  email: string;
  full_name: string;
  phone: string;
  role: "customer" | "business_owner" | "admin";
  status: string;
  email_verified: boolean;
  city: string;
  created_date: string;
};

export const API_URL = process.env.ARIZONA_API_URL ?? "https://superagent-6470aad4.base44.app/functions/arizonaApi";
export const SESSION_COOKIE = "arizona_session";

type CallOptions = { token?: string | null; timeoutMs?: number };

export async function call<T>(
  action: string,
  payload: Record<string, unknown> = {},
  options: CallOptions = {},
): Promise<ApiResult<T>> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), options.timeoutMs ?? 12_000);
  try {
    const response = await fetch(API_URL, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        ...(options.token ? { "x-arizona-session": options.token } : {}),
      },
      body: JSON.stringify({ action, ...payload }),
      cache: "no-store",
      signal: controller.signal,
    });
    const raw = (await response.json().catch(() => null)) as unknown;
    if (!raw || typeof raw !== "object") {
      return { ok: false, code: "bad_response", message: "Unexpected response from the marketplace service." };
    }
    const parsed = raw as { ok?: boolean; error?: { code?: string; message?: string; fields?: Record<string, string> } };
    if (!parsed.ok) {
      return {
        ok: false,
        code: parsed.error?.code ?? "error",
        message: parsed.error?.message ?? "Something went wrong.",
        fields: parsed.error?.fields,
      };
    }
    return { ok: true, data: raw as T };
  } catch (error) {
    const aborted = error instanceof Error && error.name === "AbortError";
    return {
      ok: false,
      code: aborted ? "timeout" : "unavailable",
      message: aborted ? "The marketplace took too long to respond." : "The marketplace service is unreachable.",
    };
  } finally {
    clearTimeout(timer);
  }
}
