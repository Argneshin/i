// Seeds a local `wrangler dev` KV store with the fixtures
// tests/integration.local.mjs expects. Safe: local persistence only.
// Run: node tests/seed.local.mjs
import { execFileSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";

const now = new Date().toISOString();

const content = {
  projects: [
    {
      id: "prj-site",
      title: { fa: "سایت شخصی", en: "Personal site" },
      desc: { fa: "یک Worker برای همه‌چیز", en: "One Worker for everything" },
      tags: ["Cloudflare", "Go"],
      year: "2026",
      url: "https://example.com/project",
      status: "published"
    }
  ],
  posts: [
    {
      slug: "hello-devparsi",
      title: { fa: "سلام دِوپارسی", en: "Hello DevParsi" },
      desc: { fa: "اولین نوشته", en: "The first post" },
      body: { fa: "این یک نوشتهٔ آزمایشی است.", en: "This is a test post." },
      date: "2026-01-01",
      status: "published"
    },
    {
      slug: "draft-post",
      title: { fa: "پیش‌نویس", en: "Draft" },
      desc: { fa: "هنوز منتشر نشده", en: "Not published yet" },
      body: { fa: "محرمانه", en: "Secret" },
      date: "2026-01-02",
      status: "draft"
    }
  ],
  profile: null
};

// Showcase only: product cards with an external link, no checkout fields.
const shop = {
  products: [
    {
      id: "prd-test",
      name: { fa: "محصول آزمایشی", en: "Test product" },
      desc: { fa: "برای تست", en: "For tests" },
      priceLabel: "رایگان",
      url: "https://example.com/store/test-product",
      active: true,
      created: "2026-01-01"
    }
  ],
  featuredId: ""
};

const keys = {
  "content:v1": content,
  "shop:v1": shop,
  "guestbook:v1": [],
  "snake:v1": { board: [] }
};

mkdirSync(".tmp", { recursive: true });
for (const [key, value] of Object.entries(keys)) {
  const body = typeof value === "string" ? value : JSON.stringify(value);
  writeFileSync(".tmp/" + key.replace(/[^a-z0-9]+/gi, "_") + ".json", body);
  execFileSync("npx", ["wrangler", "kv", "key", "put", "--local", "--persist-to", ".wrangler/state", "--binding", "STATS_KV", key, body], { stdio: "pipe" });
  console.log("seeded " + key);
}
console.log("done — " + now);
