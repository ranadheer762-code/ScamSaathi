# ScamSaathi — Final Screenshot Index

All fresh captures were taken from the running app (`http://localhost:5173`, real backend at `127.0.0.1:8787`) on 2026-12-29 and recaptured after the D-01–D-11 fixes, saved separately from the pre-redesign originals.

- **Fresh desktop (1440×900):** `test-fixtures/screenshots-final/desktop/` — 38 PNG
- **Fresh tablet (768×1024; one 1024×768 boundary):** `test-fixtures/screenshots-final/tablet/` — 17 PNG
- **Fresh mobile (390×844):** `test-fixtures/screenshots-final/mobile/` — 18 PNG
- **Original "before" captures (pre-redesign baseline, unchanged):** `test-fixtures/screenshots/` — 20 PNG
- **Result/metric JSON:** `test-fixtures/screenshots-final/` (`responsive_results.json`, `desktop/desktop_results.json`, `desktop/shell_metrics.json`, `desktop/tables_parse_debug.json`, `tablet/shell_metrics.json`, `mobile/shell_metrics.json`)

> **Note on mobile captures:** after the D-02 fix, every mobile capture is exactly **390 px wide** (header and page `scrollWidth = 390`, no horizontal scroll area).

---

## 1. Fresh Desktop — `test-fixtures/screenshots-final/desktop/` (1440×900)

| File | Route / State | Description |
|---|---|---|
| `route-login.png` | `/login` | Sign-in page with compact horizontal StateSwitcher pills |
| `route-register.png` | `/register` | Create-account page with StateSwitcher and password strength UI |
| `route-forgot-password.png` | `/forgot-password` | Password recovery page with StateSwitcher |
| `route-reset-password.png` | `/reset-password` | Set-new-password page with StateSwitcher and strength meter |
| `route-verify-email.png` | `/verify-email` | Verify-email pending state with StateSwitcher |
| `state-login-validation.png` | `/login` (empty submit) | Inline required-field validation on empty login |
| `state-register-password.png` | `/register` | Register form state showing strength label + requirements checklist |
| `state-reset-password.png` | `/reset-password` | Reset form state showing strength meter |
| `route-overview.png` | `/overview` | Authenticated overview after demo login: artifact investigator, Recent Investigations, Recent Notifications, Threat Intelligence |
| `route-new_investigation.png` | `/investigations/new` | New Investigation form, tabs, Evidence Attachments, Privacy & Data Handling |
| `state-new-investigation-validation.png` | `/investigations/new` | Empty URL validation alert |
| `route-threat-intelligence.png` | `/threat-intelligence` | Threat Intelligence advisories list |
| `route-community-reports.png` | `/community-reports` | Community Reports stats, filters, 8-row table, pattern clusters |
| `route-community_report_detail.png` | `/community-reports/CR-2026-0842` | Valid synthetic report detail (masked indicators, timeline, related reports) |
| `route-scam-alerts.png` | `/scam-alerts` | Scam Alerts page |
| `route-investigation-history.png` | `/investigation-history` | Investigation History table |
| `route-notifications.png` | `/notifications` | Notifications list |
| `route-analytics.png` | `/analytics` | Analytics dashboard (pre-existing chart label issue unchanged) |
| `route-settings.png` | `/settings` | Settings page with section rail |
| `route-admin_moderation.png` | `/admin/moderation` | Admin moderation queue |
| `route-investigation_detail.png` | `/investigations/INV-2026-0394` | Valid synthetic detail: risk header, evidence, findings, timeline, notes, related cases |
| `viewport-overview.png` | `/overview` | Above-the-fold viewport capture |
| `viewport-login.png` | `/login` | Above-the-fold login capture |
| `state-inspect-modal.png` | `/overview` → Inspect case | Case Inspection modal open |
| `state-notifications-popover.png` | `/overview` → Notifications bell | Notifications popover open |
| `state-settings-confirm.png` | `/settings` → Sign Out | Sign Out confirm dialog |
| `state-profile-menu.png` | Topbar → Profile menu | Profile dropdown open with icons and menu items |
| `state-detail-dropdown.png` | `/investigations/INV-2026-0394` → More actions | More-actions dropdown open (Copy Case ID, Mark as Reviewed, Archive Investigation) |
| `state-archive-modal.png` | Investigation detail → Archive Investigation | Archive confirmation modal opened from the More-actions dropdown |
| `state-consent-translation-error.png` | `/investigations/new` Message tab | Translation blocked without consent; inline error shown, no network call |
| `state-translation-result.png` | `/investigations/new` Message tab | Real Sarvam translation result (HTTP 200) rendered |
| `state-translation-stale-error.png` | `/investigations/new` Message tab | Consent error visible before "Clear translation" (stale-error path now fixed) |
| `state-consent-ai-error.png` | `/investigations/new` Message tab | AI analysis blocked without consent; inline error shown |
| `message-analysis.png` | `/investigations/new` → analysis results | Real message analysis result page (HTTP 200), correct heading hierarchy |
| `document-table-parse.png` | `/investigations/new` → Document Parsing (`tables.pdf`) | Real Sarvam parse result; `<table>` rendered as a real HTML table with surrounding prose |
| `document-parse-error.png` | `/investigations/new` → Document Parsing (`one-page.pdf`) | Backend `DOCUMENT_UNREADABLE` error state rendered correctly |
| `audio-transcribe.png` | `/investigations/new` → Audio transcription (`spoken-en-speech.wav`) | Real transcription result (HTTP 200) rendered |
| `url-demo-results.png` | `/investigations/results/...` (URL demo) | Demo investigation results, synthetic/demonstration labelled |

## 2. Fresh Tablet — `test-fixtures/screenshots-final/tablet/` (768×1024 unless noted)

| File | Route / State | Description |
|---|---|---|
| `route-login.png` | `/login` | Public login at tablet width |
| `route-register.png` | `/register` | Public register at tablet width with strength UI |
| `route-overview.png` | `/overview` | Full-page overview with drawer collapsed |
| `viewport-overview.png` | `/overview` | Above-the-fold tablet header/sidebar-trigger layout |
| `state-drawer-open.png` | `/overview` → Open navigation | 280 px overlay drawer open over page |
| `route-new-investigation.png` | `/investigations/new` | New Investigation tablet layout |
| `route-threat-intelligence.png` | `/threat-intelligence` | Threat Intelligence tablet layout |
| `route-community-reports.png` | `/community-reports` | Community Reports tablet layout |
| `route-community-report-detail.png` | `/community-reports/CR-2026-0842` | Community report detail tablet layout |
| `route-scam-alerts.png` | `/scam-alerts` | Scam Alerts tablet layout |
| `route-investigation-history.png` | `/investigation-history` | Investigation History tablet layout |
| `route-notifications.png` | `/notifications` | Notifications tablet layout |
| `route-analytics.png` | `/analytics` | Analytics tablet layout |
| `route-settings.png` | `/settings` | Settings tablet layout |
| `route-admin-moderation.png` | `/admin/moderation` | Admin moderation tablet layout |
| `route-investigation-detail.png` | `/investigations/INV-2026-0394` | Investigation detail tablet layout |
| `boundary-1024-overview.png` | `/overview` (**1024×768**) | `lg` boundary: sticky 72 px sidebar, hidden hamburger, no overflow |

## 3. Fresh Mobile — `test-fixtures/screenshots-final/mobile/` (390×844, all captures exactly 390 px wide)

| File | Route / State | Description |
|---|---|---|
| `route-login.png` | `/login` | Public mobile login with compact wrap StateSwitcher |
| `route-register.png` | `/register` | Public mobile register with strength label/checklist and 44 px toggle |
| `route-overview.png` | `/overview` | Overview mobile; hamburger, icon-only New Investigation, bell, profile all visible |
| `state-header-overlap.png` | `/overview` (viewport) | Mobile header viewport capture after fix (no overlap/clipping) |
| `state-drawer-open.png` | `/overview` → drawer (viewport 390×844) | Overlay drawer open (280 px, 44 px nav targets) |
| `state-message-tab.png` | `/investigations/new` Message tab | Full message tab incl. consent & form at mobile width, no overflow |
| `route-new-investigation.png` | `/investigations/new` | New Investigation mobile layout |
| `route-threat-intelligence.png` | `/threat-intelligence` | Threat Intelligence mobile layout |
| `route-community-reports.png` | `/community-reports` | Community Reports mobile layout |
| `route-community-report-detail.png` | `/community-reports/CR-2026-0842` | Community report detail mobile layout |
| `route-scam-alerts.png` | `/scam-alerts` | Scam Alerts mobile layout |
| `route-investigation-history.png` | `/investigation-history` | Investigation History mobile layout |
| `route-notifications.png` | `/notifications` | Notifications mobile layout |
| `route-analytics.png` | `/analytics` | Analytics mobile layout |
| `route-settings.png` | `/settings` | Settings mobile layout |
| `route-admin-moderation.png` | `/admin/moderation` | Admin moderation mobile layout |
| `route-investigation-detail.png` | `/investigations/INV-2026-0394` | Investigation detail mobile layout |
| `demo-results.png` | Demo URL investigation results | Results page mobile layout |

## 4. Original Baseline ("Before") — `test-fixtures/screenshots/` (20 PNG, untouched)

| File | Route / Subject | Viewport | Compared against |
|---|---|---|---|
| `route-login.png` | `/login` | 1280×720 | `screenshots-final/desktop/route-login.png` |
| `route-register.png` | `/register` | 1280×720 | `…/desktop/route-register.png` |
| `route-forgot-password.png` | `/forgot-password` | 1280×720 | `…/desktop/route-forgot-password.png` |
| `route-reset-password.png` | `/reset-password` | 1280×720 | `…/desktop/route-reset-password.png` |
| `route-verify-email.png` | `/verify-email` | 1280×720 | `…/desktop/route-verify-email.png` |
| `route-overview.png` | `/overview` | 1280×720 | `…/desktop/route-overview.png` |
| `route-new_investigation.png` | `/investigations/new` | 1280×720 | `…/desktop/route-new_investigation.png` |
| `route-threat-intelligence.png` | `/threat-intelligence` | 1280×720 | `…/desktop/route-threat-intelligence.png` |
| `route-community-reports.png` | `/community-reports` | 1280×720 | `…/desktop/route-community-reports.png` |
| `route-community_report_detail.png` | `/community-reports/demo-id-456` (not-found state) | 1280×720 | `…/desktop/route-community_report_detail.png` (now valid ID `CR-2026-0842`) |
| `route-scam-alerts.png` | `/scam-alerts` | 1280×720 | `…/desktop/route-scam-alerts.png` |
| `route-investigation_history.png` | `/investigation-history` | 1280×720 | `…/desktop/route-investigation_history.png` |
| `route-notifications.png` | `/notifications` | 1280×720 | `…/desktop/route-notifications.png` |
| `route-analytics.png` | `/analytics` | 1280×720 | `…/desktop/route-analytics.png` |
| `route-settings.png` | `/settings` | 1280×720 | `…/desktop/route-settings.png` |
| `route-admin_moderation.png` | `/admin/moderation` | 1280×720 | `…/desktop/route-admin_moderation.png` |
| `route-investigation_detail.png` | `/investigations/demo-id-123` (not-found state) | 1280×720 | `…/desktop/route-investigation_detail.png` (now valid ID `INV-2026-0394`) |
| `message-analysis.png` | `/investigations/new` analysis result | 1280×720 | `…/desktop/message-analysis.png` |
| `document-parse.png` | `/investigations/new` document parse result | 1280×720 | `…/desktop/document-table-parse.png` + `document-parse-error.png` |
| `audio-transcribe.png` | `/investigations/new` audio transcription | 1280×720 | `…/desktop/audio-transcribe.png` |

## 5. Supporting JSON Artifacts

| File | Purpose |
|---|---|
| `test-fixtures/screenshots-final/desktop/desktop_results.json` | Full desktop check log (**59 PASS / 14 INFO / 0 FAIL / 0 BLOCKED**), 0 JS errors, 0 console errors, 0 failed requests, 0 bad responses |
| `test-fixtures/screenshots-final/desktop/shell_metrics.json` | Computed desktop shell/typography/card/button/badge metrics |
| `test-fixtures/screenshots-final/desktop/tables_parse_debug.json` | DOM evidence from real `tables.pdf` parse: 1 rendered `<table>` with `<thead>`/`<tbody>` and no raw markup in `innerText` |
| `test-fixtures/screenshots-final/responsive_results.json` | Tablet/mobile/1024-boundary results (**44 PASS / 3 INFO / 0 FAIL**), 0 JS/console errors, 0 failed requests, 0 bad responses |
| `test-fixtures/screenshots-final/tablet/shell_metrics.json` | Tablet header/sidebar/drawer geometry |
| `test-fixtures/screenshots-final/mobile/shell_metrics.json` | Mobile header metrics: 390 px header, 44 px menu/New Investigation/bell/profile targets, Sign out hidden, no overflow |

**Totals:** 73 fresh PNGs + 6 JSON files + 20 baseline PNGs = 99 QA artifacts tracked for this verification. Temporary Playwright scripts (`final_qa_desktop.py`, `final_qa_responsive.py`, `verify_fixes.py`, `probe_extras.py`) and the `renderDocumentTable` esbuild probe live outside the repo in a temporary QA scripts directory.
