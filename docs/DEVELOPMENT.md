# Development guide

## Getting started

```bash
npm install
cp .env.example .env   # fill in RESEND_API_KEY, CONTACT_TO
npm run dev
```

## Scripts reference

| Command                           | Does                                   |
| --------------------------------- | -------------------------------------- |
| `npm run dev`                     | Astro dev server                       |
| `npm run build`                   | Production build to `dist/`            |
| `npm run preview`                 | Serve the built output locally         |
| `npm run typecheck`               | `astro check` + `tsc --noEmit`         |
| `npm run lint` / `lint:fix`       | ESLint                                 |
| `npm run format` / `format:check` | Prettier                               |
| `npm run depcruise`               | Module‑boundary and import‑cycle check |
| `npm run test`                    | Vitest                                 |

## CI / CI‑related scripts

| Command              | Does                                                       |
| -------------------- | ---------------------------------------------------------- |
| `npm run check:size` | JS and font budgets, no inline scripts (needs a build)     |
| `npx lhci autorun`   | Lighthouse CI on the built site (needs a build and Chrome) |

CI runs, in order: install, lint, format check, typecheck, depcruise, test, build, secret
scan, `check:size`, Lighthouse CI.

For full details see the CI configuration in `.github/workflows/ci.yml`.
