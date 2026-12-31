# E2E — sidecar flow (opt-in)

Playwright specs that exercise the engram-psychology sidecar HTTP contract (`:7438`) directly. Opt-in: CI does not run them, and `bun test` never picks them up (`.pw.ts` suffix matches neither `*.test.ts` nor `*.spec.ts`).

Run with the sidecar up:

```sh
bunx playwright test --config e2e/playwright.config.ts
```