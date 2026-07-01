# Movon "Jeremy" Landing Page Clone Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Rebuild `https://movon.cc/jeremy?agent=jeremy` as a production-ready, visually 1:1 React + Tailwind clone with a working lead form → WhatsApp flow and an extensible agent config system.

**Architecture:** Vite + React 18 + TypeScript SPA, no router (single page, agent selected via `?agent=` query param through a `useAgent` hook). Presentational section components composed in `App.tsx` in the exact order captured from the live site. Two pure-logic modules (`lib/validation.ts`, `lib/whatsapp.ts`) carry the only real business logic and get unit tests; components get lightweight render smoke tests. Static build deployed to Cloudflare Pages.

**Tech Stack:** Vite, React 18, TypeScript, Tailwind CSS, Vitest + React Testing Library, `@testing-library/jest-dom`.

**Reference material:** `docs/superpowers/specs/2026-07-01-movon-jeremy-landing-clone-design.md` (captured content/behavior) and the screenshots taken during brainstorming (colors/spacing/layout — re-inspect the live page's computed styles via browser devtools when a task calls for exact values, since this plan gives close approximations, not scraped CSS).

---

## Task 1: Scaffold the Vite + React + TypeScript project

**Files:**
- Create: project root files via `npm create vite@latest`
- Modify: `package.json`, `tsconfig.json`

- [ ] **Step 1: Scaffold with Vite**

Run in `/Users/user/Documents/movon website`:

```bash
npm create vite@latest . -- --template react-ts
```

When prompted about the non-empty directory (it contains `docs/` and `.git`), choose to continue / keep existing files.

- [ ] **Step 2: Install dependencies**

```bash
npm install
```

- [ ] **Step 3: Verify dev server boots**

```bash
npm run dev -- --port 5173 &
sleep 3
curl -s http://localhost:5173 | grep -q "<title>" && echo "OK"
kill %1
```

Expected: prints `OK`.

- [ ] **Step 4: Commit**

```bash
git add -A
git commit -m "Scaffold Vite + React + TypeScript project"
```

---

## Task 2: Install and configure Tailwind CSS

**Files:**
- Create: `tailwind.config.ts`, `postcss.config.js`
- Modify: `src/index.css`

- [ ] **Step 1: Install Tailwind**

```bash
npm install -D tailwindcss postcss autoprefixer
npx tailwindcss init -p
```

- [ ] **Step 2: Configure content paths and theme colors**

Overwrite `tailwind.config.ts`:

```ts
import type { Config } from "tailwindcss";

export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        movon: {
          blue: "#2563eb",
          "blue-dark": "#1e3a8a",
          navy: "#0f172a",
          red: "#ff6b6b",
          cream: "#efe9d8",
        },
      },
      borderRadius: {
        xl2: "1.25rem",
      },
    },
  },
  plugins: [],
} satisfies Config;
```

- [ ] **Step 3: Add Tailwind directives**

Replace contents of `src/index.css`:

```css
@tailwind base;
@tailwind components;
@tailwind utilities;

html {
  scroll-behavior: smooth;
}

body {
  font-family: "Inter", system-ui, -apple-system, sans-serif;
}
```

- [ ] **Step 4: Verify Tailwind compiles**

Replace `src/App.tsx` temporarily with:

```tsx
export default function App() {
  return <div className="text-movon-blue font-bold p-4">Tailwind OK</div>;
}
```

```bash
npm run build
```

Expected: build succeeds with no errors.

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "Add and configure Tailwind CSS with Movon theme colors"
```

---

## Task 3: Set up Vitest + React Testing Library

**Files:**
- Create: `vitest.config.ts`, `src/test/setup.ts`
- Modify: `package.json`

- [ ] **Step 1: Install test dependencies**

```bash
npm install -D vitest jsdom @testing-library/react @testing-library/jest-dom @testing-library/user-event
```

- [ ] **Step 2: Create Vitest config**

Create `vitest.config.ts`:

```ts
import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  test: {
    environment: "jsdom",
    setupFiles: ["./src/test/setup.ts"],
    globals: true,
  },
});
```

- [ ] **Step 3: Create test setup file**

Create `src/test/setup.ts`:

```ts
import "@testing-library/jest-dom/vitest";
```

- [ ] **Step 4: Add test script**

In `package.json` `"scripts"`, add:

```json
"test": "vitest run"
```

- [ ] **Step 5: Write a throwaway sanity test and verify runner works**

Create `src/test/sanity.test.ts`:

```ts
import { describe, it, expect } from "vitest";

describe("sanity", () => {
  it("runs", () => {
    expect(1 + 1).toBe(2);
  });
});
```

```bash
npm test
```

Expected: 1 passed.

- [ ] **Step 6: Delete the sanity test and commit**

```bash
rm src/test/sanity.test.ts
git add -A
git commit -m "Set up Vitest and React Testing Library"
```

---

## Task 4: Agent registry and `useAgent` hook

**Files:**
- Create: `src/agents.ts`
- Create: `src/hooks/useAgent.ts`
- Test: `src/hooks/useAgent.test.ts`

- [ ] **Step 1: Write `agents.ts`**

Create `src/agents.ts`:

```ts
export interface Agent {
  slug: string;
  name: string;
  title: string;
  whatsapp: string;
  photo: string;
}

export const agents: Record<string, Agent> = {
  jeremy: {
    slug: "jeremy",
    name: "Jeremy Lee Boon Li",
    title: "Senior Star Advisor",
    whatsapp: "60176868123",
    photo: "/assets/agent-jeremy.png",
  },
};

export const defaultAgent: Agent = agents.jeremy;
```

- [ ] **Step 2: Write the failing test for `useAgent`**

Create `src/hooks/useAgent.test.ts`:

```ts
import { describe, it, expect } from "vitest";
import { renderHook } from "@testing-library/react";
import { useAgent } from "./useAgent";

function withSearch(search: string) {
  window.history.pushState({}, "", `/${search}`);
}

describe("useAgent", () => {
  it("resolves the agent named in the ?agent= query param", () => {
    withSearch("?agent=jeremy");
    const { result } = renderHook(() => useAgent());
    expect(result.current.slug).toBe("jeremy");
    expect(result.current.whatsapp).toBe("60176868123");
  });

  it("falls back to the default agent when the param is missing", () => {
    withSearch("");
    const { result } = renderHook(() => useAgent());
    expect(result.current.slug).toBe("jeremy");
  });

  it("falls back to the default agent when the param is unknown", () => {
    withSearch("?agent=doesnotexist");
    const { result } = renderHook(() => useAgent());
    expect(result.current.slug).toBe("jeremy");
  });
});
```

- [ ] **Step 3: Run test to verify it fails**

```bash
npm test -- useAgent
```

Expected: FAIL — `Cannot find module './useAgent'`.

- [ ] **Step 4: Implement `useAgent`**

Create `src/hooks/useAgent.ts`:

```ts
import { useMemo } from "react";
import { agents, defaultAgent, type Agent } from "../agents";

export function useAgent(): Agent {
  return useMemo(() => {
    const params = new URLSearchParams(window.location.search);
    const slug = params.get("agent");
    if (slug && agents[slug]) {
      return agents[slug];
    }
    return defaultAgent;
  }, []);
}
```

- [ ] **Step 5: Run test to verify it passes**

```bash
npm test -- useAgent
```

Expected: 3 passed.

- [ ] **Step 6: Commit**

```bash
git add -A
git commit -m "Add agent registry and useAgent hook"
```

---

## Task 5: Malaysia phone + cross-field validation library

**Files:**
- Create: `src/lib/validation.ts`
- Test: `src/lib/validation.test.ts`

- [ ] **Step 1: Write the failing tests**

Create `src/lib/validation.test.ts`:

```ts
import { describe, it, expect } from "vitest";
import {
  isMalaysianPhone,
  normalizePhone,
  validateLeadForm,
  type LeadFormValues,
} from "./validation";

describe("isMalaysianPhone", () => {
  it("accepts 60XXXXXXXXX format", () => {
    expect(isMalaysianPhone("60123456789")).toBe(true);
  });

  it("accepts local 01X-XXXXXXX format", () => {
    expect(isMalaysianPhone("0123456789")).toBe(true);
  });

  it("rejects too-short numbers", () => {
    expect(isMalaysianPhone("6012345")).toBe(false);
  });

  it("rejects non-Malaysian country codes", () => {
    expect(isMalaysianPhone("6512345678")).toBe(false);
  });

  it("rejects non-numeric input", () => {
    expect(isMalaysianPhone("60abc45678")).toBe(false);
  });
});

describe("normalizePhone", () => {
  it("converts local 0-prefixed numbers to 60-prefixed", () => {
    expect(normalizePhone("0123456789")).toBe("60123456789");
  });

  it("leaves 60-prefixed numbers unchanged", () => {
    expect(normalizePhone("60123456789")).toBe("60123456789");
  });

  it("strips spaces and dashes", () => {
    expect(normalizePhone("012-345 6789")).toBe("60123456789");
  });
});

const validForm: LeadFormValues = {
  fullName: "Ali bin Abu",
  phone: "60123456789",
  email: "ali@example.com",
  address: "123 Jalan Test, KL",
  product: "MOVON LockMate - Smart Lock",
  emergencyName: "Siti binti Ahmad",
  emergencyPhone: "60129876543",
  relationship: "Sister",
};

describe("validateLeadForm", () => {
  it("returns no errors for a fully valid form", () => {
    expect(validateLeadForm(validForm)).toEqual({});
  });

  it("flags missing required fields", () => {
    const errors = validateLeadForm({ ...validForm, fullName: "" });
    expect(errors.fullName).toBeDefined();
  });

  it("flags an invalid customer phone", () => {
    const errors = validateLeadForm({ ...validForm, phone: "123" });
    expect(errors.phone).toBeDefined();
  });

  it("flags an invalid emergency phone", () => {
    const errors = validateLeadForm({ ...validForm, emergencyPhone: "123" });
    expect(errors.emergencyPhone).toBeDefined();
  });

  it("flags when customer and emergency phone are identical", () => {
    const errors = validateLeadForm({
      ...validForm,
      emergencyPhone: validForm.phone,
    });
    expect(errors.emergencyPhone).toMatch(/cannot be the same/i);
  });
});
```

- [ ] **Step 2: Run tests to verify they fail**

```bash
npm test -- validation
```

Expected: FAIL — `Cannot find module './validation'`.

- [ ] **Step 3: Implement `validation.ts`**

Create `src/lib/validation.ts`:

```ts
export interface LeadFormValues {
  fullName: string;
  phone: string;
  email: string;
  address: string;
  product: string;
  emergencyName: string;
  emergencyPhone: string;
  relationship: string;
}

export type LeadFormErrors = Partial<Record<keyof LeadFormValues, string>>;

const MY_PHONE_REGEX = /^(?:60|0)1[0-46-9][0-9]{7,8}$/;

export function normalizePhone(raw: string): string {
  const digits = raw.replace(/[\s-]/g, "");
  if (digits.startsWith("0")) {
    return `60${digits.slice(1)}`;
  }
  return digits;
}

export function isMalaysianPhone(raw: string): boolean {
  const digits = raw.replace(/[\s-]/g, "");
  if (!/^\d+$/.test(digits)) return false;
  return MY_PHONE_REGEX.test(digits);
}

const REQUIRED_FIELDS: (keyof LeadFormValues)[] = [
  "fullName",
  "phone",
  "email",
  "address",
  "product",
  "emergencyName",
  "emergencyPhone",
  "relationship",
];

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateLeadForm(values: LeadFormValues): LeadFormErrors {
  const errors: LeadFormErrors = {};

  for (const field of REQUIRED_FIELDS) {
    if (!values[field] || !values[field].trim()) {
      errors[field] = "This field is required";
    }
  }

  if (values.email && !EMAIL_REGEX.test(values.email)) {
    errors.email = "Enter a valid email address";
  }

  if (values.phone && !isMalaysianPhone(values.phone)) {
    errors.phone = "Enter a valid Malaysia phone number (60XXXXXXXXX)";
  }

  if (values.emergencyPhone && !isMalaysianPhone(values.emergencyPhone)) {
    errors.emergencyPhone = "Enter a valid Malaysia phone number (60XXXXXXXXX)";
  }

  if (
    values.phone &&
    values.emergencyPhone &&
    isMalaysianPhone(values.phone) &&
    isMalaysianPhone(values.emergencyPhone) &&
    normalizePhone(values.phone) === normalizePhone(values.emergencyPhone)
  ) {
    errors.emergencyPhone = "Emergency contact phone cannot be the same as your phone number";
  }

  return errors;
}
```

- [ ] **Step 4: Run tests to verify they pass**

```bash
npm test -- validation
```

Expected: all passed.

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "Add Malaysia phone and lead form validation library"
```

---

## Task 6: WhatsApp message + link builder

**Files:**
- Create: `src/lib/whatsapp.ts`
- Test: `src/lib/whatsapp.test.ts`

- [ ] **Step 1: Write the failing tests**

Create `src/lib/whatsapp.test.ts`:

```ts
import { describe, it, expect } from "vitest";
import { buildLeadMessage, buildWhatsAppLink } from "./whatsapp";
import type { LeadFormValues } from "./validation";

const form: LeadFormValues = {
  fullName: "Ali bin Abu",
  phone: "60123456789",
  email: "ali@example.com",
  address: "123 Jalan Test, KL",
  product: "MOVON LockMate - Smart Lock",
  emergencyName: "Siti binti Ahmad",
  emergencyPhone: "60129876543",
  relationship: "Sister",
};

describe("buildLeadMessage", () => {
  it("includes every form field in the message", () => {
    const message = buildLeadMessage(form);
    expect(message).toContain("Ali bin Abu");
    expect(message).toContain("60123456789");
    expect(message).toContain("ali@example.com");
    expect(message).toContain("123 Jalan Test, KL");
    expect(message).toContain("MOVON LockMate - Smart Lock");
    expect(message).toContain("Siti binti Ahmad");
    expect(message).toContain("60129876543");
    expect(message).toContain("Sister");
  });
});

describe("buildWhatsAppLink", () => {
  it("builds a wa.me link with the agent's number and encoded text", () => {
    const link = buildWhatsAppLink("60176868123", "Hello there");
    expect(link).toBe("https://wa.me/60176868123?text=Hello%20there");
  });

  it("URL-encodes special characters", () => {
    const link = buildWhatsAppLink("60176868123", "Name: Ali & Co.");
    expect(link).toContain("https://wa.me/60176868123?text=");
    expect(decodeURIComponent(link.split("text=")[1])).toBe("Name: Ali & Co.");
  });
});
```

- [ ] **Step 2: Run tests to verify they fail**

```bash
npm test -- whatsapp
```

Expected: FAIL — `Cannot find module './whatsapp'`.

- [ ] **Step 3: Implement `whatsapp.ts`**

Create `src/lib/whatsapp.ts`:

```ts
import type { LeadFormValues } from "./validation";

export function buildLeadMessage(values: LeadFormValues): string {
  return [
    "Hi, saya berminat dengan MOVON. Berikut butiran saya:",
    "",
    `Nama Penuh: ${values.fullName}`,
    `Nombor Telefon: ${values.phone}`,
    `Email: ${values.email}`,
    `Alamat Pemasangan: ${values.address}`,
    `Produk Diminati: ${values.product}`,
    `Nama Kontak Kecemasan: ${values.emergencyName}`,
    `Telefon Kontak Kecemasan: ${values.emergencyPhone}`,
    `Hubungan: ${values.relationship}`,
  ].join("\n");
}

export function buildWhatsAppLink(whatsappNumber: string, text: string): string {
  return `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(text)}`;
}
```

- [ ] **Step 4: Run tests to verify they pass**

```bash
npm test -- whatsapp
```

Expected: all passed.

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "Add WhatsApp message and link builder"
```

---

## Task 7: Download and organize real Movon assets

**Files:**
- Create: `public/assets/*.png`

- [ ] **Step 1: Identify asset URLs from the live page**

Using the browser tool, open `https://movon.cc/jeremy?agent=jeremy`, and for each of
these visual assets, inspect (right-click → Inspect, or use `read_page`/`find` on the
`<img>`/background-image elements) to get the real `src`/`background-image` URL:

- Hero product-collage graphic → save as `public/assets/hero.png`
- 3 collection card images (Space/Baby/Expert) → `public/assets/collection-space.png`,
  `collection-baby.png`, `collection-expert.png`
- 6 promo poster images → `public/assets/promo-1.png` through `promo-6.png`
  (in the order: ALL PRODUCTS rental, OUTRIGHT, Parent Days fridge deal, Expert 4th
  service, MOVON Baby stroller, Expert Parent Days baby mattress cleaning)
- Agent photo → `public/assets/agent-jeremy.png`
- Referral banner illustration ("JOIN US NOW") → `public/assets/join-us.png`
- Movon logo (header) → `public/assets/logo.svg` (or `.png` if no SVG is served)
- Mobile sticky bar "e-Store" icon → `public/assets/estore-icon.png`

- [ ] **Step 2: Download each asset**

```bash
mkdir -p "public/assets"
# Replace <URL> with the real URL found in Step 1 for each file:
curl -sL "<URL>" -o "public/assets/hero.png"
curl -sL "<URL>" -o "public/assets/collection-space.png"
curl -sL "<URL>" -o "public/assets/collection-baby.png"
curl -sL "<URL>" -o "public/assets/collection-expert.png"
curl -sL "<URL>" -o "public/assets/promo-1.png"
curl -sL "<URL>" -o "public/assets/promo-2.png"
curl -sL "<URL>" -o "public/assets/promo-3.png"
curl -sL "<URL>" -o "public/assets/promo-4.png"
curl -sL "<URL>" -o "public/assets/promo-5.png"
curl -sL "<URL>" -o "public/assets/promo-6.png"
curl -sL "<URL>" -o "public/assets/agent-jeremy.png"
curl -sL "<URL>" -o "public/assets/join-us.png"
curl -sL "<URL>" -o "public/assets/logo.svg"
curl -sL "<URL>" -o "public/assets/estore-icon.png"
```

- [ ] **Step 3: Verify every file downloaded correctly (non-empty, correct type)**

```bash
file public/assets/*
```

Expected: each file reports as a real image (PNG/SVG), none are 0 bytes or HTML
error pages. Re-download any that failed with the correct URL.

- [ ] **Step 4: Commit**

```bash
git add public/assets
git commit -m "Add downloaded Movon marketing assets"
```

---

## Task 8: Header component

**Files:**
- Create: `src/components/Header.tsx`
- Test: `src/components/Header.test.tsx`

- [ ] **Step 1: Write the failing render test**

Create `src/components/Header.test.tsx`:

```tsx
import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { Header } from "./Header";

describe("Header", () => {
  it("renders the Movon logo image", () => {
    render(<Header />);
    expect(screen.getByAltText(/movon/i)).toBeInTheDocument();
  });

  it("renders a language selector defaulting to Bahasa Melayu", () => {
    render(<Header />);
    expect(screen.getByRole("combobox")).toHaveValue("bm");
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

```bash
npm test -- Header
```

Expected: FAIL — `Cannot find module './Header'`.

- [ ] **Step 3: Implement `Header.tsx`**

Create `src/components/Header.tsx`:

```tsx
export function Header() {
  return (
    <header className="w-full bg-white">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
        <img src="/assets/logo.svg" alt="Movon logo" className="h-8" />
        <select
          defaultValue="bm"
          className="rounded-lg border border-gray-200 px-4 py-2 text-sm text-gray-700"
        >
          <option value="bm">Bahasa Melayu</option>
          <option value="en">English</option>
          <option value="zh">简体中文</option>
          <option value="ta">தமிழ்</option>
        </select>
      </div>
    </header>
  );
}
```

- [ ] **Step 4: Run test to verify it passes**

```bash
npm test -- Header
```

Expected: 2 passed.

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "Add Header component"
```

---

## Task 9: Hero component

**Files:**
- Create: `src/components/Hero.tsx`
- Test: `src/components/Hero.test.tsx`

- [ ] **Step 1: Write the failing render test**

Create `src/components/Hero.test.tsx`:

```tsx
import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { Hero } from "./Hero";

describe("Hero", () => {
  it("renders the headline", () => {
    render(<Hero />);
    expect(screen.getByText(/Hidup Premium\./i)).toBeInTheDocument();
    expect(screen.getByText(/Bayar Minimal\./i)).toBeInTheDocument();
  });

  it("renders both primary CTAs", () => {
    render(<Hero />);
    expect(screen.getByRole("link", { name: /Koleksi Produk/i })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Promosi Terkini/i })).toBeInTheDocument();
  });

  it("renders the three trust chips", () => {
    render(<Hero />);
    expect(screen.getByText(/Servis Percuma/i)).toBeInTheDocument();
    expect(screen.getByText(/Lulus Mudah/i)).toBeInTheDocument();
    expect(screen.getByText(/Tanpa Deposit/i)).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

```bash
npm test -- Hero
```

Expected: FAIL — `Cannot find module './Hero'`.

- [ ] **Step 3: Implement `Hero.tsx`**

Create `src/components/Hero.tsx`:

```tsx
export function Hero() {
  return (
    <section className="bg-slate-50 px-6 py-16">
      <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 lg:grid-cols-2">
        <div>
          <span className="mb-4 inline-flex items-center gap-2 rounded-full bg-blue-50 px-4 py-1.5 text-sm font-medium text-movon-blue">
            Revolusi Sewa-Milik #1 Malaysia
          </span>
          <h1 className="text-5xl font-extrabold leading-tight text-movon-navy">
            Hidup Premium.
            <br />
            <span className="text-movon-blue">Bayar Minimal.</span>
          </h1>
          <p className="mt-6 max-w-md text-gray-600">
            Kenapa belanja tunai yang besar? Nikmati kelengkapan bayi, produk
            kediaman pintar dan servis pakar dengan pelan bulanan yang
            fleksibel. Jom! MOVON
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <a
              href="#koleksi"
              className="rounded-full bg-movon-blue px-8 py-3 text-center font-semibold text-white hover:bg-movon-blue-dark"
            >
              Koleksi Produk →
            </a>
            <a
              href="#promosi"
              className="rounded-full border border-gray-200 px-8 py-3 text-center font-semibold text-movon-navy"
            >
              Promosi Terkini
            </a>
          </div>
          <div className="mt-8 flex flex-wrap gap-6 text-sm text-gray-600">
            <span>🛡️ Servis Percuma</span>
            <span>👍 Lulus Mudah</span>
            <span>💳 Tanpa Deposit</span>
          </div>
        </div>
        <div className="relative flex justify-center">
          <img
            src="/assets/hero.png"
            alt="MOVON product collage"
            className="w-full max-w-md rounded-2xl"
          />
        </div>
      </div>
    </section>
  );
}
```

- [ ] **Step 4: Run test to verify it passes**

```bash
npm test -- Hero
```

Expected: 3 passed.

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "Add Hero component"
```

---

## Task 10: FeatureChips component

**Files:**
- Create: `src/components/FeatureChips.tsx`
- Test: `src/components/FeatureChips.test.tsx`

- [ ] **Step 1: Write the failing render test**

Create `src/components/FeatureChips.test.tsx`:

```tsx
import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { FeatureChips } from "./FeatureChips";

describe("FeatureChips", () => {
  it("renders the section heading", () => {
    render(<FeatureChips />);
    expect(screen.getByText(/Kenapa Pilih/i)).toBeInTheDocument();
  });

  it("renders all four feature cards", () => {
    render(<FeatureChips />);
    expect(screen.getByText("Pelan Mampu Milik")).toBeInTheDocument();
    expect(screen.getByText("Permohonan Mudah")).toBeInTheDocument();
    expect(screen.getByText("Teknologi Pintar")).toBeInTheDocument();
    expect(screen.getByText("Cawangan Luas")).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

```bash
npm test -- FeatureChips
```

Expected: FAIL — `Cannot find module './FeatureChips'`.

- [ ] **Step 3: Implement `FeatureChips.tsx`**

Create `src/components/FeatureChips.tsx`:

```tsx
const FEATURES = [
  {
    icon: "💳",
    title: "Pelan Mampu Milik",
    body: "Miliki produk premium tanpa bayaran penuh. Fleksibel dan jimat.",
  },
  {
    icon: "📱",
    title: "Permohonan Mudah",
    body: "Permohonan pantas dengan I/C. Tanpa penjamin, tanpa rumit.",
  },
  {
    icon: "🤖",
    title: "Teknologi Pintar",
    body: "Integrasi AI & IoT untuk kehidupan moden yang lebih mudah.",
  },
  {
    icon: "🏢",
    title: "Cawangan Luas",
    body: "Pusat servis di seluruh Malaysia untuk ketenangan minda.",
  },
];

export function FeatureChips() {
  return (
    <section className="bg-white px-6 py-16">
      <div className="mx-auto max-w-6xl text-center">
        <h2 className="text-3xl font-extrabold text-movon-navy">
          Kenapa Pilih <span className="text-movon-blue">MOVON</span>
        </h2>
        <p className="mt-3 text-gray-600">
          Satu platform solusi gaya hidup moden untuk keluarga dan individu.
        </p>
        <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map((f) => (
            <div
              key={f.title}
              className="rounded-2xl border border-gray-100 p-6 text-left shadow-sm"
            >
              <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-lg bg-gray-50 text-xl">
                {f.icon}
              </div>
              <h3 className="font-semibold text-movon-navy">{f.title}</h3>
              <p className="mt-2 text-sm text-gray-600">{f.body}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
```

- [ ] **Step 4: Run test to verify it passes**

```bash
npm test -- FeatureChips
```

Expected: 2 passed.

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "Add FeatureChips component"
```

---

## Task 11: CollectionsGrid component

**Files:**
- Create: `src/components/CollectionsGrid.tsx`
- Test: `src/components/CollectionsGrid.test.tsx`

- [ ] **Step 1: Write the failing render test**

Create `src/components/CollectionsGrid.test.tsx`:

```tsx
import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { CollectionsGrid } from "./CollectionsGrid";

describe("CollectionsGrid", () => {
  it("renders the section heading", () => {
    render(<CollectionsGrid />);
    expect(screen.getByText(/3 Koleksi MOVON/i)).toBeInTheDocument();
  });

  it("renders all three collection images", () => {
    render(<CollectionsGrid />);
    expect(screen.getByAltText(/MOVON Space/i)).toBeInTheDocument();
    expect(screen.getByAltText(/MOVON Baby/i)).toBeInTheDocument();
    expect(screen.getByAltText(/MOVON Expert/i)).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

```bash
npm test -- CollectionsGrid
```

Expected: FAIL — `Cannot find module './CollectionsGrid'`.

- [ ] **Step 3: Implement `CollectionsGrid.tsx`**

Create `src/components/CollectionsGrid.tsx`:

```tsx
const COLLECTIONS = [
  { name: "MOVON Space", image: "/assets/collection-space.png", border: "border-blue-500" },
  { name: "MOVON Baby", image: "/assets/collection-baby.png", border: "border-yellow-400" },
  { name: "MOVON Expert", image: "/assets/collection-expert.png", border: "border-red-400" },
];

export function CollectionsGrid() {
  return (
    <section id="koleksi" className="bg-gradient-to-b from-blue-100 to-white px-6 py-16">
      <div className="mx-auto max-w-6xl text-center">
        <h2 className="text-3xl font-extrabold text-movon-navy">3 Koleksi MOVON</h2>
        <p className="mt-3 text-gray-700">Klik untuk lihat produk bagi setiap koleksi</p>
        <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-3">
          {COLLECTIONS.map((c) => (
            <a
              key={c.name}
              href="#"
              className={`overflow-hidden rounded-2xl border-2 bg-white shadow-sm ${c.border}`}
            >
              <img src={c.image} alt={c.name} className="aspect-square w-full object-cover" />
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
```

- [ ] **Step 4: Run test to verify it passes**

```bash
npm test -- CollectionsGrid
```

Expected: 2 passed.

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "Add CollectionsGrid component"
```

---

## Task 12: PromoCarousel component

**Files:**
- Create: `src/components/PromoCarousel.tsx`
- Test: `src/components/PromoCarousel.test.tsx`

- [ ] **Step 1: Write the failing render test**

Create `src/components/PromoCarousel.test.tsx`:

```tsx
import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { PromoCarousel } from "./PromoCarousel";

describe("PromoCarousel", () => {
  it("renders the section heading", () => {
    render(<PromoCarousel />);
    expect(screen.getByText(/Promosi Terkini/i)).toBeInTheDocument();
  });

  it("renders all six promo cards with their CTA button", () => {
    render(<PromoCarousel />);
    const ctas = screen.getAllByRole("link", { name: /Saya Berminat/i });
    expect(ctas).toHaveLength(6);
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

```bash
npm test -- PromoCarousel
```

Expected: FAIL — `Cannot find module './PromoCarousel'`.

- [ ] **Step 3: Implement `PromoCarousel.tsx`**

Create `src/components/PromoCarousel.tsx`:

```tsx
const PROMOS = [
  {
    image: "/assets/promo-1.png",
    emoji: "🚀",
    title: "ALL PRODUCTS 50% OFF or RM1 Advance Rental",
    body: "Bayaran Sewaan Pendahuluan hanya RM1 atau Diskaun 50% untuk Pelan Sewaan",
  },
  {
    image: "/assets/promo-2.png",
    emoji: "🏠",
    title: "OUTRIGHT KASI SENANG",
    body: "Nikmati diskaun sehingga 20%, rebat sehingga RM1,260 dan waranti lanjutan percuma 1 tahun (jumlah 3 tahun).",
  },
  {
    image: "/assets/promo-3.png",
    emoji: "🚀",
    title: "Parent Days Power Deal",
    body: "DISKAUN 50% untuk Pelan Sewaan MOVON – SEMUA PRODUK Daripada peti sejuk ke mesin basuh dan pelbagai lagi.",
  },
  {
    image: "/assets/promo-4.png",
    emoji: "🏠",
    title: "MOVON Expert — Diskaun 55% Untuk Servis Cucian Barangan Bayi Kali yang Ke-4",
    body: "Kumpul setem dengan setiap servis cucian barangan bayi & nikmati DISKAUN 55% untuk cucian ke-4 anda.",
  },
  {
    image: "/assets/promo-5.png",
    emoji: "✨",
    title: "MOVON Baby — Barangan Bayi Premium, Kini Lebih Mampu Milik",
    body: "",
  },
  {
    image: "/assets/promo-6.png",
    emoji: "🏠",
    title: "MOVON Expert — Parent Days Power Deal!",
    body: "Berikan kelengkapan bayi anda penjagaan profesional dan pembersihan menyeluruh demi keselesaan si manja.",
  },
];

export function PromoCarousel() {
  return (
    <section id="promosi" className="bg-blue-300 px-6 py-16">
      <div className="mx-auto max-w-6xl">
        <h2 className="text-center text-3xl font-extrabold text-red-600">Promosi Terkini</h2>
        <p className="mt-2 text-center text-gray-700">Tawaran Istimewa Terhad</p>
        <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2">
          {PROMOS.map((p) => (
            <div key={p.title} className="overflow-hidden rounded-2xl bg-white shadow-md">
              <img src={p.image} alt={p.title} className="w-full object-cover" />
              <div className="p-6 text-center">
                <h3 className="font-bold text-red-600">
                  {p.emoji} {p.title}
                </h3>
                {p.body && <p className="mt-3 text-sm text-gray-700">{p.body}</p>}
                <a
                  href="#lead-form"
                  className="mt-5 inline-block w-full rounded-full bg-gradient-to-r from-orange-500 to-red-500 py-3 font-semibold text-white"
                >
                  Saya Berminat
                </a>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
```

- [ ] **Step 4: Run test to verify it passes**

```bash
npm test -- PromoCarousel
```

Expected: 2 passed.

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "Add PromoCarousel component"
```

---

## Task 13: BookingSteps component

**Files:**
- Create: `src/components/BookingSteps.tsx`
- Test: `src/components/BookingSteps.test.tsx`

- [ ] **Step 1: Write the failing render test**

Create `src/components/BookingSteps.test.tsx`:

```tsx
import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { BookingSteps } from "./BookingSteps";

describe("BookingSteps", () => {
  it("renders the heading", () => {
    render(<BookingSteps />);
    expect(screen.getByText(/Cara Tempahan Mudah/i)).toBeInTheDocument();
  });

  it("renders all five numbered steps", () => {
    render(<BookingSteps />);
    for (const n of ["#1", "#2", "#3", "#4", "#5"]) {
      expect(screen.getByText(n)).toBeInTheDocument();
    }
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

```bash
npm test -- BookingSteps
```

Expected: FAIL — `Cannot find module './BookingSteps'`.

- [ ] **Step 3: Implement `BookingSteps.tsx`**

Create `src/components/BookingSteps.tsx`:

```tsx
const STEPS = [
  {
    n: "#1",
    title: "Hubungi Ejen Berdaftar",
    body: "Isi borang ringkas dan ejen kami akan hubungi anda untuk bantu proses tempahan.",
  },
  {
    n: "#2",
    title: "Sign Kontrak Sewa Beli",
    body: "Terima link WhatsApp daripada Movon untuk tandatangan perjanjian & buat eKYC. Kemudian pilih pilihan bayaran T&G EWALLET atau kad debit bagi bayaran RM1.",
  },
  {
    n: "#3",
    title: "Pengesahan Tempahan",
    body: "Movon akan hubungi untuk sahkan tempahan. Jika gagal, makluman dihantar melalui WhatsApp/SMS.",
  },
  {
    n: "#4",
    title: "Tetapkan Tarikh Penghantaran",
    body: "Selepas pengesahan, Movon akan hubungi anda untuk tetapkan tarikh penghantaran.",
  },
  {
    n: "#5",
    title: "Penghantaran & Pemasangan",
    body: "Driver akan hubungi anda untuk penghantaran. Tiada caj tambahan kecuali rumah tingkat 2 ke atas tanpa lif.",
  },
];

export function BookingSteps() {
  return (
    <section className="bg-red-400 px-6 py-16 text-white">
      <div className="mx-auto max-w-6xl text-center">
        <h2 className="text-3xl font-extrabold">Cara Tempahan Mudah</h2>
        <p className="mt-3">
          Proses tempahan sangat mudah — hanya perlukan{" "}
          <strong>kad pengenalan (I/C)</strong> sahaja!
        </p>
        <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {STEPS.map((s) => (
            <div key={s.n} className="relative rounded-2xl bg-white p-6 pt-8 text-left text-movon-navy shadow-md">
              <span className="absolute -top-3 left-4 rounded-md bg-movon-blue px-2 py-1 text-xs font-bold text-white">
                {s.n}
              </span>
              <h3 className="font-semibold text-movon-blue">{s.title}</h3>
              <p className="mt-2 text-sm text-gray-700">{s.body}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
```

- [ ] **Step 4: Run test to verify it passes**

```bash
npm test -- BookingSteps
```

Expected: 2 passed.

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "Add BookingSteps component"
```

---

## Task 14: ComparisonTable component

**Files:**
- Create: `src/components/ComparisonTable.tsx`
- Test: `src/components/ComparisonTable.test.tsx`

- [ ] **Step 1: Write the failing render test**

Create `src/components/ComparisonTable.test.tsx`:

```tsx
import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { ComparisonTable } from "./ComparisonTable";

describe("ComparisonTable", () => {
  it("renders the heading", () => {
    render(<ComparisonTable />);
    expect(screen.getByText(/berbanding Credit Term/i)).toBeInTheDocument();
  });

  it("renders all five comparison rows", () => {
    render(<ComparisonTable />);
    expect(screen.getByText("Jenis Syarikat")).toBeInTheDocument();
    expect(screen.getByText("Faedah / Interest")).toBeInTheDocument();
    expect(screen.getByText("Nilai & Penjimatan")).toBeInTheDocument();
    expect(screen.getByText("Syarat Suri Rumah")).toBeInTheDocument();
    expect(screen.getByText("Dokumen Diperlukan")).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

```bash
npm test -- ComparisonTable
```

Expected: FAIL — `Cannot find module './ComparisonTable'`.

- [ ] **Step 3: Implement `ComparisonTable.tsx`**

Create `src/components/ComparisonTable.tsx`:

```tsx
const ROWS: [string, string, string][] = [
  ["Jenis Syarikat", "Sewa beli terus dengan syarikat MOVON", "Sewa beli melalui syarikat kredit"],
  ["Faedah / Interest", "Tiada interest", "Ada interest"],
  ["Nilai & Penjimatan", "Lebih jimat & berbaloi", "Kurang jimat"],
  ["Syarat Suri Rumah", "Tanpa penjamin", "Perlu penjamin"],
  ["Dokumen Diperlukan", "Hanya I/C sahaja", "Banyak dokumen diperlukan"],
  ["Proses", "Mudah & cepat", "Agak rumit & lama"],
];

export function ComparisonTable() {
  return (
    <section className="bg-white px-6 py-16">
      <div className="mx-auto max-w-5xl">
        <h2 className="text-center text-3xl font-extrabold text-movon-navy">
          Pelan Sewa Beli <span className="text-yellow-500">MOVON</span> berbanding
          Credit Term dari jenama lain!
        </h2>
        <div className="mt-10 overflow-hidden rounded-2xl border border-yellow-300">
          <div className="grid grid-cols-3 bg-yellow-400 font-semibold text-movon-navy">
            <div className="p-4">Ciri</div>
            <div className="p-4">Pelan Sewa Beli MOVON</div>
            <div className="p-4">Credit Term</div>
          </div>
          {ROWS.map(([label, movon, credit], i) => (
            <div
              key={label}
              className={`grid grid-cols-3 ${i % 2 === 0 ? "bg-white" : "bg-yellow-50"}`}
            >
              <div className="p-4 font-medium text-movon-navy">{label}</div>
              <div className="p-4 text-gray-700">{movon}</div>
              <div className="p-4 text-gray-700">{credit}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
```

- [ ] **Step 4: Run test to verify it passes**

```bash
npm test -- ComparisonTable
```

Expected: 2 passed.

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "Add ComparisonTable component"
```

---

## Task 15: LeadForm component (validation + WhatsApp wiring)

**Files:**
- Create: `src/components/LeadForm.tsx`
- Test: `src/components/LeadForm.test.tsx`

- [ ] **Step 1: Write the failing tests**

Create `src/components/LeadForm.test.tsx`:

```tsx
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { LeadForm } from "./LeadForm";

describe("LeadForm", () => {
  let openSpy: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    openSpy = vi.spyOn(window, "open").mockImplementation(() => null);
  });

  afterEach(() => {
    openSpy.mockRestore();
  });

  it("renders every required field", () => {
    render(<LeadForm whatsappNumber="60176868123" />);
    expect(screen.getByLabelText(/Nama Penuh/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Nombor Telefon/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/^Email/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Alamat Pemasangan/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/I'm interested in/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Emergency Contact Name/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Emergency Contact Phone/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Relationship/i)).toBeInTheDocument();
  });

  it("shows a validation error and does not open WhatsApp on empty submit", async () => {
    const user = userEvent.setup();
    render(<LeadForm whatsappNumber="60176868123" />);
    await user.click(screen.getByRole("button", { name: /Hantar Permohonan/i }));
    expect(await screen.findAllByText(/required/i)).not.toHaveLength(0);
    expect(openSpy).not.toHaveBeenCalled();
  });

  it("blocks submit when customer and emergency phone are identical", async () => {
    const user = userEvent.setup();
    render(<LeadForm whatsappNumber="60176868123" />);
    await user.type(screen.getByLabelText(/Nama Penuh/i), "Ali bin Abu");
    await user.type(screen.getByLabelText(/Nombor Telefon/i), "60123456789");
    await user.type(screen.getByLabelText(/^Email/i), "ali@example.com");
    await user.type(screen.getByLabelText(/Alamat Pemasangan/i), "123 Jalan Test");
    await user.selectOptions(screen.getByLabelText(/I'm interested in/i), {
      index: 1,
    });
    await user.type(screen.getByLabelText(/Emergency Contact Name/i), "Siti");
    await user.type(screen.getByLabelText(/Emergency Contact Phone/i), "60123456789");
    await user.type(screen.getByLabelText(/Relationship/i), "Sister");
    await user.click(screen.getByRole("button", { name: /Hantar Permohonan/i }));
    expect(await screen.findByText(/cannot be the same/i)).toBeInTheDocument();
    expect(openSpy).not.toHaveBeenCalled();
  });

  it("opens WhatsApp with the agent's number on valid submit", async () => {
    const user = userEvent.setup();
    render(<LeadForm whatsappNumber="60176868123" />);
    await user.type(screen.getByLabelText(/Nama Penuh/i), "Ali bin Abu");
    await user.type(screen.getByLabelText(/Nombor Telefon/i), "60123456789");
    await user.type(screen.getByLabelText(/^Email/i), "ali@example.com");
    await user.type(screen.getByLabelText(/Alamat Pemasangan/i), "123 Jalan Test");
    await user.selectOptions(screen.getByLabelText(/I'm interested in/i), {
      index: 1,
    });
    await user.type(screen.getByLabelText(/Emergency Contact Name/i), "Siti");
    await user.type(screen.getByLabelText(/Emergency Contact Phone/i), "60129876543");
    await user.type(screen.getByLabelText(/Relationship/i), "Sister");
    await user.click(screen.getByRole("button", { name: /Hantar Permohonan/i }));
    expect(openSpy).toHaveBeenCalledWith(
      expect.stringContaining("https://wa.me/60176868123?text="),
      "_blank"
    );
  });
});
```

- [ ] **Step 2: Run tests to verify they fail**

```bash
npm test -- LeadForm
```

Expected: FAIL — `Cannot find module './LeadForm'`.

- [ ] **Step 3: Implement `LeadForm.tsx`**

Create `src/components/LeadForm.tsx`:

```tsx
import { useState } from "react";
import {
  validateLeadForm,
  type LeadFormErrors,
  type LeadFormValues,
} from "../lib/validation";
import { buildLeadMessage, buildWhatsAppLink } from "../lib/whatsapp";

const PRODUCTS = [
  "MOVON DuoMate+ 10.7 (M Series) - Hyper Boost Washer Dryer",
  "MOVON ChillMate+ 601L (M Series) - Smart Space Refrigerator",
  "MOVON SnowMate (V Series) 1.0 HP / 1.5 HP - Smart Air Conditioner",
  "MOVON WashMate 9kg (M Series) - Fully Automatic Front Loading Washing Machine",
  "MOVON DuoMate 10.6 (V Series) - Ultra-Slim Smart Washer Dryer",
  "MOVON CoolMate 418L (M Series) - Multi Door Refrigerator",
  "MOVON ChillMate 508L (V Series) - Smart AI Refrigerator",
  "MOVON LockMate - Smart Lock",
  "MOVON StrollMate - stroller",
  "MOVON FoldMate - stroller",
  "MOVON Expert Service Voucher (Baby Gear Cleaning service/Baby Mattress cleaning)",
];

const EMPTY_FORM: LeadFormValues = {
  fullName: "",
  phone: "",
  email: "",
  address: "",
  product: "",
  emergencyName: "",
  emergencyPhone: "",
  relationship: "",
};

export function LeadForm({ whatsappNumber }: { whatsappNumber: string }) {
  const [values, setValues] = useState<LeadFormValues>(EMPTY_FORM);
  const [errors, setErrors] = useState<LeadFormErrors>({});

  function update<K extends keyof LeadFormValues>(key: K, value: string) {
    setValues((v) => ({ ...v, [key]: value }));
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const nextErrors = validateLeadForm(values);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    const message = buildLeadMessage(values);
    const link = buildWhatsAppLink(whatsappNumber, message);
    window.open(link, "_blank");
  }

  return (
    <section id="lead-form" className="bg-blue-500 px-6 py-16">
      <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-12 lg:grid-cols-2">
        <div className="text-center text-white lg:text-left">
          <h2 className="text-4xl font-extrabold">Berminat Untuk MOVON?</h2>
          <p className="mt-3 text-2xl font-bold">Just fill the form!</p>
        </div>
        <form
          onSubmit={handleSubmit}
          noValidate
          className="space-y-5 rounded-2xl bg-movon-navy p-8 shadow-xl"
        >
          <Field label="Nama Penuh" required error={errors.fullName}>
            <input
              id="fullName"
              value={values.fullName}
              onChange={(e) => update("fullName", e.target.value)}
              className="w-full rounded-lg bg-gray-800 px-4 py-3 text-white"
            />
          </Field>

          <Field label="Nombor Telefon (60XXXXXXXXX)" required error={errors.phone}>
            <input
              id="phone"
              placeholder="60123456789"
              value={values.phone}
              onChange={(e) => update("phone", e.target.value)}
              className="w-full rounded-lg bg-gray-800 px-4 py-3 text-white placeholder-gray-500"
            />
          </Field>

          <Field label="Email" required error={errors.email}>
            <input
              id="email"
              type="email"
              value={values.email}
              onChange={(e) => update("email", e.target.value)}
              className="w-full rounded-lg bg-gray-800 px-4 py-3 text-white"
            />
          </Field>

          <Field label="Alamat Pemasangan" required error={errors.address}>
            <textarea
              id="address"
              value={values.address}
              onChange={(e) => update("address", e.target.value)}
              className="w-full rounded-lg bg-gray-800 px-4 py-3 text-white"
            />
          </Field>

          <Field label="I'm interested in..." required error={errors.product}>
            <select
              id="product"
              value={values.product}
              onChange={(e) => update("product", e.target.value)}
              className="w-full rounded-lg bg-gray-800 px-4 py-3 text-white"
            >
              <option value="">Select one...</option>
              {PRODUCTS.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </Field>

          <Field label="Emergency Contact Name" required error={errors.emergencyName}>
            <input
              id="emergencyName"
              value={values.emergencyName}
              onChange={(e) => update("emergencyName", e.target.value)}
              className="w-full rounded-lg bg-gray-800 px-4 py-3 text-white"
            />
          </Field>

          <Field label="Emergency Contact Phone" required error={errors.emergencyPhone}>
            <input
              id="emergencyPhone"
              placeholder="60123456789"
              value={values.emergencyPhone}
              onChange={(e) => update("emergencyPhone", e.target.value)}
              className="w-full rounded-lg bg-gray-800 px-4 py-3 text-white placeholder-gray-500"
            />
          </Field>

          <Field label="Relationship" required error={errors.relationship}>
            <input
              id="relationship"
              value={values.relationship}
              onChange={(e) => update("relationship", e.target.value)}
              className="w-full rounded-lg bg-gray-800 px-4 py-3 text-white"
            />
          </Field>

          <button
            type="submit"
            className="w-full rounded-full bg-cyan-400 py-3 font-semibold text-movon-navy"
          >
            Hantar Permohonan
          </button>
        </form>
      </div>
    </section>
  );
}

function Field({
  label,
  required,
  error,
  children,
}: {
  label: string;
  required?: boolean;
  error?: string;
  children: React.ReactElement<{ id: string }>;
}) {
  const id = children.props.id;
  return (
    <div>
      <label htmlFor={id} className="mb-2 block text-sm font-medium text-white">
        {label} {required && <span className="text-red-400">*</span>}
      </label>
      {children}
      {error && <p className="mt-1 text-sm text-red-400">{error}</p>}
    </div>
  );
}
```

- [ ] **Step 4: Run tests to verify they pass**

```bash
npm test -- LeadForm
```

Expected: all passed.

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "Add LeadForm component with validation and WhatsApp submit"
```

---

## Task 16: AgentCard component

**Files:**
- Create: `src/components/AgentCard.tsx`
- Test: `src/components/AgentCard.test.tsx`

- [ ] **Step 1: Write the failing render test**

Create `src/components/AgentCard.test.tsx`:

```tsx
import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { AgentCard } from "./AgentCard";
import { agents } from "../agents";

describe("AgentCard", () => {
  it("renders the agent's name, title and photo", () => {
    render(<AgentCard agent={agents.jeremy} />);
    expect(screen.getByText("Jeremy Lee Boon Li")).toBeInTheDocument();
    expect(screen.getByText("Senior Star Advisor")).toBeInTheDocument();
    expect(screen.getByAltText(/Jeremy Lee Boon Li/i)).toBeInTheDocument();
  });

  it("renders a WhatsApp link using the agent's number", () => {
    render(<AgentCard agent={agents.jeremy} />);
    const link = screen.getByRole("link", { name: /CHAT via WHATSAPP/i });
    expect(link).toHaveAttribute("href", expect.stringContaining("60176868123"));
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

```bash
npm test -- AgentCard
```

Expected: FAIL — `Cannot find module './AgentCard'`.

- [ ] **Step 3: Implement `AgentCard.tsx`**

Create `src/components/AgentCard.tsx`:

```tsx
import type { Agent } from "../agents";
import { buildWhatsAppLink } from "../lib/whatsapp";

export function AgentCard({ agent }: { agent: Agent }) {
  const chatLink = buildWhatsAppLink(
    agent.whatsapp,
    `Hi ${agent.name}, saya berminat dengan MOVON.`
  );

  return (
    <section className="bg-gray-50 px-6 py-16">
      <div className="mx-auto max-w-4xl text-center">
        <h2 className="text-3xl font-extrabold text-movon-navy">Penasihat Jualan Movon</h2>
        <p className="mt-3 text-gray-600">
          Sebagai ejen jualan yang berpengalaman dan terlatih, saya komited membantu
          anda memiliki barangan MOVON dengan cepat dan mudah melalui pelan mudah
          sewa beli yang fleksibel.
        </p>

        <div className="mt-10 grid grid-cols-1 overflow-hidden rounded-3xl bg-movon-blue sm:grid-cols-2">
          <div className="flex flex-col items-center justify-center gap-2 p-8 text-white">
            <p className="text-sm font-semibold uppercase tracking-wide">Product Enquiries</p>
            <p className="text-2xl font-bold">{agent.whatsapp}</p>
            <p className="text-sm">(Enquiry, Quotation & Product Purchase)</p>
            <a
              href={chatLink}
              target="_blank"
              rel="noreferrer"
              className="mt-4 rounded-full bg-green-500 px-6 py-3 font-semibold text-white"
            >
              CHAT via WHATSAPP
            </a>
          </div>
          <div className="flex flex-col items-center gap-4 bg-white p-8">
            <img
              src={agent.photo}
              alt={agent.name}
              className="h-32 w-32 rounded-full object-cover"
            />
            <div className="text-center">
              <p className="font-bold text-movon-navy">{agent.name}</p>
              <p className="text-sm text-gray-600">{agent.title}</p>
            </div>
            <div className="flex gap-3 text-sm text-movon-blue">
              <a href="#">Facebook</a>
              <span>|</span>
              <a href="#">Tiktok</a>
            </div>
          </div>
        </div>

        <div className="mt-8 flex flex-col justify-center gap-6 text-sm text-gray-700 sm:flex-row">
          <span>🔒 Maklumat Anda Dijamin Selamat</span>
          <span>🕐 Respon Pantas & Mesra</span>
          <span>⭐ Kepuasan Anda Keutamaan Kami</span>
        </div>
      </div>
    </section>
  );
}
```

- [ ] **Step 4: Run test to verify it passes**

```bash
npm test -- AgentCard
```

Expected: 2 passed.

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "Add AgentCard component"
```

---

## Task 17: ReferralBanner, About, and Footer components

**Files:**
- Create: `src/components/ReferralBanner.tsx`, `src/components/About.tsx`, `src/components/Footer.tsx`
- Test: `src/components/ReferralBanner.test.tsx`, `src/components/About.test.tsx`, `src/components/Footer.test.tsx`

- [ ] **Step 1: Write the failing tests**

Create `src/components/ReferralBanner.test.tsx`:

```tsx
import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { ReferralBanner } from "./ReferralBanner";

describe("ReferralBanner", () => {
  it("renders the referral heading", () => {
    render(<ReferralBanner />);
    expect(screen.getByText(/Jana Pendapatan Bersama MOVON/i)).toBeInTheDocument();
  });
});
```

Create `src/components/About.test.tsx`:

```tsx
import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { About } from "./About";

describe("About", () => {
  it("renders the about heading and brand copy", () => {
    render(<About />);
    expect(screen.getByText(/About Movon\?/i)).toBeInTheDocument();
    expect(screen.getByText(/Malaysia's first rent-to-own baby product brand/i)).toBeInTheDocument();
  });
});
```

Create `src/components/Footer.test.tsx`:

```tsx
import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { Footer } from "./Footer";

describe("Footer", () => {
  it("renders the copyright and agent disclosure text", () => {
    render(<Footer />);
    expect(screen.getByText(/Copyright © 2026/i)).toBeInTheDocument();
    expect(screen.getByText(/bukan laman rasmi/i)).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run tests to verify they fail**

```bash
npm test -- ReferralBanner About Footer
```

Expected: FAIL — modules not found.

- [ ] **Step 3: Implement all three components**

Create `src/components/ReferralBanner.tsx`:

```tsx
export function ReferralBanner() {
  return (
    <section className="bg-slate-50 px-6 py-16">
      <div className="mx-auto grid max-w-5xl grid-cols-1 items-center gap-8 sm:grid-cols-2">
        <div>
          <h2 className="text-3xl font-extrabold text-movon-navy">
            Jom! Jana Pendapatan Bersama MOVON
          </h2>
          <p className="mt-4 text-gray-700">
            Anda mahukan pendapatan tambahan dengan cara yang mudah dan
            menguntungkan?
          </p>
          <p className="mt-2 text-gray-700">
            <strong>MOVON</strong> menawarkan peluang untuk anda! Sesuai untuk
            sesiapa sahaja yang mahu kewangan lebih stabil.
          </p>
        </div>
        <img src="/assets/join-us.png" alt="Join MOVON as a referral partner" className="mx-auto max-w-xs" />
      </div>
    </section>
  );
}
```

Create `src/components/About.tsx`:

```tsx
export function About() {
  return (
    <section className="bg-movon-cream px-6 py-16">
      <div className="mx-auto max-w-4xl text-center">
        <h2 className="text-3xl font-extrabold text-movon-navy">About Movon?</h2>
        <div className="mt-6 space-y-5 text-gray-700">
          <p>
            MOVON is Malaysia's first rent-to-own baby product brand,
            specializing in high-quality, affordable solutions for parenthood.
            From our unique rental schemes for baby strollers and car seats to
            smart appliances like AI-powered refrigerators, washer dryers and
            air conditioner, we are dedicated to making life easier for
            families.
          </p>
          <p>
            At MOVON, we are dedicated to simplifying parenthood and
            enhancing the living experience with a comprehensive range of
            services and products for every step of the parenting journey.
            Our three key pillars—MOVON Space, MOVON Baby, and MOVON
            Expert—offer innovative solutions that make parenting easier and
            more enjoyable.
          </p>
          <p>
            We ensure parents receive top-notch products that meet high
            hygiene standards with our expert baby gear cleaning service in
            Malaysia. We offer professional guidance and quality cleaning
            services to ease any worries. In addition, our innovative home
            appliances, such as the smart AI washing machine and smart AI
            refrigerator, smart air conditioner are all designed for both mom
            and baby care, simplifying daily tasks and promoting family
            well-being.
          </p>
          <p>
            Highly trusted by millennial parents, MOVON understands the value
            of added benefits and comprehensive support. We are committed to
            continually enhancing the parenting experience.
          </p>
        </div>
      </div>
    </section>
  );
}
```

Create `src/components/Footer.tsx`:

```tsx
export function Footer() {
  return (
    <footer className="bg-slate-100 px-6 py-6 text-center text-xs text-gray-500">
      Copyright © 2026 | <strong>movon.cc</strong> bukan laman rasmi{" "}
      <strong>Movon Malaysia</strong> tetapi diuruskan oleh{" "}
      <strong>Ejen Sah Movon</strong> bagi tujuan promosi dan jualan. Design by{" "}
      <a href="#" className="text-movon-blue">
        Fultras
      </a>
    </footer>
  );
}
```

- [ ] **Step 4: Run tests to verify they pass**

```bash
npm test -- ReferralBanner About Footer
```

Expected: all passed.

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "Add ReferralBanner, About, and Footer components"
```

---

## Task 18: MobileStickyBar and SocialProofToast components

**Files:**
- Create: `src/components/MobileStickyBar.tsx`, `src/components/SocialProofToast.tsx`
- Test: `src/components/MobileStickyBar.test.tsx`, `src/components/SocialProofToast.test.tsx`

- [ ] **Step 1: Write the failing tests**

Create `src/components/MobileStickyBar.test.tsx`:

```tsx
import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { MobileStickyBar } from "./MobileStickyBar";
import { agents } from "../agents";

describe("MobileStickyBar", () => {
  it("renders the three segments", () => {
    render(<MobileStickyBar agent={agents.jeremy} />);
    expect(screen.getByRole("link", { name: /Perlu Bantuan/i })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /e-Store/i })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Koleksi Movon/i })).toBeInTheDocument();
  });

  it("routes the Perlu Bantuan link to the agent's WhatsApp number", () => {
    render(<MobileStickyBar agent={agents.jeremy} />);
    expect(screen.getByRole("link", { name: /Perlu Bantuan/i })).toHaveAttribute(
      "href",
      expect.stringContaining("60176868123")
    );
  });

  it("has the mobile-only fixed positioning class", () => {
    const { container } = render(<MobileStickyBar agent={agents.jeremy} />);
    expect(container.firstChild).toHaveClass("fixed");
    expect(container.firstChild).toHaveClass("lg:hidden");
  });
});
```

Create `src/components/SocialProofToast.test.tsx`:

```tsx
import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { SocialProofToast } from "./SocialProofToast";

describe("SocialProofToast", () => {
  it("renders a subscriber name and city", () => {
    render(<SocialProofToast />);
    expect(screen.getByText(/baru sahaja langgan/i)).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run tests to verify they fail**

```bash
npm test -- MobileStickyBar SocialProofToast
```

Expected: FAIL — modules not found.

- [ ] **Step 3: Implement both components**

Create `src/components/MobileStickyBar.tsx`:

```tsx
import type { Agent } from "../agents";
import { buildWhatsAppLink } from "../lib/whatsapp";

export function MobileStickyBar({ agent }: { agent: Agent }) {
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
        href="#"
        className="flex flex-col items-center justify-center bg-white py-2 text-center text-xs font-bold text-movon-blue"
      >
        <img src="/assets/estore-icon.png" alt="" className="h-6 w-6" />
        e-Store
      </a>
      <a
        href="#koleksi"
        className="bg-blue-700 py-4 text-center text-sm font-bold text-white"
      >
        Koleksi Movon
      </a>
    </div>
  );
}
```

Create `src/components/SocialProofToast.tsx`:

```tsx
import { useEffect, useState } from "react";

const ENTRIES = [
  { name: "Daniel", city: "Wangsa Maju", product: "Milux Hob", hoursAgo: 4 },
  { name: "Lavanya", city: "Bangi", product: "MOVON ChillMate 508L", hoursAgo: 3 },
];

export function SocialProofToast() {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const id = setInterval(() => {
      setIndex((i) => (i + 1) % ENTRIES.length);
    }, 8000);
    return () => clearInterval(id);
  }, []);

  const entry = ENTRIES[index];

  return (
    <div className="fixed bottom-20 left-4 z-40 hidden max-w-xs rounded-xl bg-white p-3 text-xs shadow-lg sm:block lg:bottom-4">
      <p className="font-semibold text-movon-navy">
        {entry.name} Dari {entry.city}
      </p>
      <p className="text-gray-600">
        Baru sahaja langgan {entry.product} {entry.hoursAgo} jam yang lalu
      </p>
    </div>
  );
}
```

- [ ] **Step 4: Run tests to verify they pass**

```bash
npm test -- MobileStickyBar SocialProofToast
```

Expected: all passed.

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "Add MobileStickyBar and SocialProofToast components"
```

---

## Task 19: Assemble `App.tsx` in the correct section order

**Files:**
- Modify: `src/App.tsx`
- Test: `src/App.test.tsx`

- [ ] **Step 1: Write the failing integration test**

Create `src/App.test.tsx`:

```tsx
import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import App from "./App";

describe("App", () => {
  it("renders every section in the captured order", () => {
    render(<App />);
    const headings = screen.getAllByRole("heading", { level: 1 }).concat(
      screen.getAllByRole("heading", { level: 2 })
    );
    const text = headings.map((h) => h.textContent).join(" | ");

    const order = [
      "Hidup Premium",
      "Kenapa Pilih",
      "3 Koleksi MOVON",
      "Promosi Terkini",
      "Cara Tempahan Mudah",
      "berbanding Credit Term",
      "Berminat Untuk MOVON",
      "Penasihat Jualan Movon",
      "Jana Pendapatan Bersama MOVON",
      "About Movon",
    ];

    let lastIndex = -1;
    for (const label of order) {
      const idx = text.indexOf(label);
      expect(idx).toBeGreaterThan(-1);
      expect(idx).toBeGreaterThan(lastIndex);
      lastIndex = idx;
    }
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

```bash
npm test -- App
```

Expected: FAIL (current `App.tsx` is still the Tailwind sanity placeholder from Task 2).

- [ ] **Step 3: Implement `App.tsx`**

Replace `src/App.tsx`:

```tsx
import { Header } from "./components/Header";
import { Hero } from "./components/Hero";
import { FeatureChips } from "./components/FeatureChips";
import { CollectionsGrid } from "./components/CollectionsGrid";
import { PromoCarousel } from "./components/PromoCarousel";
import { BookingSteps } from "./components/BookingSteps";
import { ComparisonTable } from "./components/ComparisonTable";
import { LeadForm } from "./components/LeadForm";
import { AgentCard } from "./components/AgentCard";
import { ReferralBanner } from "./components/ReferralBanner";
import { About } from "./components/About";
import { Footer } from "./components/Footer";
import { MobileStickyBar } from "./components/MobileStickyBar";
import { SocialProofToast } from "./components/SocialProofToast";
import { useAgent } from "./hooks/useAgent";

export default function App() {
  const agent = useAgent();

  return (
    <div className="pb-16 lg:pb-0">
      <Header />
      <Hero />
      <FeatureChips />
      <CollectionsGrid />
      <PromoCarousel />
      <BookingSteps />
      <ComparisonTable />
      <LeadForm whatsappNumber={agent.whatsapp} />
      <AgentCard agent={agent} />
      <ReferralBanner />
      <About />
      <Footer />
      <MobileStickyBar agent={agent} />
      <SocialProofToast />
    </div>
  );
}
```

- [ ] **Step 4: Run test to verify it passes**

```bash
npm test -- App
```

Expected: 1 passed.

- [ ] **Step 5: Run the full test suite**

```bash
npm test
```

Expected: all tests across all files pass.

- [ ] **Step 6: Commit**

```bash
git add -A
git commit -m "Assemble App.tsx with all sections in captured order"
```

---

## Task 20: SEO metadata, Open Graph, and favicon

**Files:**
- Modify: `index.html`
- Create: `public/favicon.ico`, `public/og-image.png`

- [ ] **Step 1: Update `index.html` head**

Replace the `<head>` contents of `index.html`:

```html
<head>
  <meta charset="UTF-8" />
  <link rel="icon" type="image/x-icon" href="/favicon.ico" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>MOVON Rent-To-Own Malaysia | Mudah, Fleksibel & Dipercayai</title>
  <meta
    name="description"
    content="Sewa-Milik produk kediaman pintar dan barangan bayi premium dengan pelan bulanan fleksibel. Tanpa penjamin, tanpa deposit, lulus mudah dengan I/C sahaja."
  />
  <meta property="og:title" content="MOVON Rent-To-Own Malaysia" />
  <meta
    property="og:description"
    content="Hidup Premium. Bayar Minimal. Sewa-milik produk kediaman pintar dan barangan bayi dengan pelan bulanan fleksibel."
  />
  <meta property="og:type" content="website" />
  <meta property="og:image" content="/og-image.png" />
</head>
```

- [ ] **Step 2: Generate favicon and OG image from the downloaded logo**

```bash
# If ImageMagick is available:
convert public/assets/logo.svg -resize 64x64 public/favicon.ico
convert public/assets/hero.png -resize 1200x630^ -gravity center -extent 1200x630 public/og-image.png
```

If ImageMagick is unavailable, copy `public/assets/logo.svg` to `public/favicon.ico`
renamed appropriately and crop `hero.png` to 1200×630 in any image tool, then place
the result at `public/og-image.png`.

- [ ] **Step 3: Verify the build includes the new head tags**

```bash
npm run build
grep -o '<title>.*</title>' dist/index.html
```

Expected: prints the MOVON title tag.

- [ ] **Step 4: Commit**

```bash
git add -A
git commit -m "Add SEO metadata, Open Graph tags, and favicon"
```

---

## Task 21: Visual fidelity pass against captured reference screenshots

**Files:**
- Modify: various `src/components/*.tsx` (styling only, no test changes)

- [ ] **Step 1: Start the dev server and open it in the browser tool**

```bash
npm run dev
```

Open `http://localhost:5173` via the browser automation tool.

- [ ] **Step 2: Compare desktop widths against the live site**

For each width — 1440, 1280 — resize the browser window, screenshot the local app,
and compare section-by-section against the screenshots captured from
`https://movon.cc/jeremy?agent=jeremy` during brainstorming (colors, spacing,
font sizes, card radii, shadows, button heights). Adjust Tailwind classes in the
relevant component file until they match. Re-run `npm test` after any change to
confirm nothing broke.

- [ ] **Step 3: Compare mobile widths against the live site**

Repeat Step 2 at 768, 430, and 390 px, paying particular attention to:
- Hero stacking (image below text)
- Promo carousel collapsing to 1 column
- `MobileStickyBar` visibility and 3-segment layout
- Comparison table horizontal scroll or stacking behavior

- [ ] **Step 4: Fix any layout drift found**

Iterate on Tailwind classes per component until desktop and mobile visually match
the reference screenshots as closely as possible. Keep commits scoped per
component fixed.

- [ ] **Step 5: Final full test run**

```bash
npm test
npm run build
```

Expected: all tests pass, build succeeds.

- [ ] **Step 6: Commit**

```bash
git add -A
git commit -m "Visual fidelity pass: match spacing, colors, and breakpoints to reference"
```

---

## Task 22: Cloudflare Pages deployment preparation

**Files:**
- Create: `wrangler.toml`
- Modify: `README.md`

- [ ] **Step 1: Add a minimal `wrangler.toml` for a static Pages project**

Create `wrangler.toml`:

```toml
name = "movon-jeremy-landing"
compatibility_date = "2026-07-01"
pages_build_output_dir = "dist"
```

- [ ] **Step 2: Document build/start/deploy commands and a checklist in `README.md`**

Append to `README.md` (create it if it doesn't exist):

```markdown
## Deployment (Cloudflare Pages)

**Build command:** `npm run build`
**Build output directory:** `dist`
**Start command (local preview):** `npm run preview`

### Deploy checklist

- [ ] `npm install`
- [ ] `npm run build` completes with no errors
- [ ] `npm run preview` and manually verify the page at http://localhost:4173
- [ ] `wrangler login` (requires Cloudflare account access — run by the account owner)
- [ ] `wrangler pages deploy dist --project-name=movon-jeremy-landing`
- [ ] Verify the deployed URL loads with `?agent=jeremy`
- [ ] Verify WhatsApp buttons open `wa.me/60176868123` on the deployed site
- [ ] Set a custom domain in the Cloudflare Pages dashboard if required

### Environment notes

This is a fully static build with no environment variables or backend — the lead
form opens WhatsApp directly client-side and nothing is persisted server-side.
```

- [ ] **Step 3: Commit**

```bash
git add -A
git commit -m "Add Cloudflare Pages deployment config and checklist"
```

---

## Task 23: Final verification pass

**Files:** none (verification only)

- [ ] **Step 1: Clean install and full test suite**

```bash
rm -rf node_modules
npm install
npm test
```

Expected: all tests pass.

- [ ] **Step 2: Production build**

```bash
npm run build
```

Expected: build succeeds with no errors or warnings about missing assets.

- [ ] **Step 3: Local preview and manual smoke test**

```bash
npm run preview -- --port 4173 &
sleep 2
```

Using the browser automation tool, open `http://localhost:4173/?agent=jeremy` and
verify:
- Every section from the design spec renders in order
- Desktop (1440/1280) and mobile (430/390) layouts match the reference screenshots
- Clicking the agent card's "CHAT via WHATSAPP" button opens a `wa.me/60176868123` link
- Clicking the mobile sticky bar's "Perlu Bantuan?" opens a `wa.me/60176868123` link
- Submitting the lead form with valid data opens a prefilled `wa.me/60176868123` link
- Submitting the lead form with an identical customer/emergency phone shows the
  validation error and does not open WhatsApp
- The page title, meta description, and favicon are present in page source

```bash
kill %1
```

- [ ] **Step 4: Report results**

Summarize pass/fail for each check above. Fix any failures found by returning to
the relevant task's component and re-running its tests before re-verifying here.

---

## Self-review notes (for the plan author, not a task to execute)

- Every design-spec section (Header through Footer, plus MobileStickyBar and
  SocialProofToast) has a corresponding task.
- `agents.ts` / `useAgent` / `LeadForm` / `AgentCard` / `MobileStickyBar` all share
  the same `Agent` type and `whatsapp` field name — verified consistent across
  Tasks 4, 15, 16, 18.
- `LeadFormValues` fields match exactly between `validation.ts` (Task 5),
  `whatsapp.ts` (Task 6), and `LeadForm.tsx` (Task 15).
- No placeholder steps — every step has literal code or literal commands.
- Asset download (Task 7) requires the implementer to look up real URLs live; this
  is unavoidable since URLs weren't captured verbatim during brainstorming, but the
  step gives explicit instructions for how to find and verify them, not a TODO.
