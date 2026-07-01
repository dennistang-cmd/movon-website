/**
 * Crawls the local dev/preview server the same way scripts/crawl-movon-links.ts
 * crawled the live site, and cross-checks the result against crawled-links.json:
 *  - every real internal page must resolve locally (no 404 / NotFoundPage)
 *  - every external link found locally must be one of the allowed external
 *    domains (wa.me, wasap.my, facebook.com, tiktok.com, sales.movon.com.my)
 *    and must open with target="_blank"
 *
 * Usage: npx tsx scripts/verify-local-links.ts [baseUrl]
 * (baseUrl defaults to http://localhost:4173, i.e. `vite preview`'s default port)
 */
import { chromium } from "playwright";
import { readFileSync } from "node:fs";

const BASE_URL = process.argv[2] || "http://localhost:4173";
const ALLOWED_EXTERNAL = ["wa.me", "wasap.my", "facebook.com", "tiktok.com", "sales.movon.com.my"];

async function main() {
  const crawled = JSON.parse(readFileSync("crawled-links.json", "utf-8")) as {
    internalPages: string[];
  };

  const browser = await chromium.launch();
  const page = await browser.newPage();

  let failures = 0;

  for (const liveUrl of crawled.internalPages) {
    const u = new URL(liveUrl);
    const localUrl = `${BASE_URL}${u.pathname}${u.search}`;
    await page.goto(localUrl, { waitUntil: "networkidle" });

    const notFound = await page.getByText(/page not found/i).count();
    if (notFound > 0) {
      console.error(`FAIL: ${u.pathname} renders NotFoundPage locally`);
      failures++;
      continue;
    }

    const externalLinks = await page.evaluate(() =>
      Array.from(document.querySelectorAll("a[href^='http']")).map((a) => ({
        href: a.getAttribute("href") || "",
        target: a.getAttribute("target"),
      }))
    );

    for (const link of externalLinks) {
      const host = new URL(link.href).hostname.replace(/^www\./, "");
      const isAllowed = ALLOWED_EXTERNAL.some((d) => host.includes(d));
      if (!isAllowed && host !== "movon.cc") {
        console.error(`FAIL: ${u.pathname} has an unexpected external link: ${link.href}`);
        failures++;
      } else if (isAllowed && link.target !== "_blank") {
        console.error(`FAIL: ${u.pathname} external link is not target="_blank": ${link.href}`);
        failures++;
      }
    }

    console.log(`OK: ${u.pathname}`);
  }

  await browser.close();

  if (failures > 0) {
    console.error(`\n${failures} failure(s).`);
    process.exit(1);
  }
  console.log(`\nAll ${crawled.internalPages.length} pages verified.`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
