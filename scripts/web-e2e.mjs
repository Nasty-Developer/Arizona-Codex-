/**
 * Web-level end-to-end checks against a deployed Arizona build.
 *
 *   BASE=https://arizona-demo.vercel.app node scripts/web-e2e.mjs
 *
 * Covers: public rendering from the database, session cookies, booking through
 * the browser-facing proxy, role-gated admin pages, business onboarding with
 * admin approval, and that private surfaces are never publicly cacheable.
 */
const BASE = process.env.BASE ?? "https://arizona-demo.vercel.app";
const stamp = Date.now().toString(36);
const results = [];
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function check(name, ok, detail = "") {
  results.push({ name, ok, detail });
  console.log(`  ${ok ? "ok  " : "FAIL"} ${name}${detail && !ok ? ` — ${detail}` : ""}`);
}

function cookieJar() {
  let cookie = "";
  return {
    header: () => (cookie ? { cookie } : {}),
    absorb: (response) => {
      const raw = response.headers.getSetCookie?.() ?? [];
      for (const entry of raw) {
        const pair = entry.split(";")[0];
        if (pair.startsWith("arizona_session=")) {
          cookie = pair.endsWith("arizona_session=") ? "" : pair;
        }
      }
    },
    get: () => cookie,
  };
}

async function api(action, payload = {}, jar) {
  const response = await fetch(`${BASE}/api/az/${action}`, {
    method: "POST",
    headers: { "content-type": "application/json", ...(jar ? jar.header() : {}) },
    body: JSON.stringify(payload),
  });
  if (jar) jar.absorb(response);
  const body = await response.json().catch(() => ({}));
  return { status: response.status, body };
}

async function page(path, jar) {
  const response = await fetch(`${BASE}${path}`, { headers: jar ? jar.header() : {}, redirect: "manual" });
  const html = await response.text();
  return { status: response.status, html, headers: response.headers };
}

async function main() {
  console.log(`\nArizona web E2E → ${BASE}\n`);

  /* ---------------- public rendering ---------------- */
  const home = await page("/");
  check("home renders", home.status === 200);
  check("home shows a database listing", /Copperline Home|Anaya|Northwind/.test(home.html));
  check("home has no prototype banner", !/Frontend prototype|synthetic demo data/i.test(home.html));
  await sleep(900);

  const discover = await page("/discover?q=clean");
  check("discover search renders", discover.status === 200 && /Copperline|Clean/i.test(discover.html));
  await sleep(900);

  const categories = await page("/categories");
  check("categories come from the database", categories.status === 200 && /businesses?/.test(categories.html));
  await sleep(900);

  const detail = await page("/business/copperline-home");
  check("business detail renders offerings", detail.status === 200 && /2BHK deep clean/.test(detail.html));
  check("detail does not leak owner ids", !/owner_user_id/.test(detail.html));
  await sleep(900);

  /* ---------------- customer session ---------------- */
  const jar = cookieJar();
  const email = `web.${stamp}@arizona.example`;
  const register = await api("auth.register", { email, password: "WebFlow2026x", full_name: "Web Flow", city: "mumbai" }, jar);
  check("register through the site proxy", register.status === 200 && register.body.ok === true, JSON.stringify(register.body).slice(0, 120));
  check("session cookie is set", jar.get().startsWith("arizona_session="));
  await sleep(900);

  const verify = await api("auth.verifyEmail", { token: register.body.verification_token }, jar);
  check("email verification", verify.status === 200 && verify.body.ok === true);
  await sleep(900);

  const me = await api("auth.me", {}, jar);
  check("session resolves to the customer", me.body.user?.email === email);
  await sleep(900);

  const account = await page("/account", jar);
  check("account page renders the profile", account.status === 200 && /Web/.test(account.html));
  await sleep(900);

  const detailApi = await api("catalog.business", { slug: "copperline-home" });
  const businessId = detailApi.body.business?.id;
  const offeringId = detailApi.body.offerings?.[0]?.id;
  const when = new Date(Date.now() + (5 + Math.random() * 3) * 86_400_000 + Math.floor(Math.random() * 240) * 60_000).toISOString();
  const booking = await api("booking.create", { business_id: businessId, offering_id: offeringId, starts_at: when, party_size: 2 }, jar);
  check("booking created through the site", booking.status === 200 && /^BK-/.test(booking.body.booking?.reference ?? ""), JSON.stringify(booking.body).slice(0, 140));
  const reference = booking.body.booking?.reference;
  await sleep(900);

  const accountAfter = await page("/account", jar);
  check("booking appears in the customer account", accountAfter.html.includes(reference ?? "no-ref"));
  await sleep(900);

  const duplicate = await api("booking.create", { business_id: businessId, offering_id: offeringId, starts_at: when, party_size: 2 }, jar);
  check("duplicate slot is rejected", duplicate.status === 409, String(duplicate.status));
  await sleep(900);

  const forbidden = await api("admin.stats", {}, jar);
  check("customer cannot read admin stats", forbidden.status === 403, String(forbidden.status));
  await sleep(900);

  /* ---------------- admin ---------------- */
  const guestAdmin = await page("/admin");
  check("admin gate blocks signed-out visitors", /Administrator access only/.test(guestAdmin.html));
  await sleep(900);

  const adminJar = cookieJar();
  const adminLogin = await api("auth.login", { email: "admin@arizona.example", password: "ArizonaAdmin2026" }, adminJar);
  check("admin signs in", adminLogin.status === 200 && adminLogin.body.user?.role === "admin");
  await sleep(900);

  const adminPage = await page("/admin", adminJar);
  check("admin overview renders live stats", adminPage.status === 200 && /Approved businesses|Users/i.test(adminPage.html));
  await sleep(900);

  const applications = await page("/admin/applications", adminJar);
  check("admin applications page renders", applications.status === 200);
  await sleep(900);

  /* ---------------- business onboarding ---------------- */
  const ownerJar = cookieJar();
  const ownerEmail = `owner.${stamp}@arizona.example`;
  const ownerRegister = await api("auth.register", { email: ownerEmail, password: "OwnerFlow2026x", full_name: "Owner Flow", city: "pune" }, ownerJar);
  await api("auth.verifyEmail", { token: ownerRegister.body.verification_token }, ownerJar);
  await sleep(900);

  const name = `E2E Studio ${stamp}`;
  const created = await api(
    "business.create",
    {
      name,
      description: "A studio created by the automated end-to-end test to prove onboarding and approval work.",
      category_slug: "creative",
      city_id: "pune",
      address: "9 Riverfront, Pune",
      area: "Riverfront",
      phone: "+91 90000 20002",
      email: ownerEmail,
    },
    ownerJar,
  );
  check("owner submits a business", created.status === 200 && created.body.business?.status === "pending", JSON.stringify(created.body).slice(0, 160));
  const newSlug = created.body.business?.slug;
  await sleep(900);

  const hidden = await page(`/business/${newSlug}`);
  check("pending listing is hidden from the public", /not found/i.test(hidden.html) && (hidden.headers.get("x-robots-tag") ?? "").includes("noindex"), `status ${hidden.status}`);
  await sleep(900);

  const decide = await api("admin.business.decide", { business_id: created.body.business?.id, decision: "approved", note: "E2E approval" }, adminJar);
  check("admin approves the business", decide.status === 200 && decide.body.ok === true);
  await sleep(1200);

  const live = await page(`/business/${newSlug}`);
  check("approved listing is publicly visible", live.status === 200 && live.html.includes(name), String(live.status));

  /* ---------------- caching and privacy ---------------- */
  const privatePaths = ["/account", "/admin", "/saved"];
  for (const path of privatePaths) {
    const response = await page(path, jar);
    const cache = `${response.headers.get("cache-control") ?? ""}`.toLowerCase();
    const publiclyCacheable = /public/.test(cache) && !/no-store|private|s-maxage=0/.test(cache);
    check(`${path} is not publicly cacheable`, !publiclyCacheable, cache || "no header");
    await sleep(600);
  }

  const meHeaders = await fetch(`${BASE}/api/az/auth.me`, {
    method: "POST",
    headers: { "content-type": "application/json", ...jar.header() },
    body: "{}",
  });
  const meCache = `${meHeaders.headers.get("cache-control") ?? ""}`.toLowerCase();
  check("session endpoint is not publicly cacheable", !(/public/.test(meCache) && !/no-store|private/.test(meCache)), meCache || "no header");
  const meBody = await meHeaders.text();
  check("session endpoint never returns another user's data", meBody.includes(email) || meBody.includes('"user":null'));

  /* ---------------- logout ---------------- */
  await api("auth.logout", {}, jar);
  const afterLogout = await api("auth.me", {}, jar);
  check("logout clears the session", afterLogout.body.user === null);

  const failed = results.filter((r) => !r.ok);
  console.log(`\n${results.length - failed.length}/${results.length} checks passed`);
  if (failed.length) {
    console.log("Failures:");
    for (const f of failed) console.log(` - ${f.name} ${f.detail}`);
    process.exitCode = 1;
  }
}

main().catch((error) => {
  console.error("suite crashed", error);
  process.exitCode = 1;
});
