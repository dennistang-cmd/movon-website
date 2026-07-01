# Agent Landing Full-Site Clone Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Recreate every internal page reachable from `https://movon.cc/space?agent=jeremy` (26 pages total: 4 collection hubs + 22 product detail pages) as working local routes that visually match the live site at desktop (1440px) and mobile (390px) widths, with every internal link resolving locally, every WhatsApp/Facebook/TikTok/e-Store link staying external, and every lead form submitting to agent Jeremy's WhatsApp number (`60176868123`).

**Architecture:** The live site is server-rendered WordPress/Elementor markup. A Playwright crawler (`scripts/crawl-movon-links.ts`) and a Playwright+heuristic scraper (`scripts/scrape-page-content.ts`) have already been built, run, and validated against the live site — they produced `crawled-links.json` (26 internal pages + external links) and `src/content/raw/<slug>.json` (structured content per page) plus `public/assets/scraped/<slug>/*` (304 downloaded images, ~64MB). This plan is about consuming that already-scraped, real data through a small set of data-driven React Router page templates (one for product pages, one for collection hubs, one for the Expert service page), rather than hand-authoring 26 separate pages.

**Tech Stack:** React 19, react-router-dom v7 (new dependency), Vite, TypeScript, Tailwind v4, Vitest + Testing Library, Playwright (crawler/scraper/screenshot tooling, dev dependency only — not shipped to the browser bundle).

---

## Context engineers need before starting

- The crawl (`crawled-links.json`, already committed at repo root) found exactly 26 internal pages reachable from the agent landing system: `/space`, `/baby`, `/choice` (collection hubs that list product cards), `/expert` (a services/voucher page with no product list), and 22 product detail pages (`/snowmate10hp`, `/snowmate15hp`, `/duomateplus`, `/duomate`, `/washmate`, `/chillmateplus`, `/chillmate`, `/coolmate`, `/lockmate` under Space; `/movemate`, `/valuemate`, `/buddymate`, `/foldmate`, `/strollmate`, `/travelkit`, `/babywipes` under Baby; `/mhcs9499v`, `/mhcs9199`, `/mhs432w`, `/mghf255t`, `/mghf266l`, `/mghs9022` under Choice).
- External links that must stay external: every `wa.me` link, `http://wasap.my/601120992441/websitemovon` (an alternate WhatsApp redirector used once), `https://www.facebook.com/share/17nsZsfEGb/`, `https://www.tiktok.com/@changsinletrikmalaysia...`, and `https://sales.movon.com.my/Estore/MOVON-<COLLECTION>/S25754-BF7FF4` (a separate e-commerce platform on a different domain — not movon.cc, so per the crawl scope it is never recreated locally, only linked out to).
- `src/content/raw/<slug>.json` (26 files, one per page) is the source of truth for content. Each file matches the `PageContent` shape defined in Task 2 below: `heroHeading`, `heroImages`, `pricingPlans`, `featureBlocks`, `specs`, `additionalCharges`, `faq`, `productCards` (hub pages only), `ctaLinks`. Every image path inside these JSON files already points at a downloaded local file under `public/assets/scraped/<slug>/`.
- The existing single-page app (`src/App.tsx` and its 13 components) is a **hand-written, invented-copy clone** of `/space` — it does not match the real page's actual headings/copy (verified: none of "Hidup Premium", "Kenapa Pilih MOVON", "3 Koleksi MOVON", "Cara Tempahan Mudah", "About Movon?" etc. appear anywhere on the real site). This plan replaces it with the scraped-content-driven system so `/space` is finally accurate too, consistent with `/baby`/`/expert`/`/choice`/products. `CollectionsGrid.tsx` in particular renders a "3 Koleksi MOVON" section that doesn't exist on the live site at all (confirmed: real DOM has no such heading) — it gets deleted in Task 7, not preserved.
- `src/agents.ts` / `src/hooks/useAgent.ts` already implement the `?agent=` query pattern and already resolve `jeremy` → whatsapp `60176868123`. Nothing needs to change there. `LeadForm.tsx` already submits via `window.open(buildWhatsAppLink(whatsappNumber, message), "_blank")` — the WhatsApp submission mechanism is correct and stays as-is; only its hardcoded product list changes (Task 13).
- The site deploys to Cloudflare Pages (see `wrangler.toml`). Client-side routing needs a SPA fallback (`public/_redirects`) or direct navigation to `/baby` etc. will 404 on the static host (Task 11).

---

## Task 1: Enable JSON imports and install react-router-dom

**Files:**
- Modify: `tsconfig.app.json`
- Modify: `package.json` (via npm install)

- [ ] **Step 1: Enable `resolveJsonModule` so TypeScript can type-check JSON imports**

Edit `tsconfig.app.json`, adding `"resolveJsonModule": true` inside `compilerOptions` (alongside the existing `"skipLibCheck": true` line):

```json
{
  "compilerOptions": {
    "tsBuildInfoFile": "./node_modules/.tmp/tsconfig.app.tsbuildinfo",
    "target": "es2023",
    "lib": ["ES2023", "DOM"],
    "module": "esnext",
    "types": ["vite/client"],
    "allowArbitraryExtensions": true,
    "skipLibCheck": true,
    "resolveJsonModule": true,

    "moduleResolution": "bundler",
    "allowImportingTsExtensions": true,
    "verbatimModuleSyntax": true,
    "moduleDetection": "force",
    "noEmit": true,
    "jsx": "react-jsx",

    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "erasableSyntaxOnly": true,
    "noFallthroughCasesInSwitch": true
  },
  "include": ["src"]
}
```

- [ ] **Step 2: Install react-router-dom**

Run: `npm install react-router-dom@^7`
Expected: `package.json` dependencies gains `"react-router-dom": "^7.x.x"`.

- [ ] **Step 3: Commit**

```bash
git add tsconfig.app.json package.json package-lock.json
git commit -m "Enable JSON imports and add react-router-dom"
```

---

## Task 2: Content index and shared types

**Files:**
- Create: `src/types/page-content.ts`
- Create: `src/content/index.ts`
- Test: `src/content/index.test.ts`

The 26 scraped JSON files already exist at `src/content/raw/*.json`. This task builds one module that eagerly imports all of them via Vite's `import.meta.glob`, and derives the three things every page template needs: a lookup by slug, the set of hub slugs, and a map from product slug → parent collection (used later to point the mobile sticky bar / e-Store link at the right collection).

- [ ] **Step 1: Define the content types**

Create `src/types/page-content.ts`:

```typescript
export interface PricingPlan {
  name: string;
  price: string;
  bullets: string[];
  ctaText: string;
  ctaHref: string;
}

export interface FeatureBlock {
  heading: string;
  body: string;
  images: string[];
}

export interface ProductCard {
  name: string;
  image: string;
  whatsappText: string;
  whatsappHref: string;
  productInfoHref: string | null;
  productSlug: string | null;
}

export interface PageContent {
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
```

- [ ] **Step 2: Write the failing test for the content index**

Create `src/content/index.test.ts`:

```typescript
import { describe, it, expect } from "vitest";
import { pagesBySlug, HUB_SLUGS, EXPERT_SLUG, productSlugs, collectionOfProduct } from "./index";

describe("content index", () => {
  it("loads all 26 scraped pages", () => {
    expect(Object.keys(pagesBySlug)).toHaveLength(26);
  });

  it("classifies the 4 hub/service slugs correctly", () => {
    expect(HUB_SLUGS).toEqual(["space", "baby", "choice"]);
    expect(EXPERT_SLUG).toBe("expert");
  });

  it("treats every other slug as a product page", () => {
    expect(productSlugs).toContain("snowmate10hp");
    expect(productSlugs).toContain("movemate");
    expect(productSlugs).toContain("mhcs9499v");
    expect(productSlugs).not.toContain("space");
    expect(productSlugs).not.toContain("expert");
    expect(productSlugs).toHaveLength(22);
  });

  it("maps every product slug to its parent collection", () => {
    expect(collectionOfProduct("snowmate10hp")).toBe("space");
    expect(collectionOfProduct("movemate")).toBe("baby");
    expect(collectionOfProduct("mhcs9499v")).toBe("choice");
    expect(collectionOfProduct("not-a-real-slug")).toBeUndefined();
  });
});
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `npx vitest run src/content/index.test.ts`
Expected: FAIL — `Cannot find module './index'` (file doesn't exist yet).

- [ ] **Step 3: Implement the content index**

Create `src/content/index.ts`:

```typescript
import type { PageContent } from "../types/page-content";

const modules = import.meta.glob<PageContent>("./raw/*.json", {
  eager: true,
  import: "default",
});

export const pagesBySlug: Record<string, PageContent> = {};
for (const path in modules) {
  const content = modules[path];
  pagesBySlug[content.slug] = content;
}

export const HUB_SLUGS = ["space", "baby", "choice"] as const;
export const EXPERT_SLUG = "expert";

export const productSlugs = Object.keys(pagesBySlug).filter(
  (slug) => !HUB_SLUGS.includes(slug as (typeof HUB_SLUGS)[number]) && slug !== EXPERT_SLUG
);

const productCollectionMap: Record<string, string> = {};
for (const hubSlug of HUB_SLUGS) {
  const hub = pagesBySlug[hubSlug];
  for (const card of hub.productCards) {
    if (card.productSlug) productCollectionMap[card.productSlug] = hubSlug;
  }
}

export function collectionOfProduct(slug: string): string | undefined {
  return productCollectionMap[slug];
}
```

- [ ] **Step 4: Run the test to verify it passes**

Run: `npx vitest run src/content/index.test.ts`
Expected: PASS (4 tests).

- [ ] **Step 5: Commit**

```bash
git add src/types/page-content.ts src/content/index.ts src/content/index.test.ts
git commit -m "Add content index over scraped page JSON"
```

---

## Task 3: AgentLink — internal navigation that preserves `?agent=`

**Files:**
- Create: `src/components/AgentLink.tsx`
- Test: `src/components/AgentLink.test.tsx`

Every internal link in the rebuilt site must preserve the `?agent=jeremy` query string across navigation (requirement: "Preserve the agent query"). `useAgent()` reads `window.location.search` directly, so as long as the URL bar keeps the query param, the rest of the app keeps working unmodified. `AgentLink` is the one place that guarantees that.

- [ ] **Step 1: Write the failing test**

Create `src/components/AgentLink.test.tsx`:

```typescript
import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { AgentLink } from "./AgentLink";

describe("AgentLink", () => {
  it("appends the current agent query to the target path", () => {
    render(
      <MemoryRouter initialEntries={["/space?agent=jeremy"]}>
        <AgentLink to="/baby">Baby</AgentLink>
      </MemoryRouter>
    );
    expect(screen.getByRole("link", { name: "Baby" })).toHaveAttribute("href", "/baby?agent=jeremy");
  });

  it("defaults to ?agent=jeremy when the current URL has no agent query", () => {
    render(
      <MemoryRouter initialEntries={["/space"]}>
        <AgentLink to="/baby">Baby</AgentLink>
      </MemoryRouter>
    );
    expect(screen.getByRole("link", { name: "Baby" })).toHaveAttribute("href", "/baby?agent=jeremy");
  });

  it("passes through className", () => {
    render(
      <MemoryRouter initialEntries={["/space?agent=jeremy"]}>
        <AgentLink to="/baby" className="rounded-full">
          Baby
        </AgentLink>
      </MemoryRouter>
    );
    expect(screen.getByRole("link", { name: "Baby" })).toHaveClass("rounded-full");
  });
});
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `npx vitest run src/components/AgentLink.test.tsx`
Expected: FAIL — `Cannot find module './AgentLink'`.

- [ ] **Step 3: Implement AgentLink**

Create `src/components/AgentLink.tsx`:

```tsx
import { Link, useLocation } from "react-router-dom";
import type { ComponentProps } from "react";
import { defaultAgent } from "../agents";

type LinkProps = ComponentProps<typeof Link>;

export function AgentLink({ to, ...rest }: LinkProps) {
  const location = useLocation();
  const search = location.search || `?agent=${defaultAgent.slug}`;
  const target = typeof to === "string" ? `${to}${search}` : to;
  return <Link to={target} {...rest} />;
}
```

- [ ] **Step 4: Run the test to verify it passes**

Run: `npx vitest run src/components/AgentLink.test.tsx`
Expected: PASS (3 tests).

- [ ] **Step 5: Commit**

```bash
git add src/components/AgentLink.tsx src/components/AgentLink.test.tsx
git commit -m "Add AgentLink to preserve ?agent= across internal navigation"
```

---

## Task 4: External link constants (social, e-store)

**Files:**
- Create: `src/lib/externalLinks.ts`
- Test: `src/lib/externalLinks.test.ts`

Facebook/TikTok are identical across every page (verified in scraped `ctaLinks` on all 4 hub pages). The e-Store link is per-collection (`sales.movon.com.my/Estore/MOVON-<SPACE|BABY|CHOICE|EXPERT>/...`) — a different domain, so per the crawl scope it's an external link, never recreated locally.

- [ ] **Step 1: Write the failing test**

Create `src/lib/externalLinks.test.ts`:

```typescript
import { describe, it, expect } from "vitest";
import { SOCIAL_LINKS, estoreUrlFor } from "./externalLinks";

describe("externalLinks", () => {
  it("exposes the shared Facebook and TikTok URLs", () => {
    expect(SOCIAL_LINKS.facebook).toBe("https://www.facebook.com/share/17nsZsfEGb/");
    expect(SOCIAL_LINKS.tiktok).toContain("tiktok.com/@changsinletrikmalaysia");
  });

  it("builds the correct e-Store URL per collection", () => {
    expect(estoreUrlFor("space")).toBe("https://sales.movon.com.my/Estore/MOVON-SPACE/S25754-BF7FF4");
    expect(estoreUrlFor("baby")).toBe("https://sales.movon.com.my/Estore/MOVON-BABY/S25754-BF7FF4");
    expect(estoreUrlFor("choice")).toBe("https://sales.movon.com.my/Estore/MOVON-CHOICE/S25754-BF7FF4");
    expect(estoreUrlFor("expert")).toBe("https://sales.movon.com.my/Estore/MOVON-EXPERT/S25754-BF7FF4");
  });
});
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `npx vitest run src/lib/externalLinks.test.ts`
Expected: FAIL — `Cannot find module './externalLinks'`.

- [ ] **Step 3: Implement**

Create `src/lib/externalLinks.ts`:

```typescript
export const SOCIAL_LINKS = {
  facebook: "https://www.facebook.com/share/17nsZsfEGb/",
  tiktok: "https://www.tiktok.com/@changsinletrikmalaysia?_r=1&_t=ZS-93bzakA72rE",
};

export function estoreUrlFor(collection: string): string {
  return `https://sales.movon.com.my/Estore/MOVON-${collection.toUpperCase()}/S25754-BF7FF4`;
}
```

- [ ] **Step 4: Run the test to verify it passes**

Run: `npx vitest run src/lib/externalLinks.test.ts`
Expected: PASS (2 tests).

- [ ] **Step 5: Commit**

```bash
git add src/lib/externalLinks.ts src/lib/externalLinks.test.ts
git commit -m "Add shared external link constants for social and e-Store"
```

---

## Task 5: Shared content-rendering components

**Files:**
- Create: `src/components/content/PricingPlans.tsx`
- Create: `src/components/content/FeatureBlockSection.tsx`
- Create: `src/components/content/SpecsTable.tsx`
- Create: `src/components/content/AdditionalChargesTable.tsx`
- Create: `src/components/content/FAQAccordion.tsx`
- Test: `src/components/content/PricingPlans.test.tsx`
- Test: `src/components/content/FAQAccordion.test.tsx`

These five components render the pieces every product page (and, for `PricingPlans`/`FeatureBlockSection`, some hub/service pages) are built from. All external WhatsApp CTA links use `target="_blank" rel="noreferrer"` per the requirement that WhatsApp links stay external.

- [ ] **Step 1: Write the failing test for PricingPlans**

Create `src/components/content/PricingPlans.test.tsx`:

```typescript
import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { PricingPlans } from "./PricingPlans";
import type { PricingPlan } from "../../types/page-content";

const PLANS: PricingPlan[] = [
  {
    name: "Rental (36 Months)",
    price: "RM149/BULANAN",
    bullets: ["Jaminan produk 5 tahun", "Servis Pakar Percuma pada bulan ke-6"],
    ctaText: "Saya Berminat",
    ctaHref: "https://wa.me/60176868123?text=hi",
  },
];

describe("PricingPlans", () => {
  it("renders each plan's name, price and bullets", () => {
    render(<PricingPlans plans={PLANS} />);
    expect(screen.getByText("Rental (36 Months)")).toBeInTheDocument();
    expect(screen.getByText("RM149/BULANAN")).toBeInTheDocument();
    expect(screen.getByText("Jaminan produk 5 tahun")).toBeInTheDocument();
  });

  it("renders the CTA as an external WhatsApp link", () => {
    render(<PricingPlans plans={PLANS} />);
    const link = screen.getByRole("link", { name: "Saya Berminat" });
    expect(link).toHaveAttribute("href", "https://wa.me/60176868123?text=hi");
    expect(link).toHaveAttribute("target", "_blank");
    expect(link).toHaveAttribute("rel", "noreferrer");
  });

  it("renders nothing when there are no plans", () => {
    const { container } = render(<PricingPlans plans={[]} />);
    expect(container).toBeEmptyDOMElement();
  });
});
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `npx vitest run src/components/content/PricingPlans.test.tsx`
Expected: FAIL — module not found.

- [ ] **Step 3: Implement PricingPlans**

Create `src/components/content/PricingPlans.tsx`:

```tsx
import type { PricingPlan } from "../../types/page-content";

export function PricingPlans({ plans }: { plans: PricingPlan[] }) {
  if (plans.length === 0) return null;

  return (
    <section className="bg-slate-50 px-6 py-12">
      <div className="mx-auto max-w-5xl">
        <h2 className="text-center text-2xl font-extrabold text-movon-navy">Pakej & Pelan Harga</h2>
        <div
          className={`mt-8 grid grid-cols-1 gap-6 ${plans.length >= 3 ? "sm:grid-cols-2 lg:grid-cols-4" : "sm:grid-cols-2"}`}
        >
          {plans.map((plan) => (
            <div key={plan.name} className="flex flex-col rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
              <h3 className="font-semibold text-movon-blue">{plan.name}</h3>
              <p className="mt-2 text-2xl font-extrabold text-movon-navy">{plan.price}</p>
              <ul className="mt-4 flex-1 space-y-2 text-sm text-gray-600">
                {plan.bullets.map((bullet) => (
                  <li key={bullet}>{bullet}</li>
                ))}
              </ul>
              {plan.ctaHref && (
                <a
                  href={plan.ctaHref}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-6 rounded-full bg-green-600 px-4 py-3 text-center font-semibold text-white"
                >
                  {plan.ctaText || "Saya Berminat"}
                </a>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
```

- [ ] **Step 4: Run the test to verify it passes**

Run: `npx vitest run src/components/content/PricingPlans.test.tsx`
Expected: PASS (3 tests).

- [ ] **Step 5: Implement FeatureBlockSection (no test — pure presentational passthrough of already-tested data shapes)**

Create `src/components/content/FeatureBlockSection.tsx`:

```tsx
import type { FeatureBlock } from "../../types/page-content";

export function FeatureBlockSection({ block, reverse }: { block: FeatureBlock; reverse: boolean }) {
  return (
    <section className={`px-6 py-10 ${reverse ? "bg-slate-50" : "bg-white"}`}>
      <div
        className={`mx-auto flex max-w-5xl flex-col items-center gap-8 ${reverse ? "lg:flex-row-reverse" : "lg:flex-row"}`}
      >
        <div className="flex-1 text-center lg:text-left">
          <h3 className="text-xl font-bold text-movon-navy">{block.heading}</h3>
          {block.body && <p className="mt-3 text-gray-600">{block.body}</p>}
        </div>
        {block.images.length > 0 && (
          <div className="flex flex-1 flex-wrap justify-center gap-4">
            {block.images.map((src) => (
              <img key={src} src={src} alt={block.heading} className="max-h-72 w-auto object-contain" />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
```

- [ ] **Step 6: Implement SpecsTable**

Create `src/components/content/SpecsTable.tsx`:

```tsx
export function SpecsTable({ specs }: { specs: { label: string; value: string }[] }) {
  if (specs.length === 0) return null;

  return (
    <section className="bg-white px-6 py-12">
      <div className="mx-auto max-w-3xl">
        <h2 className="text-center text-2xl font-extrabold text-movon-navy">Spesifikasi Produk</h2>
        <div className="mt-8 overflow-hidden rounded-2xl border border-gray-200">
          {specs.map((spec, i) => (
            <div
              key={spec.label}
              className={`grid grid-cols-2 gap-4 p-4 ${i % 2 === 0 ? "bg-white" : "bg-gray-50"}`}
            >
              <span className="font-medium text-movon-navy">{spec.label}</span>
              <span className="whitespace-pre-line text-gray-600">{spec.value}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
```

- [ ] **Step 7: Implement AdditionalChargesTable**

Create `src/components/content/AdditionalChargesTable.tsx`:

```tsx
export function AdditionalChargesTable({ charges }: { charges: { no: string; description: string }[] }) {
  if (charges.length === 0) return null;

  return (
    <section id="kerjatambahan" className="bg-slate-50 px-6 py-12">
      <div className="mx-auto max-w-3xl">
        <h2 className="text-center text-2xl font-extrabold text-movon-navy">Caj Kerja Tambahan (Out of Scope)</h2>
        <ul className="mt-8 space-y-3">
          {charges.map((charge) => (
            <li key={charge.no} className="rounded-xl bg-white p-4 text-sm text-gray-700 shadow-sm">
              {charge.description}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
```

- [ ] **Step 8: Write the failing test for FAQAccordion**

Create `src/components/content/FAQAccordion.test.tsx`:

```typescript
import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { FAQAccordion } from "./FAQAccordion";

const FAQ = [
  { question: "Sijil & Pengesahan", answer: "Ya, produk MOVON diperakui SIRIM." },
  { question: "Pemasangan & Kawasan Liputan", answer: "Ya, kami meliputi Malaysia Barat." },
];

describe("FAQAccordion", () => {
  it("renders every question", () => {
    render(<FAQAccordion faq={FAQ} />);
    expect(screen.getByText("Sijil & Pengesahan")).toBeInTheDocument();
    expect(screen.getByText("Pemasangan & Kawasan Liputan")).toBeInTheDocument();
  });

  it("hides answers until their question is clicked", async () => {
    render(<FAQAccordion faq={FAQ} />);
    expect(screen.queryByText(/diperakui SIRIM/i)).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Sijil & Pengesahan" }));
    expect(screen.getByText(/diperakui SIRIM/i)).toBeInTheDocument();
  });
});
```

- [ ] **Step 9: Run the test to verify it fails**

Run: `npx vitest run src/components/content/FAQAccordion.test.tsx`
Expected: FAIL — module not found.

- [ ] **Step 10: Implement FAQAccordion**

Create `src/components/content/FAQAccordion.tsx`:

```tsx
import { useState } from "react";

export function FAQAccordion({ faq }: { faq: { question: string; answer: string }[] }) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  if (faq.length === 0) return null;

  return (
    <section className="bg-white px-6 py-12">
      <div className="mx-auto max-w-3xl">
        <h2 className="text-center text-2xl font-extrabold text-movon-navy">Soalan Lazim (FAQ)</h2>
        <div className="mt-8 space-y-3">
          {faq.map((item, i) => (
            <div key={item.question} className="overflow-hidden rounded-xl border border-gray-200">
              <button
                type="button"
                onClick={() => setOpenIndex(openIndex === i ? null : i)}
                aria-expanded={openIndex === i}
                className="flex w-full items-center justify-between bg-gray-50 p-4 text-left font-semibold text-movon-navy"
              >
                {item.question}
                <span aria-hidden="true">{openIndex === i ? "−" : "+"}</span>
              </button>
              {openIndex === i && <p className="p-4 text-sm text-gray-600">{item.answer}</p>}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
```

- [ ] **Step 11: Run the test to verify it passes**

Run: `npx vitest run src/components/content/FAQAccordion.test.tsx`
Expected: PASS (2 tests).

- [ ] **Step 12: Commit**

```bash
git add src/components/content
git commit -m "Add shared content components for pricing, specs, charges, FAQ and feature blocks"
```

---

## Task 6: NotFoundPage

**Files:**
- Create: `src/pages/NotFoundPage.tsx`
- Test: `src/pages/NotFoundPage.test.tsx`

- [ ] **Step 1: Write the failing test**

Create `src/pages/NotFoundPage.test.tsx`:

```typescript
import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { NotFoundPage } from "./NotFoundPage";

describe("NotFoundPage", () => {
  it("shows a not-found message and a link back to /space", () => {
    render(
      <MemoryRouter initialEntries={["/space?agent=jeremy"]}>
        <NotFoundPage />
      </MemoryRouter>
    );
    expect(screen.getByText(/page not found/i)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /back to movon space/i })).toHaveAttribute(
      "href",
      "/space?agent=jeremy"
    );
  });
});
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `npx vitest run src/pages/NotFoundPage.test.tsx`
Expected: FAIL — module not found.

- [ ] **Step 3: Implement**

Create `src/pages/NotFoundPage.tsx`:

```tsx
import { AgentLink } from "../components/AgentLink";

export function NotFoundPage() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 px-6 text-center">
      <h1 className="text-3xl font-extrabold text-movon-navy">Page Not Found</h1>
      <p className="text-gray-600">The page you're looking for doesn't exist.</p>
      <AgentLink to="/space" className="rounded-full bg-movon-blue px-6 py-3 font-semibold text-white">
        Back to MOVON Space
      </AgentLink>
    </div>
  );
}
```

- [ ] **Step 4: Run the test to verify it passes**

Run: `npx vitest run src/pages/NotFoundPage.test.tsx`
Expected: PASS (1 test).

- [ ] **Step 5: Commit**

```bash
git add src/pages/NotFoundPage.tsx src/pages/NotFoundPage.test.tsx
git commit -m "Add NotFoundPage for unknown routes"
```

---

## Task 7: Fix shared chrome components (Header, Footer, MobileStickyBar, AgentCard) and delete CollectionsGrid

**Files:**
- Modify: `src/components/MobileStickyBar.tsx`, `src/components/MobileStickyBar.test.tsx`
- Modify: `src/components/AgentCard.tsx`, `src/components/AgentCard.test.tsx`
- Modify: `src/components/Footer.tsx`, `src/components/Footer.test.tsx`
- Delete: `src/components/CollectionsGrid.tsx`, `src/components/CollectionsGrid.test.tsx`

`CollectionsGrid` renders a "3 Koleksi MOVON" section with `href="#"` placeholder links that doesn't exist anywhere on the live site (verified: no such heading in the real DOM) — it's deleted, not fixed. `MobileStickyBar`'s "e-Store" and "Koleksi Movon" links are currently `href="#"` placeholders; they become a real external e-Store link (per collection) and a real internal `AgentLink` to that collection's hub. `AgentCard`'s Facebook/TikTok links are currently `href="#"`; they become the real scraped URLs. `Footer`'s "Fultras" credit link is currently `href="#"`; the live site's actual `Fultras` link (`http://wasap.my/601120992441/websitemovon`, an alternate WhatsApp redirector, confirmed in the crawl's external-other set) is used instead.

- [ ] **Step 1: Delete CollectionsGrid and its test**

Run: `rm src/components/CollectionsGrid.tsx src/components/CollectionsGrid.test.tsx`

- [ ] **Step 2: Update MobileStickyBar's test for the new `collection` prop and real links**

Replace `src/components/MobileStickyBar.test.tsx`:

```typescript
import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { MobileStickyBar } from "./MobileStickyBar";
import { agents } from "../agents";

function renderBar(collection: string) {
  return render(
    <MemoryRouter initialEntries={["/space?agent=jeremy"]}>
      <MobileStickyBar agent={agents.jeremy} collection={collection} />
    </MemoryRouter>
  );
}

describe("MobileStickyBar", () => {
  it("renders the three segments", () => {
    renderBar("space");
    expect(screen.getByRole("link", { name: /Perlu Bantuan/i })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /e-Store/i })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Koleksi Movon/i })).toBeInTheDocument();
  });

  it("routes the Perlu Bantuan link to the agent's WhatsApp number", () => {
    renderBar("space");
    expect(screen.getByRole("link", { name: /Perlu Bantuan/i })).toHaveAttribute(
      "href",
      expect.stringContaining("60176868123")
    );
  });

  it("routes the e-Store link to the collection's e-Store, externally", () => {
    renderBar("baby");
    const link = screen.getByRole("link", { name: /e-Store/i });
    expect(link).toHaveAttribute("href", "https://sales.movon.com.my/Estore/MOVON-BABY/S25754-BF7FF4");
    expect(link).toHaveAttribute("target", "_blank");
  });

  it("routes Koleksi Movon to the collection's hub route", () => {
    renderBar("choice");
    expect(screen.getByRole("link", { name: /Koleksi Movon/i })).toHaveAttribute(
      "href",
      "/choice?agent=jeremy"
    );
  });

  it("has the mobile-only fixed positioning class", () => {
    const { container } = renderBar("space");
    expect(container.firstChild).toHaveClass("fixed");
    expect(container.firstChild).toHaveClass("lg:hidden");
  });
});
```

- [ ] **Step 3: Run the test to verify it fails**

Run: `npx vitest run src/components/MobileStickyBar.test.tsx`
Expected: FAIL — component doesn't accept `collection` prop yet, links still `href="#"`.

- [ ] **Step 4: Implement the MobileStickyBar changes**

Replace `src/components/MobileStickyBar.tsx`:

```tsx
import type { Agent } from "../agents";
import { buildWhatsAppLink } from "../lib/whatsapp";
import { estoreUrlFor } from "../lib/externalLinks";
import { AgentLink } from "./AgentLink";

export function MobileStickyBar({ agent, collection }: { agent: Agent; collection: string }) {
  const helpLink = buildWhatsAppLink(
    agent.whatsapp,
    `Hi ${agent.name}, saya perlukan bantuan mengenai MOVON.`
  );

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 grid grid-cols-3 lg:hidden">
      <a
        href={helpLink}
        target="_blank"
        rel="noreferrer"
        className="bg-green-700 py-4 text-center text-sm font-bold text-white"
      >
        Perlu Bantuan?
      </a>
      <a
        href={estoreUrlFor(collection)}
        target="_blank"
        rel="noreferrer"
        className="flex flex-col items-center justify-center bg-white py-2 text-center text-xs font-bold text-movon-blue"
      >
        <img src="/assets/estore-icon.png" alt="" className="h-6 w-6" />
        e-Store
      </a>
      <AgentLink
        to={`/${collection}`}
        className="flex items-center justify-center bg-blue-700 py-4 text-center text-sm font-bold text-white"
      >
        Koleksi Movon
      </AgentLink>
    </div>
  );
}
```

- [ ] **Step 5: Run the test to verify it passes**

Run: `npx vitest run src/components/MobileStickyBar.test.tsx`
Expected: PASS (5 tests).

- [ ] **Step 6: Update AgentCard's test and implementation for real social links**

Add to `src/components/AgentCard.test.tsx` (append a new `it` inside the existing `describe`):

```typescript
  it("links Facebook and TikTok to their real external URLs", () => {
    render(<AgentCard agent={agents.jeremy} />);
    expect(screen.getByRole("link", { name: "Facebook" })).toHaveAttribute(
      "href",
      "https://www.facebook.com/share/17nsZsfEGb/"
    );
    expect(screen.getByRole("link", { name: "Tiktok" })).toHaveAttribute(
      "href",
      expect.stringContaining("tiktok.com/@changsinletrikmalaysia")
    );
  });
```

Run: `npx vitest run src/components/AgentCard.test.tsx` — expect the new assertion to FAIL (current `href="#"`).

In `src/components/AgentCard.tsx`, add the import `import { SOCIAL_LINKS } from "../lib/externalLinks";` at the top, and replace:

```tsx
            <div className="flex gap-3 text-sm text-movon-blue">
              <a href="#">Facebook</a>
              <span>|</span>
              <a href="#">Tiktok</a>
            </div>
```

with:

```tsx
            <div className="flex gap-3 text-sm text-movon-blue">
              <a href={SOCIAL_LINKS.facebook} target="_blank" rel="noreferrer">
                Facebook
              </a>
              <span>|</span>
              <a href={SOCIAL_LINKS.tiktok} target="_blank" rel="noreferrer">
                Tiktok
              </a>
            </div>
```

Run: `npx vitest run src/components/AgentCard.test.tsx`
Expected: PASS (3 tests).

- [ ] **Step 7: Update Footer's test and implementation for the real Fultras link**

Replace `src/components/Footer.test.tsx`:

```typescript
import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { Footer } from "./Footer";

describe("Footer", () => {
  it("renders the copyright and agent disclosure text", () => {
    render(<Footer />);
    expect(screen.getByText(/Copyright © 2026/i)).toBeInTheDocument();
    expect(screen.getByText(/bukan laman rasmi/i)).toBeInTheDocument();
  });

  it("links the Fultras credit to its real external URL", () => {
    render(<Footer />);
    expect(screen.getByRole("link", { name: "Fultras" })).toHaveAttribute(
      "href",
      "http://wasap.my/601120992441/websitemovon"
    );
  });
});
```

Run: `npx vitest run src/components/Footer.test.tsx` — expect the new assertion to FAIL.

In `src/components/Footer.tsx`, replace:

```tsx
      <a href="#" className="text-movon-blue">
        Fultras
      </a>
```

with:

```tsx
      <a href="http://wasap.my/601120992441/websitemovon" target="_blank" rel="noreferrer" className="text-movon-blue">
        Fultras
      </a>
```

Run: `npx vitest run src/components/Footer.test.tsx`
Expected: PASS (2 tests).

- [ ] **Step 8: Commit**

```bash
git add -A src/components
git commit -m "Wire real external links into shared chrome, delete fictitious CollectionsGrid"
```

---

## Task 8: ProductPage template

**Files:**
- Create: `src/pages/ProductPage.tsx`
- Test: `src/pages/ProductPage.test.tsx`

Renders any of the 22 product slugs. Route param drives which `content/raw/<slug>.json` to render, via the content index from Task 2.

- [ ] **Step 1: Write the failing test**

Create `src/pages/ProductPage.test.tsx`:

```typescript
import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter, Routes, Route } from "react-router-dom";
import { ProductPage } from "./ProductPage";

describe("ProductPage", () => {
  it("renders the product's hero heading and pricing plan", () => {
    render(
      <MemoryRouter initialEntries={["/snowmate10hp?agent=jeremy"]}>
        <Routes>
          <Route path="/:slug" element={<ProductPage />} />
        </Routes>
      </MemoryRouter>
    );
    expect(screen.getByRole("heading", { name: "MOVON SnowMate 1.0HP (V Series)" })).toBeInTheDocument();
    expect(screen.getByText("RM149/BULANAN")).toBeInTheDocument();
  });

  it("renders a not-found message for an unknown slug", () => {
    render(
      <MemoryRouter initialEntries={["/not-a-real-product?agent=jeremy"]}>
        <Routes>
          <Route path="/:slug" element={<ProductPage />} />
        </Routes>
      </MemoryRouter>
    );
    expect(screen.getByText(/page not found/i)).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `npx vitest run src/pages/ProductPage.test.tsx`
Expected: FAIL — module not found.

- [ ] **Step 3: Implement ProductPage**

Create `src/pages/ProductPage.tsx`:

```tsx
import { useParams } from "react-router-dom";
import { Header } from "../components/Header";
import { Footer } from "../components/Footer";
import { MobileStickyBar } from "../components/MobileStickyBar";
import { AgentCard } from "../components/AgentCard";
import { AgentLink } from "../components/AgentLink";
import { PricingPlans } from "../components/content/PricingPlans";
import { FeatureBlockSection } from "../components/content/FeatureBlockSection";
import { SpecsTable } from "../components/content/SpecsTable";
import { AdditionalChargesTable } from "../components/content/AdditionalChargesTable";
import { FAQAccordion } from "../components/content/FAQAccordion";
import { NotFoundPage } from "./NotFoundPage";
import { pagesBySlug, collectionOfProduct } from "../content";
import { useAgent } from "../hooks/useAgent";

export function ProductPage() {
  const { slug = "" } = useParams();
  const content = pagesBySlug[slug];
  const agent = useAgent();

  if (!content) return <NotFoundPage />;

  const collection = collectionOfProduct(slug) ?? "space";

  return (
    <div className="pb-16 lg:pb-0">
      <Header />
      <section className="bg-slate-50 px-6 py-12 text-center">
        <div className="mx-auto max-w-3xl">
          <AgentLink to={`/${collection}`} className="text-sm font-medium text-movon-blue">
            ← Back to {collection}
          </AgentLink>
          <h1 className="mt-4 text-3xl font-extrabold text-movon-navy">{content.heroHeading}</h1>
          {content.heroImages.length > 0 && (
            <div className="mt-8 flex flex-wrap justify-center gap-4">
              {content.heroImages.map((src) => (
                <img key={src} src={src} alt={content.heroHeading} className="max-h-80 w-auto object-contain" />
              ))}
            </div>
          )}
        </div>
      </section>

      <PricingPlans plans={content.pricingPlans} />

      {content.featureBlocks.map((block, i) => (
        <FeatureBlockSection key={`${block.heading}-${i}`} block={block} reverse={i % 2 === 1} />
      ))}

      <SpecsTable specs={content.specs} />
      <AdditionalChargesTable charges={content.additionalCharges} />
      <FAQAccordion faq={content.faq} />

      <AgentCard agent={agent} />
      <Footer />
      <MobileStickyBar agent={agent} collection={collection} />
    </div>
  );
}
```

- [ ] **Step 4: Run the test to verify it passes**

Run: `npx vitest run src/pages/ProductPage.test.tsx`
Expected: PASS (2 tests).

- [ ] **Step 5: Commit**

```bash
git add src/pages/ProductPage.tsx src/pages/ProductPage.test.tsx
git commit -m "Add ProductPage template driven by scraped content"
```

---

## Task 9: CollectionHubPage template (space/baby/choice)

**Files:**
- Create: `src/components/content/ProductCardGrid.tsx`
- Create: `src/pages/CollectionHubPage.tsx`
- Test: `src/components/content/ProductCardGrid.test.tsx`
- Test: `src/pages/CollectionHubPage.test.tsx`

- [ ] **Step 1: Write the failing test for ProductCardGrid**

Create `src/components/content/ProductCardGrid.test.tsx`:

```typescript
import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { ProductCardGrid } from "./ProductCardGrid";
import type { ProductCard } from "../../types/page-content";

const CARDS: ProductCard[] = [
  {
    name: "MOVON SnowMate 1.0HP (V Series)",
    image: "/assets/scraped/snowmate10hp/hero.png",
    whatsappText: "Saya Berminat",
    whatsappHref: "https://wa.me/60176868123?text=hi",
    productInfoHref: "https://movon.cc/snowmate10hp?agent=jeremy",
    productSlug: "snowmate10hp",
  },
];

describe("ProductCardGrid", () => {
  it("renders the product name and image", () => {
    render(
      <MemoryRouter initialEntries={["/space?agent=jeremy"]}>
        <ProductCardGrid cards={CARDS} />
      </MemoryRouter>
    );
    expect(screen.getByText("MOVON SnowMate 1.0HP (V Series)")).toBeInTheDocument();
    expect(screen.getByAltText("MOVON SnowMate 1.0HP (V Series)")).toBeInTheDocument();
  });

  it("routes 'Produk Info' to the local product route, preserving the agent query", () => {
    render(
      <MemoryRouter initialEntries={["/space?agent=jeremy"]}>
        <ProductCardGrid cards={CARDS} />
      </MemoryRouter>
    );
    expect(screen.getByRole("link", { name: "Produk Info" })).toHaveAttribute(
      "href",
      "/snowmate10hp?agent=jeremy"
    );
  });

  it("keeps the WhatsApp CTA external", () => {
    render(
      <MemoryRouter initialEntries={["/space?agent=jeremy"]}>
        <ProductCardGrid cards={CARDS} />
      </MemoryRouter>
    );
    const waLink = screen.getByRole("link", { name: "Saya Berminat" });
    expect(waLink).toHaveAttribute("href", "https://wa.me/60176868123?text=hi");
    expect(waLink).toHaveAttribute("target", "_blank");
  });
});
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `npx vitest run src/components/content/ProductCardGrid.test.tsx`
Expected: FAIL — module not found.

- [ ] **Step 3: Implement ProductCardGrid**

Create `src/components/content/ProductCardGrid.tsx`:

```tsx
import { AgentLink } from "../AgentLink";
import type { ProductCard } from "../../types/page-content";

export function ProductCardGrid({ cards }: { cards: ProductCard[] }) {
  return (
    <section id="produk" className="bg-white px-6 py-12">
      <div className="mx-auto grid max-w-6xl grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map((card) => (
          <div key={card.productSlug || card.name} className="flex flex-col rounded-2xl border border-gray-200 p-4 shadow-sm">
            {card.image && (
              <img src={card.image} alt={card.name} className="aspect-square w-full rounded-xl object-cover" />
            )}
            <h3 className="mt-4 font-semibold text-movon-navy">{card.name}</h3>
            <div className="mt-4 flex gap-3">
              <a
                href={card.whatsappHref}
                target="_blank"
                rel="noreferrer"
                className="flex-1 rounded-full bg-green-600 px-4 py-2 text-center text-sm font-semibold text-white"
              >
                {card.whatsappText || "Saya Berminat"}
              </a>
              {card.productSlug && (
                <AgentLink
                  to={`/${card.productSlug}`}
                  className="flex-1 rounded-full border border-movon-blue px-4 py-2 text-center text-sm font-semibold text-movon-blue"
                >
                  Produk Info
                </AgentLink>
              )}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
```

- [ ] **Step 4: Run the test to verify it passes**

Run: `npx vitest run src/components/content/ProductCardGrid.test.tsx`
Expected: PASS (3 tests).

- [ ] **Step 5: Write the failing test for CollectionHubPage**

Create `src/pages/CollectionHubPage.test.tsx`:

```typescript
import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter, Routes, Route } from "react-router-dom";
import { CollectionHubPage } from "./CollectionHubPage";

describe("CollectionHubPage", () => {
  it("renders the hub's hero heading and its product cards", () => {
    render(
      <MemoryRouter initialEntries={["/space?agent=jeremy"]}>
        <Routes>
          <Route path="/:slug" element={<CollectionHubPage />} />
        </Routes>
      </MemoryRouter>
    );
    expect(screen.getByRole("heading", { name: /MOVON Space/i })).toBeInTheDocument();
    expect(screen.getByText("MOVON SnowMate 1.0HP (V Series)")).toBeInTheDocument();
  });
});
```

- [ ] **Step 6: Run the test to verify it fails**

Run: `npx vitest run src/pages/CollectionHubPage.test.tsx`
Expected: FAIL — module not found.

- [ ] **Step 7: Implement CollectionHubPage**

Create `src/pages/CollectionHubPage.tsx`:

```tsx
import { useParams } from "react-router-dom";
import { Header } from "../components/Header";
import { Footer } from "../components/Footer";
import { MobileStickyBar } from "../components/MobileStickyBar";
import { AgentCard } from "../components/AgentCard";
import { ProductCardGrid } from "../components/content/ProductCardGrid";
import { FeatureBlockSection } from "../components/content/FeatureBlockSection";
import { NotFoundPage } from "./NotFoundPage";
import { pagesBySlug } from "../content";
import { useAgent } from "../hooks/useAgent";

// The agent-contact footer content ("PRODUCT ENQUIRIES", the phone number,
// "CHAT via WHATSAPP"...) is scraped as trailing feature blocks, but it's
// re-rendered dynamically per-agent by <AgentCard/> instead (the scraped
// text is Jeremy-specific and wouldn't update for a different ?agent=).
// Everything from "PRODUCT ENQUIRIES" onward is dropped from the generic
// feature block rendering to avoid rendering it twice.
function contentFeatureBlocks(blocks: { heading: string }[]) {
  const cutoff = blocks.findIndex((b) => b.heading === "PRODUCT ENQUIRIES");
  return cutoff === -1 ? blocks : blocks.slice(0, cutoff);
}

export function CollectionHubPage() {
  const { slug = "" } = useParams();
  const content = pagesBySlug[slug];
  const agent = useAgent();

  if (!content) return <NotFoundPage />;

  const blocks = contentFeatureBlocks(content.featureBlocks);

  return (
    <div className="pb-16 lg:pb-0">
      <Header />
      <section className="bg-slate-50 px-6 py-12 text-center">
        <div className="mx-auto max-w-3xl">
          <h1 className="text-3xl font-extrabold text-movon-navy">{content.heroHeading}</h1>
          {content.heroImages.length > 0 && (
            <img
              src={content.heroImages[0]}
              alt={content.heroHeading}
              className="mx-auto mt-8 max-h-72 w-auto object-contain"
            />
          )}
        </div>
      </section>

      <ProductCardGrid cards={content.productCards} />

      {blocks.map((block, i) => (
        <FeatureBlockSection key={`${block.heading}-${i}`} block={block} reverse={i % 2 === 1} />
      ))}

      <AgentCard agent={agent} />
      <Footer />
      <MobileStickyBar agent={agent} collection={slug} />
    </div>
  );
}
```

- [ ] **Step 8: Run the test to verify it passes**

Run: `npx vitest run src/pages/CollectionHubPage.test.tsx`
Expected: PASS (1 test).

- [ ] **Step 9: Commit**

```bash
git add src/components/content/ProductCardGrid.tsx src/components/content/ProductCardGrid.test.tsx src/pages/CollectionHubPage.tsx src/pages/CollectionHubPage.test.tsx
git commit -m "Add CollectionHubPage template for space/baby/choice"
```

---

## Task 10: ExpertPage (voucher/service template)

**Files:**
- Create: `src/pages/ExpertPage.tsx`
- Test: `src/pages/ExpertPage.test.tsx`

`/expert` is a services page (cleaning vouchers), not a product catalog — it has no `productCards`, just `pricingPlans`-shaped voucher tiers and feature blocks (the "5 Langkah Penjagaan MOVON" steps). It reuses `PricingPlans` and `FeatureBlockSection` from Task 5 rather than needing a bespoke layout.

- [ ] **Step 1: Write the failing test**

Create `src/pages/ExpertPage.test.tsx`:

```typescript
import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { ExpertPage } from "./ExpertPage";

describe("ExpertPage", () => {
  it("renders the Expert hero heading and step-by-step feature blocks", () => {
    render(
      <MemoryRouter initialEntries={["/expert?agent=jeremy"]}>
        <ExpertPage />
      </MemoryRouter>
    );
    expect(screen.getByRole("heading", { name: /MOVON Expert/i })).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `npx vitest run src/pages/ExpertPage.test.tsx`
Expected: FAIL — module not found.

- [ ] **Step 3: Implement ExpertPage**

Create `src/pages/ExpertPage.tsx`:

```tsx
import { Header } from "../components/Header";
import { Footer } from "../components/Footer";
import { MobileStickyBar } from "../components/MobileStickyBar";
import { AgentCard } from "../components/AgentCard";
import { PricingPlans } from "../components/content/PricingPlans";
import { FeatureBlockSection } from "../components/content/FeatureBlockSection";
import { pagesBySlug } from "../content";
import { useAgent } from "../hooks/useAgent";
import type { FeatureBlock } from "../types/page-content";

function contentFeatureBlocks(blocks: FeatureBlock[]) {
  const cutoff = blocks.findIndex((b) => b.heading === "PRODUCT ENQUIRIES");
  return cutoff === -1 ? blocks : blocks.slice(0, cutoff);
}

// content.heroHeading is a scraper artifact for this page (verified against
// src/content/raw/expert.json: it holds "1 Baucar Sah untuk 12 bulan", the
// first voucher tier's name, not anything about "MOVON Expert" — the same
// bug found and fixed for the 3 collection hubs in Task 9). Derive the real
// page heading from `title` instead, which correctly reads
// "Movon Expert | Perkhidmatan Cucian Profesional ...".
function hubDisplayName(title: string) {
  return title.split("|")[0].trim();
}

export function ExpertPage() {
  const content = pagesBySlug.expert;
  const agent = useAgent();
  const blocks = contentFeatureBlocks(content.featureBlocks);

  return (
    <div className="pb-16 lg:pb-0">
      <Header />
      <section className="bg-slate-50 px-6 py-12 text-center">
        <h1 className="mx-auto max-w-3xl text-3xl font-extrabold text-movon-navy">{hubDisplayName(content.title)}</h1>
      </section>

      <PricingPlans plans={content.pricingPlans} />

      {blocks.map((block, i) => (
        <FeatureBlockSection key={`${block.heading}-${i}`} block={block} reverse={i % 2 === 1} />
      ))}

      <AgentCard agent={agent} />
      <Footer />
      <MobileStickyBar agent={agent} collection="expert" />
    </div>
  );
}
```

- [ ] **Step 4: Run the test to verify it passes**

Run: `npx vitest run src/pages/ExpertPage.test.tsx`
Expected: PASS (1 test).

- [ ] **Step 5: Commit**

```bash
git add src/pages/ExpertPage.tsx src/pages/ExpertPage.test.tsx
git commit -m "Add ExpertPage for the voucher/service collection"
```

---

## Task 11: Wire up routing in App.tsx / main.tsx, add SPA fallback

**Files:**
- Modify: `src/App.tsx`
- Modify: `src/App.test.tsx`
- Modify: `src/main.tsx`
- Create: `public/_redirects`

- [ ] **Step 1: Rewrite App.test.tsx for the routed app**

Replace `src/App.test.tsx`:

```typescript
import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import App from "./App";

function renderAt(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>
  );
}

describe("App routing", () => {
  it("renders the Space hub at /space", () => {
    renderAt("/space?agent=jeremy");
    expect(screen.getByRole("heading", { name: /MOVON Space/i })).toBeInTheDocument();
  });

  it("renders the Baby hub at /baby", () => {
    renderAt("/baby?agent=jeremy");
    expect(screen.getByText(/MOVON MoveMate/i)).toBeInTheDocument();
  });

  it("renders the Choice hub at /choice", () => {
    renderAt("/choice?agent=jeremy");
    expect(screen.getByText(/Esthétique Chimney Hood/i)).toBeInTheDocument();
  });

  it("renders the Expert service page at /expert", () => {
    renderAt("/expert?agent=jeremy");
    expect(screen.getByRole("heading", { name: /MOVON Expert/i })).toBeInTheDocument();
  });

  it("renders a product detail page at its slug", () => {
    renderAt("/snowmate10hp?agent=jeremy");
    expect(screen.getByRole("heading", { name: "MOVON SnowMate 1.0HP (V Series)" })).toBeInTheDocument();
  });

  it("redirects / to /space", () => {
    renderAt("/");
    expect(screen.getByRole("heading", { name: /MOVON Space/i })).toBeInTheDocument();
  });

  it("shows NotFoundPage for an unknown route", () => {
    renderAt("/this-page-does-not-exist");
    expect(screen.getByText(/page not found/i)).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `npx vitest run src/App.test.tsx`
Expected: FAIL — App still renders the old single-page layout, no routes exist.

- [ ] **Step 3: Rewrite App.tsx as the route table**

`CollectionHubPage` and `ProductPage` both read which page to render via `useParams().slug` (Tasks 9 and 8, respectively), so every path needs to be matched through a single `/:slug` pattern rather than literal per-page paths (a literal `path="/space"` route provides no `:slug` param at all, which would break `useParams()` in the page components). One catch-all route dispatches to the right template based on which known-slug list (`HUB_SLUGS` / `EXPERT_SLUG` / `productSlugs`, all from the Task 2 content index) the matched slug falls into — `useParams()` still resolves correctly for the nested page components since it reads from route context, not from which component happens to call it.

Replace `src/App.tsx`:

```tsx
import { Routes, Route, Navigate, useParams } from "react-router-dom";
import { CollectionHubPage } from "./pages/CollectionHubPage";
import { ExpertPage } from "./pages/ExpertPage";
import { ProductPage } from "./pages/ProductPage";
import { NotFoundPage } from "./pages/NotFoundPage";
import { HUB_SLUGS, EXPERT_SLUG, productSlugs } from "./content";

function PageBySlug() {
  const { slug = "" } = useParams();
  if ((HUB_SLUGS as readonly string[]).includes(slug)) return <CollectionHubPage />;
  if (slug === EXPERT_SLUG) return <ExpertPage />;
  if (productSlugs.includes(slug)) return <ProductPage />;
  return <NotFoundPage />;
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/space?agent=jeremy" replace />} />
      <Route path="/:slug" element={<PageBySlug />} />
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
```

- [ ] **Step 4: Confirm main.tsx is already wrapped in BrowserRouter**

`src/main.tsx` was already updated during Task 7 (a Router-context crash surfaced early — `MobileStickyBar`'s `AgentLink` calls `useLocation()`, which throws with no Router in the tree — so the fix was pulled forward rather than left broken until this task). It should already read:

```tsx
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import './index.css'
import App from './App.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>,
)
```

Just verify this is the current content of `src/main.tsx` — if it's already there, there's nothing to change. **Do not add a second `BrowserRouter` inside `App.tsx` itself** (Step 3 above defines `<Routes>` directly, not another `<BrowserRouter>` — exactly one `BrowserRouter` should exist in the whole app, in `main.tsx`). If for some reason `main.tsx` does NOT yet have this wrapper, add it exactly as shown.

- [ ] **Step 5: Run the test to verify it passes**

Run: `npx vitest run src/App.test.tsx`
Expected: PASS (7 tests).

- [ ] **Step 6: Add the Cloudflare Pages SPA fallback**

Create `public/_redirects`:

```
/*    /index.html   200
```

Without this, deep-linking directly to `https://<site>/baby?agent=jeremy` on Cloudflare Pages 404s, because there is no physical `/baby` file — only client-side routing produces that page once `index.html` has loaded.

- [ ] **Step 7: Run the full test suite**

Run: `npx vitest run`
Expected: PASS across all files (existing untouched component tests — Hero, FeatureChips, PromoCarousel, BookingSteps, ComparisonTable, LeadForm, ReferralBanner, About, SocialProofToast, Header, useAgent, validation, whatsapp — plus everything added in Tasks 1-11). Note: Hero/FeatureChips/PromoCarousel/BookingSteps/ComparisonTable/ReferralBanner/About are no longer rendered by any page after this task (superseded by scraped-content-driven sections) — leave them and their tests in place for now; Task 12 removes them.

- [ ] **Step 8: Commit**

```bash
git add src/App.tsx src/App.test.tsx src/main.tsx public/_redirects
git commit -m "Wire react-router-dom routes for all 26 pages, add Cloudflare Pages SPA fallback"
```

---

## Task 12: Remove superseded invented-content components

**Files:**
- Delete: `src/components/Hero.tsx`, `src/components/Hero.test.tsx`
- Delete: `src/components/FeatureChips.tsx`, `src/components/FeatureChips.test.tsx`
- Delete: `src/components/PromoCarousel.tsx`, `src/components/PromoCarousel.test.tsx`
- Delete: `src/components/BookingSteps.tsx`, `src/components/BookingSteps.test.tsx`
- Delete: `src/components/ComparisonTable.tsx`, `src/components/ComparisonTable.test.tsx`
- Delete: `src/components/ReferralBanner.tsx`, `src/components/ReferralBanner.test.tsx`
- Delete: `src/components/About.tsx`, `src/components/About.test.tsx`
- Delete: `src/components/SocialProofToast.tsx`, `src/components/SocialProofToast.test.tsx`

These components rendered invented marketing copy that never matched the live site (verified against scraped headings in the plan's Context section) and are no longer referenced by any page after Task 11 rewrote `App.tsx`. `LeadForm.tsx` and `AgentCard.tsx` are kept (real mechanism, just needs its product list updated in Task 13); `Header.tsx`, `Footer.tsx`, `MobileStickyBar.tsx` are kept (already fixed in Task 7).

- [ ] **Step 1: Confirm nothing still imports these components**

Run: `grep -rl "Hero\|FeatureChips\|PromoCarousel\|BookingSteps\|ComparisonTable\|ReferralBanner\|About\b\|SocialProofToast" src --include=*.tsx --include=*.ts | grep -v '\.test\.'`
Expected: no matches outside the files being deleted themselves (App.tsx no longer imports them after Task 11).

- [ ] **Step 2: Delete the files**

```bash
rm src/components/Hero.tsx src/components/Hero.test.tsx
rm src/components/FeatureChips.tsx src/components/FeatureChips.test.tsx
rm src/components/PromoCarousel.tsx src/components/PromoCarousel.test.tsx
rm src/components/BookingSteps.tsx src/components/BookingSteps.test.tsx
rm src/components/ComparisonTable.tsx src/components/ComparisonTable.test.tsx
rm src/components/ReferralBanner.tsx src/components/ReferralBanner.test.tsx
rm src/components/About.tsx src/components/About.test.tsx
rm src/components/SocialProofToast.tsx src/components/SocialProofToast.test.tsx
```

- [ ] **Step 3: Run the full test suite**

Run: `npx vitest run`
Expected: PASS (no leftover references).

- [ ] **Step 4: Commit**

```bash
git add -A src/components
git commit -m "Remove invented-content components superseded by scraped-content pages"
```

---

## Task 13: LeadForm product list from the content index

**Files:**
- Modify: `src/components/LeadForm.tsx`
- Modify: `src/components/LeadForm.test.tsx`

`LeadForm`'s product `<select>` is currently a hardcoded list of 11 products (some misspelled/incomplete relative to the real catalog). Drive it from `pagesBySlug` instead so it always lists exactly the real 22 products, grouped by collection.

- [ ] **Step 1: Read the current test to see what must keep passing**

Run: `cat src/components/LeadForm.test.tsx` and note the existing assertions before editing (do not remove existing coverage of the validation/submit flow — only the product-list-source assertions change).

- [ ] **Step 2: Add a failing assertion for the generated product list**

Add to `src/components/LeadForm.test.tsx` (append a new `it` inside the existing `describe`):

```typescript
  it("lists every real product from the content index, grouped by collection", () => {
    render(<LeadForm whatsappNumber="60176868123" />);
    const select = screen.getByLabelText(/I'm interested in/i);
    const options = within(select).getAllByRole("option").map((o) => o.textContent);
    expect(options).toContain("MOVON SnowMate 1.0HP (V Series)");
    expect(options).toContain("MoveMate");
    expect(options).toContain("Milux Esthétique Chimney Hood (MHC-S9499V)");
    expect(options.length).toBe(23); // 22 products + the placeholder "Select one..."
  });
```

Add `within` to the existing `@testing-library/react` import at the top of the file.

- [ ] **Step 3: Run the test to verify it fails**

Run: `npx vitest run src/components/LeadForm.test.tsx`
Expected: FAIL — current hardcoded list has 11 entries, not 22, and uses different names.

- [ ] **Step 4: Implement**

In `src/components/LeadForm.tsx`, add the import `import { pagesBySlug, productSlugs } from "../content";` near the top, and replace the hardcoded `PRODUCTS` array:

```typescript
const PRODUCTS = [
  "MOVON DuoMate+ 10.7 (M Series) - Hyper Boost Washer Dryer",
  ...
];
```

with:

```typescript
const PRODUCTS = productSlugs.map((slug) => pagesBySlug[slug].heroHeading);
```

- [ ] **Step 5: Run the test to verify it passes**

Run: `npx vitest run src/components/LeadForm.test.tsx`
Expected: PASS (all tests, including the new one).

- [ ] **Step 6: Commit**

```bash
git add src/components/LeadForm.tsx src/components/LeadForm.test.tsx
git commit -m "Generate LeadForm product list from scraped content instead of a hardcoded list"
```

---

## Task 14: Local link verifier script

**Files:**
- Create: `scripts/verify-local-links.ts`

Confirms every one of the 26 real internal pages resolves to a working local route, and that every external link (WhatsApp/Facebook/TikTok/e-Store) present on each local page is actually marked external (`target="_blank"`) and points at an allowed external domain, not movon.cc. This is the automated check behind the plan's final checklist item "every internal link from the original page has either a recreated local page, or a clear reason why it should stay external."

- [ ] **Step 1: Implement the script**

Create `scripts/verify-local-links.ts`:

```typescript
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
```

- [ ] **Step 2: Run it against a local preview build**

Run: `npm run build && npx vite preview --port 4173 &` then `npx tsx scripts/verify-local-links.ts`
Expected: `All 26 pages verified.` — fix any FAIL lines by revisiting the relevant page/component before proceeding. Stop the preview server afterward.

- [ ] **Step 3: Commit**

```bash
git add scripts/verify-local-links.ts
git commit -m "Add local link verifier script"
```

---

## Task 15: Screenshot comparison script (desktop + mobile, live vs local)

**Files:**
- Create: `scripts/screenshot-compare.ts`

- [ ] **Step 1: Implement the script**

Create `scripts/screenshot-compare.ts`:

```typescript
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
```

- [ ] **Step 2: Run it against a local preview build**

Run: `npm run build && npx vite preview --port 4173 &` then `npx tsx scripts/screenshot-compare.ts`
Expected: 104 screenshots (26 pages × 2 sources × 2 viewports) under the OS temp directory's `movon-screenshots/` folder (printed by the script, or resolve it yourself via `node -e "console.log(require('os').tmpdir())"`). Stop the preview server afterward.

- [ ] **Step 3: Commit**

```bash
git add scripts/screenshot-compare.ts
git commit -m "Add live-vs-local screenshot comparison script"
```

---

## Task 16: Visual QA iteration pass

**Files:** whichever component/page files need adjustment based on the screenshot diffs (no fixed file list — this task is a review loop, not a single change).

This is the requirement-driven "fix until all linked pages look the same" step. It cannot be fully pre-scripted because it is a visual judgment call, but the process is fixed and repeatable:

- [ ] **Step 1: Build and serve the local site, then run the screenshot comparison**

```bash
npm run build
npx vite preview --port 4173 &
npx tsx scripts/screenshot-compare.ts
```

- [ ] **Step 2: Review the 4 hub pages first (highest-traffic, shared templates)**

For each of `space-*`, `baby-*`, `choice-*`, `expert-*` (desktop and mobile), open the `-live-` and `-local-` screenshot pairs side by side (use the Read tool on each PNG). Check, in order: hero heading/copy matches, product card grid shows the right count/images/names, feature block order and images match, pricing/voucher cards match, mobile layout doesn't overflow or clip. Fix any mismatch in `CollectionHubPage.tsx`, `ExpertPage.tsx`, or the shared `src/components/content/*` components (a fix here improves every page that reuses that component, not just the one you're looking at).

- [ ] **Step 3: Spot-check 4-5 representative product pages, one per pricing-tier shape seen in scraping**

Check `snowmate10hp` (2 rental tiers + specs + FAQ + additional charges — the richest template), `movemate` (4 pricing tiers including an "Outright" option), `mhcs9499v` (the off-template Choice-collection page that needed the hero/CTA fallback in the scraper), `washmate` (a second full aircond-style page, to confirm the fix generalizes), and one more of your choosing. Fix mismatches in `ProductPage.tsx` or the shared content components — since every product page shares this one template, a fix here is the highest-leverage single change available.

- [ ] **Step 4: Re-run the screenshot comparison and sweep the remaining product pages**

Re-run Step 1's commands, then open the remaining 17 product pages' screenshot pairs. Because they all render through the same `ProductPage` template already validated in Step 3, expect these to mostly already match; the sweep is to catch scraper heuristic misses specific to a single page's content (e.g. a feature block that picked up the wrong image, a pricing plan bullet list that split incorrectly). Where the scraper produced wrong content (not a layout/component bug), hand-edit the specific `src/content/raw/<slug>.json` file directly rather than special-casing the component — the component should stay generic.

- [ ] **Step 5: Re-run `scripts/verify-local-links.ts` after any content/routing-affecting fix**

Run: `npx tsx scripts/verify-local-links.ts`
Expected: `All 26 pages verified.`

- [ ] **Step 6: Stop the preview server**

Find and kill the `vite preview` background process started in Step 1.

- [ ] **Step 7: Commit whatever fixes came out of this pass**

```bash
git add -A
git commit -m "Visual QA pass: align local pages with live screenshots"
```

(If Steps 2-4 required no changes, skip this commit — don't create an empty one.)

---

## Task 17: Final build, full test suite, and checklist verification

**Files:** none (verification only).

- [ ] **Step 1: Type-check and build**

Run: `npm run build`
Expected: PASS — `tsc -b` reports no errors, `vite build` completes.

- [ ] **Step 2: Run the full test suite**

Run: `npx vitest run`
Expected: PASS across every test file.

- [ ] **Step 3: Run the local link verifier one more time against the final build**

```bash
npx vite preview --port 4173 &
npx tsx scripts/verify-local-links.ts
```

Expected: `All 26 pages verified.` Stop the preview server afterward.

- [ ] **Step 4: Walk the final checklist from the original request**

Confirm each of the following explicitly (don't just assume — check the running app):
- [ ] `/space?agent=jeremy` works and matches the live page
- [ ] All nav links work (Header logo, language selector is decorative on the live site too — confirmed no functional href on live)
- [ ] All product links work (`Produk Info` from every hub → correct local product route)
- [ ] All promo/pricing CTA buttons work (open WhatsApp with the right pre-filled text)
- [ ] All WhatsApp buttons work and open externally (`target="_blank"`)
- [ ] All 26 internal linked pages are recreated (`src/content/raw/*.json` has 26 files, `productSlugs.length === 22`, all 4 hub/service routes exist)
- [ ] External links that stay external are all accounted for: `wa.me` (every CTA), `wasap.my` (Footer's Fultras credit), `facebook.com` + `tiktok.com` (AgentCard), `sales.movon.com.my` (MobileStickyBar e-Store — different domain than movon.cc, out of crawl scope by design)
- [ ] Mobile version (390px) matches original for the hub pages and the representative product pages checked in Task 16
- [ ] Desktop version (1440px) matches original for the same set
- [ ] `npm run build` passes

- [ ] **Step 5: Report to the user**

Summarize: 26/26 pages recreated, list the 5 external-domain link categories and why each stays external, note which pages got deep visual QA vs. template-inherited QA (per Task 16), and flag any known remaining visual gaps for the user's judgment call on whether further polish is needed.
