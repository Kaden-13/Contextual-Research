# WCAG 2.1 AA and W3C Verification Audit

Audit of the Phase 3 prototype across **23 screens and states** (19 desktop at 1280 px, 4 mobile at 390 px), including the dynamic states that a static wireframe can't show: validation errors, loading, the drop dialog, partial failure, and the after drop state. Everything here can be rerun with `run_audit.py` (instructions at the top of the file).

## Results at a glance

| Check | Tool or method | Result |
|---|---|---|
| W3C markup validity | Nu Html Checker 26.11.28 (the engine behind validator.w3.org/nu), run on both source files **and** on the rendered DOM of all 23 states | 0 errors, 0 warnings (`w3c/nu_checker_result.txt`) |
| Automated WCAG 2.1 A and AA rules | axe-core 4.14.1 in Chromium, tags wcag2a, wcag2aa, wcag21a, wcag21aa, best-practice | 0 violations in all 23 states (`axe_summary.csv`, `axe/`) |
| Lighthouse | Lighthouse 13.6.0 | Accessibility 100, Best Practices 100, SEO 100 on all 6 pages tested (`lighthouse/`) |
| SC 1.4.3 and 1.4.11 contrast | `../design_system/contrast_check.py` on every token pair, plus manual check of the items axe flagged for review | 43 of 43 pairs pass. Lowest text pair 5.21:1 (disabled button), lowest UI pair 4.14:1 |
| SC 2.5.5 target size (44 x 44 px) | Bounding box of every visible link, button, input, select, and summary in every state | 98 unique targets, 0 under 44 x 44 px, 0 relying on the inline link exception (`target_size.csv`) |
| SC 2.1.1 and 2.4.7 keyboard | Scripted keyboard only run of T1 and T2 (Tab, Shift+Tab, Enter, Space, Arrow keys, Escape, typing digits) | Both tasks completed. 72 focus stops checked, every one drew a visible 3 px ring (`keyboard/`) |
| SC 2.4.3 focus order | Focus log reviewed against the visual layout | Logical: skip link, header, nav, then main content top to bottom, then sidebar |
| Labels | Every input and select checked for `<label for="...">` | 32 of 32 controls have an explicit label |
| Live regions | Code review and the screenshots | One polite region (`aria-live="polite"`) and one `role="alert"` region exist empty at load; results count uses `role="status"` |

## Color contrast (SC 1.4.3)

All 43 color pairs are listed with ratios in [`../design_system/contrast_results.csv`](../design_system/contrast_results.csv). axe marked a few elements as "needs review" because it can't compute contrast on gradients or overlapping grid items. I checked them by hand:

| Element | Why axe couldn't decide | Manual ratio |
|---|---|---|
| Pending blocks in the week view | Striped gradient background | #2A1446 text on the darkest stripe #EFE9F6 = 13.72:1 |
| Registered blocks in the week view (mobile) | Blocks overlap grid lines | White on #492365 = 12.27:1 |
| Details chevron (▾) | Decorative symbol, `aria-hidden` | Same color as its button text, 12.27:1 |

## Target size (SC 2.5.5 and Fitts's Law)

Every button, input, select, nav link, breadcrumb, footer link, and checkbox measures at least 44 x 44 px. Two design choices made this work:

* **Filter chips and checkboxes:** the real `<input>` is stretched over the whole chip or row, so the target is the full 44 px pill instead of a 13 px box.
* **Links inside short notes** ("See CS 3100 in My Degree", "My Schedule") are `inline-flex` with a 44 px minimum height. WCAG allows small inline links in sentences, but these are actions students need, so I gave them full size targets anyway.

## Keyboard operability (SC 2.1.1, 2.4.3, 2.4.7)

The keyboard script completes both test tasks without a mouse. Key presses include tabbing through the header each time a new page loads.

| Task | Keys used | Presses | Result |
|---|---|---|---|
| T1: CS 4110, Tue/Thu, open seats, register | Tab, Enter, Space, ArrowDown, typing 4110 | 42 | Registered for CS 4110 section 003 |
| T2: Drop ENGL 1010 | Tab, Enter, Escape | 29 | ENGL 1010 removed from Registered |

Behaviors verified along the way:

* Page changes move focus to the new page's `<h1>` so screen reader users hear where they are.
* Adding a section keeps focus on that section's button (it becomes Remove), instead of dropping focus to the top of the page.
* The drop dialog opens with focus on **Keep class** (the safe choice), keeps Tab inside the dialog, closes on Escape, and returns focus to the Drop button that opened it. After a drop, focus moves to the Registered heading because the Drop button no longer exists.
* The focus ring is 3 px teal (#0B4F5C, 9.18:1 on white) with a 2 px offset, and switches to yellow (#FFD666) inside the purple header.

## Screen reader support

| Requirement | How it is met |
|---|---|
| Form labels | 32 of 32 controls use `<label for>`. Hints and errors are linked with `aria-describedby`; invalid fields get `aria-invalid="true"` |
| Dynamic alerts | `#sr-alert` (`role="alert"`) for validation errors, conflicts, and registration results. `#sr-polite` (`aria-live="polite"`) for adds, drops, loading, and "still working". Both exist empty at page load so screen readers register them before the first message |
| Search results | Result count in a `role="status"` paragraph; results container uses `aria-busy` while loading |
| Repeated buttons | Each Add, Remove, Drop, and Details button includes hidden text with the section name ("Add to my schedule CS 4110 section 003") |
| Landmarks | `header`, two `nav` landmarks with labels (Main, Breadcrumb) plus a labeled utility nav, `main`, `section`/`article` with headings, `aside` (My Schedule), `footer`. No content outside landmarks (axe `region` rule passes) |
| Week view | `aria-hidden`, because the same times are in the tables above it |

## Issues found and fixed during the audit

The first audit run was not clean. These were found by the tools and fixed in code before the final run:

| # | Found by | Problem | Fix |
|---|---|---|---|
| 1 | Contrast checker | Warning notice border #C98A00 was 2.95:1 on white (needs 3:1) | Darkened `--warning-500` to #A87200 (4.14:1) |
| 2 | Keyboard script | In the drop dialog, Tab from the last button left the page into the browser toolbar | Added a Tab and Shift+Tab wrap inside the dialog |
| 3 | W3C checker on the rendered DOM | My Schedule badge used `aria-label` on a `<span>` (invalid, and ignored by some screen readers). Appeared in 21 of 23 states, but **not** in the source file, because JavaScript added it | Replaced with visually hidden text: "1 pending" |
| 4 | W3C checker on the rendered DOM | Important dates list repeated "January 25, 2027" as a `<dt>` name | Swapped the list so the event is the term and the date is the value |
| 5 | axe `region` | The toast message sat outside every landmark | Moved it inside `<main>` |
| 6 | axe `color-contrast` (style guide) | Sample "Aa" text for UI border colors failed text contrast | Show UI colors as border samples instead of text |
| 7 | Target size script | Three inline links in notes were only 17 to 20 px tall | Gave links in notes a 44 px minimum height |
| 8 | Lighthouse | Missing favicon logged a 404 console error (Best Practices 96) | Added `assets/favicon.svg` |

## Still to do by hand

These need a person and can't be fully automated:

* **Official online validator:** paste the live URL into https://validator.w3.org/nu/ and save a screenshot to `w3c/` (the same checker was run locally, but the course asks for the official service).
* **Screen reader spot check:** run T1 with NVDA (Windows) or VoiceOver (Mac) and note whether the add, error, and drop messages are read.

## Folder contents

| Path | Contents |
|---|---|
| `run_audit.py` | Runs axe, target size, label, and keyboard checks, and saves DOM snapshots and screenshots |
| `axe_summary.csv`, `axe/` | axe results per state |
| `target_size.csv` | Smallest measured size of each unique control |
| `label_check.csv` | Every form control and its label |
| `keyboard/` | Focus log for T1 and T2, summary, focus ring screenshots |
| `w3c/` | Nu checker output before and after fixes |
| `lighthouse/` | Lighthouse HTML reports and score summary |
| `dom_snapshots/` | Rendered HTML of every state (what the validator checked) |
| `screens/` | Full page screenshot of every state |
