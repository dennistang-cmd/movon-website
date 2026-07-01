# Movon "Jeremy" Landing Page Clone — Design

## Context

Rebuild `https://movon.cc/jeremy?agent=jeremy` as a production-ready, pixel-accurate
clone using React + Tailwind CSS. The requester works for Movon / the Jeremy agent
account (confirmed authorization). Source markup/CSS must not be copied directly;
layout is recreated from browser screenshots and visual inspection. Real marketing
images may be downloaded and self-hosted since they belong to the requester's own
business.

The live page confirms it is *not* the official Movon Malaysia site but is operated
by an authorized Movon agent for promotion/sales (per its own footer disclosure),
consistent with the stated authorization.

## Captured reference content (from live page, 2026-07-01)

Section order, top to bottom:
1. Header — Movon logo, language dropdown (BM/EN/ZH/TA)
2. Hero — "Hidup Premium. Bayar Minimal." headline, subcopy, two CTAs
   (Koleksi Produk / Promosi Terkini), 3 trust chips (Servis Percuma / Lulus Mudah /
   Tanpa Deposit), a floating product-collage graphic with 4 badge chips
   (Baby/Choice/Space/Expert) and a "BULANAN RM 85" price card
3. Feature chips — "Kenapa Pilih MOVON", 4-card grid (Pelan Mampu Milik, Permohonan
   Mudah, Teknologi Pintar, Cawangan Luas)
4. Collections — "3 Koleksi MOVON", 3 image cards (Space/Baby/Expert)
5. Promo carousel — "Promosi Terkini", 2-column grid of 6 promo cards, each a tall
   marketing poster image + heading + copy + "Saya Berminat" CTA
6. Booking steps — "Cara Tempahan Mudah", 5 numbered cards (#1–#5)
7. Comparison table — MOVON rent-to-own vs Credit Term (5 rows)
8. Lead form — "Berminat Untuk MOVON? Just fill the form!", dark card, fields:
   Nama Penuh, Nombor Telefon, Email, Alamat Pemasangan, product dropdown
   (10 real SKUs), submit button "Hantar Permohonan"
9. Agent card — "Penasihat Jualan Movon", phone/WhatsApp CTA block, agent photo,
   name (Jeremy Lee Boon Li), title (Senior Star Advisor), Facebook/Tiktok links,
   3 trust badges (Maklumat Anda Dijamin Selamat / Respon Pantas & Mesra /
   Kepuasan Anda Keutamaan Kami)
10. Referral banner — "Jom! Jana Pendapatan Bersama MOVON"
11. About — "About Movon?" — 4 paragraphs of brand copy
12. Footer — copyright, agent-operated disclosure, "Design by Fultras" credit

Additional real-page behaviors confirmed via live inspection:
- **No floating WhatsApp bubble on desktop** at any scroll position.
- **Mobile has a fixed 3-segment bottom bar**: green "Perlu Bantuan?" (WhatsApp),
  center "e-Store" logo button, blue "Koleksi Movon" — present at all scroll depths.
- A rotating bottom-left social-proof toast ("X Dari <city> baru sahaja langgan...")
  appears on both desktop and mobile.
- Product dropdown options (verbatim): MOVON DuoMate+ 10.7 (M Series), MOVON
  ChillMate+ 601L (M Series), MOVON SnowMate (V Series) 1.0/1.5 HP, MOVON WashMate
  9kg (M Series), MOVON DuoMate 10.6 (V Series), MOVON CoolMate 418L (M Series),
  MOVON ChillMate 508L (V Series), MOVON LockMate, MOVON StrollMate, MOVON FoldMate,
  MOVON Expert Service Voucher.

## Decisions from clarifying questions

- **Tech stack**: Vite + React 18 + TypeScript + Tailwind CSS (fresh project, no
  existing stack to follow).
- **Assets**: download real images from movon.cc and self-host under clean names
  (`/public/assets/hero.png`, `promo-*.png`, `agent-jeremy.png`, etc.) rather than
  placeholders — requester has rights to Movon's own creative assets.
- **Language switcher**: render the dropdown for visual fidelity, default and only
  wire Bahasa Melayu content. Full 4-language i18n is out of scope.
- **Deploy target**: Cloudflare Pages. I will prepare `wrangler`/Pages-compatible
  static build config and a deployment checklist; actual `wrangler pages deploy`
  requires the requester's Cloudflare account access and will be handed off as
  exact commands, not run by me.
- **Video**: live page was not observed to contain an embedded video section in the
  captured scroll-through; if one surfaces during implementation (e.g. behind an
  interaction), it will be recreated per the original request's video spec
  (same placement/size, local placeholder video component if the source file can't
  legally be downloaded).

## Architecture

```
src/
  agents.ts              # agent registry (name, title, whatsapp, slug, photo)
  hooks/useAgent.ts       # reads ?agent= param, falls back to default agent
  components/
    Header.tsx
    Hero.tsx
    FeatureChips.tsx
    CollectionsGrid.tsx
    PromoCarousel.tsx
    BookingSteps.tsx
    ComparisonTable.tsx
    LeadForm.tsx
    AgentCard.tsx
    ReferralBanner.tsx
    About.tsx
    Footer.tsx
    MobileStickyBar.tsx   # fixed bottom bar, mobile only
    SocialProofToast.tsx
  lib/
    whatsapp.ts           # wa.me link + prefilled message builder
    validation.ts         # MY phone format + cross-field rules
public/assets/             # downloaded real images, clean filenames
```

### Agent config

```ts
export const agents = {
  jeremy: {
    slug: "jeremy",
    name: "Jeremy Lee Boon Li",
    title: "Senior Star Advisor",
    whatsapp: "60176868123",
    photo: "/assets/agent-jeremy.png",
  },
} as const;
export const defaultAgent = agents.jeremy;
```

`useAgent()` reads `?agent=`, looks up the slug in `agents`, falls back to
`defaultAgent` if missing/unknown. All WhatsApp CTAs across the page (agent card,
mobile sticky bar, promo "Saya Berminat" buttons, lead form submit) resolve their
number through this hook so a second agent can be added by extending the map —
no other code changes.

### Lead form → WhatsApp flow

Fields: Full name, phone, email, installation address, product (10-option select),
emergency contact name, emergency contact phone, relationship.

Validation (`lib/validation.ts`):
- All fields required.
- Phone and emergency phone must match Malaysia mobile format
  (`60XXXXXXXXX`, 10–11 digits after country code).
- Customer phone and emergency phone must differ (cross-field rule from the
  original request).

On valid submit: build a formatted WhatsApp message containing all field values,
URL-encode it, `window.open("https://wa.me/<agent.whatsapp>?text=...")`. No backend,
no persistence — matches the original page's apparent client-only flow.

### Styling fidelity

Colors, spacing, radii, shadows, and type scale are read off the live page via
computed-style inspection (browser devtools) during implementation and encoded as
Tailwind config/theme values — not copied from any downloaded source file. Each
section is verified against the captured reference screenshots at all 5 required
breakpoints (1440/1280/768/430/390) before being considered done.

## Verification plan

- `npm install && npm run build` succeeds with no errors.
- Local preview (`vite preview`) screenshot-compared against the captured live-page
  screenshots at desktop (1440/1280) and mobile (430/390) — iterate until visually
  matching.
- `?agent=jeremy` resolves correctly; missing/invalid `agent` param falls back
  gracefully.
- All WhatsApp CTAs (agent card, mobile sticky bar, promo buttons, form submit)
  open `wa.me/60176868123` with correct prefilled text.
- Form validation: empty submit blocked, malformed MY phone blocked, matching
  customer/emergency phone blocked, valid submit opens WhatsApp.
- SEO: title, meta description, OG image, favicon present.
- Cloudflare Pages build/start commands and deployment checklist documented in
  README, not executed against a live account.

## Out of scope

- Backend/CRM integration, form data persistence, or lead storage.
- Full multi-language translations (EN/ZH/TA) beyond the visual dropdown.
- Actually executing a Cloudflare Pages deploy (requires requester's account).
