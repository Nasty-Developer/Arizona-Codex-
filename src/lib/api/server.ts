import { cookies } from "next/headers";
import { call, SESSION_COOKIE, type ApiResult, type SessionUser } from "./types";

export { API_URL, SESSION_COOKIE } from "./types";

/** Server-side call that forwards the visitor's session cookie. */
export async function serverApi<T>(action: string, payload: Record<string, unknown> = {}): Promise<ApiResult<T>> {
  const jar = await cookies();
  return call<T>(action, payload, { token: jar.get(SESSION_COOKIE)?.value ?? null });
}

/** Server-side call with an explicit token. */
export async function serverApiWithToken<T>(action: string, payload: Record<string, unknown>, token: string | null): Promise<ApiResult<T>> {
  return call<T>(action, payload, { token });
}

export async function currentUser(): Promise<SessionUser | null> {
  const result = await serverApi<{ user: SessionUser | null }>("auth.me");
  return result.ok ? result.data.user : null;
}
