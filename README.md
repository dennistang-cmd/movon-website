# MOVON Rent-To-Own Landing Page (Jeremy)

A visual clone of `movon.cc/jeremy?agent=jeremy` — MOVON's rent-to-own landing page
for sales agent Jeremy Lee Boon Li — rebuilt with React, TypeScript, and Tailwind
CSS. Built from live screenshots and browser inspection, not copied source.

## Stack

Vite + React 19 + TypeScript + Tailwind CSS v4 + Vitest + React Testing Library.

## Development

```bash
npm install
npm run dev       # local dev server
npm test          # run the test suite (50 tests)
npm run build     # production build to dist/
npm run preview   # preview the production build locally
npm run lint      # oxlint
```

## Project structure

```
src/
  agents.ts              # agent registry (name, title, WhatsApp number, slug, photo)
  hooks/useAgent.ts       # resolves the current agent from the ?agent= query param
  components/             # one file per page section, assembled in App.tsx
  lib/
    validation.ts         # Malaysia phone format + lead form validation rules
    whatsapp.ts            # WhatsApp message + wa.me link builders
public/assets/             # downloaded real Movon marketing images
```

Visiting `/?agent=jeremy` resolves Jeremy's WhatsApp number and photo throughout
the page (lead form, agent card, mobile sticky bar). An unknown or missing
`agent` param falls back to the default agent.

## Lead form

Collects name, phone, email, installation address, product of interest, and an
emergency contact (name/phone/relationship). Validates Malaysia phone numbers
(local `01X...` or `60...`/`+60...` formats) and rejects a submission where the
customer and emergency phone numbers match. On successful submit it opens a
prefilled WhatsApp chat with the agent — there is no backend and no data is
persisted server-side.

## React Compiler

The React Compiler is not enabled in this project (default Vite template
behavior). To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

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
