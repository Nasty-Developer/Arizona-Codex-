import { createClientFromRequest } from "npm:@base44/sdk@0.8.72";
const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 14;
const PBKDF2_ITERATIONS = 100_000; // runtime caps PBKDF2 at 100k iterations
const DEFAULT_COMMISSION_RATE = 0.02;
const MAX_PAGE_SIZE = 50;
type Role = "customer" | "business_owner" | "admin";
type Ctx = {
  base44: any;
  req: Request;
  ip: string;
  userAgent: string;
  body: Record<string, any>;
};
class ApiError extends Error {
  code: string;
  status: number;
  fields?: Record<string, string>;
  constructor(code: string, message: string, status = 400, fields?: Record<string, string>) {
    super(message);
    this.code = code;
    this.status = status;
    this.fields = fields;
  }
}
const encoder = new TextEncoder();
function b64(bytes: Uint8Array): string {
  let s = "";
  for (const b of bytes) s += String.fromCharCode(b);
  return btoa(s);
}
function unb64(value: string): Uint8Array {
  const s = atob(value);
  const out = new Uint8Array(s.length);
  for (let i = 0; i < s.length; i++) out[i] = s.charCodeAt(i);
  return out;
}
function randomToken(bytes = 32): string {
  return b64(crypto.getRandomValues(new Uint8Array(bytes))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
async function sha256(value: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", encoder.encode(value));
  return b64(new Uint8Array(digest));
}
async function hashPassword(password: string): Promise<string> {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const key = await crypto.subtle.importKey("raw", encoder.encode(password), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits(
    { name: "PBKDF2", hash: "SHA-256", salt: salt as unknown as BufferSource, iterations: PBKDF2_ITERATIONS },
    key,
    256,
  );
  return `pbkdf2$${PBKDF2_ITERATIONS}$${b64(salt)}$${b64(new Uint8Array(bits))}`;
}
async function verifyPassword(password: string, stored: string): Promise<boolean> {
  const parts = String(stored || "").split("$");
  if (parts.length !== 4 || parts[0] !== "pbkdf2") return false;
  const iterations = Number(parts[1]);
  const salt = unb64(parts[2]);
  const expected = unb64(parts[3]);
  const key = await crypto.subtle.importKey("raw", encoder.encode(password), "PBKDF2", false, ["deriveBits"]);
  const bits = new Uint8Array(
    await crypto.subtle.deriveBits(
      { name: "PBKDF2", hash: "SHA-256", salt: salt as unknown as BufferSource, iterations },
      key,
      expected.length * 8,
    ),
  );
  if (bits.length !== expected.length) return false;
  let diff = 0;
  for (let i = 0; i < bits.length; i++) diff |= bits[i] ^ expected[i];
  return diff === 0;
}
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i;
const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
function str(body: Record<string, any>, key: string, opts: { min?: number; max?: number; required?: boolean } = {}): string {
  const raw = body[key];
  const value = typeof raw === "string" ? raw.trim() : raw == null ? "" : String(raw).trim();
  const { min = 0, max = 5000, required = false } = opts;
  if (!value) {
    if (required) throw new ApiError("validation", `${key} is required`, 422, { [key]: "Required" });
    return "";
  }
  if (value.length < min) throw new ApiError("validation", `${key} is too short`, 422, { [key]: `At least ${min} characters` });
  if (value.length > max) throw new ApiError("validation", `${key} is too long`, 422, { [key]: `At most ${max} characters` });
  return value;
}
function num(body: Record<string, any>, key: string, opts: { min?: number; max?: number; required?: boolean } = {}): number | null {
  const raw = body[key];
  if (raw === undefined || raw === null || raw === "") {
    if (opts.required) throw new ApiError("validation", `${key} is required`, 422, { [key]: "Required" });
    return null;
  }
  const value = Number(raw);
  if (!Number.isFinite(value)) throw new ApiError("validation", `${key} must be a number`, 422, { [key]: "Not a number" });
  if (opts.min !== undefined && value < opts.min) throw new ApiError("validation", `${key} is too small`, 422, { [key]: `Minimum ${opts.min}` });
  if (opts.max !== undefined && value > opts.max) throw new ApiError("validation", `${key} is too large`, 422, { [key]: `Maximum ${opts.max}` });
  return value;
}
function bool(body: Record<string, any>, key: string): boolean {
  return body[key] === true || body[key] === "true" || body[key] === 1;
}
function oneOf<T extends string>(body: Record<string, any>, key: string, allowed: readonly T[], fallback?: T): T | undefined {
  const value = body[key];
  if (value === undefined || value === null || value === "") return fallback;
  if (!allowed.includes(value as T)) throw new ApiError("validation", `${key} is not allowed`, 422, { [key]: `Allowed: ${allowed.join(", ")}` });
  return value as T;
}
function email(body: Record<string, any>, key = "email"): string {
  const value = str(body, key, { required: true, max: 254 }).toLowerCase();
  if (!EMAIL_RE.test(value)) throw new ApiError("validation", "Enter a valid email address", 422, { email: "Invalid email" });
  return value;
}
function slugify(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 70);
}
function clean(value: string): string {
  return value.replace(/[\u0000-\u001f\u007f]/g, " ").replace(/[<>]/g, "").trim();
}
const memoryCache = new Map<string, { at: number; value: any }>();

async function cached<T>(key: string, ttlMs: number, load: () => Promise<T>): Promise<T> {
  const hit = memoryCache.get(key);
  if (hit && Date.now() - hit.at < ttlMs) return hit.value as T;
  const value = await load();
  memoryCache.set(key, { at: Date.now(), value });
  return value;
}

async function withRetry<T>(fn: () => Promise<T>, attempts = 3): Promise<T> {
  let lastError: any;
  for (let i = 0; i < attempts; i++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error;
      const message = error instanceof Error ? error.message : String(error);
      if (!/rate limit|429|too many/i.test(message)) throw error;
      await new Promise((resolve) => setTimeout(resolve, 250 * (i + 1) + Math.random() * 150));
    }
  }
  throw lastError;
}

async function pageAll(base44: any, entity: string, query: Record<string, any> = {}, limit = 500): Promise<any[]> {
  const out: any[] = [];
  let cursor: string | undefined;
  for (let i = 0; i < 40; i++) {
    const page: any = await withRetry<any>(() =>
      base44.asServiceRole.entities[entity].filter(query, { limit, ...(cursor ? { cursor } : {}) }),
    );
    const items = page?.items ?? [];
    out.push(...items);
    if (!page?.has_more || !page?.next_cursor) break;
    cursor = page.next_cursor;
  }
  return out;
}
async function findOne(base44: any, entity: string, query: Record<string, any>): Promise<any | null> {
  const page: any = await withRetry<any>(() => base44.asServiceRole.entities[entity].filter(query, { limit: 1 }));
  return (page?.items ?? [])[0] ?? null;
}
function invalidateCatalogue() {
  memoryCache.delete("catalogue:v1");
}

function nowIso(): string {
  return new Date().toISOString();
}
function reference(prefix: string): string {
  const stamp = Date.now().toString(36).toUpperCase();
  const rand = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `${prefix}-${stamp}${rand}`;
}
async function notify(base44: any, userId: string, kind: string, title: string, body: string, link?: string, entityType?: string, entityId?: string) {
  if (!userId) return;
  await base44.asServiceRole.entities.Notification.create({
    user_id: userId,
    kind,
    title,
    body,
    link: link ?? "",
    entity_type: entityType ?? "",
    entity_id: entityId ?? "",
  });
}
async function audit(ctx: Ctx, actor: any, action: string, entityType: string, entityId: string, before?: any, after?: any) {
  await ctx.base44.asServiceRole.entities.AdminAuditLog.create({
    actor_user_id: actor?.id ?? "system",
    actor_role: actor?.role ?? "system",
    action,
    entity_type: entityType,
    entity_id: entityId ?? "",
    before: before ?? null,
    after: after ?? null,
    ip: ctx.ip,
    user_agent: ctx.userAgent,
  });
}
async function getCommissionRate(base44: any): Promise<number> {
  const setting = await findOne(base44, "PlatformSetting", { key: "commission" });
  const rate = Number(setting?.value?.default_rate);
  return Number.isFinite(rate) && rate >= 0 && rate <= 0.5 ? rate : DEFAULT_COMMISSION_RATE;
}
function tokenFromRequest(req: Request): string {
  const header = req.headers.get("x-arizona-session") || req.headers.get("authorization") || "";
  if (header.toLowerCase().startsWith("bearer ")) return header.slice(7).trim();
  return header.trim();
}
async function currentUser(ctx: Ctx, opts: { required?: boolean; roles?: Role[] } = {}): Promise<any | null> {
  const token = tokenFromRequest(ctx.req);
  if (!token) {
    if (opts.required) throw new ApiError("unauthenticated", "Sign in to continue", 401);
    return null;
  }
  const tokenHash = await sha256(token);
  const session = await findOne(ctx.base44, "MarketSession", { token_hash: tokenHash });
  if (!session || session.revoked || new Date(session.expires_at).getTime() < Date.now()) {
    if (opts.required) throw new ApiError("unauthenticated", "Your session has expired. Sign in again.", 401);
    return null;
  }
  const user = await ctx.base44.asServiceRole.entities.MarketUser.get(session.user_id).catch(() => null);
  if (!user || user.status !== "active") {
    if (opts.required) throw new ApiError("unauthenticated", "This account is not active.", 401);
    return null;
  }
  if (opts.roles && opts.roles.length > 0 && !opts.roles.includes(user.role)) {
    throw new ApiError("forbidden", "You do not have access to this resource", 403);
  }
  return user;
}
async function rateLimit(ctx: Ctx, bucket: string, limit: number, windowSeconds = 60) {
  const windowStart = Math.floor(Date.now() / 1000 / windowSeconds) * windowSeconds;
  const key = `${bucket}:${windowStart}`;
  const existing = await findOne(ctx.base44, "RateLimit", { key });
  if (!existing) {
    await ctx.base44.asServiceRole.entities.RateLimit.create({ key, window_start: windowStart, count: 1 });
    return;
  }
  if (Number(existing.count) >= limit) {
    throw new ApiError("rate_limited", "Too many attempts. Try again in a minute.", 429);
  }
  await ctx.base44.asServiceRole.entities.RateLimit.update(existing.id, { count: Number(existing.count) + 1 });
}
async function createSession(ctx: Ctx, user: any): Promise<string> {
  const token = randomToken();
  await ctx.base44.asServiceRole.entities.MarketSession.create({
    user_id: user.id,
    token_hash: await sha256(token),
    ip: ctx.ip,
    user_agent: ctx.userAgent.slice(0, 300),
    expires_at: new Date(Date.now() + SESSION_TTL_MS).toISOString(),
    revoked: false,
    last_seen_at: nowIso(),
  });
  return token;
}
function publicUser(user: any) {
  if (!user) return null;
  return {
    id: user.id,
    email: user.email,
    full_name: user.full_name,
    phone: user.phone ?? "",
    role: user.role as Role,
    status: user.status,
    email_verified: Boolean(user.email_verified),
    city: user.city ?? "",
    created_date: user.created_date,
  };
}
function levenshtein(a: string, b: string): number {
  if (a === b) return 0;
  if (!a.length) return b.length;
  if (!b.length) return a.length;
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    for (let j = 1; j <= b.length; j++) {
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
    prev = cur;
  }
  return prev[b.length];
}
function tokenize(value: string): string[] {
  return String(value || "")
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((t) => t.length > 1);
}
function termScore(term: string, haystack: string, tokens: string[]): number {
  if (!term) return 0;
  if (haystack.includes(term)) return 1;
  const allowed = term.length <= 4 ? 1 : term.length <= 8 ? 2 : 3;
  for (const token of tokens) {
    if (Math.abs(token.length - term.length) > allowed) continue;
    if (levenshtein(term, token) <= allowed) return 0.62;
  }
  const stem = term.slice(0, Math.max(4, Math.min(6, term.length - 1)));
  for (const token of tokens) {
    if (stem.length >= 4 && token.startsWith(stem)) return 0.55;
    if (stem.length >= 4 && term.startsWith(token.slice(0, Math.min(4, token.length))) && token.length >= 4) return 0.5;
  }
  return 0;
}
function haversineKm(a: { lat: number; lng: number }, b: { lat: number; lng: number }): number {
  const R = 6371;
  const dLat = ((b.lat - a.lat) * Math.PI) / 180;
  const dLng = ((b.lng - a.lng) * Math.PI) / 180;
  const lat1 = (a.lat * Math.PI) / 180;
  const lat2 = (b.lat * Math.PI) / 180;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(h)));
}
function lowestPrice(offerings: any[]): number | null {
  const prices = offerings.map((o) => Number(o.price_inr)).filter((n) => Number.isFinite(n));
  return prices.length ? Math.min(...prices) : null;
}
function toCard(business: any, offerings: any[], categories: Map<string, any>, distanceKm?: number | null) {
  const category = categories.get(business.category_slug);
  const price = lowestPrice(offerings);
  return {
    id: business.id,
    slug: business.slug,
    name: business.name,
    description: business.description ?? "",
    category_slug: business.category_slug,
    category_name: category?.name ?? business.category_slug,
    icon: category?.icon ?? "Tag",
    tint: category?.tint ?? ["#1B3358", "#2E5480"],
    area: business.area ?? "",
    city: business.city ?? "",
    city_id: business.city_id,
    lat: business.lat ?? null,
    lng: business.lng ?? null,
    phone: business.phone ?? "",
    email: business.email ?? "",
    website: business.website ?? "",
    rating_avg: Number(business.rating_avg ?? 0),
    rating_count: Number(business.rating_count ?? 0),
    price_from_inr: price,
    price_unit: offerings.find((o) => Number(o.price_inr) === price)?.price_unit ?? "",
    offering_kind: offerings[0]?.kind ?? "service",
    offering_count: offerings.length,
    is_sample: Boolean(business.is_sample),
    distance_km: distanceKm ?? null,
  };
}
async function loadCatalogue(base44: any) {
  return cached("catalogue:v1", 20_000, () => loadCatalogueUncached(base44));
}

async function loadCatalogueUncached(base44: any) {
  const [businesses, offerings, categories] = await Promise.all([
    pageAll(base44, "Business", { status: "approved" }),
    pageAll(base44, "Offering", { status: "active" }),
    pageAll(base44, "Category", {}),
  ]);
  const byBusiness = new Map<string, any[]>();
  for (const offering of offerings) {
    const list = byBusiness.get(offering.business_id) ?? [];
    list.push(offering);
    byBusiness.set(offering.business_id, list);
  }
  const categoryMap = new Map(categories.map((c) => [c.slug, c]));
  return { businesses, byBusiness, categories, categoryMap };
}
const ACTIONS: Record<string, (ctx: Ctx) => Promise<any>> = {
  async health(ctx) {
    const started = Date.now();
    const [businesses, users, bookings] = await Promise.all([
      pageAll(ctx.base44, "Business", { status: "approved" }, 1),
      pageAll(ctx.base44, "MarketUser", {}, 1),
      pageAll(ctx.base44, "Booking", {}, 1),
    ]);
    return {
      ok: true,
      service: "arizona-api",
      version: "2.0.0",
      latency_ms: Date.now() - started,
      counts: { approved_businesses: businesses.length, users: users.length, bookings: bookings.length },
      time: nowIso(),
    };
  },
  async "auth.register"(ctx) {
    await rateLimit(ctx, `register:${ctx.ip}`, 8);
    const address = email(ctx.body);
    const password = str(ctx.body, "password", { required: true, min: 10, max: 200 });
    const fullName = clean(str(ctx.body, "full_name", { required: true, min: 2, max: 120 }));
    const role = oneOf(ctx.body, "role", ["customer", "business_owner"] as const, "customer")!;
    if (!/[A-Za-z]/.test(password) || !/[0-9]/.test(password)) {
      throw new ApiError("validation", "Use at least one letter and one number", 422, { password: "Too weak" });
    }
    if (await findOne(ctx.base44, "MarketUser", { email: address })) {
      throw new ApiError("email_taken", "An account with this email already exists", 409, { email: "Already registered" });
    }
    const verificationToken = randomToken(24);
    const user = await ctx.base44.asServiceRole.entities.MarketUser.create({
      email: address,
      password_hash: await hashPassword(password),
      full_name: fullName,
      phone: clean(str(ctx.body, "phone", { max: 30 })),
      city: clean(str(ctx.body, "city", { max: 80 })),
      role,
      status: "active",
      email_verified: false,
      verification_token_hash: await sha256(verificationToken),
      verification_expires: new Date(Date.now() + 1000 * 60 * 60 * 24).toISOString(),
      failed_login_count: 0,
    });
    await notify(ctx.base44, user.id, "account", "Welcome to Arizona", "Verify your email to unlock enquiries and bookings.", "/verify");
    return { user: publicUser(user), verification_token: verificationToken, session: await createSession(ctx, user) };
  },
  async "auth.verifyEmail"(ctx) {
    const token = str(ctx.body, "token", { required: true, max: 200 });
    const hash = await sha256(token);
    const user = await findOne(ctx.base44, "MarketUser", { verification_token_hash: hash });
    if (!user) throw new ApiError("invalid_token", "This verification link is not valid", 400);
    if (user.verification_expires && new Date(user.verification_expires).getTime() < Date.now()) {
      throw new ApiError("expired_token", "This verification link has expired", 400);
    }
    await ctx.base44.asServiceRole.entities.MarketUser.update(user.id, {
      email_verified: true,
      verification_token_hash: "",
      verification_expires: "",
    });
    return { verified: true, user: publicUser({ ...user, email_verified: true }) };
  },
  async "auth.login"(ctx) {
    const address = email(ctx.body);
    await rateLimit(ctx, `login:${ctx.ip}`, 12);
    await rateLimit(ctx, `login:${address}`, 8);
    const password = str(ctx.body, "password", { required: true, max: 200 });
    const user = await findOne(ctx.base44, "MarketUser", { email: address });
    const generic = new ApiError("invalid_credentials", "Email or password is incorrect", 401);
    if (!user) {
      await verifyPassword(password, "pbkdf2$210000$AAAA$AAAA");
      throw generic;
    }
    if (user.locked_until && new Date(user.locked_until).getTime() > Date.now()) {
      throw new ApiError("locked", "Too many failed attempts. Try again later.", 423);
    }
    const valid = await verifyPassword(password, user.password_hash);
    if (!valid) {
      const failures = Number(user.failed_login_count ?? 0) + 1;
      await ctx.base44.asServiceRole.entities.MarketUser.update(user.id, {
        failed_login_count: failures,
        locked_until: failures >= 8 ? new Date(Date.now() + 1000 * 60 * 15).toISOString() : "",
      });
      throw generic;
    }
    if (user.status !== "active") throw new ApiError("inactive", "This account is not active", 403);
    await ctx.base44.asServiceRole.entities.MarketUser.update(user.id, {
      failed_login_count: 0,
      locked_until: "",
      last_login_at: nowIso(),
    });
    return { user: publicUser(user), session: await createSession(ctx, user) };
  },
  async "auth.logout"(ctx) {
    const token = tokenFromRequest(ctx.req);
    if (token) {
      const session = await findOne(ctx.base44, "MarketSession", { token_hash: await sha256(token) });
      if (session) await ctx.base44.asServiceRole.entities.MarketSession.update(session.id, { revoked: true });
    }
    return { loggedOut: true };
  },
  async "auth.me"(ctx) {
    const user = await currentUser(ctx);
    if (!user) return { user: null };
    const unread = (await pageAll(ctx.base44, "Notification", { user_id: user.id }, 100)).filter((n) => !n.read_at).length;
    return { user: publicUser(user), unread_notifications: unread };
  },
  async "auth.requestReset"(ctx) {
    const address = email(ctx.body);
    await rateLimit(ctx, `reset:${ctx.ip}`, 6);
    const user = await findOne(ctx.base44, "MarketUser", { email: address });
    if (!user) return { sent: true };
    const token = randomToken(24);
    await ctx.base44.asServiceRole.entities.MarketUser.update(user.id, {
      reset_token_hash: await sha256(token),
      reset_expires: new Date(Date.now() + 1000 * 60 * 30).toISOString(),
    });
    await notify(ctx.base44, user.id, "security", "Password reset requested", "A reset link was requested for your account.", "/reset");
    return { sent: true, reset_token: token };
  },
  async "auth.resetPassword"(ctx) {
    const token = str(ctx.body, "token", { required: true, max: 200 });
    const password = str(ctx.body, "password", { required: true, min: 10, max: 200 });
    if (!/[A-Za-z]/.test(password) || !/[0-9]/.test(password)) {
      throw new ApiError("validation", "Use at least one letter and one number", 422, { password: "Too weak" });
    }
    const user = await findOne(ctx.base44, "MarketUser", { reset_token_hash: await sha256(token) });
    if (!user) throw new ApiError("invalid_token", "This reset link is not valid", 400);
    if (!user.reset_expires || new Date(user.reset_expires).getTime() < Date.now()) {
      throw new ApiError("expired_token", "This reset link has expired", 400);
    }
    await ctx.base44.asServiceRole.entities.MarketUser.update(user.id, {
      password_hash: await hashPassword(password),
      reset_token_hash: "",
      reset_expires: "",
      failed_login_count: 0,
      locked_until: "",
    });
    const sessions = await pageAll(ctx.base44, "MarketSession", { user_id: user.id });
    await Promise.all(
      sessions.filter((s) => !s.revoked).map((s) => ctx.base44.asServiceRole.entities.MarketSession.update(s.id, { revoked: true })),
    );
    return { reset: true };
  },
  async "auth.changePassword"(ctx) {
    const user = await currentUser(ctx, { required: true });
    const current = str(ctx.body, "current_password", { required: true });
    const next = str(ctx.body, "new_password", { required: true, min: 10, max: 200 });
    if (!(await verifyPassword(current, user.password_hash))) {
      throw new ApiError("invalid_credentials", "Current password is incorrect", 401);
    }
    await ctx.base44.asServiceRole.entities.MarketUser.update(user.id, { password_hash: await hashPassword(next) });
    return { changed: true };
  },
  async "catalog.categories"(ctx) {
    const { categories, businesses } = await loadCatalogue(ctx.base44);
    const counts = new Map<string, number>();
    for (const business of businesses) counts.set(business.category_slug, (counts.get(business.category_slug) ?? 0) + 1);
    return {
      categories: categories
        .filter((c) => !c.parent_slug)
        .sort((a, b) => Number(a.sort_order ?? 0) - Number(b.sort_order ?? 0))
        .map((c) => ({ ...c, business_count: counts.get(c.slug) ?? 0 })),
      subcategories: categories.filter((c) => c.parent_slug),
    };
  },
  async "catalog.search"(ctx) {
    const query = clean(str(ctx.body, "q", { max: 120 }));
    const terms = tokenize(query);
    const categorySlug = str(ctx.body, "category", { max: 60 });
    const cityId = str(ctx.body, "city", { max: 60 });
    const kind = oneOf(ctx.body, "kind", ["product", "service"] as const);
    const sort = oneOf(ctx.body, "sort", ["relevance", "rating", "price_asc", "price_desc", "distance", "newest"] as const, "relevance")!;
    const page = Math.max(1, Number(ctx.body.page ?? 1) || 1);
    const pageSize = Math.min(MAX_PAGE_SIZE, Math.max(1, Number(ctx.body.page_size ?? 12) || 12));
    const priceMin = num(ctx.body, "price_min", { min: 0 });
    const priceMax = num(ctx.body, "price_max", { min: 0 });
    const ratingMin = num(ctx.body, "rating_min", { min: 0, max: 5 });
    const lat = num(ctx.body, "lat", { min: -90, max: 90 });
    const lng = num(ctx.body, "lng", { min: -180, max: 180 });
    const radiusKm = num(ctx.body, "radius_km", { min: 0, max: 500 });
    const { businesses, byBusiness, categoryMap } = await loadCatalogue(ctx.base44);
    let rows = businesses.map((business) => {
      const offerings = byBusiness.get(business.id) ?? [];
      const category = categoryMap.get(business.category_slug);
      const haystackName = [business.name, business.area, business.city].filter(Boolean).join(" ").toLowerCase();
      const haystackCategory = [category?.name, category?.slug].filter(Boolean).join(" ").toLowerCase();
      const haystackOfferings = offerings.map((o) => `${o.name} ${o.description ?? ""}`).join(" ").toLowerCase();
      const haystackDescription = String(business.description ?? "").toLowerCase();
      let score = 0;
      for (const term of terms) {
        score += 9 * termScore(term, haystackName, tokenize(haystackName));
        score += 6 * termScore(term, haystackOfferings, tokenize(haystackOfferings));
        score += 4 * termScore(term, haystackCategory, tokenize(haystackCategory));
        score += 1.5 * termScore(term, haystackDescription, tokenize(haystackDescription));
      }
      if (terms.length > 0 && score === 0) return null;
      const distance =
        lat !== null && lng !== null && business.lat != null && business.lng != null
          ? haversineKm({ lat, lng }, { lat: Number(business.lat), lng: Number(business.lng) })
          : null;
      return { business, offerings, score, distance };
    }).filter(Boolean) as Array<{ business: any; offerings: any[]; score: number; distance: number | null }>;
    if (categorySlug) rows = rows.filter((r) => r.business.category_slug === categorySlug);
    if (cityId) rows = rows.filter((r) => r.business.city_id === cityId);
    if (kind) rows = rows.filter((r) => r.offerings.some((o) => o.kind === kind));
    if (ratingMin !== null) rows = rows.filter((r) => Number(r.business.rating_avg ?? 0) >= ratingMin);
    if (radiusKm !== null && lat !== null && lng !== null) {
      rows = rows.filter((r) => r.distance !== null && r.distance <= radiusKm);
    }
    if (priceMin !== null || priceMax !== null) {
      rows = rows.filter((r) => {
        const price = lowestPrice(r.offerings);
        if (price === null) return false;
        if (priceMin !== null && price < priceMin) return false;
        if (priceMax !== null && price > priceMax) return false;
        return true;
      });
    }
    rows.sort((a, b) => {
      if (sort === "rating") return Number(b.business.rating_avg ?? 0) - Number(a.business.rating_avg ?? 0);
      if (sort === "price_asc") return (lowestPrice(a.offerings) ?? Infinity) - (lowestPrice(b.offerings) ?? Infinity);
      if (sort === "price_desc") return (lowestPrice(b.offerings) ?? -1) - (lowestPrice(a.offerings) ?? -1);
      if (sort === "distance") return (a.distance ?? Infinity) - (b.distance ?? Infinity);
      if (sort === "newest") return String(b.business.created_date).localeCompare(String(a.business.created_date));
      if (b.score !== a.score) return b.score - a.score;
      return Number(b.business.rating_avg ?? 0) - Number(a.business.rating_avg ?? 0);
    });
    const total = rows.length;
    const slice = rows.slice((page - 1) * pageSize, page * pageSize);
    const facets = new Map<string, number>();
    for (const row of rows) facets.set(row.business.category_slug, (facets.get(row.business.category_slug) ?? 0) + 1);
    return {
      query,
      total,
      page,
      page_size: pageSize,
      page_count: Math.max(1, Math.ceil(total / pageSize)),
      results: slice.map((row) => toCard(row.business, row.offerings, categoryMap, row.distance)),
      facets: Object.fromEntries(facets),
      took_ms: 0,
    };
  },
  async "catalog.suggest"(ctx) {
    const query = clean(str(ctx.body, "q", { max: 80 }));
    const terms = tokenize(query);
    if (!terms.length) return { suggestions: [] };
    const { businesses, byBusiness } = await loadCatalogue(ctx.base44);
    const out: Array<{ label: string; kind: string; slug: string }> = [];
    for (const business of businesses) {
      const haystack = business.name.toLowerCase();
      if (terms.every((term) => termScore(term, haystack, tokenize(haystack)) > 0)) {
        out.push({ label: business.name, kind: "business", slug: business.slug });
      }
      for (const offering of byBusiness.get(business.id) ?? []) {
        const offeringHay = `${offering.name}`.toLowerCase();
        if (out.length < 8 && terms.every((term) => termScore(term, offeringHay, tokenize(offeringHay)) > 0)) {
          out.push({ label: offering.name, kind: "offering", slug: business.slug });
        }
      }
      if (out.length >= 8) break;
    }
    return { suggestions: out.slice(0, 8) };
  },
  async "catalog.business"(ctx) {
    const slug = str(ctx.body, "slug", { required: true, max: 80 });
    const business = await findOne(ctx.base44, "Business", { slug });
    if (!business || business.status !== "approved") throw new ApiError("not_found", "Business not found", 404);
    const [offerings, reviews, categories, locations] = await Promise.all([
      pageAll(ctx.base44, "Offering", { business_id: business.id, status: "active" }),
      pageAll(ctx.base44, "Review", { business_id: business.id, status: "published" }),
      pageAll(ctx.base44, "Category", {}),
      pageAll(ctx.base44, "BusinessLocation", { business_id: business.id }),
    ]);
    const categoryMap = new Map(categories.map((c) => [c.slug, c]));
    const authorIds = [...new Set(reviews.map((r) => r.customer_user_id))];
    const authors = new Map<string, string>();
    await Promise.all(
      authorIds.map(async (id) => {
        const user = await ctx.base44.asServiceRole.entities.MarketUser.get(id).catch(() => null);
        if (user) authors.set(id, user.full_name);
      }),
    );
    const related = (await pageAll(ctx.base44, "Business", { status: "approved", category_slug: business.category_slug }))
      .filter((b) => b.id !== business.id)
      .slice(0, 4);
    return {
      business: {
        ...toCard(business, offerings, categoryMap),
        address: business.address ?? "",
        hours: business.hours ?? [],
        service_areas: business.service_areas ?? [],
        photo_urls: business.photo_urls ?? [],
        verification_level: business.verification_level ?? "none",
        description: business.description ?? "",
        owner_user_id: business.owner_user_id,
      },
      offerings: offerings.map((o) => ({
        id: o.id,
        kind: o.kind,
        name: o.name,
        slug: o.slug,
        description: o.description ?? "",
        price_inr: Number(o.price_inr),
        price_unit: o.price_unit ?? "",
        duration_min: o.duration_min ?? null,
        photos: o.photos ?? [],
        attributes: o.attributes ?? {},
      })),
      reviews: reviews
        .sort((a, b) => String(b.created_date).localeCompare(String(a.created_date)))
        .slice(0, 20)
        .map((r) => ({
          id: r.id,
          rating: Number(r.rating),
          title: r.title ?? "",
          body: r.body ?? "",
          author: authors.get(r.customer_user_id) ?? "Arizona customer",
          verified_booking: Boolean(r.verified_booking),
          created_date: r.created_date,
        })),
      locations,
      related: related.map((b) => toCard(b, [], categoryMap)),
    };
  },
  async "catalog.featured"(ctx) {
    const { businesses, byBusiness, categoryMap } = await loadCatalogue(ctx.base44);
    const sorted = businesses
      .slice()
      .sort((a, b) => Number(b.rating_avg ?? 0) - Number(a.rating_avg ?? 0) || Number(b.rating_count ?? 0) - Number(a.rating_count ?? 0));
    return { results: sorted.slice(0, 12).map((b) => toCard(b, byBusiness.get(b.id) ?? [], categoryMap)) };
  },
  async "saved.list"(ctx) {
    const user = await currentUser(ctx, { required: true });
    const saved = await pageAll(ctx.base44, "SavedBusiness", { user_id: user.id });
    if (!saved.length) return { results: [] };
    const { byBusiness, categoryMap } = await loadCatalogue(ctx.base44);
    const results = [];
    for (const row of saved) {
      const business = await ctx.base44.asServiceRole.entities.Business.get(row.business_id).catch(() => null);
      if (business) results.push(toCard(business, byBusiness.get(business.id) ?? [], categoryMap));
    }
    return { results };
  },
  async "saved.add"(ctx) {
    const user = await currentUser(ctx, { required: true });
    const businessId = str(ctx.body, "business_id", { required: true, max: 60 });
    const business = await ctx.base44.asServiceRole.entities.Business.get(businessId).catch(() => null);
    if (!business) throw new ApiError("not_found", "Business not found", 404);
    if (!(await findOne(ctx.base44, "SavedBusiness", { user_id: user.id, business_id: businessId }))) {
      await ctx.base44.asServiceRole.entities.SavedBusiness.create({ user_id: user.id, business_id: businessId });
    }
    return { saved: true };
  },
  async "saved.remove"(ctx) {
    const user = await currentUser(ctx, { required: true });
    const businessId = str(ctx.body, "business_id", { required: true, max: 60 });
    const row = await findOne(ctx.base44, "SavedBusiness", { user_id: user.id, business_id: businessId });
    if (row) await ctx.base44.asServiceRole.entities.SavedBusiness.delete(row.id);
    return { saved: false };
  },
  async "business.create"(ctx) {
    const user = await currentUser(ctx, { required: true });
    const name = clean(str(ctx.body, "name", { required: true, min: 2, max: 120 }));
    const description = clean(str(ctx.body, "description", { required: true, min: 30, max: 2000 }));
    const categorySlug = str(ctx.body, "category_slug", { required: true, max: 60 });
    const cityId = str(ctx.body, "city_id", { required: true, max: 60 });
    const address = clean(str(ctx.body, "address", { required: true, min: 5, max: 300 }));
    const area = clean(str(ctx.body, "area", { max: 80 }));
    const city = clean(str(ctx.body, "city", { max: 80 }));
    const phone = clean(str(ctx.body, "phone", { max: 30 }));
    const contactEmail = str(ctx.body, "email", { max: 254 });
    if (!(await findOne(ctx.base44, "Category", { slug: categorySlug }))) {
      throw new ApiError("validation", "Choose a valid category", 422, { category_slug: "Unknown category" });
    }
    let slug = slugify(name);
    if (!SLUG_RE.test(slug)) throw new ApiError("validation", "Name must contain letters", 422, { name: "Use letters" });
    let candidate = slug;
    let suffix = 1;
    while (await findOne(ctx.base44, "Business", { slug: candidate })) {
      candidate = `${slug}-${++suffix}`;
      if (suffix > 50) throw new ApiError("conflict", "Could not allocate a unique name", 409);
    }
    const hours = Array.isArray(ctx.body.hours) ? ctx.body.hours.slice(0, 7) : [];
    const business = await ctx.base44.asServiceRole.entities.Business.create({
      owner_user_id: user.id,
      name,
      slug: candidate,
      description,
      category_slug: categorySlug,
      subcategory_slugs: Array.isArray(ctx.body.subcategory_slugs) ? ctx.body.subcategory_slugs.slice(0, 8) : [],
      address,
      area,
      city,
      city_id: cityId,
      lat: num(ctx.body, "lat", { min: -90, max: 90 }) ?? null,
      lng: num(ctx.body, "lng", { min: -180, max: 180 }) ?? null,
      service_areas: Array.isArray(ctx.body.service_areas) ? ctx.body.service_areas.slice(0, 12) : [],
      phone,
      email: contactEmail,
      website: clean(str(ctx.body, "website", { max: 200 })),
      logo_url: str(ctx.body, "logo_url", { max: 500 }),
      photo_urls: Array.isArray(ctx.body.photo_urls) ? ctx.body.photo_urls.slice(0, 8) : [],
      hours,
      status: "pending",
      verification_level: user.email_verified ? "email" : "none",
      is_sample: false,
      rating_avg: 0,
      rating_count: 0,
    });
    await ctx.base44.asServiceRole.entities.BusinessLocation.create({
      business_id: business.id,
      label: "Main",
      address,
      area,
      city_id: cityId,
      lat: business.lat ?? null,
      lng: business.lng ?? null,
      phone,
      hours,
      primary: true,
    });
    if (user.role === "customer") {
      await ctx.base44.asServiceRole.entities.MarketUser.update(user.id, { role: "business_owner" });
    }
    const admins = (await pageAll(ctx.base44, "MarketUser", { role: "admin" })).slice(0, 10);
    await Promise.all(
      admins.map((admin) => notify(ctx.base44, admin.id, "moderation", "New business awaiting review", `${name} submitted a listing for approval.`, "/admin/applications", "Business", business.id)),
    );
    invalidateCatalogue();
    await notify(ctx.base44, user.id, "business", "Listing submitted", `${name} is pending administrator approval.`, "/partner/dashboard", "Business", business.id);
    return { business };
  },
  async "business.update"(ctx) {
    const user = await currentUser(ctx, { required: true });
    const businessId = str(ctx.body, "business_id", { required: true, max: 60 });
    const business = await ctx.base44.asServiceRole.entities.Business.get(businessId).catch(() => null);
    if (!business) throw new ApiError("not_found", "Business not found", 404);
    if (business.owner_user_id !== user.id && user.role !== "admin") throw new ApiError("forbidden", "Not your business", 403);
    const patch: Record<string, any> = {};
    if (ctx.body.name !== undefined) patch.name = clean(str(ctx.body, "name", { min: 2, max: 120 }));
    if (ctx.body.description !== undefined) patch.description = clean(str(ctx.body, "description", { min: 30, max: 2000 }));
    if (ctx.body.area !== undefined) patch.area = clean(str(ctx.body, "area", { max: 80 }));
    if (ctx.body.address !== undefined) patch.address = clean(str(ctx.body, "address", { min: 5, max: 300 }));
    if (ctx.body.phone !== undefined) patch.phone = clean(str(ctx.body, "phone", { max: 30 }));
    if (ctx.body.hours !== undefined && Array.isArray(ctx.body.hours)) patch.hours = ctx.body.hours.slice(0, 7);
    if (ctx.body.service_areas !== undefined && Array.isArray(ctx.body.service_areas)) patch.service_areas = ctx.body.service_areas.slice(0, 12);
    if (user.role === "admin" && ctx.body.status !== undefined) {
      patch.status = oneOf(ctx.body, "status", ["draft", "pending", "approved", "rejected", "suspended"] as const);
    }
    if (Object.keys(patch).length === 0) return { business };
    await ctx.base44.asServiceRole.entities.Business.update(businessId, patch);
    return { business: { ...business, ...patch } };
  },
  async "business.mine"(ctx) {
    const user = await currentUser(ctx, { required: true });
    const businesses = await pageAll(ctx.base44, "Business", { owner_user_id: user.id });
    if (!businesses.length) return { businesses: [] };
    const ids = new Set(businesses.map((b) => b.id));
    const offerings = (await pageAll(ctx.base44, "Offering", {})).filter((o) => ids.has(o.business_id));
    const bookings = (await pageAll(ctx.base44, "Booking", {})).filter((b) => ids.has(b.business_id));
    const enquiries = (await pageAll(ctx.base44, "Enquiry", {})).filter((e) => ids.has(e.business_id));
    const byBusiness = new Map<string, any[]>();
    for (const offering of offerings) {
      const list = byBusiness.get(offering.business_id) ?? [];
      list.push(offering);
      byBusiness.set(offering.business_id, list);
    }
    return {
      businesses: businesses.map((business) => ({
        ...business,
        offerings: byBusiness.get(business.id) ?? [],
        bookings_open: bookings.filter((b) => b.business_id === business.id && ["requested", "confirmed"].includes(b.status)).length,
        enquiries_open: enquiries.filter((e) => e.business_id === business.id && e.status === "open").length,
        revenue_inr: bookings
          .filter((b) => b.business_id === business.id && b.status === "completed")
          .reduce((sum, b) => sum + Number(b.price_inr ?? 0), 0),
      })),
    };
  },
  async "business.offering.create"(ctx) {
    const user = await currentUser(ctx, { required: true, roles: ["business_owner", "admin"] });
    const businessId = str(ctx.body, "business_id", { required: true, max: 60 });
    const business = await ctx.base44.asServiceRole.entities.Business.get(businessId).catch(() => null);
    if (!business) throw new ApiError("not_found", "Business not found", 404);
    if (business.owner_user_id !== user.id && user.role !== "admin") throw new ApiError("forbidden", "Not your business", 403);
    const offering = await ctx.base44.asServiceRole.entities.Offering.create({
      business_id: businessId,
      kind: oneOf(ctx.body, "kind", ["product", "service"] as const, "service")!,
      name: clean(str(ctx.body, "name", { required: true, min: 2, max: 140 })),
      slug: slugify(str(ctx.body, "name", { required: true, max: 140 })),
      description: clean(str(ctx.body, "description", { max: 1000 })),
      price_inr: num(ctx.body, "price_inr", { required: true, min: 0, max: 10_000_000 })!,
      price_unit: clean(str(ctx.body, "price_unit", { max: 40 })),
      duration_min: num(ctx.body, "duration_min", { min: 0, max: 1440 }) ?? null,
      capacity: num(ctx.body, "capacity", { min: 1, max: 10_000 }) ?? 1,
      photos: Array.isArray(ctx.body.photos) ? ctx.body.photos.slice(0, 6) : [],
      status: "active",
      is_sample: false,
    });
    invalidateCatalogue();
    return { offering };
  },
  async "business.offering.update"(ctx) {
    const user = await currentUser(ctx, { required: true });
    const offeringId = str(ctx.body, "offering_id", { required: true, max: 60 });
    const offering = await ctx.base44.asServiceRole.entities.Offering.get(offeringId).catch(() => null);
    if (!offering) throw new ApiError("not_found", "Offering not found", 404);
    const business = await ctx.base44.asServiceRole.entities.Business.get(offering.business_id).catch(() => null);
    if (!business || (business.owner_user_id !== user.id && user.role !== "admin")) throw new ApiError("forbidden", "Not your offering", 403);
    const patch: Record<string, any> = {};
    if (ctx.body.name !== undefined) patch.name = clean(str(ctx.body, "name", { min: 2, max: 140 }));
    if (ctx.body.description !== undefined) patch.description = clean(str(ctx.body, "description", { max: 1000 }));
    if (ctx.body.price_inr !== undefined) patch.price_inr = num(ctx.body, "price_inr", { required: true, min: 0, max: 10_000_000 });
    if (ctx.body.status !== undefined) patch.status = oneOf(ctx.body, "status", ["active", "inactive", "archived"] as const);
    await ctx.base44.asServiceRole.entities.Offering.update(offeringId, patch);
    invalidateCatalogue();
    return { offering: { ...offering, ...patch } };
  },
  async "business.availability.set"(ctx) {
    const user = await currentUser(ctx, { required: true });
    const businessId = str(ctx.body, "business_id", { required: true, max: 60 });
    const business = await ctx.base44.asServiceRole.entities.Business.get(businessId).catch(() => null);
    if (!business || (business.owner_user_id !== user.id && user.role !== "admin")) throw new ApiError("forbidden", "Not your business", 403);
    const slots = Array.isArray(ctx.body.slots) ? ctx.body.slots.slice(0, 60) : [];
    const existing = await pageAll(ctx.base44, "Availability", { business_id: businessId });
    await Promise.all(existing.map((slot) => ctx.base44.asServiceRole.entities.Availability.delete(slot.id)));
    const created = [];
    for (const slot of slots) {
      const weekday = Number(slot.weekday);
      const start = Number(slot.start_min);
      const end = Number(slot.end_min);
      if (!(weekday >= 0 && weekday <= 6) || !(start >= 0 && start < 1440) || !(end > start && end <= 1440)) {
        throw new ApiError("validation", "Invalid availability slot", 422);
      }
      created.push(
        await ctx.base44.asServiceRole.entities.Availability.create({
          business_id: businessId,
          offering_id: slot.offering_id ?? "",
          weekday,
          start_min: start,
          end_min: end,
          capacity: Math.max(1, Number(slot.capacity ?? 1)),
          active: true,
        }),
      );
    }
    return { slots: created };
  },
  async "business.analytics"(ctx) {
    const user = await currentUser(ctx, { required: true });
    const businessId = str(ctx.body, "business_id", { required: true, max: 60 });
    const business = await ctx.base44.asServiceRole.entities.Business.get(businessId).catch(() => null);
    if (!business || (business.owner_user_id !== user.id && user.role !== "admin")) throw new ApiError("forbidden", "Not your business", 403);
    const [bookings, enquiries, reviews, transactions] = await Promise.all([
      pageAll(ctx.base44, "Booking", { business_id: businessId }),
      pageAll(ctx.base44, "Enquiry", { business_id: businessId }),
      pageAll(ctx.base44, "Review", { business_id: businessId }),
      pageAll(ctx.base44, "Transaction", { business_id: businessId }),
    ]);
    const revenue = transactions.filter((t) => t.status === "captured").reduce((sum, t) => sum + Number(t.net_inr ?? 0), 0);
    const commission = transactions.reduce((sum, t) => sum + Number(t.commission_inr ?? 0), 0);
    return {
      bookings_total: bookings.length,
      bookings_confirmed: bookings.filter((b) => b.status === "confirmed").length,
      bookings_completed: bookings.filter((b) => b.status === "completed").length,
      enquiries_total: enquiries.length,
      enquiries_open: enquiries.filter((e) => e.status === "open").length,
      rating_avg: Number(business.rating_avg ?? 0),
      rating_count: reviews.filter((r) => r.status === "published").length,
      revenue_inr: revenue,
      commission_inr: commission,
    };
  },
  async "booking.create"(ctx) {
    const user = await currentUser(ctx, { required: true });
    if (!user.email_verified) throw new ApiError("email_unverified", "Verify your email before booking", 403);
    const businessId = str(ctx.body, "business_id", { required: true, max: 60 });
    const startsAt = str(ctx.body, "starts_at", { required: true, max: 40 });
    const startMs = Date.parse(startsAt);
    if (!Number.isFinite(startMs)) throw new ApiError("validation", "Invalid start time", 422, { starts_at: "Invalid date" });
    if (startMs < Date.now() + 1000 * 60 * 30) throw new ApiError("validation", "Choose a time at least 30 minutes ahead", 422);
    const business = await ctx.base44.asServiceRole.entities.Business.get(businessId).catch(() => null);
    if (!business || business.status !== "approved") throw new ApiError("not_found", "Business not available", 404);
    const offeringId = str(ctx.body, "offering_id", { max: 60 });
    let price = num(ctx.body, "price_inr", { min: 0, max: 10_000_000 }) ?? 0;
    let durationMin = 60;
    if (offeringId) {
      const offering = await ctx.base44.asServiceRole.entities.Offering.get(offeringId).catch(() => null);
      if (!offering || offering.business_id !== businessId) throw new ApiError("validation", "Unknown offering", 422);
      price = Number(offering.price_inr);
      durationMin = Number(offering.duration_min ?? 60) || 60;
    }
    const endMs = startMs + durationMin * 60_000;
    const rate = await getCommissionRate(ctx.base44);
    const existing = await pageAll(ctx.base44, "Booking", { business_id: businessId });
    const overlapping = existing.filter(
      (b) =>
        ["requested", "confirmed"].includes(b.status) &&
        (offeringId ? b.offering_id === offeringId : true) &&
        Date.parse(b.starts_at) < endMs &&
        Date.parse(b.ends_at ?? b.starts_at) > startMs,
    );
    if (overlapping.length > 0) {
      throw new ApiError("slot_taken", "That slot is already booked. Choose another time.", 409);
    }
    const booking = await ctx.base44.asServiceRole.entities.Booking.create({
      reference: reference("BK"),
      customer_user_id: user.id,
      business_id: businessId,
      offering_id: offeringId,
      starts_at: new Date(startMs).toISOString(),
      ends_at: new Date(endMs).toISOString(),
      party_size: Math.max(1, Number(ctx.body.party_size ?? 1)),
      notes: clean(str(ctx.body, "notes", { max: 1000 })),
      status: "requested",
      price_inr: price,
      commission_rate: rate,
      commission_inr: Math.round(price * rate * 100) / 100,
    });
    await ctx.base44.asServiceRole.entities.Transaction.create({
      reference: reference("TX"),
      booking_id: booking.id,
      business_id: businessId,
      customer_user_id: user.id,
      gross_inr: price,
      commission_rate: rate,
      commission_inr: Math.round(price * rate * 100) / 100,
      net_inr: Math.round(price * (1 - rate) * 100) / 100,
      status: "pending",
      provider: "sandbox",
      sandbox: true,
    });
    await notify(ctx.base44, business.owner_user_id, "booking", "New booking request", `${user.full_name} requested ${booking.reference}.`, "/partner/requests", "Booking", booking.id);
    await notify(ctx.base44, user.id, "booking", "Booking requested", `We sent your request to ${business.name}.`, "/account", "Booking", booking.id);
    return { booking };
  },
  async "booking.list"(ctx) {
    const user = await currentUser(ctx, { required: true });
    const scope = oneOf(ctx.body, "scope", ["customer", "business"] as const, "customer")!;
    let rows: any[];
    if (scope === "business") {
      const owned = await pageAll(ctx.base44, "Business", { owner_user_id: user.id });
      const ids = new Set(owned.map((b) => b.id));
      rows = (await pageAll(ctx.base44, "Booking", {})).filter((b) => ids.has(b.business_id));
      if (user.role === "admin") rows = await pageAll(ctx.base44, "Booking", {});
    } else {
      rows = await pageAll(ctx.base44, "Booking", { customer_user_id: user.id });
    }
    const businessIds = [...new Set(rows.map((r) => r.business_id))];
    const businesses = new Map<string, any>();
    await Promise.all(
      businessIds.map(async (id) => {
        const business = await ctx.base44.asServiceRole.entities.Business.get(id).catch(() => null);
        if (business) businesses.set(id, business);
      }),
    );
    return {
      bookings: rows
        .sort((a, b) => String(b.starts_at).localeCompare(String(a.starts_at)))
        .map((b) => ({
          ...b,
          business_name: businesses.get(b.business_id)?.name ?? "Business",
          business_slug: businesses.get(b.business_id)?.slug ?? "",
        })),
    };
  },
  async "booking.updateStatus"(ctx) {
    const user = await currentUser(ctx, { required: true });
    const bookingId = str(ctx.body, "booking_id", { required: true, max: 60 });
    const next = oneOf(ctx.body, "status", ["confirmed", "declined", "cancelled", "completed", "no_show"] as const)!;
    const booking = await ctx.base44.asServiceRole.entities.Booking.get(bookingId).catch(() => null);
    if (!booking) throw new ApiError("not_found", "Booking not found", 404);
    const business = await ctx.base44.asServiceRole.entities.Business.get(booking.business_id).catch(() => null);
    const isOwner = business?.owner_user_id === user.id;
    const isCustomer = booking.customer_user_id === user.id;
    if (!isOwner && !isCustomer && user.role !== "admin") throw new ApiError("forbidden", "Not your booking", 403);
    if (isCustomer && !isOwner && !["cancelled"].includes(next) && user.role !== "admin") {
      throw new ApiError("forbidden", "Customers can only cancel", 403);
    }
    await ctx.base44.asServiceRole.entities.Booking.update(bookingId, {
      status: next,
      cancelled_reason: next === "cancelled" ? clean(str(ctx.body, "reason", { max: 300 })) : booking.cancelled_reason ?? "",
      decided_at: nowIso(),
    });
    const transaction = await findOne(ctx.base44, "Transaction", { booking_id: bookingId });
    if (transaction) {
      if (next === "confirmed" && transaction.status === "pending") {
        await ctx.base44.asServiceRole.entities.Transaction.update(transaction.id, { status: "captured", provider_ref: `sbx_${transaction.reference}` });
        await ctx.base44.asServiceRole.entities.LedgerEntry.create({
          transaction_id: transaction.id,
          kind: "charge",
          amount_inr: transaction.gross_inr,
          balance_after_inr: transaction.gross_inr,
          note: "Sandbox capture",
        });
        await ctx.base44.asServiceRole.entities.LedgerEntry.create({
          transaction_id: transaction.id,
          kind: "commission",
          amount_inr: transaction.commission_inr,
          balance_after_inr: transaction.net_inr,
          note: "Platform commission",
        });
      }
      if (next === "cancelled" && ["pending", "captured"].includes(transaction.status)) {
        await ctx.base44.asServiceRole.entities.Transaction.update(transaction.id, {
          status: "refunded",
          refunded_inr: transaction.gross_inr,
        });
        await ctx.base44.asServiceRole.entities.LedgerEntry.create({
          transaction_id: transaction.id,
          kind: "refund",
          amount_inr: -Number(transaction.gross_inr),
          balance_after_inr: 0,
          note: "Booking cancelled",
        });
      }
    }
    const notifyUser = isOwner ? booking.customer_user_id : business?.owner_user_id;
    await notify(ctx.base44, notifyUser, "booking", `Booking ${next}`, `${booking.reference} is now ${next.replace(/_/g, " ")}.`, isOwner ? "/account" : "/partner/requests", "Booking", bookingId);
    return { booking: { ...booking, status: next } };
  },
  async "enquiry.create"(ctx) {
    const user = await currentUser(ctx, { required: true });
    const businessId = str(ctx.body, "business_id", { required: true, max: 60 });
    const business = await ctx.base44.asServiceRole.entities.Business.get(businessId).catch(() => null);
    if (!business || business.status !== "approved") throw new ApiError("not_found", "Business not available", 404);
    const message = clean(str(ctx.body, "message", { required: true, min: 10, max: 2000 }));
    const recent = await pageAll(ctx.base44, "Enquiry", { customer_user_id: user.id, business_id: businessId });
    const duplicate = recent.find((e) => e.message === message && Date.now() - Date.parse(e.created_date) < 1000 * 60 * 10);
    if (duplicate) throw new ApiError("duplicate", "You already sent this enquiry", 409);
    const enquiry = await ctx.base44.asServiceRole.entities.Enquiry.create({
      reference: reference("EN"),
      customer_user_id: user.id,
      business_id: businessId,
      offering_id: str(ctx.body, "offering_id", { max: 60 }),
      subject: clean(str(ctx.body, "subject", { max: 140 })),
      message,
      contact_email: user.email,
      contact_phone: clean(str(ctx.body, "contact_phone", { max: 30 })),
      status: "open",
    });
    await notify(ctx.base44, business.owner_user_id, "enquiry", "New enquiry", `${user.full_name}: ${message.slice(0, 90)}`, "/partner/requests", "Enquiry", enquiry.id);
    return { enquiry };
  },
  async "enquiry.list"(ctx) {
    const user = await currentUser(ctx, { required: true });
    const scope = oneOf(ctx.body, "scope", ["customer", "business"] as const, "customer")!;
    let rows: any[];
    if (scope === "business") {
      const owned = await pageAll(ctx.base44, "Business", { owner_user_id: user.id });
      const ids = new Set(owned.map((b) => b.id));
      rows = (await pageAll(ctx.base44, "Enquiry", {})).filter((e) => ids.has(e.business_id));
    } else {
      rows = await pageAll(ctx.base44, "Enquiry", { customer_user_id: user.id });
    }
    return { enquiries: rows.sort((a, b) => String(b.created_date).localeCompare(String(a.created_date))) };
  },
  async "enquiry.respond"(ctx) {
    const user = await currentUser(ctx, { required: true });
    const enquiryId = str(ctx.body, "enquiry_id", { required: true, max: 60 });
    const enquiry = await ctx.base44.asServiceRole.entities.Enquiry.get(enquiryId).catch(() => null);
    if (!enquiry) throw new ApiError("not_found", "Enquiry not found", 404);
    const business = await ctx.base44.asServiceRole.entities.Business.get(enquiry.business_id).catch(() => null);
    if (business?.owner_user_id !== user.id && user.role !== "admin") throw new ApiError("forbidden", "Not your enquiry", 403);
    const response = clean(str(ctx.body, "response", { required: true, min: 2, max: 2000 }));
    await ctx.base44.asServiceRole.entities.Enquiry.update(enquiryId, {
      status: "responded",
      response,
      responded_at: nowIso(),
    });
    await notify(ctx.base44, enquiry.customer_user_id, "enquiry", "Business replied", response.slice(0, 120), "/account", "Enquiry", enquiryId);
    return { enquiry: { ...enquiry, status: "responded", response } };
  },
  async "review.create"(ctx) {
    const user = await currentUser(ctx, { required: true });
    const businessId = str(ctx.body, "business_id", { required: true, max: 60 });
    const rating = num(ctx.body, "rating", { required: true, min: 1, max: 5 })!;
    const business = await ctx.base44.asServiceRole.entities.Business.get(businessId).catch(() => null);
    if (!business || business.status !== "approved") throw new ApiError("not_found", "Business not available", 404);
    const bookings = await pageAll(ctx.base44, "Booking", { customer_user_id: user.id, business_id: businessId });
    const completed = bookings.find((b) => b.status === "completed");
    if (!completed) throw new ApiError("forbidden", "You can review after a completed booking", 403);
    if (await findOne(ctx.base44, "Review", { customer_user_id: user.id, business_id: businessId })) {
      throw new ApiError("duplicate", "You already reviewed this business", 409);
    }
    const review = await ctx.base44.asServiceRole.entities.Review.create({
      business_id: businessId,
      offering_id: completed.offering_id ?? "",
      customer_user_id: user.id,
      booking_id: completed.id,
      rating,
      title: clean(str(ctx.body, "title", { max: 140 })),
      body: clean(str(ctx.body, "body", { max: 2000 })),
      status: "published",
      verified_booking: true,
    });
    const published = await pageAll(ctx.base44, "Review", { business_id: businessId, status: "published" });
    const avg = published.reduce((sum, r) => sum + Number(r.rating), 0) / published.length;
    await ctx.base44.asServiceRole.entities.Business.update(businessId, {
      rating_avg: Math.round(avg * 100) / 100,
      rating_count: published.length,
    });
    invalidateCatalogue();
    return { review };
  },
  async "review.list"(ctx) {
    const businessId = str(ctx.body, "business_id", { required: true, max: 60 });
    const reviews = await pageAll(ctx.base44, "Review", { business_id: businessId, status: "published" });
    return { reviews: reviews.sort((a, b) => String(b.created_date).localeCompare(String(a.created_date))) };
  },
  async "notification.list"(ctx) {
    const user = await currentUser(ctx, { required: true });
    const rows = await pageAll(ctx.base44, "Notification", { user_id: user.id });
    return {
      notifications: rows.sort((a, b) => String(b.created_date).localeCompare(String(a.created_date))).slice(0, 50),
      unread: rows.filter((n) => !n.read_at).length,
    };
  },
  async "notification.read"(ctx) {
    const user = await currentUser(ctx, { required: true });
    const id = str(ctx.body, "notification_id", { max: 60 });
    if (id) {
      const row = await ctx.base44.asServiceRole.entities.Notification.get(id).catch(() => null);
      if (row && row.user_id === user.id) await ctx.base44.asServiceRole.entities.Notification.update(id, { read_at: nowIso() });
    } else {
      const rows = await pageAll(ctx.base44, "Notification", { user_id: user.id });
      await Promise.all(
        rows.filter((n) => !n.read_at).map((n) => ctx.base44.asServiceRole.entities.Notification.update(n.id, { read_at: nowIso() })),
      );
    }
    return { read: true };
  },
  async "order.create"(ctx) {
    const user = await currentUser(ctx, { required: true });
    const businessId = str(ctx.body, "business_id", { required: true, max: 60 });
    const business = await ctx.base44.asServiceRole.entities.Business.get(businessId).catch(() => null);
    if (!business || business.status !== "approved") throw new ApiError("not_found", "Business not available", 404);
    const items = Array.isArray(ctx.body.items) ? ctx.body.items.slice(0, 20) : [];
    if (!items.length) throw new ApiError("validation", "Cart is empty", 422);
    let subtotal = 0;
    const resolved = [];
    for (const item of items) {
      const offering = await ctx.base44.asServiceRole.entities.Offering.get(String(item.offering_id)).catch(() => null);
      if (!offering || offering.business_id !== businessId || offering.status !== "active") {
        throw new ApiError("validation", "An item in your cart is no longer available", 422);
      }
      const quantity = Math.min(50, Math.max(1, Number(item.quantity ?? 1)));
      subtotal += Number(offering.price_inr) * quantity;
      resolved.push({ offering_id: offering.id, name: offering.name, price_inr: Number(offering.price_inr), quantity });
    }
    const rate = await getCommissionRate(ctx.base44);
    const order = await ctx.base44.asServiceRole.entities.Order.create({
      reference: reference("OR"),
      customer_user_id: user.id,
      business_id: businessId,
      items: resolved,
      subtotal_inr: subtotal,
      commission_rate: rate,
      commission_inr: Math.round(subtotal * rate * 100) / 100,
      status: "placed",
      fulfilment: clean(str(ctx.body, "fulfilment", { max: 40 })),
      notes: clean(str(ctx.body, "notes", { max: 500 })),
    });
    await notify(ctx.base44, business.owner_user_id, "order", "New order", `${user.full_name} placed ${order.reference}.`, "/partner/dashboard", "Order", order.id);
    return { order };
  },
  async "order.list"(ctx) {
    const user = await currentUser(ctx, { required: true });
    const rows = await pageAll(ctx.base44, "Order", { customer_user_id: user.id });
    return { orders: rows.sort((a, b) => String(b.created_date).localeCompare(String(a.created_date))) };
  },
  async "transaction.list"(ctx) {
    const user = await currentUser(ctx, { required: true });
    let rows = await pageAll(ctx.base44, "Transaction", {});
    if (user.role === "business_owner") {
      const owned = await pageAll(ctx.base44, "Business", { owner_user_id: user.id });
      const ids = new Set(owned.map((b) => b.id));
      rows = rows.filter((t) => ids.has(t.business_id));
    } else if (user.role !== "admin") {
      rows = rows.filter((t) => t.customer_user_id === user.id);
    }
    const rate = await getCommissionRate(ctx.base44);
    return {
      commission_rate: rate,
      transactions: rows.sort((a, b) => String(b.created_date).localeCompare(String(a.created_date))).slice(0, 100),
    };
  },
  async "dispute.create"(ctx) {
    const user = await currentUser(ctx, { required: true });
    const reason = clean(str(ctx.body, "reason", { required: true, min: 5, max: 120 }));
    const dispute = await ctx.base44.asServiceRole.entities.Dispute.create({
      reference: reference("DS"),
      raised_by_user_id: user.id,
      against_business_id: str(ctx.body, "business_id", { max: 60 }),
      booking_id: str(ctx.body, "booking_id", { max: 60 }),
      reason,
      details: clean(str(ctx.body, "details", { max: 2000 })),
      status: "open",
    });
    const admins = (await pageAll(ctx.base44, "MarketUser", { role: "admin" })).slice(0, 10);
    await Promise.all(admins.map((admin) => notify(ctx.base44, admin.id, "dispute", "New dispute", reason, "/admin/reports", "Dispute", dispute.id)));
    return { dispute };
  },
  async "admin.stats"(ctx) {
    const admin = await currentUser(ctx, { required: true, roles: ["admin"] });
    const [users, businesses, bookings, enquiries, reviews, transactions, disputes] = await Promise.all([
      pageAll(ctx.base44, "MarketUser", {}),
      pageAll(ctx.base44, "Business", {}),
      pageAll(ctx.base44, "Booking", {}),
      pageAll(ctx.base44, "Enquiry", {}),
      pageAll(ctx.base44, "Review", {}),
      pageAll(ctx.base44, "Transaction", {}),
      pageAll(ctx.base44, "Dispute", {}),
    ]);
    const gmv = transactions.filter((t) => t.status === "captured").reduce((sum, t) => sum + Number(t.gross_inr ?? 0), 0);
    const commission = transactions.filter((t) => t.status === "captured").reduce((sum, t) => sum + Number(t.commission_inr ?? 0), 0);
    await audit(ctx, admin, "admin.stats.view", "Platform", "");
    return {
      users: users.length,
      customers: users.filter((u) => u.role === "customer").length,
      owners: users.filter((u) => u.role === "business_owner").length,
      admins: users.filter((u) => u.role === "admin").length,
      businesses: businesses.length,
      pending_businesses: businesses.filter((b) => b.status === "pending").length,
      approved_businesses: businesses.filter((b) => b.status === "approved").length,
      bookings: bookings.length,
      bookings_open: bookings.filter((b) => ["requested", "confirmed"].includes(b.status)).length,
      enquiries_open: enquiries.filter((e) => e.status === "open").length,
      reviews: reviews.length,
      gmv_inr: Math.round(gmv * 100) / 100,
      commission_inr: Math.round(commission * 100) / 100,
      open_disputes: disputes.filter((d) => ["open", "investigating"].includes(d.status)).length,
      commission_rate: await getCommissionRate(ctx.base44),
    };
  },
  async "admin.users"(ctx) {
    await currentUser(ctx, { required: true, roles: ["admin"] });
    const users = await pageAll(ctx.base44, "MarketUser", {});
    return {
      users: users
        .sort((a, b) => String(b.created_date).localeCompare(String(a.created_date)))
        .map((u) => ({ ...publicUser(u), failed_login_count: u.failed_login_count ?? 0 })),
    };
  },
  async "admin.user.update"(ctx) {
    const admin = await currentUser(ctx, { required: true, roles: ["admin"] });
    const userId = str(ctx.body, "user_id", { required: true, max: 60 });
    const target = await ctx.base44.asServiceRole.entities.MarketUser.get(userId).catch(() => null);
    if (!target) throw new ApiError("not_found", "User not found", 404);
    const patch: Record<string, any> = {};
    if (ctx.body.role !== undefined) patch.role = oneOf(ctx.body, "role", ["customer", "business_owner", "admin"] as const);
    if (ctx.body.status !== undefined) patch.status = oneOf(ctx.body, "status", ["active", "suspended", "deleted"] as const);
    if (target.id === admin.id && patch.role && patch.role !== "admin") {
      throw new ApiError("forbidden", "You cannot remove your own admin role", 403);
    }
    await ctx.base44.asServiceRole.entities.MarketUser.update(userId, patch);
    if (patch.status === "suspended") {
      const sessions = await pageAll(ctx.base44, "MarketSession", { user_id: userId });
      await Promise.all(sessions.filter((s) => !s.revoked).map((s) => ctx.base44.asServiceRole.entities.MarketSession.update(s.id, { revoked: true })));
    }
    await audit(ctx, admin, "user.update", "MarketUser", userId, { role: target.role, status: target.status }, patch);
    return { user: publicUser({ ...target, ...patch }) };
  },
  async "admin.businesses"(ctx) {
    await currentUser(ctx, { required: true, roles: ["admin"] });
    const status = oneOf(ctx.body, "status", ["draft", "pending", "approved", "rejected", "suspended"] as const);
    const rows = await pageAll(ctx.base44, "Business", status ? { status } : {});
    const owners = new Map<string, string>();
    await Promise.all(
      [...new Set(rows.map((r) => r.owner_user_id))].map(async (id) => {
        const user = await ctx.base44.asServiceRole.entities.MarketUser.get(id).catch(() => null);
        if (user) owners.set(id, `${user.full_name} · ${user.email}`);
      }),
    );
    return {
      businesses: rows
        .sort((a, b) => String(b.created_date).localeCompare(String(a.created_date)))
        .map((b) => ({ ...b, owner_label: owners.get(b.owner_user_id) ?? "Unknown owner" })),
    };
  },
  async "admin.business.decide"(ctx) {
    const admin = await currentUser(ctx, { required: true, roles: ["admin"] });
    const businessId = str(ctx.body, "business_id", { required: true, max: 60 });
    const decision = oneOf(ctx.body, "decision", ["approved", "rejected", "suspended", "pending"] as const)!;
    const business = await ctx.base44.asServiceRole.entities.Business.get(businessId).catch(() => null);
    if (!business) throw new ApiError("not_found", "Business not found", 404);
    const note = clean(str(ctx.body, "note", { max: 500 }));
    await ctx.base44.asServiceRole.entities.Business.update(businessId, {
      status: decision,
      review_note: note,
      approved_at: decision === "approved" ? nowIso() : business.approved_at ?? "",
      approved_by: decision === "approved" ? admin.id : business.approved_by ?? "",
      verification_level: decision === "approved" ? "documents" : business.verification_level ?? "none",
    });
    await notify(
      ctx.base44,
      business.owner_user_id,
      "moderation",
      `Listing ${decision}`,
      note || `Your listing ${business.name} is now ${decision}.`,
      "/partner/dashboard",
      "Business",
      businessId,
    );
    invalidateCatalogue();
    await audit(ctx, admin, `business.${decision}`, "Business", businessId, { status: business.status }, { status: decision, note });
    return { business: { ...business, status: decision } };
  },
  async "admin.reviews"(ctx) {
    await currentUser(ctx, { required: true, roles: ["admin"] });
    const rows = await pageAll(ctx.base44, "Review", {});
    return { reviews: rows.sort((a, b) => String(b.created_date).localeCompare(String(a.created_date))).slice(0, 100) };
  },
  async "admin.review.moderate"(ctx) {
    const admin = await currentUser(ctx, { required: true, roles: ["admin"] });
    const reviewId = str(ctx.body, "review_id", { required: true, max: 60 });
    const status = oneOf(ctx.body, "status", ["published", "hidden", "flagged"] as const)!;
    const review = await ctx.base44.asServiceRole.entities.Review.get(reviewId).catch(() => null);
    if (!review) throw new ApiError("not_found", "Review not found", 404);
    await ctx.base44.asServiceRole.entities.Review.update(reviewId, { status });
    const published = await pageAll(ctx.base44, "Review", { business_id: review.business_id, status: "published" });
    const avg = published.length ? published.reduce((sum, r) => sum + Number(r.rating), 0) / published.length : 0;
    await ctx.base44.asServiceRole.entities.Business.update(review.business_id, {
      rating_avg: Math.round(avg * 100) / 100,
      rating_count: published.length,
    });
    invalidateCatalogue();
    await audit(ctx, admin, "review.moderate", "Review", reviewId, { status: review.status }, { status });
    return { review: { ...review, status } };
  },
  async "admin.disputes"(ctx) {
    await currentUser(ctx, { required: true, roles: ["admin"] });
    const rows = await pageAll(ctx.base44, "Dispute", {});
    return { disputes: rows.sort((a, b) => String(b.created_date).localeCompare(String(a.created_date))) };
  },
  async "admin.dispute.resolve"(ctx) {
    const admin = await currentUser(ctx, { required: true, roles: ["admin"] });
    const disputeId = str(ctx.body, "dispute_id", { required: true, max: 60 });
    const status = oneOf(ctx.body, "status", ["investigating", "resolved", "rejected"] as const)!;
    const dispute = await ctx.base44.asServiceRole.entities.Dispute.get(disputeId).catch(() => null);
    if (!dispute) throw new ApiError("not_found", "Dispute not found", 404);
    const resolution = clean(str(ctx.body, "resolution", { max: 2000 }));
    await ctx.base44.asServiceRole.entities.Dispute.update(disputeId, {
      status,
      resolution,
      resolved_by: admin.id,
      resolved_at: nowIso(),
    });
    await notify(ctx.base44, dispute.raised_by_user_id, "dispute", `Dispute ${status}`, resolution || "Your dispute was updated.", "/account", "Dispute", disputeId);
    await audit(ctx, admin, `dispute.${status}`, "Dispute", disputeId, { status: dispute.status }, { status, resolution });
    return { dispute: { ...dispute, status, resolution } };
  },
  async "admin.audit"(ctx) {
    await currentUser(ctx, { required: true, roles: ["admin"] });
    const rows = await pageAll(ctx.base44, "AdminAuditLog", {});
    return { entries: rows.sort((a, b) => String(b.created_date).localeCompare(String(a.created_date))).slice(0, 100) };
  },
  async "admin.settings"(ctx) {
    await currentUser(ctx, { required: true, roles: ["admin"] });
    return { commission_rate: await getCommissionRate(ctx.base44), payments_enabled: false };
  },
  async "admin.settings.commission"(ctx) {
    const admin = await currentUser(ctx, { required: true, roles: ["admin"] });
    const rate = num(ctx.body, "rate", { required: true, min: 0, max: 0.25 })!;
    const existing = await findOne(ctx.base44, "PlatformSetting", { key: "commission" });
    const value = { default_rate: rate, updated_at: nowIso() };
    if (existing) {
      await ctx.base44.asServiceRole.entities.PlatformSetting.update(existing.id, { value, updated_by: admin.id });
    } else {
      await ctx.base44.asServiceRole.entities.PlatformSetting.create({ key: "commission", value, updated_by: admin.id });
    }
    await audit(ctx, admin, "settings.commission", "PlatformSetting", "commission", existing?.value ?? null, value);
    return { commission_rate: rate };
  },
  async "admin.categories.create"(ctx) {
    const admin = await currentUser(ctx, { required: true, roles: ["admin"] });
    const slug = slugify(str(ctx.body, "name", { required: true, max: 60 }));
    if (!SLUG_RE.test(slug)) throw new ApiError("validation", "Invalid category name", 422);
    if (await findOne(ctx.base44, "Category", { slug })) throw new ApiError("conflict", "Category already exists", 409);
    const category = await ctx.base44.asServiceRole.entities.Category.create({
      slug,
      name: clean(str(ctx.body, "name", { required: true, max: 60 })),
      description: clean(str(ctx.body, "description", { max: 300 })),
      icon: clean(str(ctx.body, "icon", { max: 40 })) || "Tag",
      tint: Array.isArray(ctx.body.tint) ? ctx.body.tint.slice(0, 2) : ["#1B3358", "#2E5480"],
      parent_slug: clean(str(ctx.body, "parent_slug", { max: 60 })),
      sort_order: num(ctx.body, "sort_order", { min: 0, max: 999 }) ?? 99,
      active: true,
    });
    await audit(ctx, admin, "category.create", "Category", category.id, null, { slug });
    return { category };
  },
};
function cors(origin: string | null): Record<string, string> {
  return {
    "access-control-allow-origin": origin ?? "*",
    "access-control-allow-headers": "content-type, x-arizona-session, authorization",
    "access-control-allow-methods": "POST, GET, OPTIONS",
    "access-control-max-age": "86400",
    vary: "origin",
  };
}
Deno.serve(async (req: Request) => {
  const origin = req.headers.get("origin");
  const headers = { ...cors(origin), "content-type": "application/json", "cache-control": "no-store" };
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers });
  const started = Date.now();
  let debug = false;
  try {
    let body: Record<string, any> = {};
    if (req.method === "POST") {
      const raw = await req.text();
      if (raw.length > 200_000) throw new ApiError("payload_too_large", "Request body is too large", 413);
      body = raw ? JSON.parse(raw) : {};
    } else {
      const url = new URL(req.url);
      body = Object.fromEntries(url.searchParams.entries());
    }
    debug = body.debug === true;
    const action = String(body.action ?? "").trim();
    if (!action) throw new ApiError("bad_request", "Missing action", 400);
    const handler = ACTIONS[action];
    if (!handler) throw new ApiError("unknown_action", `Unknown action: ${action}`, 404);
    const base44 = createClientFromRequest(req);
    const ctx: Ctx = {
      base44,
      req,
      ip: (req.headers.get("x-forwarded-for") ?? req.headers.get("x-real-ip") ?? "unknown").split(",")[0].trim(),
      userAgent: req.headers.get("user-agent") ?? "unknown",
      body,
    };
    const data = await handler(ctx);
    return new Response(JSON.stringify({ ok: true, ...data, took_ms: Date.now() - started }), { status: 200, headers });
  } catch (error) {
    if (error instanceof ApiError) {
      return new Response(
        JSON.stringify({ ok: false, error: { code: error.code, message: error.message, fields: error.fields ?? null } }),
        { status: error.status, headers },
      );
    }
    console.error("arizonaApi failure", error);
    const detail = error instanceof Error ? `${error.name}: ${error.message}` : String(error);
    return new Response(
      JSON.stringify({
        ok: false,
        error: { code: "server_error", message: "Something went wrong. Please try again.", detail: debug ? detail : undefined },
      }),
      { status: 500, headers },
    );
  }
});
