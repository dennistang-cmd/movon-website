/**
 * Screenshots every one of the 26 real pages twice each — once from the live
 * site, once from the local dev/preview server — at both 1440px desktop and
 * 390px mobile widths, for side-by-side visual comparison.
 *
 * Output goes to the OS temp directory, not a project-relative folder — these
 * are throwaway comparison artifacts (104 PNGs), not source, and the project
 * has no ".gitignore" entry carving out a "scratchpad/" folder, so writing
 * them inside the repo risks them getting swept into a `git add -A` by
 * accident.
 *
 * Usage: npx tsx scripts/screenshot-compare.ts [baseUrl]
 * Output: <os-tmpdir>/movon-screenshots/<slug>-{live,local}-{desktop,mobile}.png
 */
import { chromium } from "playwright";
import { readFileSync, mkdirSync } from "node:fs";
import path from "node:path";
import os from "node:os";

const BASE_URL = process.argv[2] || "http://localhost:4173";
const OUT_DIR = path.join(os.tmpdir(), "movon-screenshots");

const VIEWPORTS = {
  desktop: { width: 1440, height: 900 },
  mobile: { width: 390, height: 844 },
};

async function main() {
  const crawled = JSON.parse(readFileSync("crawled-links.json", "utf-8")) as {
    internalPages: string[];
  };

  mkdirSync(OUT_DIR, { recursive: true });

  const browser = await chromium.launch();

  for (const liveUrl of crawled.internalPages) {
    const u = new URL(liveUrl);
    const slug = u.pathname.replace(/^\/|\/$/g, "") || "home";
    const localUrl = `${BASE_URL}${u.pathname}${u.search}`;

    for (const [viewportName, viewport] of Object.entries(VIEWPORTS)) {
      const context = await browser.newContext({ viewport });
      const page = await context.newPage();

      await page.goto(liveUrl, { waitUntil: "networkidle", timeout: 45000 }).catch(() => {});
      await page.screenshot({ path: path.join(OUT_DIR, `${slug}-live-${viewportName}.png`), fullPage: true });

      await page.goto(localUrl, { waitUntil: "networkidle", timeout: 45000 }).catch(() => {});
      await page.screenshot({ path: path.join(OUT_DIR, `${slug}-local-${viewportName}.png`), fullPage: true });

      await context.close();
      console.log(`Captured ${slug} (${viewportName})`);
    }
  }

  await browser.close();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
