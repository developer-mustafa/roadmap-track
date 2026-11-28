/**
 * Reusable post-deploy HTTP smoke verification script.
 * Usage: node scripts/smoke-check.mjs [baseUrl]
 */
const baseUrl = (process.argv[2] || process.env.BASE_URL || "https://track-roadmap.vercel.app").replace(/\/+$/, "");
const bypassSecret = process.env.VERCEL_AUTOMATION_BYPASS_SECRET?.trim();

function buildHeaders() {
  return bypassSecret
    ? { "x-vercel-protection-bypass": bypassSecret }
    : {};
}

async function checkEndpoint({ path, expectedStatus, assertBody, checkLocation }) {
  const url = `${baseUrl}${path}`;
  const res = await fetch(url, {
    redirect: "manual",
    headers: buildHeaders(),
  });

  if (res.status !== expectedStatus) {
    throw new Error(`${path}: expected HTTP ${expectedStatus}, received ${res.status}`);
  }

  if (checkLocation) {
    const location = res.headers.get("location") || "";
    if (!checkLocation(location)) {
      throw new Error(`${path}: unexpected Location header "${location}"`);
    }
  }

  if (assertBody) {
    const body = await res.text();
    assertBody(body, path);
  }

  console.log(`PASS ${path} -> ${res.status}`);
}

async function main() {
  console.log(`Running DevPath smoke verification against ${baseUrl}`);

  await checkEndpoint({
    path: "/api/health",
    expectedStatus: 200,
    assertBody: (body) => {
      const parsed = JSON.parse(body);
      if (!parsed?.ok) {
        throw new Error(`/api/health: expected ok=true, got ${body}`);
      }
    },
  });

  await checkEndpoint({
    path: "/",
    expectedStatus: 307,
    checkLocation: (location) => location.endsWith("/login"),
  });

  await checkEndpoint({
    path: "/login",
    expectedStatus: 200,
    assertBody: (body) => {
      if (
        !body.includes("Sign in to DevPath") &&
        !body.includes("ডেভপাথ-এ সাইন ইন করুন")
      ) {
        throw new Error("/login: expected localized sign-in title in HTML");
      }
    },
  });

  await checkEndpoint({
    path: "/register",
    expectedStatus: 200,
    assertBody: (body) => {
      if (
        !body.includes("Create your DevPath account") &&
        !body.includes("ডেভপাথ অ্যাকাউন্ট তৈরি করুন")
      ) {
        throw new Error("/register: expected localized register title in HTML");
      }
    },
  });

  await checkEndpoint({
    path: "/forgot-password",
    expectedStatus: 200,
  });

  await checkEndpoint({
    path: "/api/auth/providers",
    expectedStatus: 200,
    assertBody: (body) => {
      const providers = JSON.parse(body);
      if (!providers?.credentials || !providers?.nodemailer) {
        throw new Error(`/api/auth/providers: missing expected providers in ${body}`);
      }
    },
  });

  console.log("All smoke checks passed.");
}

main().catch((err) => {
  console.error("Smoke check failed:", err.message);
  process.exit(1);
});
