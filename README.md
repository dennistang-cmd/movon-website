# React + TypeScript + Vite

This template provides a minimal setup to get React working in Vite with HMR and some Oxlint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the Oxlint configuration

If you are developing a production application, we recommend enabling type-aware lint rules by installing `oxlint-tsgolint` and editing `.oxlintrc.json`:

```json
{
  "$schema": "./node_modules/oxlint/configuration_schema.json",
  "plugins": ["react", "typescript", "oxc"],
  "options": {
    "typeAware": true
  },
  "rules": {
    "react/rules-of-hooks": "error",
    "react/only-export-components": ["warn", { "allowConstantExport": true }]
  }
}
```

See the [Oxlint rules documentation](https://oxc.rs/docs/guide/usage/linter/rules) for the full list of rules and categories.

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

