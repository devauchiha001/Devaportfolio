# AETHER 3.2 — Digital Twin
## Scope and branch isolation
Source: `redesign/devaportfolio-v3.1` at `4c1379a` (including the upstream typography and lockfile updates). Work is isolated on `redesign/devaportfolio-v3.2-digital-twin`. Keep Astro's static output and the `/Devaportfolio/` base; the GitHub Pages release workflow remains manual and limited to main. No deployment is part of this preview.
## Design and implementation order
1. Inventory the tracked tree, establish a baseline build and validate the application URLs and original test matrix.
2. Model, rig and animate the approved Digital Deva separately. The sign-off gate is a source scene, a genuine skinned GLB and a visual comparison to the approved reference. Do not ship a substitute avatar or expose the source photo.
3. Implement the accessible HTML chapter sequence and motion/narration runtime independently. Make the character layer a progressive enhancement: absent, rejected or unsupported assets must never take the written portfolio down.
4. Import the approved character, validate clips and deformation, and tune locomotion, camera-safe framing and narration cues against the final scene.
5. Verify production build, three-browser coverage, viewport widths, accessibility, WebGL fallback, safety of AI-free text and link behavior, and produce measured reports and a representative private preview.
## Art direction
Nine scroll chapters: introduction, background, CareerForge AI, Smart Study AI, AgentReady, Mistbay, skills, experience and contact. Treat CareerForge and Smart Study captures as real interface evidence; mark AgentReady and Mistbay visuals as conceptual unless the matching approved assets are delivered. Maintain the Midnight Obsidian, Deep Space, Electric Violet, Photon Cyan, Soft Lavender and Starlight White palette. Use bundled Syne Variable and Space Mono; Satoshi is not bundled or verified; body text uses the upstream self-hosted Manrope Variable fallback. Prefer full-width compositions on desktop, a single-column flow on mobile, and no scroll pinning.
## Preview locally
```sh
npm ci
npm run check
npm run build
npm run preview -- --host 127.0.0.1 --port 4321
```
Visit `http://127.0.0.1:4321/Devaportfolio/`. To run checks, stop preview first (Playwright starts its own server), install its Chromium/Firefox/WebKit dependencies and run `npm test`. See the QA report for results and limitations, not assumptions.
