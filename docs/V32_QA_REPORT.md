# AETHER 3.2 — website preview QA
**Preview code:** `e2c3db23d1defa6bd34a8f0c484d3cbd727d22d7`, branch `redesign/devaportfolio-v3.2-digital-twin`. The source incorporates the 3.1 Manrope and matching lockfile changes. Main and GitHub Pages release were not changed or deployed.

## Repository audit and changes
- Inventory: Astro static homepage, four static case studies, reusable portfolio components, project data, global styles, local assets, SEO routes and the legacy pre-Astro files. The legacy HTML/CSS/JS is preserved, while the 3.2 build and checks target Astro output.
- Preserved the `/Devaportfolio/` base, static sitemap and robots routes, existing résumé and case studies, keyboard skip link, recruiter explorer and local assistant. Link checks distinguish browser-visible internal links from external services that may reject anonymous diagnostics.
- Verified CareerForge AI and Smart Study AI use real repository screenshots. AgentReady and Mistbay are labelled as concepts. Kept the original portrait out of version control; no unrelated character was substituted.
- Replaced the home-section pin with non-blocking scroll motion. Delayed the geometry lab's Three.js import until it nears the viewport; added observer/renderer cleanup. The independent Digital Twin scene handles opt-in narration, missing model and failed graphics.
- Added the 3.2 branch to QA only, retained independent release approval, made the temporary preview ignore Astro's existing preview lock, and excluded generated test reports from type checking.
- Checked the new narrative/runtime for unnecessary remote requests and dynamic HTML insertion. The shipped experience has no character request; a future GLB must be same-origin and pass structural checks. Dependency audit is a package report, not a penetration test.

## Blocking release items
The approved images are visual references. No faithful editable character, skinned GLB or authored clip library was produced. No character animation/likeness, mouth morph or lip-sync validation, frame-rate claim, or complete character-driven recording is possible yet. The supplied stills and recording cover the website-only preview. Browser-speech integration is tested with deterministic synthetic callbacks; acoustic quality and actual OS voices vary and were not certified.

## Preview
`npm ci && npm run build && npm run preview -- --host 127.0.0.1 --port 4321`, then open `http://127.0.0.1:4321/Devaportfolio/`.
See `docs/V32_CHARACTER.md` for the rig/export handoff and `docs/V32_RELEASE_CHECKLIST.md` before any release.

## Test results
- `npm ci`, Astro type check (0 errors/warnings/hints), static production build (5 pages and SEO routes), SVG optimizer smoke, package audit (0 reported vulnerabilities) and source whitespace checks passed.
- **54/54 Playwright executions passed**: 18 Chromium, 18 Firefox and 18 WebKit. The original 42 executions were preserved; four new cases ran in each browser. Chromium included axe-core checks of the homepage and four case-study routes. The execution used Chromium 158 from an isolated package, because the Playwright Chromium 161 download was unavailable. Firefox and WebKit used Playwright builds; local WebKit startup dependencies were unpacked into a temporary user-writable directory, not installed system-wide.
- Manual inspection and automated geometry checks on the final build: 320, 375, 390, 768, 1024, 1440, 1920 and 2560 px; no horizontal overflow, no visible clipped headline, no uncaught page errors. The invalid-GLB and unavailable-WebGL fallback scenarios both preserved the written experience.
- The four public live-project/GitHub URLs checked returned HTTP 200. LinkedIn rejected the anonymous diagnostic; this is not proof its profile link is broken. Internal links and generated assets passed the Playwright request checks.
- No GitHub Actions result was visible for the preview commit when checked. Test claims are based on executed local runs, not an inferred remote pass.

## Performance
Lighthouse 13.9.1 on the published website-only code, using local headless Chromium. These are synthetic checks, not field measurements or character frame rates.

| Run | Performance | Accessibility | Best practices | SEO | LCP | TBT | CLS |
|---|---:|---:|---:|---:|---:|---:|---:|
| Mobile, concurrent QA | 69 | 100 | 100 | 100 | 1.0 s | 3,380 ms | 0 |
| Desktop, concurrent QA | 61 | 100 | 100 | 100 | 0.3 s | 4,050 ms | 0.017 |
| Mobile, isolated rerun | 66 | 100 | 100 | 100 | 1.0 s | 7,880 ms | 0 |
| Desktop, isolated rerun | 100 | 100 | 100 | 100 | 0.5 s | 0 ms | 0.041 |

Both genuine screenshots are the largest network resources. Three.js for the geometry lab and future character is loaded on demand. Vite still reports a large optional chunk. Profile the finished rig on real hardware before setting a 60 FPS claim.
