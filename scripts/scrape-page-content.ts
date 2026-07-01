/**
 * Scrapes structured content + images from every URL in crawled-links.json
 * (produced by scripts/crawl-movon-links.ts) and writes one JSON file per
 * page to src/content/raw/<slug>.json, downloading every referenced image
 * into public/assets/scraped/<slug>/.
 *
 * The live site is server-rendered WordPress/Elementor markup. Rather than
 * trying to replicate its arbitrary nesting, we read the page as a flat,
 * ordered stream of Elementor widgets (heading / text / image / image-box /
 * button / html) in DOM order, then segment that stream into a hero, a
 * pricing-plan section (if present), and a sequence of heading-anchored
 * "feature blocks". Three widgets carry their own semantic HTML regardless
 * of Elementor nesting (spec table, out-of-scope charges table, FAQ
 * accordion) and are parsed directly by class name.
 *
 * Usage: npx tsx scripts/scrape-page-content.ts [--only=slug1,slug2]
 * Output: src/content/raw/<slug>.json, public/assets/scraped/<slug>/*
 */
import { chromium, type Page } from "playwright";
import { mkdirSync, writeFileSync, existsSync, readdirSync } from "node:fs";
import { readFileSync } from "node:fs";
import path from "node:path";
import { JSDOM } from "jsdom";

interface StreamItem {
  type: "heading" | "text" | "image" | "image-box" | "button" | "html";
  text?: string;
  heading?: string;
  body?: string;
  src?: string;
  href?: string;
}

interface HtmlWidgetParsed {
  kind: "specs" | "additionalCharges" | "faq" | "raw";
  specs?: { label: string; value: string }[];
  additionalCharges?: { no: string; description: string }[];
  faq?: { question: string; answer: string }[];
  rawText?: string;
}

interface PricingPlan {
  name: string;
  price: string;
  bullets: string[];
  ctaText: string;
  ctaHref: string;
}

interface FeatureBlock {
  heading: string;
  body: string;
  images: string[];
}

interface ProductCard {
  // Filled in by the enrichment pass in main() from the linked product's own
  // scraped page (see note on extractProductCards) rather than scraped from
  // the hub page's DOM, which lays product cards out via CSS grid/order and
  // does not keep name/image/CTA for the same card adjacent in the DOM.
  name: string;
  image: string;
  whatsappText: string;
  whatsappHref: string;
  productInfoHref: string | null;
  productSlug: string | null;
}

interface PageContent {
  url: string;
  slug: string;
  title: string;
  metaDescription: string;
  heroHeading: string;
  heroImages: string[];
  pricingPlans: PricingPlan[];
  featureBlocks: FeatureBlock[];
  specs: { label: string; value: string }[];
  additionalCharges: { no: string; description: string }[];
  faq: { question: string; answer: string }[];
  productCards: ProductCard[];
  ctaLinks: { href: string; text: string }[];
}

const CONTENT_DIR = "src/content/raw";
const ASSETS_DIR = "public/assets/scraped";

function slugFromUrl(url: string): string {
  const u = new URL(url, "https://movon.cc");
  return u.pathname.replace(/^\/|\/$/g, "") || "home";
}

function normalizeImageSrc(src: string | null | undefined): string | null {
  if (!src) return null;
  const nitroMatch = src.match(/rev-[a-z0-9]+\/(movon\.cc\/.*)$/i);
  if (nitroMatch) return `https://${nitroMatch[1]}`;
  if (src.startsWith("data:")) return null;
  return src;
}

// NOTE: this callback runs inside the browser via page.evaluate, which serializes
// only the callback's own source. Any named helper function/const declared inside
// it gets wrapped by esbuild's __name() helper under tsx, which then throws
// "__name is not defined" in the browser (the helper itself lives outside the
// serialized source). So this stays a single flat closure with no named helpers;
// raw (un-normalized) src attributes are returned and normalized in Node instead.
async function extractStream(page: Page): Promise<StreamItem[]> {
  const out = await page.evaluate(() => {
    const result: {
      type: string;
      text?: string;
      heading?: string;
      body?: string;
      src?: string;
      href?: string;
    }[] = [];
    document.querySelectorAll(".elementor-widget[data-widget_type]").forEach((w) => {
      const type = w.getAttribute("data-widget_type") || "";
      if (type.startsWith("heading")) {
        const text = (w.textContent || "").trim();
        if (text) result.push({ type: "heading", text });
      } else if (type.startsWith("image-box")) {
        const heading = w.querySelector("h1,h2,h3,h4,h5")?.textContent?.trim() || "";
        const img = w.querySelector("img");
        const src = img?.getAttribute("nitro-lazy-src") || img?.getAttribute("src") || img?.getAttribute("data-src");
        result.push({ type: "image-box", heading, src: src || undefined });
      } else if (type.startsWith("image.")) {
        const img = w.querySelector("img");
        const src = img?.getAttribute("nitro-lazy-src") || img?.getAttribute("src") || img?.getAttribute("data-src");
        if (src) result.push({ type: "image", src });
      } else if (type.startsWith("text-editor")) {
        const items = Array.from(w.querySelectorAll("li"));
        const text = items.length
          ? items.map((li) => (li.textContent || "").trim()).join("\n")
          : (w.textContent || "").trim();
        if (text) result.push({ type: "text", text });
      } else if (type.startsWith("button")) {
        const a = w.querySelector("a");
        const text = (a?.textContent || "").trim();
        const href = a?.getAttribute("href") || undefined;
        if (text || href) result.push({ type: "button", text, href });
      } else if (type.startsWith("html")) {
        result.push({ type: "html", body: w.innerHTML });
      }
    });
    return result;
  });
  return out.map((item) => ({
    ...item,
    src: item.src ? normalizeImageSrc(item.src) || undefined : undefined,
  })) as StreamItem[];
}

function parseHtmlWidget(innerHTML: string): HtmlWidgetParsed {
  const doc = new JSDOM(innerHTML).window.document;

  const specTable = doc.querySelector("table.spec-table");
  if (specTable) {
    const specs = Array.from(specTable.querySelectorAll("tr")).map((tr) => {
      const cells = Array.from(tr.querySelectorAll("td"));
      return {
        label: (cells[0]?.textContent || "").trim(),
        value: (cells[1]?.innerHTML || "").replace(/<br\s*\/?>/gi, "\n").trim(),
      };
    });
    return { kind: "specs", specs };
  }

  const outscopeTable = doc.querySelector("table.outscope-table");
  if (outscopeTable) {
    const rows = Array.from(outscopeTable.querySelectorAll("tr")).slice(1);
    const additionalCharges = rows.map((tr) => {
      const cells = Array.from(tr.querySelectorAll("td"));
      return {
        no: (cells[0]?.textContent || "").trim(),
        description: (cells[1]?.textContent || "").trim(),
      };
    });
    return { kind: "additionalCharges", additionalCharges };
  }

  const accordionButtons = Array.from(doc.querySelectorAll("button.accordion"));
  if (accordionButtons.length > 0) {
    const faq = accordionButtons.map((btn) => {
      const question = (btn.textContent || "").replace(/\s+/g, " ").trim();
      const panel = btn.nextElementSibling;
      const answer = panel ? (panel.textContent || "").replace(/\s+/g, " ").trim() : "";
      return { question, answer };
    });
    return { kind: "faq", faq };
  }

  const rawText = (doc.body.textContent || "").trim();
  return { kind: "raw", rawText };
}

function segmentStream(stream: StreamItem[]): {
  heroHeading: string;
  heroImages: string[];
  pricingPlans: PricingPlan[];
  featureBlocks: FeatureBlock[];
} {
  let i = 0;
  const headings = stream.filter((s) => s.type === "heading");
  const heroHeading = headings[0]?.text || "";

  const firstHeadingIdx = stream.findIndex((s) => s.type === "heading");
  const heroImagesRaw: string[] = [];
  for (let j = 0; j < firstHeadingIdx && firstHeadingIdx !== -1; j++) {
    if (stream[j].type === "image" && stream[j].src) heroImagesRaw.push(stream[j].src!);
  }
  const heroImages = Array.from(new Set(heroImagesRaw));

  const pricingIdx = stream.findIndex((s) => s.type === "heading" && /pakej.*harga/i.test(s.text || ""));
  const pricingPlans: PricingPlan[] = [];
  let cursor = firstHeadingIdx === -1 ? 0 : firstHeadingIdx + 1;

  if (pricingIdx !== -1) {
    cursor = pricingIdx + 1;
    // Some product pages put an intro paragraph between "Pakej & Pelan Harga"
    // and the first plan card; skip forward to the first heading so the
    // plan-pair detection below isn't thrown off by it.
    while (cursor < stream.length && stream[cursor].type !== "heading") cursor++;
    while (cursor < stream.length) {
      const nameItem = stream[cursor];
      const priceItem = stream[cursor + 1];
      if (
        nameItem?.type === "heading" &&
        priceItem?.type === "heading" &&
        /^RM\s?[\d,.]+/i.test(priceItem.text || "")
      ) {
        const bullets: string[] = [];
        let k = cursor + 2;
        while (k < stream.length && stream[k].type === "text") {
          bullets.push(...(stream[k].text || "").split("\n").filter(Boolean));
          k++;
        }
        let ctaText = "";
        let ctaHref = "";
        if (stream[k]?.type === "button") {
          ctaText = stream[k].text || "";
          ctaHref = stream[k].href || "";
          k++;
        }
        // Skip any extra trailing CTA buttons bundled next to this plan
        // (the live site sometimes repeats a stray cross-sell WhatsApp button
        // here) so they don't break the next plan-heading-pair check below.
        while (stream[k]?.type === "button") k++;
        pricingPlans.push({ name: nameItem.text || "", price: priceItem.text || "", bullets, ctaText, ctaHref });
        cursor = k;
      } else {
        break;
      }
    }
  }

  const featureBlocks: FeatureBlock[] = [];
  let current: FeatureBlock | null = null;
  for (i = cursor; i < stream.length; i++) {
    const item = stream[i];
    if (item.type === "heading") {
      if (item === headings[0] && !current) continue; // skip page title itself
      if (current) featureBlocks.push(current);
      current = { heading: item.text || "", body: "", images: [] };
    } else if (current) {
      if (item.type === "text") current.body += (current.body ? " " : "") + item.text;
      if ((item.type === "image" || item.type === "image-box") && item.src) current.images.push(item.src);
      if (item.type === "image-box" && item.heading) current.body += (current.body ? " " : "") + item.heading;
    }
  }
  if (current) featureBlocks.push(current);

  return { heroHeading, heroImages, pricingPlans, featureBlocks };
}

// Hub pages (space/baby/choice) lay their product cards out with Elementor's
// CSS grid, which reorders cards visually independent of DOM order -- an
// ancestor climb from a "Produk Info" link doesn't reliably reach that same
// card's own heading/image (they can end up siblings-of-siblings several
// cards apart). What IS reliable is that each card emits its "Saya Berminat"
// WhatsApp link immediately followed by its "Produk Info" link, in that
// order, as adjacent anchors in the DOM. So we only capture that href pair
// here; main() enriches name/image afterwards from the linked product's own
// already-scraped page content (which we trust, since it's each product
// page's own top-of-page hero).
async function extractProductCardLinks(
  page: Page
): Promise<{ whatsappText: string; whatsappHref: string; productInfoHref: string }[]> {
  const anchors = await page.evaluate(() =>
    Array.from(document.querySelectorAll("a[href]")).map((a) => ({
      href: a.getAttribute("href") || "",
      text: (a.textContent || "").trim(),
    }))
  );
  const pairs: { whatsappText: string; whatsappHref: string; productInfoHref: string }[] = [];
  for (let i = 0; i < anchors.length - 1; i++) {
    if (anchors[i].href.includes("wa.me") && anchors[i + 1].text === "Produk Info") {
      pairs.push({
        whatsappText: anchors[i].text,
        whatsappHref: anchors[i].href,
        productInfoHref: anchors[i + 1].href,
      });
    }
  }
  return pairs;
}

async function extractCtaLinks(page: Page): Promise<{ href: string; text: string }[]> {
  const raw = await page.evaluate(() =>
    Array.from(document.querySelectorAll("a[href]"))
      .map((a) => ({ href: a.getAttribute("href") || "", text: (a.textContent || "").trim() }))
      .filter((l) => l.href && !l.href.startsWith("#"))
  );
  const seen = new Set<string>();
  return raw.filter((l) => {
    if (seen.has(l.href)) return false;
    seen.add(l.href);
    return true;
  });
}

async function downloadImage(url: string, destDir: string): Promise<string | null> {
  try {
    const u = new URL(url);
    const filename = path.basename(u.pathname).replace(/[^a-zA-Z0-9._-]/g, "_");
    if (!filename) return null;
    const destPath = path.join(destDir, filename);
    if (!existsSync(destPath)) {
      const res = await fetch(url);
      if (!res.ok) return null;
      const buf = Buffer.from(await res.arrayBuffer());
      mkdirSync(destDir, { recursive: true });
      writeFileSync(destPath, buf);
    }
    return filename;
  } catch {
    return null;
  }
}

async function scrapePage(page: Page, url: string): Promise<PageContent> {
  await page.goto(url, { waitUntil: "domcontentloaded", timeout: 45000 });
  await page.waitForLoadState("networkidle", { timeout: 15000 }).catch(() => {});

  const slug = slugFromUrl(url);
  const title = await page.title();
  const metaDescription = await page
    .locator('meta[name="description"]')
    .getAttribute("content")
    .catch(() => "");

  const stream = await extractStream(page);
  const segmented = segmentStream(stream);
  const { heroImages, featureBlocks } = segmented;
  let { heroHeading, pricingPlans } = segmented;

  // A handful of product templates (observed on the "choice" kitchen-appliance
  // collection) have no dedicated title heading before "Pakej & Pelan Harga" --
  // it's the first heading on the page. Fall back to the document title
  // ("Movon X | Product Name") in that case.
  if (/pakej.*harga/i.test(heroHeading)) {
    heroHeading = (await page.title()).split("|").slice(1).join("|").trim() || heroHeading;
  }

  let specs: PageContent["specs"] = [];
  let additionalCharges: PageContent["additionalCharges"] = [];
  let faq: PageContent["faq"] = [];
  for (const item of stream) {
    if (item.type !== "html" || !item.body) continue;
    const parsed = parseHtmlWidget(item.body);
    if (parsed.kind === "specs" && parsed.specs) specs = parsed.specs;
    if (parsed.kind === "additionalCharges" && parsed.additionalCharges) additionalCharges = parsed.additionalCharges;
    if (parsed.kind === "faq" && parsed.faq) faq = parsed.faq;
  }

  const ctaLinks = await extractCtaLinks(page);
  const waLinks = ctaLinks.filter((l) => l.href.includes("wa.me"));
  // On the same off-template product pages, the pricing card's CTA button
  // isn't a real WhatsApp link (e.g. a "Go Back" button with href="#").
  // Fall back to the page's own primary WhatsApp CTA link in that case.
  pricingPlans = pricingPlans.map((plan) =>
    plan.ctaHref.includes("wa.me") ? plan : { ...plan, ctaText: "Saya Berminat", ctaHref: waLinks[0]?.href || plan.ctaHref }
  );

  const cardLinks = await extractProductCardLinks(page);
  const productCards: ProductCard[] = cardLinks.map((c) => ({
    name: "",
    image: "",
    whatsappText: c.whatsappText,
    whatsappHref: c.whatsappHref,
    productInfoHref: c.productInfoHref,
    productSlug: slugFromUrl(c.productInfoHref),
  }));

  // Download images referenced by hero/features into public/assets/scraped/<slug>/
  // (product card images are filled in by the enrichment pass in main(), reusing
  // each linked product's own already-downloaded hero image).
  const destDir = path.join(ASSETS_DIR, slug);
  const allImageUrls = [...heroImages, ...featureBlocks.flatMap((b) => b.images)];
  const rewriteMap = new Map<string, string>();
  for (const imgUrl of Array.from(new Set(allImageUrls))) {
    const filename = await downloadImage(imgUrl, destDir);
    if (filename) rewriteMap.set(imgUrl, `/assets/scraped/${slug}/${filename}`);
  }
  const rewrite = (u: string) => rewriteMap.get(u) || u;

  return {
    url,
    slug,
    title,
    metaDescription: metaDescription || "",
    heroHeading,
    heroImages: heroImages.map(rewrite),
    pricingPlans,
    featureBlocks: featureBlocks.map((b) => ({ ...b, images: b.images.map(rewrite) })),
    specs,
    additionalCharges,
    faq,
    productCards,
    ctaLinks,
  };
}

async function main() {
  const onlyArg = process.argv.find((a) => a.startsWith("--only="));
  const only = onlyArg ? onlyArg.replace("--only=", "").split(",") : null;

  const crawled = JSON.parse(readFileSync("crawled-links.json", "utf-8")) as {
    internalPages: string[];
  };
  const urls = only
    ? crawled.internalPages.filter((u) => only.includes(slugFromUrl(u)))
    : crawled.internalPages;

  mkdirSync(CONTENT_DIR, { recursive: true });

  const browser = await chromium.launch();
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();

  for (const url of urls) {
    console.log(`Scraping: ${url}`);
    try {
      const content = await scrapePage(page, url);
      writeFileSync(path.join(CONTENT_DIR, `${content.slug}.json`), JSON.stringify(content, null, 2));
      console.log(
        `  -> ${content.slug}: ${content.featureBlocks.length} feature blocks, ${content.pricingPlans.length} pricing plans, ${content.productCards.length} product cards, ${content.faq.length} FAQ`
      );
    } catch (err) {
      console.error(`  FAILED: ${(err as Error).message}`);
    }
  }

  await browser.close();

  enrichProductCards();
}

// Fills in each hub page's productCards.name/image from the linked product's
// own already-scraped content/raw/<slug>.json (see note on
// extractProductCardLinks for why this can't be read directly off the hub
// page's DOM). Reads every file currently on disk, not just ones scraped this
// run, so re-scraping a single hub with --only still resolves against
// previously-scraped product pages.
function enrichProductCards() {
  const files = readdirSync(CONTENT_DIR).filter((f) => f.endsWith(".json"));
  const bySlug = new Map<string, PageContent>();
  for (const f of files) {
    const content = JSON.parse(readFileSync(path.join(CONTENT_DIR, f), "utf-8")) as PageContent;
    bySlug.set(content.slug, content);
  }

  for (const f of files) {
    const filePath = path.join(CONTENT_DIR, f);
    const content = JSON.parse(readFileSync(filePath, "utf-8")) as PageContent;
    if (content.productCards.length === 0) continue;
    let changed = false;
    content.productCards = content.productCards.map((card) => {
      const product = card.productSlug ? bySlug.get(card.productSlug) : undefined;
      if (!product) return card;
      changed = true;
      return {
        ...card,
        name: product.heroHeading,
        // heroImages[0] is reliably a generic site banner/logo graphic (e.g.
        // the "MOVON SPACE" wordmark, ~1024x254), not a product photo — it's
        // the first image widget on every product page, appearing before the
        // title heading, shared across all products in a collection. Prefer
        // heroImages[1] (the real product photo) when the page has one. The
        // 3 of 22 products with only the one banner image (lockmate,
        // snowmate10hp, snowmate15hp) fall back further to the first feature
        // block's image — verified to be real product photography for all
        // three (an AC unit close-up, a smart-lock feature icon), not
        // another banner/logo.
        image: product.heroImages[1] || product.featureBlocks[0]?.images[0] || product.heroImages[0] || "",
      };
    });
    if (changed) writeFileSync(filePath, JSON.stringify(content, null, 2));
  }
  console.log("Enriched product cards from linked product pages.");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
