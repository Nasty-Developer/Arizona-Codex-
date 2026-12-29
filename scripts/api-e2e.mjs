/**
 * End-to-end API test for the Arizona marketplace backend.
 *
 * Exercises the real deployed API over HTTPS: auth, RBAC, search, onboarding,
 * bookings with conflict detection, enquiries, reviews, commission and admin.
 *
 *   node scripts/api-e2e.mjs [baseUrl]
 *
 * Every call is a real network request against persistent storage. The script
 * creates its own users with unique emails so it can be re-run safely.
 */

const BASE = process.argv[2] ?? "https://superagent-6470aad4.base44.app/functions/arizonaApi";

let passed = 0;
let failed = 0;
const results = [];

function check(name, condition, detail = "") {
  if (condition) {
    passed += 1;
    results.push(`  ok   ${name}`);
  } else {
    failed += 1;
    results.push(`  FAIL ${name}${detail ? ` — ${detail}` : ""}`);
  }
  return condition;
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/* The managed backend allows 70 entity reads per minute per app, so the suite
   paces itself and backs off when it sees a rate-limit error. */
async function api(action, payload = {}, session) {
  for (let attempt = 0; attempt < 5; attempt++) {
    await sleep(attempt === 0 ? 900 : 4000);
    const response = await fetch(BASE, {
      method: "POST",
      headers: { "content-type": "application/json", ...(session ? { "x-arizona-session": session } : {}) },
      body: JSON.stringify({ action, debug: true, ...payload }),
    });
    const body = await response.json().catch(() => ({}));
    const rateLimited = response.status === 500 && /rate limit/i.test(JSON.stringify(body));
    if (response.status === 429 || rateLimited) continue;
    return { status: response.status, body };
  }
  return { status: 429, body: { ok: false, error: { code: "rate_limited" } } };
}

const stamp = Date.now().toString(36);
const customerEmail = `customer.${stamp}@arizona.example`;
const ownerEmail = `owner.${stamp}@arizona.example`;
const password = "ArizonaTest2026";

async function main() {
  /* ---------------- health ---------------- */
  const health = await api("health");
  check("health responds 200", health.status === 200 && health.body.ok === true);
  check("health reports approved businesses", health.body.counts?.approved_businesses > 0, JSON.stringify(health.body.counts));

  /* ---------------- auth ---------------- */
  const customerReg = await api("auth.register", { email: customerEmail, password, full_name: "Test Customer", city: "mumbai" });
  check("register customer", customerReg.status === 200 && customerReg.body.user?.email === customerEmail, JSON.stringify(customerReg.body.error));
  const customerSession = customerReg.body.session;
  const verificationToken = customerReg.body.verification_token;
  check("register returns verification token", Boolean(verificationToken));
  check("register defaults to customer role", customerReg.body.user?.role === "customer");
  check("new account starts unverified", customerReg.body.user?.email_verified === false);

  const duplicate = await api("auth.register", { email: customerEmail, password, full_name: "Copy Cat" });
  check("duplicate email rejected", duplicate.status === 409 && duplicate.body.error?.code === "email_taken", `${duplicate.status}`);

  const weak = await api("auth.register", { email: `weak.${stamp}@arizona.example`, password: "short", full_name: "Weak" });
  check("weak password rejected", weak.status === 422, `${weak.status}`);

  const verify = await api("auth.verifyEmail", { token: verificationToken });
  check("email verification", verify.status === 200 && verify.body.verified === true);

  const me = await api("auth.me", {}, customerSession);
  check("session resolves to the user", me.body.user?.email === customerEmail);
  check("verified flag persisted", me.body.user?.email_verified === true);

  const badLogin = await api("auth.login", { email: customerEmail, password: "WrongPassword123" });
  check("wrong password rejected", badLogin.status === 401, `${badLogin.status}`);

  const login = await api("auth.login", { email: customerEmail, password });
  check("login issues a session", login.status === 200 && typeof login.body.session === "string");
  const session = login.body.session;

  const noAuth = await api("auth.me");
  check("unauthenticated me returns null user", noAuth.body.user === null);

  /* ---------------- RBAC ---------------- */
  const forbidden = await api("admin.stats", {}, session);
  check("customer blocked from admin.stats", forbidden.status === 403, `${forbidden.status}`);

  const unauth = await api("saved.list", {});
  check("unauthenticated saved.list blocked", unauth.status === 401, `${unauth.status}`);

  /* ---------------- search ---------------- */
  const all = await api("catalog.search", { page_size: 5 });
  check("search returns approved listings", all.body.total > 0 && all.body.results.length > 0);
  check("search paginates", all.body.page_size === 5 && all.body.results.length <= 5);

  const byName = await api("catalog.search", { q: "copperline" });
  check("search by business name", byName.body.results.some((r) => r.slug === "copperline-home"), JSON.stringify(byName.body.total));

  const typo = await api("catalog.search", { q: "pluming" });
  check("typo tolerance finds plumbing", typo.body.results?.some((r) => r.slug === "vesu-plumbing-co"), `total=${typo.body.total}`);

  const byOffering = await api("catalog.search", { q: "sourdough" });
  check("search matches an offering", byOffering.body.results.some((r) => r.slug === "marina-bakehouse"));

  const byCategory = await api("catalog.search", { category: "repairs" });
  check("category filter", byCategory.body.total > 0 && byCategory.body.results.every((r) => r.category_slug === "repairs"));

  const byCity = await api("catalog.search", { city: "pune" });
  check("city filter", byCity.body.results.every((r) => r.city_id === "pune"));

  const priceSort = await api("catalog.search", { sort: "price_asc", page_size: 10 });
  const prices = priceSort.body.results.map((r) => r.price_from_inr ?? Infinity);
  check("price sort is ascending", prices.every((p, i) => i === 0 || prices[i - 1] <= p));

  const near = await api("catalog.search", { lat: 18.95, lng: 72.82, radius_km: 15, sort: "distance" });
  check("geo radius filter", near.body.results.length > 0 && near.body.results.every((r) => r.distance_km <= 15));
  check("distance is sorted", near.body.results.every((r, i) => i === 0 || near.body.results[i - 1].distance_km <= r.distance_km));

  const suggest = await api("catalog.suggest", { q: "cl" });
  check("autocomplete returns suggestions", Array.isArray(suggest.body.suggestions) && suggest.body.suggestions.length > 0);

  const detail = await api("catalog.business", { slug: "copperline-home" });
  check("business detail loads offerings", detail.status === 200 && detail.body.offerings.length > 0);
  check("business detail hides private owner data", detail.body.business?.password_hash === undefined);

  /* ---------------- saved ---------------- */
  const businessId = detail.body.business.id;
  const saved = await api("saved.add", { business_id: businessId }, session);
  check("save a business", saved.status === 200 && saved.body.saved === true);
  const savedList = await api("saved.list", {}, session);
  check("saved list is scoped to the user", savedList.body.results.some((r) => r.id === businessId));
  const unsaved = await api("saved.remove", { business_id: businessId }, session);
  check("unsave a business", unsaved.status === 200 && unsaved.body.saved === false);

  /* ---------------- onboarding ---------------- */
  const ownerReg = await api("auth.register", { email: ownerEmail, password, full_name: "Test Owner", role: "business_owner" });
  const ownerSession = ownerReg.body.session;
  check("register business owner", ownerReg.body.user?.role === "business_owner");
  await api("auth.verifyEmail", { token: ownerReg.body.verification_token });

  const created = await api(
    "business.create",
    {
      name: `Test Kitchen ${stamp}`,
      description: "A test kitchen created by the automated end-to-end suite to verify onboarding and approval.",
      category_slug: "food",
      city_id: "mumbai",
      address: "1 Test Lane, Mumbai",
      area: "Harbour Line",
      city: "Mumbai",
      phone: "+91 90000 99999",
      email: ownerEmail,
      lat: 18.96,
      lng: 72.83,
      hours: [{ day: "Mon-Sat", label: "9:00 am - 6:00 pm" }],
    },
    ownerSession,
  );
  check("business onboarding creates a pending listing", created.status === 200 && created.body.business?.status === "pending", JSON.stringify(created.body.error));
  const newBusinessId = created.body.business?.id;
  const newSlug = created.body.business?.slug;

  const hidden = await api("catalog.search", { q: stamp });
  check("pending listing is not publicly searchable", hidden.body.total === 0, `total=${hidden.body.total}`);

  const offering = await api(
    "business.offering.create",
    { business_id: newBusinessId, kind: "product", name: "Test thali", price_inr: 250, price_unit: "per thali" },
    ownerSession,
  );
  check("owner can add an offering", offering.status === 200 && offering.body.offering?.price_inr === 250);

  const ownerBookingsForbidden = await api("business.offering.create", { business_id: businessId, name: "Hijack", price_inr: 1 }, ownerSession);
  check("owner cannot add offerings to another business", ownerBookingsForbidden.status === 403, `${ownerBookingsForbidden.status}`);

  const adminLogin = await api("auth.login", { email: "admin@arizona.example", password: "ArizonaAdmin2026" });
  const adminSession = adminLogin.body.session;
  check("admin login", adminLogin.status === 200 && adminLogin.body.user?.role === "admin");

  const approve = await api("admin.business.decide", { business_id: newBusinessId, decision: "approved", note: "Verified in test" }, adminSession);
  check("admin approves the listing", approve.status === 200 && approve.body.business?.status === "approved");

  const nowVisible = await api("catalog.search", { q: stamp });
  check("approved listing becomes searchable", nowVisible.body.total >= 1, `total=${nowVisible.body.total}`);
  check("approved listing keeps its slug", nowVisible.body.results[0]?.slug === newSlug);

  /* ---------------- bookings ---------------- */
  const startsAt = new Date(Date.now() + 1000 * 60 * 60 * 26).toISOString();
  const booking = await api(
    "booking.create",
    { business_id: newBusinessId, offering_id: offering.body.offering.id, starts_at: startsAt, party_size: 2, notes: "E2E test" },
    session,
  );
  check("customer creates a booking", booking.status === 200 && booking.body.booking?.status === "requested", JSON.stringify(booking.body.error));
  const bookingId = booking.body.booking?.id;
  check("booking computes commission at 2%", Math.abs(booking.body.booking.commission_inr - 5) < 0.01, JSON.stringify(booking.body.booking));

  const conflict = await api(
    "booking.create",
    { business_id: newBusinessId, offering_id: offering.body.offering.id, starts_at: startsAt },
    session,
  );
  check("duplicate slot rejected", conflict.status === 409 && conflict.body.error?.code === "slot_taken", `${conflict.status}`);

  const pastBooking = await api("booking.create", { business_id: newBusinessId, starts_at: new Date(Date.now() - 86400000).toISOString() }, session);
  check("past bookings rejected", pastBooking.status === 422, `${pastBooking.status}`);

  const customerCannotConfirm = await api("booking.updateStatus", { booking_id: bookingId, status: "confirmed" }, session);
  check("customer cannot confirm their own booking", customerCannotConfirm.status === 403, `${customerCannotConfirm.status}`);

  const ownerBookings = await api("booking.list", { scope: "business" }, ownerSession);
  check("owner sees bookings for their business", ownerBookings.body.bookings.some((b) => b.id === bookingId));

  const confirm = await api("booking.updateStatus", { booking_id: bookingId, status: "confirmed" }, ownerSession);
  check("owner confirms the booking", confirm.status === 200 && confirm.body.booking?.status === "confirmed");

  const transactions = await api("transaction.list", {}, adminSession);
  const captured = transactions.body.transactions.find((t) => t.booking_id === bookingId);
  check("confirmation captures the sandbox transaction", captured?.status === "captured", JSON.stringify(captured?.status));
  check("commission rate is configurable and 2% by default", Math.abs(transactions.body.commission_rate - 0.02) < 1e-9, String(transactions.body.commission_rate));

  /* ---------------- enquiries ---------------- */
  const enquiry = await api("enquiry.create", { business_id: newBusinessId, message: "Do you deliver to Harbour Line on Sundays?", subject: "Delivery" }, session);
  check("customer sends an enquiry", enquiry.status === 200 && enquiry.body.enquiry?.status === "open", JSON.stringify(enquiry.body.error));
  const enquiryId = enquiry.body.enquiry?.id;

  const duplicateEnquiry = await api("enquiry.create", { business_id: newBusinessId, message: "Do you deliver to Harbour Line on Sundays?", subject: "Delivery" }, session);
  check("duplicate enquiry rejected", duplicateEnquiry.status === 409, `${duplicateEnquiry.status}`);

  const ownerInbox = await api("enquiry.list", { scope: "business" }, ownerSession);
  check("owner sees the enquiry", ownerInbox.body.enquiries.some((e) => e.id === enquiryId));

  const reply = await api("enquiry.respond", { enquiry_id: enquiryId, response: "Yes, we deliver on Sundays until 2 pm." }, ownerSession);
  check("owner replies to the enquiry", reply.status === 200 && reply.body.enquiry?.status === "responded");

  /* ---------------- reviews ---------------- */
  const earlyReview = await api("review.create", { business_id: newBusinessId, rating: 5, body: "Too early" }, session);
  check("review before completion rejected", earlyReview.status === 403, `${earlyReview.status}`);

  await api("booking.updateStatus", { booking_id: bookingId, status: "completed" }, ownerSession);
  const review = await api("review.create", { business_id: newBusinessId, rating: 4, title: "Good thali", body: "Arrived warm and on time." }, session);
  check("review after completion accepted", review.status === 200 && review.body.review?.verified_booking === true, JSON.stringify(review.body.error));

  const secondReview = await api("review.create", { business_id: newBusinessId, rating: 1 }, session);
  check("second review for same business rejected", secondReview.status === 409, `${secondReview.status}`);

  const afterReview = await api("catalog.business", { slug: newSlug });
  check("rating aggregates onto the business", afterReview.body.business.rating_count === 1 && afterReview.body.business.rating_avg === 4);

  /* ---------------- notifications ---------------- */
  const notifications = await api("notification.list", {}, session);
  check("notifications are generated", notifications.body.notifications.length >= 2, String(notifications.body.notifications.length));
  const markRead = await api("notification.read", {}, session);
  check("notifications can be marked read", markRead.status === 200);
  const afterRead = await api("notification.list", {}, session);
  check("unread count drops to zero", afterRead.body.unread === 0, String(afterRead.body.unread));

  /* ---------------- admin ---------------- */
  const stats = await api("admin.stats", {}, adminSession);
  check("admin stats load", stats.status === 200 && stats.body.users > 0);
  check("admin stats include commission config", typeof stats.body.commission_rate === "number");

  const users = await api("admin.users", {}, adminSession);
  check("admin lists users without password hashes", users.body.users.length > 0 && users.body.users.every((u) => u.password_hash === undefined));

  const audit = await api("admin.audit", {}, adminSession);
  check("audit log records admin actions", audit.body.entries.length > 0 && audit.body.entries.some((e) => e.action === "business.approved"));

  const commission = await api("admin.settings.commission", { rate: 0.025 }, adminSession);
  check("commission rate can be changed", commission.body.commission_rate === 0.025);
  await api("admin.settings.commission", { rate: 0.02 }, adminSession);

  const badRate = await api("admin.settings.commission", { rate: 5 }, adminSession);
  check("absurd commission rate rejected", badRate.status === 422, `${badRate.status}`);

  const suspended = await api("admin.user.update", { user_id: ownerReg.body.user.id, status: "suspended" }, adminSession);
  check("admin can suspend a user", suspended.body.user?.status === "suspended");
  const blockedAfterSuspend = await api("business.mine", {}, ownerSession);
  check("suspended user's session stops working", blockedAfterSuspend.status === 401, `${blockedAfterSuspend.status}`);

  /* ---------------- logout ---------------- */
  const logout = await api("auth.logout", {}, session);
  check("logout succeeds", logout.body.loggedOut === true);
  const afterLogout = await api("auth.me", {}, session);
  check("session invalid after logout", afterLogout.body.user === null);

  /* ---------------- summary ---------------- */
  console.log(results.join("\n"));
  console.log(`\n${passed} passed, ${failed} failed`);
  if (failed > 0) process.exitCode = 1;
}

main().catch((error) => {
  console.error(results.join("\n"));
  console.error("\nTest run aborted:", error);
  process.exit(2);
});
