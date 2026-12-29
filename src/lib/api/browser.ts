"use client";

import type { ApiResult } from "./types";

type ErrorBody = { ok?: boolean; error?: { code?: string; message?: string; fields?: Record<string, string> } };

/** Client-side call. Always goes through the same-origin proxy. */
export async function clientApi<T>(action: string, body: Record<string, unknown> = {}): Promise<ApiResult<T>> {
  try {
    const response = await fetch(`/api/az/${encodeURIComponent(action)}`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
    });
    const raw = (await response.json().catch(() => null)) as unknown;
    if (!raw || typeof raw !== "object") return { ok: false, code: "bad_response", message: "Unexpected response." };
    const parsed = raw as ErrorBody;
    if (!parsed.ok) {
      return {
        ok: false,
        code: parsed.error?.code ?? "error",
        message: parsed.error?.message ?? "Something went wrong.",
        fields: parsed.error?.fields,
      };
    }
    return { ok: true, data: raw as T };
  } catch {
    return { ok: false, code: "unavailable", message: "You appear to be offline." };
  }
}
