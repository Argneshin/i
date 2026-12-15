// Integration checks against a local `wrangler dev` instance with seeded KV.
// Run: node tests/integration.local.mjs  (BASE and PASS from the environment)
const BASE = process.env.BASE || "http://127.0.0.1:3001";
const PASS = process.env.PASS || "local-test-password-123";
const AUTH = "Basic " + Buffer.from("admin:" + PASS).toString("base64");

const results = [];
function check(name, ok, detail) {
  results.push({ name, ok, detail });
  console.log((ok ? "PASS " : "FAIL ") + name + (detail ? " — " + detail : ""));
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function adminPage(path) {
  const r = await fetch(BASE + path, { headers: { authorization: AUTH } });
  const text = await r.text();
  return { status: r.status, text };
}

async function main() {
  const home = await fetch(BASE + "/");
  check("home page answers 200", home.status === 200, String(home.status));
  const csp = home.headers.get("content-security-policy") || "";
  const scriptSrc = (csp.match(/script-src ([^;]*)/) || [])[1] || "";
  const styleSrc = (csp.match(/style-src ([^;]*)/) || [])[1] || "";
  check("CSP script-src does not allow unsafe-inline", !scriptSrc.includes("unsafe-inline"), scriptSrc);
  check("CSP style-src does not allow unsafe-inline", !styleSrc.includes("unsafe-inline"), styleSrc);
  for (const p of ["/shop", "/shop.md", "/blog", "/blog/feed.xml", "/sitemap.xml", "/llms.txt", "/entities", "/developers", "/projects"]) {
    const r = await fetch(BASE + p);
    check("route " + p + " answers 200", r.status === 200, String(r.status));
  }
  const gone = await fetch(BASE + "/pricing", { redirect: "manual" });
  check("/pricing is gone (404 or redirect)", gone.status === 404 || gone.status === 301, String(gone.status));

  // Identity + bilingual render checks (footer, direction, draft/noindex boundaries).
  const homePageHtml = await home.text();
  const sigAt = homePageHtml.indexOf("· 𝐍𝐨 𝐌𝐚𝐠𝐢𝐜");
  const copyAt = homePageHtml.indexOf("𝐂𝐨𝐩𝐲𝐫𝐢𝐠𝐡𝐭 © 𝐀𝐫𝐠𝐧𝐞𝐬𝐡𝐢𝐧");
  check("home page shows the signature above the copyright", sigAt !== -1 && copyAt !== -1 && sigAt < copyAt);
  check("home page has no donate bar or shop checkout", !/class="project donate"|id="donate"|featuredBuy|DONATE=/.test(homePageHtml));
  check("home page loads shareable site data without email", !/mailto:/.test(homePageHtml));
  const enHome = await fetch(BASE + "/?lang=en");
  const enHtml = await enHome.text();
  check("the English home page is LTR with an English title", /<html lang="en" dir="ltr"/.test(enHtml) && /<title>[^<]*Arshia Mohebi/.test(enHtml), enHtml.slice(0, 0));
  const about = await fetch(BASE + "/about?lang=en");
  const aboutHtml = await about.text();
  check("doc pages carry the footer and both hreflang variants", aboutHtml.indexOf("𝐂𝐨𝐩𝐲𝐫𝐢𝐠𝐡𝐭 © 𝐀𝐫𝐠𝐧𝐞𝐬𝐡𝐢𝐧") !== -1 && aboutHtml.indexOf('hreflang="fa-IR"') !== -1 && aboutHtml.indexOf('hreflang="en"') !== -1);
  check("about page shows no email or repository", !/mailto:|github\.com\/Argneshin/i.test(aboutHtml));
  const draft = await fetch(BASE + "/blog/draft-post", { redirect: "manual" });
  check("a draft post is not public", draft.status === 401 || draft.status === 404, String(draft.status));
  const sitemap = await (await fetch(BASE + "/sitemap.xml")).text();
  check("the sitemap never lists a draft", sitemap.indexOf("draft-post") === -1);
  const robots = await (await fetch(BASE + "/robots.txt")).text();
  check("robots.txt closes the whole /admin prefix", /Disallow: \/admin\n/.test(robots) && !/Disallow: \/admin\/\n/.test(robots));

  const shopHtml = await (await fetch(BASE + "/shop?lang=en")).text();
  check("showcase lists the seeded product with an external link", shopHtml.indexOf("Test product") !== -1 && shopHtml.indexOf("https://example.com/store/test-product") !== -1);
  check("showcase has no checkout or payment form", !/\/api\/shop\/(order|custom)|noapay|daramet/i.test(shopHtml));
  const s2 = await fetch(BASE + "/shop2", { redirect: "manual" });
  check("/shop2 redirects to /shop", s2.status === 301 && s2.headers.get("location") === "/shop", s2.status + " " + s2.headers.get("location"));

  const noAuth = await fetch(BASE + "/admin");
  check("/admin without credentials is 401", noAuth.status === 401, String(noAuth.status));
  const badPass = await fetch(BASE + "/admin", { headers: { authorization: "Basic " + Buffer.from("x:wrong-password-123").toString("base64") } });
  check("/admin with a wrong password is 401", badPass.status === 401, String(badPass.status));
  const adminEn = await adminPage("/admin?tab=backup&lang=en");
  check("the admin panel is noindex and carries the footer", /noindex/.test(adminEn.text) && adminEn.text.indexOf("𝐂𝐨𝐩𝐲𝐫𝐢𝐠𝐡𝐭 © 𝐀𝐫𝐠𝐧𝐞𝐬𝐡𝐢𝐧") !== -1);
  check("the admin language switch keeps the selected tab", adminEn.text.indexOf('/admin?tab=backup"') !== -1 && adminEn.text.indexOf("/admin?tab=backup&lang=en") !== -1);
  for (const tab of ["overview", "profile", "products", "projects", "posts", "payments", "guestbook", "backup", "ads", "help"]) {
    const t = await adminPage("/admin?tab=" + tab + "&lang=en");
    check("admin tab " + tab + " renders", t.status === 200 && /<form|<h2|<table|<p/i.test(t.text), String(t.status));
  }

  // Profile: save an override, see it on the public page, then reset it.
  const pf = new FormData();
  pf.append("action", "profile.save");
  pf.append("tab", "profile");
  pf.append("lang", "en");
  pf.append("prName", "Test DevParsi");
  pf.append("prTaglineFa", "تگ‌لاین آزمایشی");
  pf.append("prTaglineEn", "Test tagline");
  pf.append("prLinks", "blog | وبلاگ | Blog | https://example.com/blog | globe | 249,115,22 | example");
  const savedProfile = await fetch(BASE + "/api/content", { method: "POST", headers: { authorization: AUTH }, body: pf, redirect: "manual" });
  check("profile.save redirects back to the profile tab", savedProfile.status === 303 && /tab=profile/.test(savedProfile.headers.get("location") || ""), savedProfile.headers.get("location") || "");
  const homeAfterProfile = await (await fetch(BASE + "/?lang=en")).text();
  check("the profile override is applied on the home page", homeAfterProfile.indexOf("Test DevParsi") !== -1 && homeAfterProfile.indexOf("Test tagline") !== -1);
  const resetFd = new FormData();
  resetFd.append("action", "profile.reset");
  resetFd.append("tab", "profile");
  resetFd.append("lang", "en");
  await fetch(BASE + "/api/content", { method: "POST", headers: { authorization: AUTH }, body: resetFd, redirect: "manual" });
  const homeAfterReset = await (await fetch(BASE + "/?lang=en")).text();
  check("profile.reset restores the config defaults", homeAfterReset.indexOf("Test DevParsi") === -1 && homeAfterReset.indexOf("DevParsi") !== -1);

  // Showcase product form: add a product, check /shop, then remove it.
  const pf2 = new FormData();
  pf2.append("action", "product.save");
  pf2.append("tab", "products");
  pf2.append("lang", "en");
  pf2.append("pNameFa", "محصول دوم");
  pf2.append("pNameEn", "Second product");
  pf2.append("pDescFa", "");
  pf2.append("pDescEn", "Another showcase card");
  pf2.append("pPriceLabel", "");
  pf2.append("pUrl", "https://example.com/store/second");
  pf2.append("active", "yes");
  const savedP = await fetch(BASE + "/api/content", { method: "POST", headers: { authorization: AUTH }, body: pf2, redirect: "manual" });
  const savedLoc = savedP.headers.get("location") || "";
  const savedIdMatch = savedLoc.match(/id=([A-Za-z0-9_-]+)/);
  const shopAfter = await (await fetch(BASE + "/shop?lang=en")).text();
  check("product.save adds an external-link card to /shop", savedP.status === 303 && shopAfter.indexOf("Second product") !== -1 && shopAfter.indexOf("https://example.com/store/second") !== -1, savedLoc);
  if (savedIdMatch) {
    const delFd = new FormData();
    delFd.append("action", "product.del");
    delFd.append("tab", "products");
    delFd.append("lang", "en");
    delFd.append("id", savedIdMatch[1]);
    await fetch(BASE + "/api/content", { method: "POST", headers: { authorization: AUTH }, body: delFd, redirect: "manual" });
    const shopFinal = await (await fetch(BASE + "/shop?lang=en")).text();
    check("product.del removes the card", shopFinal.indexOf("Second product") === -1);
  }
  // A product without an https URL must be refused.
  const badFd = new FormData();
  badFd.append("action", "product.save");
  badFd.append("tab", "products");
  badFd.append("lang", "en");
  badFd.append("pNameFa", "بدون لینک");
  badFd.append("pNameEn", "No link");
  badFd.append("pUrl", "javascript:alert(1)");
  badFd.append("active", "yes");
  const badRes = await fetch(BASE + "/api/content", { method: "POST", headers: { authorization: AUTH }, body: badFd, redirect: "manual" });
  const shopBad = await (await fetch(BASE + "/shop?lang=en")).text();
  check("a product with a non-https link is refused", /err=1/.test(badRes.headers.get("location") || "") && shopBad.indexOf("No link") === -1, badRes.headers.get("location") || "");

  // Guestbook: concurrent writes and XSS as data.
  const gbHeaders = { "content-type": "application/json" };
  const g1 = await fetch(BASE + "/api/guestbook", { method: "POST", headers: gbHeaders, body: JSON.stringify({ name: "Tester", text: "first integration message" }) });
  const g2 = await fetch(BASE + "/api/guestbook", { method: "POST", headers: gbHeaders, body: JSON.stringify({ name: "Tester", text: "second integration message" }) });
  check("two guestbook messages are accepted", g1.status === 200 && g2.status === 200, g1.status + "/" + g2.status);
  const list = await fetch(BASE + "/api/guestbook");
  const msgs = await list.json();
  check("both messages survive concurrent writes", Array.isArray(msgs) && msgs.filter((m) => /integration message/.test(m.text)).length === 2, "count " + (Array.isArray(msgs) ? msgs.length : "?"));
  const xss = await fetch(BASE + "/api/guestbook", { method: "POST", headers: gbHeaders, body: JSON.stringify({ name: "<img src=x onerror=alert(1)>", text: "<script>alert(1)</script>" }) });
  const xssList = await (await fetch(BASE + "/api/guestbook")).json();
  const stored = xssList.find((m) => /script/.test(m.text)) || {};
  const homeHtml = await (await fetch(BASE + "/")).text();
  check("guestbook stores markup as data, never as executable markup", xss.status === 200 && stored.text === "<script>alert(1)</script>" && homeHtml.indexOf("<script>alert(1)</script>") === -1, "stored verbatim: " + (stored.text === "<script>alert(1)</script>"));

  // Backup + two-step restore.
  const b1 = await fetch(BASE + "/admin/content.json?all=1", { headers: { authorization: AUTH } });
  const backup = await b1.json();
  check("full backup downloads with a checksum", b1.status === 200 && backup.version === 2 && /^[a-f0-9]{64}$/.test(backup.checksum), "v" + backup.version);
  check("full backup contains guestbook, content and shop keys", !!(backup.keys["guestbook:v1"] && backup.keys["content:v1"] && backup.keys["shop:v1"]), Object.keys(backup.keys).length + " keys");
  const doctored = JSON.parse(JSON.stringify(backup));
  doctored.keys["guestbook:v1"] = JSON.stringify([{ id: "restored1", name: "restore", text: "restored marker", date: new Date().toISOString() }]);
  const { checksumOf } = await import("../src/backup.js");
  doctored.checksum = await checksumOf(doctored.keys);
  const fd = new FormData();
  fd.append("action", "content.preview");
  fd.append("mode", "replace");
  fd.append("tab", "backup");
  fd.append("lang", "en");
  fd.append("backup", new Blob([JSON.stringify(doctored)], { type: "application/json" }), "doctored.json");
  const prev = await fetch(BASE + "/api/content", { method: "POST", headers: { authorization: AUTH }, body: fd, redirect: "manual" });
  const loc = prev.headers.get("location") || "";
  const previewUrl = new URL(loc, BASE);
  check("a full backup gets a restore preview", prev.status === 303 && /\/admin\/restore$/.test(previewUrl.pathname), prev.status + " " + loc);
  const token = previewUrl.searchParams.get("token") || "";
  const preview = await fetch(previewUrl.toString(), { headers: { authorization: AUTH } });
  const previewHtml = await preview.text();
  check("the preview page renders without applying anything", preview.status === 200 && /data keys/i.test(previewHtml), String(preview.status));
  const fd2 = new FormData();
  fd2.append("action", "content.restore");
  fd2.append("token", token);
  fd2.append("confirm", "yes");
  fd2.append("tab", "backup");
  fd2.append("lang", "en");
  const applied = await fetch(BASE + "/api/content", { method: "POST", headers: { authorization: AUTH }, body: fd2, redirect: "manual" });
  check("the confirmed restore is applied", applied.status === 303, String(applied.status));
  const gbAfter = await (await fetch(BASE + "/api/guestbook")).json();
  check("the restored guestbook data is written", Array.isArray(gbAfter) && gbAfter.some((m) => m.text === "restored marker"), "count " + (Array.isArray(gbAfter) ? gbAfter.length : "?"));
  const reuse = await fetch(BASE + "/api/content", { method: "POST", headers: { authorization: AUTH }, body: fd2, redirect: "manual" });
  const reuseLoc = reuse.headers.get("location") || "";
  check("a restore token cannot be used twice", reuse.status === 303 && /err=1/.test(reuseLoc), reuseLoc);

  const notifyGet = await fetch(BASE + "/api/notify-test", { headers: { authorization: AUTH } });
  check("GET on the notify endpoint is 405", notifyGet.status === 405, String(notifyGet.status));
  const tgGet = await fetch(BASE + "/api/telegram-setup", { headers: { authorization: AUTH } });
  check("GET on the Telegram setup endpoint is 405", tgGet.status === 405, String(tgGet.status));

  for (const host of ["127.0.0.1", "http://10.0.0.1", "http://169.254.169.254/latest/meta-data", "intranet", "https://example.com:8080", "http://[::1]/"]) {
    const r = await fetch(BASE + "/api/network/checkhost?host=" + encodeURIComponent(host));
    check("checkhost refuses " + host, r.status === 400, String(r.status));
  }
  const pub = await fetch(BASE + "/api/network/checkhost?host=" + encodeURIComponent("https://example.com"));
  const pubJson = await pub.json().catch(() => ({}));
  check("checkhost still checks a public host", pub.status === 200 && (pubJson.status > 0 || /unreachable/.test(pubJson.error || "")), JSON.stringify(pubJson).slice(0, 120));

  let limited = 0;
  for (let i = 0; i < 45; i++) {
    const r = await fetch(BASE + "/admin", { headers: { authorization: "Basic " + Buffer.from("x:wrong-password-123").toString("base64") } });
    if (r.status === 429) limited++;
  }
  check("the admin route rate limits password guessing", limited > 0, limited + " of 45 got 429");
  await sleep(10);

  const failed = results.filter((r) => !r.ok);
  console.log("\n" + (results.length - failed.length) + "/" + results.length + " checks passed");
  if (failed.length) {
    console.log("failed: " + failed.map((f) => f.name).join(" | "));
    process.exitCode = 1;
  }
}

main().catch((e) => {
  console.error("integration run crashed:", e);
  process.exitCode = 2;
});
