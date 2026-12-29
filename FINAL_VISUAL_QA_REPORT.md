# ScamSaathi — Final Visual & Functional QA Report

**Date:** 2026-12-29 (post-fix re-verification)
**Scope:** Independent QA of the premium UI redesign (`src/` frontend diff on `main`, uncommitted), followed by fixes for confirmed defects D-01 through D-11 and a full re-run of typecheck, production build, backend tests, desktop/tablet/mobile Playwright QA, real Sarvam flows, and direct renderer checks.
**Verdict:** **READY — all confirmed defects D-01 through D-11 are fixed and verified; no release-blocking defects remain.** Two pre-existing, non-blocking observations (analytics chart SVG labels and `one-page.pdf` backend `DOCUMENT_UNREADABLE`) are disclosed in §6.

---

## 1. Post-Fix Verification Summary

| Check | Command / Method | Result |
|---|---|---|
| Diff scope | `git status --short`, `git diff --shortstat` | **PASS** — 40 modified tracked files, all under `src/` (644 insertions, 796 deletions), plus 1 new untracked source file `src/lib/renderDocumentTable.tsx`. No backend files, no `package.json`/lockfile, no `server/.env` modified. Nothing committed, pushed, or deployed; still uncommitted on `main` (last commit `8380ba5`). Untracked QA reports + `test-fixtures/`. |
| Frontend typecheck | `npm run typecheck` (`tsc -b`) | **PASS** (exit 0, no diagnostics). |
| Production build | `npm run build` | **PASS** (exit 0, built in 7.28 s; `dist/assets/index-Ce6p-sRt.css` 55.09 kB / 10.22 kB gzip, `dist/assets/index-9coqOceW.js` 1,603.13 kB / 419.46 kB gzip). Only the pre-existing Vite >500 kB chunk-size warning. |
| Backend tests | `cd server && npm test` | **PASS** — 203 tests, 203 pass, 0 fail, 0 cancelled, 0 skipped, 0 todo (21.24 s). |
| Live app + API | Vite dev `http://localhost:5173`, API `http://127.0.0.1:8787/api/health` | **PASS** — `{"status":"ok","service":"scamsaathi-api"}`. Real Sarvam flows exercised: translation, message analysis, document parse (`tables.pdf`, `one-page.pdf`), audio transcription. |
| Desktop Playwright QA | `final_qa_desktop.py` (1440×900) | **PASS** — **59 PASS, 14 INFO, 0 FAIL, 0 BLOCKED**. JS errors: 0. Console errors: 0. Failed requests: 0. HTTP ≥400 responses: 0. |
| Responsive Playwright QA | `final_qa_responsive.py` (768×1024, 1024×768 boundary, 390×844) | **PASS** — **44 PASS, 3 INFO, 0 FAIL**. JS errors: 0. Console errors: 0. Failed requests: 0. Bad responses: 0. |
| Supplemental probes | `verify_fixes.py` (auth components, mobile 320/360/375/390/430, dropdown bounds, notifications, logout, StateSwitcher navigation) | **PASS** — 0 console errors, 0 JS errors at every step. |
| Direct renderer check | `esbuild` bundle of `src/lib/renderDocumentTable.tsx` + `react-dom/server` (temp dir outside repo) | **PASS** — see §3/D-04 table. |

Servers were running from the working tree for verification. No credentials from `server/.env` were read, printed, or copied. QA/fix work remained local and uncommitted.

---

## 2. Coverage Summary (Post-Fix)

- **Desktop (1440×900):** 5 public routes + 12 protected routes + valid synthetic detail routes (`/investigations/INV-2026-0394`, `/community-reports/CR-2026-0842`) + all dropdowns, modals, consent gates, real AI/document/transcription flows, privacy checks, and sign-out protection. **59 PASS, 14 INFO, 0 FAIL, 0 BLOCKED.**
- **Tablet (768×1024):** public routes, 12 protected routes, drawer open/close/Escape/focus-return/link navigation, ≥44 px nav touch targets, shell geometry, and 1024×768 `lg` boundary (sticky 72 px sidebar, hidden hamburger, no overflow). **PASS, 0 FAIL.**
- **Mobile (390×844):** public routes, 12 protected routes, hamburger reachability, drawer, message tab, demo URL results, header metrics, overflow checks on every route. **PASS, 0 FAIL**; every mobile screenshot is exactly 390 px wide.
- **Extra mobile widths (supplemental):** 320, 360, 375, 390, 430 px on `/overview` — all have `scrollWidth === innerWidth`, hamburger hit-test succeeds, and profile control stays inside the viewport.
- **Auth components:** StateSwitcher geometry/semantics on all 5 auth pages; password strength label, requirements checklist, visibility toggle size/state on register/reset and mobile.
- **Document parsing:** real uploads `tables.pdf` and `one-page.pdf`; DOM check that `tables.pdf` renders a real `<table>` with zero raw `<table>` markup in visible text; direct renderer verification across Sarvam, XSS, headerless, single-row, and plain-text inputs.
- **Consent / privacy:** translation gate, AI analysis gate, document parse gate, audio transcribe gate, raw-message persistence check, synthetic/demo labelling.
- **Artifacts:** `test-fixtures/screenshots-final/` contains **73 fresh PNGs** (desktop 38, tablet 17, mobile 18) + 6 JSON result/metric files; baseline `test-fixtures/screenshots/` remains 20 untouched PNGs. Inventory in `FINAL_SCREENSHOT_INDEX.md`.

---

## 3. Defect Resolution (D-01 through D-11)

All defects from the initial QA pass were fixed in the working tree and re-verified. Screenshots previously showing broken states were recaptured against the fixed build.

| ID | Initial severity | Fix applied | Post-fix verification |
|---|---|---|---|
| **D-01** | CRITICAL | `DropdownMenu.tsx`: `renderMenuIcon` now handles React elements and forwardRef/memo component objects (`typeof icon === 'object' && '$$typeof' in icon`) so Lucide icons render correctly. | Profile menu opens with items (`Workspace Settings`, `Privacy Controls`, `Log out`), closes on Escape, returns focus; Investigation "More actions" opens with `Copy Case ID`, `Mark as Reviewed`, `Archive Investigation`; archive confirm modal opens/cancels. `state-profile-menu.png` (170 KB) and `state-detail-dropdown.png` (140 KB) are full live captures, not blank. 0 JS errors. |
| **D-02** | CRITICAL | `TopBar.tsx`: mobile padding/gap reduced; topbar "Sign out" hidden below `lg` (still in Profile menu); "New Investigation" collapses to a 44×44 icon-only button below `sm` with `aria-label`; left cluster can shrink; hamburger remains 44×44 and visible. `ProfileMenu.tsx`: compact shrink-0 trigger/border below `lg`. | 390×844 header `scrollWidth=390/clientWidth=390`; all 12 protected mobile routes have no page overflow (`scrollW=390/390`); hamburger hit-test returns the menu button (`isMenuBtn: true`); 44×44 targets for menu, New Investigation, bell, profile; profile right edge 378 ≤ 390; mobile logout via Profile menu works → `/login`. Also clean at 320/360/375/430. Every mobile screenshot is 390 px wide. |
| **D-03** | HIGH | `DocumentParsePanel.tsx`: imports and calls `renderDocumentBlock` for block text (`#document-extracted-text`) and for the confirmed-text display (changed wrapper from `<p>` to `<div>` so a table is valid inside it). | Real `tables.pdf` parse: `#document-extracted-text` contains 1 `<table>`, 1 `<thead>`, 1 `<tbody>`, and visible text has no raw `<table>` tag. Screenshot `document-table-parse.png` refreshed (495 KB). |
| **D-04** | HIGH | `renderDocumentTable.tsx` rewritten: explicit `<thead>` rows become header rows; `<tbody>`/unwrapped rows become body rows; without `<thead>`, an all-`<th>` first row is treated as header; headerless tables keep every row in `<tbody>`; surrounding prose before/after `<table>` preserved via fragments; undefined `text-mono-xs` replaced with defined `text-mono-sm`; only table/thead/tbody/tfoot/tr/th/td tags are emitted, with script/style stripped and entities decoded. | Direct probe results in table below — header/body rows rendered once each, nothing dropped or duplicated, XSS safe. |
| **D-05** | HIGH | `PasswordInput.tsx`: restored `labelAccessory` and `footer` props and forwards them to `Field`; removed leaked DOM props; visibility toggle is a padded 32×32 button (44×44 below `lg`) with `aria-pressed`. | `/register`: label row shows `Strength: Strong`; all four requirement items present and marked met; toggle changes input type to `text`, label to "Hide password", `aria-pressed="true"`; size 32×32 desktop / 44×44 mobile; 0 console errors on register/reset. `/reset-password`: strength meter present. |
| **D-06** | MEDIUM | `StateSwitcher.tsx`: restored compact horizontal wrap pill layout (8 px/4 px padding, rounded, shrink-0, whitespace-nowrap, `role="group"`, `aria-pressed`, 44 px min-height on mobile, optional extended label/description/ariaLabel API preserved). | All 5 auth routes find the labelled group with 5/4/4/5/6 option buttons; every pill measured 24 px tall with 8 px/4 px padding, no overflow, no overlap; selecting "Validation" on `/login` navigates to `/login?state=validation`. |
| **D-07** | MEDIUM | `DropdownMenu.tsx`: removed nested `<button>` wrapper; valid trigger elements are cloned with merged ref, `aria-haspopup="dialog"`, `aria-expanded`, `aria-controls`; fallback `<button>` only for non-element triggers; panel uses `aria-label` and keyboard handling (Escape/Tab/Arrow keys/Home/End). | 0 console errors across the full desktop run (previously 60 nested-button errors). Trigger semantics present on profile, notifications, and detail dropdowns. |
| **D-08** | MEDIUM | `Tabs.tsx`: restored `id={`${baseId}-tab-${item.id}`}` on each tab button. | All four tabs on `/investigations/new` have ids; each panel's `aria-labelledby` resolves (`labelledByResolves: true` — 4/4); ArrowRight moves selection/focus. |
| **D-09** | LOW/MEDIUM | `NewInvestigationPage.tsx`: `handleClearTranslation` clears `translationConsentError`. | After translation, unticking consent, Translate attempt shows consent error; clicking "Clear translation" removes the stale error (`STALE ERROR after Clear translation: False`). |
| **D-10** | LOW (pre-existing) | Removed duplicated `— ScamSaathi` suffix from `usePageTitle` calls in `NotificationsPage.tsx` and `InvestigationHistoryPage.tsx`. | Desktop route titles: `Notifications — ScamSaathi`, `Investigation History — ScamSaathi` (single suffix); all 17 routes report single-suffix titles. |
| **D-11** | LOW (visual) | `Button.tsx`: secondary variant uses `border-outline bg-surface … hover:border-outline-strong`. | Secondary buttons (topbar Sign out, Cancel, etc.) now have a visible defined border token; captured in refreshed screenshots. |

### D-04 direct renderer evidence (post-fix)

| Input | Output |
|---|---|
| Sarvam `tables.pdf`-style block (prose + `<table><thead>1 row</thead><tbody>5 rows</tbody></table>` + trailing prose) | `theadRows = 1` (4 `<th>`), `tbodyRows = 5` (20 `<td>`), `thCount = 4`, `tdCount = 20`, leading and trailing prose preserved (`thresholdDropped = false`), `hasMonoXsClass = false`, `hasMonoSmToken = true`, 0 scripts, 0 images, no `onerror`. Live `tables.pdf` DOM: 1 `<table>`, 1 `<thead>`, 1 `<tbody>`, 5 `<th>` tag occurrences (4 cells + thead), 20 `<td>`, no raw tag in `innerText`. |
| XSS table (`<script>`, `<img onerror>`, nested `<b>`, entities) | `theadRows = 1`, `tbodyRows = 1`, `thCount = 1`, `tdCount = 2`, `scriptCount = 0`, `imgCount = 0`, `onerrorAttrPresent = false`. |
| Headerless single-row table (`<tr><td>…</td><td>…</td></tr>`) | `theadRows = 0`, `tbodyRows = 1`, `tdCount = 2` (nothing dropped). |
| Headerless two-row table (no `<thead>`/`<tbody>`) | `theadRows = 0`, `tbodyRows = 2`, `tdCount = 4` (both rows rendered once). |
| Plain text without table | `containsTable = false`, returned unchanged as a plain string. |

---

## 4. Passed Checks (Final Run)

Evidence: `test-fixtures/screenshots-final/desktop/desktop_results.json`, `test-fixtures/screenshots-final/responsive_results.json`, `desktop/tables_parse_debug.json`, shell metrics JSONs, and refreshed screenshots.

- **All 17 routes render** on desktop and tablet; all protected routes render on mobile at 390 px without horizontal overflow. 1024×768 boundary clean.
- **Auth guard & session:** anonymous `/overview` redirects to `/login`; empty login shows inline validation; demo login (`ananya.kulkarni@demo-workspace.scamsaathi`) redirects to `/overview`; topbar Sign out clears session and `/overview` stays protected; mobile logout via Profile menu also returns to `/login`.
- **Shell geometry:** desktop sidebar 72 px sticky full height, 10 nav links, active `aria-current="page"` with 3×20 px white bar, header 56 px aligned to sidebar; tablet/mobile drawer 280 px opens/closes, Escape restores focus, link navigation closes drawer, all 10 nav targets ≥44 px.
- **Overlays:** notifications popover opens/closes (mobile bounds 8–328 within 390 viewport); Overview "Inspect case" modal; Settings Sign Out confirm dialog; Investigation archive modal; all close/cancel and restore focus correctly.
- **Dropdowns:** profile menu (desktop + mobile, keyboard ArrowDown/Escape) and investigation More-actions menu open with icons, items intact, fully within viewport at 390 px (122–378).
- **Tabs & validation:** URL/Message/Phone/Email tabs switch; ArrowRight keyboard navigation; tab/panel ARIA linkage resolves; empty URL validation alert shown.
- **Consent gates:** translation, AI analysis, document parse, and audio transcribe all block without explicit consent with zero network calls; inline errors shown; buttons disabled where required.
- **Real backend flows:** translation 200 → result rendered; message analysis 200 → results page with correct H1→H2→H3 hierarchy; audio transcription 200 → transcript rendered; document parse (`tables.pdf`) rendered as a real table; demo URL/Phone/Email modes clearly labelled synthetic/demonstration.
- **Privacy:** raw message text absent from URL, `localStorage`, and `sessionStorage`; results disclose AI-generated / not-verified nature; PII masking/labels preserved.
- **Risk terminology:** exact terms `High Risk`, `Suspicious`, `Inconclusive`, `Low Evidence of Risk`, `Verified Intel`, `Community Report`, `Demonstration Data`/`Demo` present with visible badge styles.
- **Typography & surfaces:** body/main `Inter, sans-serif`; mono `"JetBrains Mono", monospace`; card radius 10 px / 1 px border; primary button `rgb(17,17,17)` bg / white text / 6 px radius; secondary buttons now bordered.
- **Network/runtime:** 0 failed requests, 0 HTTP ≥400 responses in UI flows, 0 React console errors, 0 JavaScript page errors on both desktop and responsive runs.

---

## 5. Consent, Privacy & Safety Confirmation

- **Consent gates intact:** translation, AI analysis, document parsing, and audio transcription all block without explicit consent, produce zero network calls, and render inline errors; buttons are disabled where required.
- **Privacy intact:** raw submitted message text never written to URL, `localStorage`, or `sessionStorage`; PII redaction labels/masking preserved (`+91-98•••-••62`, masked emails, query token masking); results and demo records clearly labelled synthetic / AI-generated / not verified.
- **Risk terminology intact:** exact terms `High Risk`, `Suspicious`, `Inconclusive`, `Low Evidence of Risk` preserved everywhere; verified intelligence and community reports remain visually and semantically separated; no "safe"/"guaranteed" claims introduced.
- **Security of renderer:** `renderDocumentTable` only emits a fixed allowlist of table elements (`table`, `thead`, `tbody`, `tfoot`, `tr`, `th`, `td`), strips `<script>`/`<style>` blocks and all other tags, decodes entities as text, and never injects raw HTML. Verified safe against script/img/onerror inputs. Surrounding prose and cell text are rendered through React text nodes.

---

## 6. Pre-Existing / Non-Blocking Observations

These were present before the redesign and are not UI regressions; neither blocks the redesign:

1. **Analytics chart SVGs:** `Investigation Activity`, `Risk Distribution`, `Scam Category Distribution`, and `Indicator Type Breakdown` still render mis-placed single black bars / mismatched y-axis tick labels. Identical in the baseline `test-fixtures/screenshots/route-analytics.png`; analytics chart files were not part of this diff. Recommended separate ticket.
2. **`one-page.pdf` fixture:** real backend returns job status `failed` / `DOCUMENT_UNREADABLE` ("Sarvam could not process this document. The document could not be opened or read…"). The UI renders the error state correctly with its message and actions (`desktop/document-parse-error.png`); treated as fixture/processor behavior, not a UI defect.
3. **Build warning (pre-existing):** Vite reports a >500 kB chunk warning for the main JS bundle (1,603 kB minified / 419 kB gzip). No action taken; dependency/architecture change was out of scope.
4. **StateSwitcher wrapping:** on `/login`, `/reset-password`, and `/verify-email` the compact pill group wraps to two rows within its 420 px container (24 px pill height, no overlap, no overflow). This matches the original compact horizontal wrap design and is stored in the URL `state` query parameter; all options remain reachable and `aria-pressed` reflects selection.

No unresolved confirmed defects remain from the D-01–D-11 list.

---

## 7. Before vs After Assessment (`test-fixtures/screenshots/` → `test-fixtures/screenshots-final/`)

| Area | Before | After (fresh, post-fix) | Assessment |
|---|---|---|---|
| Shell / sidebar / header | 72 px dark sidebar, logo tile, 56 px header, no topbar sign-out | Same rail geometry, 56 px header, topbar Sign out (desktop) and white 3×20 px active nav bar; aligned `mainLeft=76` | **Improved**; desktop/tablet/mobile clean |
| Overview | Lighter bordered cards, underlined "Inspect" text links | Tighter 10 px-radius cards with 1 px borders, outline "Inspect" buttons, badges with icons, clean hierarchy | **Improved** |
| Risk badges | Solid-bordered light chips | Monochrome chips with icons; all risk terms clear and visible | **Acceptable** |
| New Investigation | Single card, tabs, no topbar sign-out | Same structure, refined inputs/tabs, demo chips, consent panels unchanged; clean at 390 px | **Good** across desktop/tablet/mobile |
| Investigation Detail | Baseline used invalid ID `demo-id-123` | Fresh capture uses valid synthetic `INV-2026-0394` — full detail page with risk header, evidence tables, indicators, findings, timeline, notes, related cases; More actions dropdown + archive modal work | **Good** |
| Community Report Detail | Baseline used invalid ID `demo-id-456` | Fresh capture uses `CR-2026-0842` — full masked report with indicators, timeline, related reports | **Good** |
| Login / Register / Forgot / Reset / Verify | Compact horizontal "State:" pill switcher; register had "Strength: —" + 4-item checklist; eye button 32 px | Compact horizontal wrap StateSwitcher restored on all 5 pages; register strength label/checklist restored; eye toggle 32×32 desktop / 44×44 mobile with `aria-pressed` | **Restored/Good** |
| Investigation History / Notifications | Table/list; duplicate title suffix | Refined typography/badges; single `— ScamSaathi` title suffix | **Good** |
| Community Reports / Scam Alerts / Threat Intelligence / Admin Moderation / Settings | Cards/tables/filters | Equal or better spacing, borders, badge consistency, table readability | **Improved** |
| Analytics | Pre-existing broken chart labels | Same charts (pre-existing issue unchanged); shell/typography restyled | **Shell improved**, charts unchanged (separate ticket) |
| Document parse result | Raw `<table>` markup rendered as text | Real rendered HTML table with surrounding prose; error state clean for `one-page.pdf` | **Fixed** |
| Message analysis / Audio transcribe / URL demo results | Plain captures | Clean results with correct heading hierarchy and demo/synthetic disclosures | **Good** |
| Cross-viewport | No prior tablet/mobile captures | 17 tablet + 18 mobile fresh captures; tablet clean, mobile 390 px with zero overflow on all routes | **Clean** |

---

## 8. Final Readiness

**READY.** All confirmed QA defects D-01 through D-11 are fixed and re-verified:

- `npm run typecheck` — **PASS**
- `npm run build` — **PASS** (only pre-existing chunk-size warning)
- `cd server && npm test` — **PASS** (203/203 tests)
- Desktop Playwright QA — **59 PASS, 14 INFO, 0 FAIL, 0 BLOCKED**, 0 JS/console errors, 0 failed requests
- Responsive Playwright QA — **44 PASS, 3 INFO, 0 FAIL**, 0 JS/console errors, 0 failed requests
- Real `tables.pdf` parse renders an HTML table (no raw markup); direct renderer probe passes all cases
- All 17 routes verified; all dropdown interactions verified; mobile 390 px has no horizontal overflow; hamburger reachable; auth pages restored; ARIA tabs resolve
- Consent gates, privacy protections, PII redaction, risk terminology, demo disclosures, and Sarvam API contracts preserved
- Changes remain **uncommitted on `main`**; no backend, `.env`, dependency, or lockfile files were modified; nothing was committed, pushed, or deployed

Remaining items are pre-existing/non-blocking only (§6). Recommended follow-up tickets: Analytics chart SVG geometry/labels and `one-page.pdf` processor fixture.

### Re-verification commands
```
npm run typecheck
npm run build
cd server & npm test
python <qa-scripts-dir>/final_qa_desktop.py
python <qa-scripts-dir>/final_qa_responsive.py
python <qa-scripts-dir>/verify_fixes.py
```
(Run against backend on 127.0.0.1:8787 and Vite on localhost:5173. The temporary Playwright scripts and the `renderDocumentTable` esbuild probe bundle live outside the repo in `<qa-scripts-dir>`.)
