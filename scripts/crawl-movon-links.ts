/**
 * Crawls movon.cc starting from the /space?agent=jeremy landing page, collecting every
 * same-domain link (nav, buttons that navigate, product/promo cards, forms) plus the
 * external WhatsApp/Facebook/TikTok CTAs so we know what needs a local route vs. what
 * should stay an external link.
 *
 * Usage: npx tsx scripts/crawl-movon-links.ts
 * Output: crawled-links.json
 */
import { chromium, type Page } from "playwright";
import { writeFileSync } from "node:fs";

const START_URL = "https://movon.cc/space?agent=jeremy";
// The agent landing system fans out from /space into sibling collection hubs
// (/baby, /expert) and a hub page (/choice) that are not always hyperlinked
// from /space itself, so they're seeded explicitly alongside the crawl.
const SEED_URLS = [
  START_URL,
  "https://movon.cc/baby?agent=jeremy",
  "https://movon.cc/expert?agent=jeremy",
  "https://movon.cc/choice?agent=jeremy",
];
const AGENT_QUERY = "agent=jeremy";
const INTERNAL_HOST = "movon.cc";
const EXTERNAL_ALLOW = ["wa.me", "api.whatsapp.com", "facebook.com", "tiktok.com"];

type LinkRecord = {
  url: string;
  normalized: string;
  text: string;
  source: string;
  kind: "internal" | "external-allowed" | "external-other";
};

function normalize(rawHref: string, baseUrl: string): string | null {
  try {
    const u = new URL(rawHref, baseUrl);
    if (["mailto:", "tel:", "javascript:"].includes(u.protocol)) return null;
    u.hash = "";
    return u.toString();
  } catch {
    return null;
  }
}

function classify(u: URL): LinkRecord["kind"] {
  if (u.hostname.replace(/^www\./, "") === INTERNAL_HOST) return "internal";
  if (EXTERNAL_ALLOW.some((d) => u.hostname.includes(d))) return "external-allowed";
  return "external-other";
}

async function extractLinksFromPage(page: Page, sourceUrl: string): Promise<LinkRecord[]> {
  const raw = await page.evaluate(() => {
    const out: { href: string; text: string }[] = [];
    document.querySelectorAll("a[href]").forEach((a) => {
      out.push({ href: (a as HTMLAnchorElement).href, text: (a.textContent || "").trim().slice(0, 80) });
    });
    // Buttons / clickable elements with data-href, onclick navigation, or form actions
    document.querySelectorAll("button[data-href], [role='button'][data-href]").forEach((el) => {
      const href = el.getAttribute("data-href");
      if (href) out.push({ href, text: (el.textContent || "").trim().slice(0, 80) });
    });
    document.querySelectorAll("form[action]").forEach((f) => {
      const action = (f as HTMLFormElement).action;
      if (action) out.push({ href: action, text: "[form submit]" });
    });
    return out;
  });

  const records: LinkRecord[] = [];
  for (const { href, text } of raw) {
    const normalized = normalize(href, sourceUrl);
    if (!normalized) continue;
    const u = new URL(normalized);
    records.push({ url: href, normalized, text, source: sourceUrl, kind: classify(u) });
  }
  return records;
}

async function main() {
  const browser = await chromium.launch();
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();

  const visited = new Set<string>();
  const toVisit: string[] = [...SEED_URLS];
  const allLinks: LinkRecord[] = [];
  const internalPages = new Set<string>();
  const externalAllowed = new Map<string, LinkRecord>();
  const externalOther = new Map<string, LinkRecord>();

  while (toVisit.length > 0) {
    const current = toVisit.shift()!;
    const currentKey = current.split("#")[0];
    if (visited.has(currentKey)) continue;
    visited.add(currentKey);

    console.log(`Visiting: ${current}`);
    try {
      await page.goto(current, { waitUntil: "domcontentloaded", timeout: 45000 });
      await page.waitForLoadState("networkidle", { timeout: 15000 }).catch(() => {});
    } catch (err) {
      console.warn(`Failed to load ${current}: ${(err as Error).message}`);
      continue;
    }

    internalPages.add(currentKey);

    const links = await extractLinksFromPage(page, current);
    for (const link of links) {
      allLinks.push(link);
      if (link.kind === "internal") {
        const key = link.normalized.split("#")[0];
        const u = new URL(key);
        // Skip wp-admin, feeds, assets, etc.
        if (/\/(wp-admin|wp-json|feed|xmlrpc\.php)/.test(u.pathname)) continue;
        if (/\.(png|jpe?g|webp|svg|pdf|zip|css|js)$/i.test(u.pathname)) continue;
        if (!visited.has(key) && !toVisit.includes(key)) {
          toVisit.push(key);
        }
      } else if (link.kind === "external-allowed") {
        externalAllowed.set(link.normalized, link);
      } else if (link.kind === "external-other") {
        externalOther.set(link.normalized, link);
      }
    }
  }

  const result = {
    startUrl: START_URL,
    agentQuery: AGENT_QUERY,
    crawledAt: new Date().toISOString(),
    internalPages: Array.from(internalPages).sort(),
    externalAllowed: Array.from(externalAllowed.values()),
    externalOther: Array.from(externalOther.values()),
    allLinks,
  };

  writeFileSync("crawled-links.json", JSON.stringify(result, null, 2));
  console.log(`\nDone. Found ${internalPages.size} internal pages, ${externalAllowed.size} allowed external links, ${externalOther.size} other external links.`);
  console.log("Saved to crawled-links.json");

  await browser.close();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
