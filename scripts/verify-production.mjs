/**
 * Read-only production smoke test: no account creation, mutations or credentials.
 * Usage: BASE=https://arizonaprojectcodex.vercel.app node scripts/verify-production.mjs
 */
const base = (process.env.BASE || "https://arizonaprojectcodex.vercel.app").replace(/\/$/, "");
const attempts = Math.max(1, Number(process.env.SMOKE_ATTEMPTS || 1));
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
const checks = [];

async function request(path, options = {}) {
  const response = await fetch(base + path, { redirect: "follow", signal: AbortSignal.timeout(15_000), ...options });
  const body = await response.text();
  return { response, body };
}

async function verify() {
  checks.length = 0;
  const home = await request("/");
  const isArizona = home.response.status === 200 && /Arizona/i.test(home.body)
    && /Search once|Everything you need|one place/i.test(home.body);
  checks.push(["homepage is Arizona, not a reserved-domain placeholder", isArizona, home.response.status]);
  const categories = await request("/categories");
  checks.push(["category browsing renders", categories.response.status === 200 && /categor|business/i.test(categories.body), categories.response.status]);
  const signIn = await request("/login");
  checks.push(["authentication page renders", signIn.response.status === 200 && /sign in|log in/i.test(signIn.body), signIn.response.status]);
  const proxy = await request("/api/az/catalog.categories", {
    method: "POST", headers: { "content-type": "application/json" }, body: "{}",
  });
  let parsed;
  try { parsed = JSON.parse(proxy.body); } catch { parsed = null; }
  checks.push(["backend public catalogue responds", proxy.response.ok && parsed?.ok === true && Array.isArray(parsed.categories), proxy.response.status]);
  console.log("Arizona read-only smoke:", base);
  for (const [name, ok, status] of checks) console.log((ok ? "PASS " : "FAIL ") + name + " (HTTP " + status + ")");
  return checks.every(([_, ok]) => ok);
}

let passed = false;
for (let attempt = 1; attempt <= attempts; attempt++) {
  try { passed = await verify(); }
  catch (error) { console.error("Smoke request error:", error instanceof Error ? error.message : String(error)); }
  if (passed) break;
  if (attempt < attempts) await sleep(10_000);
}
if (!passed) process.exitCode = 1;
