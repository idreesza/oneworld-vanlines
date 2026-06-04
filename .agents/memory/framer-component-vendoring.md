---
name: Vendoring a Framer-hosted component into Vite/TS
description: How to use a framer.com/m/*.js component in a plain React+Vite+TS app without duplicate React
---

# Using a Framer-hosted component (framer.com/m/<Name>-prod-XXXX.js)

A `framer.com/m/*.js` URL is just a re-export shim. It `export *` + `export { default }` from the real minified module on `framerusercontent.com/modules/.../<Name>_prod.js`. Fetch the deeper framerusercontent URL — that's the actual source to vendor.

**Why vendor instead of remote-import:** the module uses bare specifiers (`react`, `react/jsx-runtime`, `framer`) expecting a Framer import map. Importing the URL directly in Vite breaks resolution and/or pulls a second React → "invalid hook call". Vendoring locally makes it resolve `react` to the app's single React instance.

**How to apply:**
- Copy the real module into the app as a `.js` file. Change ONLY the import: `from"framer"` → a local no-op stub. Keep the `react`/`react/jsx-runtime` imports untouched. Do not retype the minified body (use sed).
- The `framer` import is editor-only: just `addPropertyControls` (called once at module end to register Framer property controls — no-op at runtime) and `ControlType`. Stub: `export function addPropertyControls(){}` + `export const ControlType = new Proxy({}, { get: (_t,p) => String(p) })`. The Proxy lets the big `addPropertyControls(...)` schema call run harmlessly without editing it.
- This repo's app tsconfig has `allowJs` off + `moduleResolution: bundler`. Add a hand-written sibling `<Name>.d.ts` declaring the default export as a typed `ComponentType<Props>`; TS uses the `.d.ts`, Vite loads the `.js`. Import without extension.
- These components are client-only (window/canvas/ResizeObserver/rAF) but already gate on a `mounted` state set in useEffect, so they're SSR-safe-by-render and clean up listeners/rAF on unmount.
- Watch default colors: many default to white (#FFFFFF) on transparent — invisible on light backgrounds. Place on a dark section or override color props. Canvas is `position:absolute` filling parent with `pointerEvents:none`, so the parent needs `relative` (+ `overflow-hidden`) and sibling content needs `relative z-10`.

## Vendoring via the `unframer` CLI (alternative to hand-stubbing)

`unframer` can generate the vendored `.js` + `styles.css` for you, but it has sharp edges:

- **It poisons the dependency graph with zod@4.** unframer's CLI-only deps (`@goke/mcp`, `@modelcontextprotocol/sdk`) plus unframer's own `zod` pull `zod@4` into the workspace. pnpm can then pick that zod@4 as `@hookform/resolvers`' zod peer, which silently breaks `zodResolver` typing in any form that uses the zod@3 classic API (schema type vs expected type mismatch across every react-hook-form page).
  - **Fix:** add pnpm `overrides` stripping the CLI-only sources with `"-"`: `unframer>@goke/mcp`, `unframer>@modelcontextprotocol/sdk`, `unframer>zod`. The unframer *runtime* entry (`dist/index.js` → `react.js`/`framer.js`/`css.js`) never imports zod or mcp (only `cli.js` + `plugin-mcp-dist/*` do), so the generated component still runs. **Why:** keeps a single zod@3 in the tree. **Tradeoff:** this disables the unframer CLI (regeneration). Acceptable once generation is done; document it.
  - Don't try `@hookform/resolvers>zod: ^3` as the fix — it leaves zod@4 in the graph and is more fragile than removing the source.

- **Single-variant components can self-crash with `Assertion Error: nextVariant should be defined`.** If the Framer source had an on-appear interaction that calls `setVariant(CycleVariantState)` but the exported component has only one variant (`variantClassNames` has a single key), the 700ms appear cycle has no next variant and throws. Neutralize the `useOnVariantChange` / `onAppear...` cycle block in the generated `.js` (replace with `void`-references to keep the bindings). It's a hand-edit of a generated file, but regen is already disabled by the overrides above.

- **Paper Shaders / `ShaderMount` components require WebGL.** They throw `WebGL not supported` in non-WebGL environments (notably the headless screenshot tool — so you can't visually verify the shader via screenshots). Add a WebGL-capability check and render a branded native fallback so real users without WebGL still get a usable CTA, instead of unframer's generic error-boundary placeholder.

## A Framer module can import a SECOND remote CDN bundle (beyond `framer`)

Some framerusercontent modules import not just bare `framer`/`react` but also a **remote https CDN URL** for a helper bundle (e.g. a self-contained gsap + SplitText + ScrollTrigger + useGSAP bundle, ~120KB, that `export`s `{ ScrollTrigger, SplitText, gsap, useGSAP }` and itself imports only `react`). Importing that URL directly in Vite fails the same way as `framer`.

**How to apply:**
- Vendor that CDN bundle locally too (its own `.js` in the `framer/` dir), then rewrite the component's import from the CDN URL to the local relative path (sed, alongside the `framer`→stub rewrite). Verify afterward that NO remote/bare-`framer` imports remain.
- **Strip the trailing `//# sourceMappingURL=...` line** from every vendored bundle (`sed -i '/sourceMappingURL/d'`) — it points at a now-missing remote map. Be careful with sed patterns containing `//` (a naive `s#//#...#` truncated the file to 0 bytes once); the `/sourceMappingURL/d` delete form is safe.

## `framer` stub may also need `RenderTarget`

Beyond `addPropertyControls` + `ControlType`, animated components often gate behavior on `RenderTarget.current()` (they skip scroll/appear animation when rendering on the Framer editor canvas). Stub it so `current()` returns a non-canvas value: `export const RenderTarget = { canvas:"CANVAS", export:"EXPORT", thumbnail:"THUMBNAIL", preview:"PREVIEW", current:()=>"PREVIEW" }`. Returning a non-canvas target makes the runtime run the real animation path. **Verify scroll-triggered reveals with the Playwright testing subagent** (scroll into view + pause) — the static screenshot tool can't scroll, and a top-of-page shot won't show a below-the-fold scroll-triggered component.
