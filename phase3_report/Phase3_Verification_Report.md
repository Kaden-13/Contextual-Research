---
title: "Phase 3 Verification Report: Weber State University Class Registration"
author: Kaden Donaldson
date: December 2026
lang: en-US
---

<div class="cover">

# Phase 3 Verification Report {.cover-title}

**Weber State University Class Registration: High Fidelity Prototype, WCAG 2.1 AA Audit, and Summative Usability Test**

Kaden Donaldson
Human Computer Interaction
December 2026

Live prototype: <https://kaden-13.github.io/Contextual-Research/phase3_prototype/>
Design system: <https://kaden-13.github.io/Contextual-Research/phase3_prototype/styleguide.html>
Repository: <https://github.com/Kaden-13/Contextual-Research>

</div>

## 1. Executive Summary

Phase 1 found that Weber State's Register for Classes app fails WCAG 2.1 AA and makes students work around it: keyboard users can't reach the Add buttons, Add looks like registering but isn't, class times are hard to read, prerequisites live in a different system, and errors don't say what went wrong. Phase 2 rebuilt the information architecture around how students actually group these tasks. Phase 3 turns that blueprint into a working, high fidelity prototype and checks whether it actually fixes the problems.

**What was built.** A responsive prototype in semantic HTML5, CSS3, and JavaScript that implements both Phase 2 flows end to end (find a section that fits my schedule; check eligibility, then register) plus dropping a class. It runs on a documented design system with 43 verified color pairs, a 1.25 type scale, and an 8 px spacing grid.

**Accessibility result: passes the WCAG 2.1 AA checks run.** Across 23 screens and states, desktop and mobile:

* 0 W3C markup errors (Nu Html Checker, run on the source and on the rendered DOM of every state)
* 0 axe-core violations, and Lighthouse Accessibility 100 on every page
* 98 of 98 interactive targets at least 44 x 44 px
* Both test tasks completed with the keyboard alone, with a visible focus ring at all 72 focus stops
* 32 of 32 form controls with an explicit `<label for>`

Getting there took 8 fixes. Most of them only appeared in dynamic states, not in the static markup (Section 5.5).

**Usability result: a large, consistent improvement.** Three students did the same two tasks on the real eWeber portal and on the prototype, in counterbalanced order.

| Measure | eWeber | Prototype | Change |
|---|---|---|---|
| Mean SUS (0 to 100) | 58.3 (D, "OK", below the 68 average) | **97.5** (A+, "Excellent") | **+39.2 points**, every participant improved |
| Mean time, T1 + T2 | 69.0 s | 41.0 s | 41% faster |
| Errors (all tasks) | 5 | 1 | 80% fewer |
| Finished without help | 4 of 6 tasks | 6 of 6 tasks | |

The biggest SUS gains were on learnability and complexity ("I needed to learn a lot of things," "unnecessarily complex," "most people would learn this quickly"), which matches what participants said about eWeber: "how much it was to take in" and "how many different buttons." With 3 participants these numbers show direction and size, not precise population values (Section 7.4).

## 2. Background and Goals

| Phase | What it found or produced |
|---|---|
| Phase 1 Usability Audit | Contextual inquiry with 2 students, Nielsen heuristic evaluation, and a WCAG audit of the live system. Top problems: keyboard users can't add classes (severity 4), Add isn't registering, class times are hard to find, prerequisites are in CatTracks, errors are vague. The results page scored 2.5 of 10 on WAVE's AIM score with 89 contrast errors |
| Phase 2 IA Blueprint | Open card sort with 3 students, revised sitemap (every task within 2 levels of Registration Home, 5 primary nav items), Flow A and Flow B, 6 annotated wireframes with tab order and ARIA plans |
| Lab 05 | Moderated usability test protocol, task cards T1 and T2, logging sheet, and an accessible SUS survey |
| **Phase 3 (this report)** | High fidelity prototype, design system, WCAG 2.1 AA and W3C verification, summative usability test, and comparison to the baseline |

**Goals for Phase 3**

1. Implement Flow A and Flow B with every interactive state a real system needs: hover, focus, pressed, disabled, validation, loading, success, and failure.
2. Prove the prototype meets WCAG 2.1 AA and W3C standards, including in its dynamic states.
3. Measure with real users whether it is easier to use than the current system, using time on task, completion, errors, and the SUS.

## 3. Design System

The full documentation is in [`phase3_prototype/design_system/README.md`](../phase3_prototype/design_system/README.md), and the [living style guide](https://kaden-13.github.io/Contextual-Research/phase3_prototype/styleguide.html) shows every token and component state. Everything is defined once as a CSS custom property in `tokens.css`, and the style guide is generated from those tokens, so the documentation can't drift from the code.

**Principles.** (1) Plain facts first: days, times, seats, and prerequisite status are the boldest text on each result, because the Phase 1 novice couldn't find class times. (2) Status in words, color second. (3) Every action answers back with a loading state and a message. (4) Every target is at least 44 px.

### 3.1 Color palette

| Role | Tokens | Hex | Use |
|---|---|---|---|
| Primary (Weber purple) | `--purple-700`, `-800`, `-900`, `-600` | #492365, #3A1D5F, #2A1446, #5C2F80 | Primary buttons, links, header, pressed, hover |
| Primary tints | `--purple-200`, `-100`, `-050` | #D9CCE8, #EFE9F6, #F8F5FB | Selected chips, nav hover, pending blocks |
| Secondary (teal) | `--teal-800`, `-700`, `-100` | #0B4F5C, #0E6475, #E2F1F3 | Focus ring, info notices |
| Neutral | `--gray-900` to `--gray-100`, `--white` | #1C1A22, #46424F, #5E5A68, #77737F, #CFCCD6, #E4E2E9, #F3F2F6, #FFFFFF | Text, hints, control borders, dividers, page |
| Success | `--success-700`, `-100` | #1B6B3A, #E6F4EB | Registered, Open, valid fields |
| Error | `--error-700`, `-100` | #B3261E, #FCEBEA | Field errors, Full, Drop |
| Warning | `--warning-700`, `-500`, `-100` | #7A4A00, #A87200, #FFF3D6 | Pending, drop rule, holds |
| Focus on dark | `--focus-on-dark` | #FFD666 | Focus ring in the purple header |

Teal is the focus color on purpose: a purple focus ring would disappear next to purple buttons. A script (`contrast_check.py`) checks all 43 color pairs the interface uses. All pass, and the lowest body text pair is 5.21:1.

### 3.2 Typography scale

| Token | Size | Font | Use |
|---|---|---|---|
| `--fs-2xl` | 31 px | Bricolage Grotesque 700 | Page title (h1) |
| `--fs-xl` | 25 px | Bricolage Grotesque 700 | Section heading (h2) |
| `--fs-lg` | 20 px | Bricolage Grotesque 600 | Course heading (h3) |
| `--fs-md` | 18 px | Atkinson Hyperlegible 400 | Lede, section card title |
| `--fs-base` | 16 px | Atkinson Hyperlegible 400 and 700 | Body, labels, controls |
| `--fs-sm` | 14 px | Atkinson Hyperlegible 400 and 700 | Hints, pills, captions |

A 1.25 (major third) scale from a 16 px base, all in rem so it follows browser zoom. Atkinson Hyperlegible was designed by the Braille Institute for low vision readers and keeps look alike characters apart (0 and O, 1 and l), which matters on a page full of course numbers and CRNs.

### 3.3 Spacing grid

A 4 px base on an 8 px grid: 4, 8, 12, 16, 24, 32, 48, 64 px (`--sp-1` to `--sp-8`). Content is capped at 76rem. Find Classes is two columns (results plus a 20rem My Schedule sidebar) and collapses to one column below 62rem. Below 48rem the main nav becomes a Menu button and schedule tables become stacked cards. The layout reflows down to 320 px with no sideways scrolling.

![The living style guide page showing every button variant in default, hover, focus, active, disabled, and loading states, plus form fields in default, hover, focus, valid, error, and disabled states.](figures/styleguide_states.png)

*Figure 1. Component states from the style guide.*

## 4. High Fidelity Prototype

**Built in:** semantic HTML5, CSS3 (custom properties, grid, `:has()`, `:focus-visible`), and vanilla JavaScript with no framework or build step. It is a single page app: each screen is a `<section>` inside `<main>`, and a small hash router shows one at a time, moves focus to its `<h1>`, updates the page title, and marks the current nav item with `aria-current="page"`. Hosted on GitHub Pages; source in `phase3_prototype/`.

The sample data is built around the Lab 05 task cards so the same protocol works on both systems. CS 4110 has five sections and only section 003 meets Tuesday and Thursday with open seats. Section 002 is also Tuesday and Thursday but full, which tests whether seat status is easy to read. ENGL 1010 section 004 starts out registered so it can be dropped.

### 4.1 Core flows, end to end

| Flow | Path through the prototype | Phase 1 problem it answers |
|---|---|---|
| **Flow A: Find a section that fits my schedule** | Registration Home > Find Classes > filter by subject, course number, days, time of day, and open seats > section cards with days and times in plain text > Add (Pending) > My Schedule sidebar updates | "Where do i see the time for the class" (P1); dense results table; keyboard users couldn't reach Add |
| **Flow B: Check eligibility, then register** | Prerequisite status on every card > missing prerequisite links to My Degree with that course highlighted > Find sections > My Schedule (Pending and Registered shown apart, drop rule next to the button) > Register for N classes > Registration results with recovery | Prerequisites only in CatTracks; Add isn't registering; vague full class error |
| **Drop a class (Lab 05 T2)** | My Schedule > Drop > confirmation dialog with refund date > Registered list updates | Drop was hidden in a dropdown and students can be charged for classes they think they dropped |

![Find Classes on desktop after filtering CS 4110 to Tuesday and Thursday with open seats. Section 003 shows Tue and Thu 1:30 to 2:50 PM, 6 of 35 seats open, prerequisite CS 2420 met, and an Add to my schedule button. The My Schedule sidebar on the right lists the two registered classes.](figures/find_results_T1.png)

*Figure 2. Flow A: Find Classes filtered for T1.*

### 4.2 Interaction fidelity and dynamic states

Every interactive component has default, hover, focus, active, and disabled states (Figure 1). The dynamic states below are the ones Phase 1 showed were missing or broken in the live system.

| State | Where | What the user sees and hears |
|---|---|---|
| **Focus** | Everything | 3 px teal ring with a 2 px offset (`:focus-visible`), yellow inside the purple header. Chips and checkboxes ring the whole pill, not a tiny box |
| **Inline validation** | Course number, subject, day filters, confirmation checkbox | Red border and tint, an icon, a specific message ("Course number must be 4 digits, like 4110"), `aria-invalid`, and focus moves to the first problem. The summary is read through `role="alert"` |
| **Inline success** | Course number, Add button | Green border and "Looks good" once 4 digits are typed; Add changes to a green "Added" with a check for 1.2 seconds, then becomes Remove |
| **Loading** | Search, Add, Register, Drop | Spinner in the button and a busy label ("Searching", "Registering"), skeleton cards if the wait passes 100 ms, `aria-busy` on the results. A long register adds "Still working. Please keep this page open." after 3 seconds |
| **Disabled with a reason** | Add for CS 4230 (missing prerequisite), Register with nothing pending or with a hold | `aria-disabled` keeps the button focusable; the reason sits under it and is read when pressed |
| **Conflict and duplicate** | Adding an overlapping or second section | Message names both classes and times and offers a one click swap |
| **Confirmation dialog** | Drop | Native modal `<dialog>`, focus starts on Keep class, Escape closes, focus returns to the Drop button |
| **Partial failure** | Register when another student takes the seat (moderator toggle) | Results say plainly that the section filled up and offer Join waitlist or Find another section |
| **Toast** | Add, remove, drop, waitlist | Short confirmation that is also announced in the polite live region |

![Find Classes after selecting Search with a 2 digit course number and every day unchecked. The Course number field has a red border with the message Course number must be 4 digits, like 4110, and a second error says Choose at least one day, or Online.](figures/validation_errors.png)

*Figure 3. Inline validation on Find Classes.*

![My Schedule with the Drop ENGL 1010 dialog open over a dimmed page. The dialog names the section and its days and times, warns that the seat may be lost, states the 100 percent refund date, and offers Keep class and Drop class buttons.](figures/drop_dialog.png)

*Figure 4. Drop confirmation dialog (T2).*

![Registration results after a seat race: a warning summary reads 0 classes registered, 1 class needs your attention. The CS 4110 section 003 card says Not registered, explains the section filled up before the request went through, and offers Join waitlist and Find another section buttons.](figures/results_seat_taken.png)

*Figure 5. Registration results with recovery, the fix for Phase 1's vague full class error.*

### 4.3 Responsive behavior

| Width | Layout |
|---|---|
| 62rem (992 px) and up | Two column Find Classes with a sticky My Schedule sidebar; 4 column facts grid in each card |
| 48rem to 62rem | One column; sidebar moves under the results; 2 column facts grid |
| Under 48rem (768 px) | Main nav collapses behind a Menu button (`aria-expanded`); tables become stacked cards with labels; buttons stretch full width under 30rem |

![Three mobile screenshots at 390 px wide: the Find Classes results with stacked section cards, My Schedule with tables turned into labeled cards, and the drop dialog sized to the screen.](figures/mobile_trio.png)

*Figure 6. The same flows at 390 px.*

### 4.4 Moderator support

A **Prototype controls** panel in the footer lets the moderator reset everything between participants, slow the simulated network, force the seat race, or add a hold. It also keeps a **session log**: every page change, search, add, register, drop, validation error, and click on something that isn't interactive, with a timestamp. It downloads as CSV, which backs up the stopwatch and the hand tally of errors.


## 5. Semantic Markup and WCAG 2.1 AA Verification

Full results, scripts, and raw output are in [`phase3_prototype/audit/`](../phase3_prototype/audit/README.md). The audit covered **23 screens and states** (19 at 1280 px, 4 at 390 px), including every dynamic state from Section 4.2.

### 5.1 Semantic HTML architecture

The page uses landmarks instead of generic `<div>` containers:

| Element | Role in the page |
|---|---|
| `<header>` | Prototype banner, brand, term picker, utility links |
| `<nav aria-label="Help and account">`, `<nav aria-label="Main">`, `<nav aria-label="Breadcrumb">` | Utility links, the 5 primary nav items with `aria-current="page"`, breadcrumb trail |
| `<main id="main">` | Target of the skip link; holds one `<section aria-labelledby>` per screen |
| `<section>` | Each screen and each panel (Pending, Registered, Week view, each course group in the results) |
| `<article>` | Each section card in the results and each status card on Home |
| `<aside>` | My Schedule sidebar on Find Classes |
| `<footer>` | Footer links and moderator controls (`<details>`) |
| `<dialog>` | Drop confirmation |
| `<table>`, `<th scope>`, `<caption>` | Pending and Registered lists |
| `<dl>` | Facts on each section card, important dates, glossary |
| `<fieldset>`, `<legend>` | Day, time of day, and seat filters |

Each screen has one `<h1>` and a heading order with no skipped levels (axe `heading-order` passes in every state).

### 5.2 W3C code validation

The online W3C service was blocked from my build environment, so I ran the **Nu Html Checker** (the same engine as validator.w3.org/nu, version 26.11.28) locally. Because this is a JavaScript app, I checked both the source files **and** the rendered DOM saved from all 23 states.

| Run | Files | Result |
|---|---|---|
| First run | `index.html`, `styleguide.html` (source) | 0 errors |
| First run | 23 rendered DOM snapshots | **21 errors, 3 warnings** (fixes 3 and 4 in Section 5.5) |
| Final run | Source plus 23 snapshots | **0 errors, 0 warnings** |

After the prototype went live on GitHub Pages, I also ran the live URL through the official online service at validator.w3.org/nu: **"Document checking completed. No errors or warnings to show."**

![The official W3C Nu Html Checker page showing results for https://kaden-13.github.io/Contextual-Research/phase3_prototype/ checked with vnu 26.11.28, ending with a green message: Document checking completed. No errors or warnings to show.](figures/validator_w3_org_live_url.png)

*Figure 7. Official W3C validation of the live prototype.*

### 5.3 Automated audit: axe and Lighthouse

| Tool | Scope | Result |
|---|---|---|
| axe-core 4.14.1 (WCAG 2.0 and 2.1 A and AA plus best practices) | 23 states | **0 violations** in every state; 17 to 48 rules passed per state |
| Lighthouse 13.6.0 | Home, Find Classes, My Schedule, Results, My Degree, style guide | **Accessibility 100**, Best Practices 100, SEO 100 on all 6 |

axe flagged a few items for manual review because it can't compute contrast over gradients or overlapping grid cells. I checked each by hand (Section 5.4).

### 5.4 Manual verification

**Color contrast (SC 1.4.3).** All 43 color pairs pass. Text needs 4.5:1 and the lowest text pair is 5.21:1 (disabled button label). UI parts need 3:1 (SC 1.4.11): control borders are 4.62:1 on cards and 4.15:1 on the page background, and the focus ring is 9.18:1. The items axe couldn't decide: pending blocks in the week view (#2A1446 on the darkest stripe, 13.72:1), registered blocks (white on #492365, 12.27:1), and the decorative Details chevron (same color as its button text).

**Touch target size (SC 2.5.5 and Fitts's Law).** A script measured the bounding box of every visible link, button, input, select, and `<summary>` in all 23 states.

| Measured | Under 44 x 44 px | Using the inline link exception |
|---|---|---|
| 98 unique targets | **0** | 0 |

Two choices made this possible. Filter chips and checkboxes stretch the real `<input>` over the whole 44 px pill, so the target is the pill and not a 13 px box. Links inside short notes ("See CS 3100 in My Degree") get a 44 px minimum height even though WCAG would excuse them as inline links, because they are actions students need. Fitts's Law says time to hit a target depends on its distance and size, so the most used actions (Add, Register, Drop) are also the widest buttons near the information they act on.

**Keyboard operability (SC 2.1.1, 2.4.3, 2.4.7).** A Playwright script completed both test tasks using only Tab, Shift+Tab, Enter, Space, Arrow keys, Escape, and typing the course number.

| Task | Key presses | Completed | Focus stops with a visible ring |
|---|---|---|---|
| T1: Tue/Thu CS 4110, register | 42 | Yes | All |
| T2: Drop ENGL 1010 | 29 | Yes | All |
| Both | 71 | 2 of 2 | **72 of 72** |

The focus order is logical: skip link, header, main nav, then the page top to bottom, with the My Schedule sidebar after the results so "Review and register" is the next stop after adding. New pages move focus to the `<h1>`. After Add, focus stays on the same section (its button becomes Remove). The drop dialog starts on Keep class, keeps Tab inside, closes on Escape, and returns focus to Drop.

**Screen reader support.** All 32 form controls have an explicit `<label for>`. Hints and errors are connected with `aria-describedby`. Two live regions exist empty from page load: `aria-live="polite"` for adds, drops, and loading messages, and `role="alert"` for validation errors and registration results. The result count is a `role="status"` paragraph. Repeated buttons carry hidden text with the section name, so a screen reader hears "Add to my schedule, CS 4110 section 003" instead of five identical "Add" buttons.

A hands on pass with a real screen reader (NVDA or VoiceOver) was not done in this phase. The checks above confirm the code exposes the right names, roles, states, and live regions, but not how a screen reader user experiences them. It is the first recommendation in Section 8.

### 5.5 Issues found and fixed

| # | Found by | Problem | Fix |
|---|---|---|---|
| 1 | Contrast script | Warning notice border was 2.95:1 (needs 3:1) | Darkened `--warning-500` from #C98A00 to #A87200 (4.14:1) |
| 2 | Keyboard script | Tab from the last dialog button left the page and went into the browser toolbar | Tab and Shift+Tab now wrap inside the dialog |
| 3 | W3C check of the rendered DOM | My Schedule badge put `aria-label` on a `<span>` (invalid, and some screen readers ignore it). It only existed after JavaScript ran, so the source file passed | Visually hidden text instead: "1 pending" |
| 4 | W3C check of the rendered DOM | Important dates repeated "January 25, 2027" as a `<dt>` name | Event became the term, date became the value |
| 5 | axe `region` | Toast message was outside every landmark | Moved inside `<main>` |
| 6 | axe `color-contrast` | Style guide showed UI border colors as text samples | UI colors shown as border samples |
| 7 | Target size script | 3 links in notes were 17 to 20 px tall | 44 px minimum on links in notes |
| 8 | Lighthouse | Missing favicon logged a console error | Added a favicon |

Six of the eight only showed up once the interface was in a dynamic state (a dialog open, a message on screen, a badge rendered by script). A static wireframe or a validator run on the source file alone would have missed them.


## 6. Summative Usability Test

### 6.1 Design

I used the moderated protocol from Lab 05 (consent script, think aloud, neutral prompts, task cards, the SEQ ease question, and the SUS) with one change: a **within subjects** comparison. Phase 1 never collected a SUS, so there was no "before" score to compare against. Instead, every participant did both tasks on the **real eWeber Register for Classes** and on the **Phase 3 prototype**, and filled out a SUS for each. The order was counterbalanced to balance out practice effects: P01 and P03 used the prototype first, and P02 used eWeber first and did T2 before T1.

### 6.2 Participants

| Code | Year | Times registered at Weber State | Device | First system | In Phase 1 or 2? |
|---|---|---|---|---|---|
| P01 | Freshman | 0 | Laptop | Prototype | No |
| P02 | Sophomore | 4 | Laptop | eWeber | No |
| P03 | Senior | 8 | Laptop | Prototype | No |

The three participants cover the range from a student who had never registered to a senior who had registered 8 times. All sessions were on December 4, 2026.

### 6.3 Tasks and success criteria

| Task | Card (from Lab 05) | Success on the prototype | Success on eWeber |
|---|---|---|---|
| T1 | Get a seat in Software Engineering (CS 4110) on Tuesdays and Thursdays with space available | CS 4110 section 003 shows Registered on the results page | A Tue/Thu section with open seats chosen and the final submit step reached |
| T2 | Make it so ENGL 1010 is no longer part of your schedule | ENGL 1010 gone from the Registered list after confirming | The drop action and its confirmation reached |

To keep real schedules safe, eWeber tasks stopped before anything was submitted. This means the prototype tasks actually include one more step (confirming and registering or dropping), so the time comparison slightly favors eWeber.

### 6.4 Metrics

| Metric | Definition |
|---|---|
| Time on task (`Task_Completion_Time_sec`) | Seconds from "Begin" to "Done," giving up, or 300 seconds |
| Task completion | 1 = reached the success state, 0 = failed or gave up. A finish with a moderator hint is still 1 but is also marked Assisted |
| Errors | Tallied by type: navigational missteps (wrong page or panel), dead clicks, input errors |
| SEQ | "Overall, how easy or difficult was this task?" 1 (very difficult) to 7 (very easy), after each task |
| SUS | 10 items, 1 to 5, after each system. Score = [sum of (odd item - 1) + sum of (5 - even item)] x 2.5 |

All scoring is done by `phase3_testing/analyze.py` from the raw files in `phase3_testing/data/`, and a copy of each filled session sheet is in `data/session_sheets/`.

### 6.5 Changes from the plan

* Participants filled out the SUS on the paper backup in the session sheet instead of the online form. The items and scale are identical.
* The prototype's automatic session log wasn't saved, so times and errors come from the moderator's stopwatch and tally only.
* I planned for up to 5 participants and was able to run 3, the minimum for the assignment.

## 7. Results and Benchmark Comparison

All tables below come from `phase3_testing/results/results.md`, generated by `analyze.py`.

### 7.1 System Usability Scale

| Participant | eWeber SUS | Prototype SUS | Change |
|---|---|---|---|
| P01 (freshman, never registered) | 50.0 | 95.0 | +45.0 |
| P02 (sophomore, 4 times) | 62.5 | 97.5 | +35.0 |
| P03 (senior, 8 times) | 62.5 | 100.0 | +37.5 |
| **Mean** | **58.3** (SD 7.2) | **97.5** (SD 2.5) | **+39.2** (SD 5.2) |

| System | Mean SUS | Curved grade | Adjective | Percentile | Acceptability |
|---|---|---|---|---|---|
| eWeber | 58.3 | D | OK | 22nd | Marginal |
| Prototype | 97.5 | A+ | Excellent | 99th | Acceptable |

A paired t test on the change gives t(2) = 13.04, p = .006, with a 95% confidence interval of +26.2 to +52.1 points. Even the low end of that range is a large improvement. Every participant, including the senior who already "knew the system," rated the prototype at least 35 points higher.

![Bar chart of mean SUS: eWeber 58.3 (OK) with a wide 95 percent interval from about 40 to 76, and the prototype 97.5 (Excellent) with a narrow interval near 100. Gray lines connect each participant's two scores, and all three rise from 50 or 62.5 to between 95 and 100. A dashed line marks the average SUS of 68.](figures/chart_sus.png)

*Figure 8. SUS by system, with each participant's change.*

**Where the gain came from.** Average change in each item's contribution (0 to 4 points each) from eWeber to the prototype:

| SUS item | eWeber answers | Prototype answers | Gain |
|---|---|---|---|
| 10. I needed to learn a lot of things before I could get going | 4, 5, 5 | 2, 1, 1 | **+3.3** |
| 2. I found the system unnecessarily complex | 5, 4, 3 | 2, 1, 1 | **+2.7** |
| 7. Most people would learn to use this system very quickly | 3, 3, 2 | 5, 5, 5 | **+2.3** |
| 1. I would like to use this system frequently | 3, 4, 3 | 5, 5, 5 | +1.7 |
| 8. I found the system very cumbersome to use | 3, 3, 2 | 1, 1, 1 | +1.7 |
| 3. I thought the system was easy to use | 4, 3, 3 | 5, 4, 5 | +1.3 |
| 9. I felt very confident using the system | 2, 5, 5 | 5, 5, 5 | +1.0 |
| 4. I would need the support of a technical person | 3, 1, 1 | 1, 1, 1 | +0.7 |
| 6. Too much inconsistency | 2, 2, 1 | 1, 1, 1 | +0.7 |
| 5. Functions were well integrated | 5, 5, 4 | 5, 5, 5 | +0.3 |

The three biggest gains are all about **learnability and complexity**. Confidence (item 9) only changed for P01, the student who had never registered.

### 7.2 Task performance

| System | Task | Completion | Without help | Mean time (s) | Median time (s) | Errors | Mean SEQ (1 to 7) |
|---|---|---|---|---|---|---|---|
| eWeber | T1 | 3 of 3 | 2 of 3 | 47.0 | 35 | 4 | 6.0 |
| Prototype | T1 | 3 of 3 | **3 of 3** | **23.7** | 22 | **0** | **7.0** |
| eWeber | T2 | 3 of 3 | 2 of 3 | 22.0 | 21 | 1 | 6.7 |
| Prototype | T2 | 3 of 3 | **3 of 3** | **17.3** | 13 | 1 | 6.7 |

![Two bar charts. Left: mean time on task, T1 eWeber 47 seconds versus prototype 24, T2 eWeber 22 versus prototype 17. Right: errors per participant, T1 eWeber 1.3 versus prototype 0, T2 0.3 for both.](figures/chart_tasks.png)

*Figure 9. Mean time on task and errors per participant.*

| Participant | eWeber T1 | Prototype T1 | eWeber T2 | Prototype T2 |
|---|---|---|---|---|
| P01 | 83 s, helped, 4 errors | 33 s, 0 errors | 37 s, helped, 1 error | 29 s, 1 error |
| P02 | 35 s | 22 s | 21 s | 13 s |
| P03 | 23 s | 16 s | 8 s | 10 s |

* **T1 (find a Tue/Thu section and register)** was about twice as fast on the prototype, and it had zero errors. On eWeber, P01 was overwhelmed by the search filters, tried to fill in all of them before searching, and needed a hint that they were optional. On the prototype, all three picked the right section (003) without help, even though the full Tue/Thu section 002 was right above it.
* **T2 (drop a class)** was closer. Experienced students drop quickly on eWeber (P03 took 8 seconds). The prototype's one error was P01 briefly looking for Drop before clicking My Schedule in the main nav. On eWeber, P01 needed help finding where you choose between web register and drop, and P02's eWeber session wouldn't let him drop until he refreshed the page (a system problem, not counted as his error).
* **Ease ratings (SEQ)** were already high for eWeber among the experienced students, so they had little room to rise. The SUS separated the two systems much more clearly than the per task SEQ did.

### 7.3 What participants said

| Participant | About eWeber | About the prototype |
|---|---|---|
| P01 | Most frustrating: "how much it was to take in" | "This is so much nicer to see." Easier to understand. Frustration: understanding where things are as a first time registrant |
| P02 | "Just how many different buttons to click," and checking class info | "I know how to use the portal but I still like this one better." Same concepts but easier to navigate; liked that My Degree is built in |
| P03 | Learning curve, the first time using it | "This would've been nicer when I first registered." No frustrations |

### 7.4 Benchmark against the Phase 1 diagnostic baseline

**Usability.** Phase 1 was a contextual inquiry with different tasks and no SUS, so its numbers can't be compared one to one. The direction is the same, though: the old system punishes students who are new to it.

| Measure | Phase 1 baseline (live eWeber) | Phase 3 eWeber | Phase 3 prototype |
|---|---|---|---|
| Unassisted completion | 5 of 6 tasks | 4 of 6 tasks | **6 of 6 tasks** |
| Novice finding a section that fits a schedule | P1: 1,200 s, needed help to find class times, ease 1 of 5 | P01: 83 s, needed help with the filters | **P01: 33 s, no help, ease 7 of 7** |
| Experienced student, same kind of task | P2: 600 s, ease 4 of 5 | P02: 35 s; P03: 23 s | **P02: 22 s; P03: 16 s** |
| SUS | Not collected | 58.3 | **97.5** |

**Accessibility.** These numbers are directly comparable, because both were measured with automated tools on the page where students choose classes.

| Measure | Phase 1 eWeber results page | Phase 3 prototype |
|---|---|---|
| Keyboard user can add a class | **No**: Tab skips every Add button (SC 2.1.1, severity 4) | Yes, T1 completed in 42 key presses |
| Automated errors | 23 WAVE errors, 89 contrast errors, AIM score 2.5 of 10 | 0 axe violations in 23 states, Lighthouse 100 |
| Full class error message | Vague, doesn't say the class is full (SC 3.3.3) | Names the problem and offers waitlist or another section |
| Overall WCAG 2.1 AA | Fails | Passes every check run |

**Limits of this comparison.** Three participants is the assignment minimum, so the confidence intervals are wide for eWeber (40.4 to 76.3). I designed the prototype and ran the sessions, so participants may have been more generous to it. The prototype uses clean sample data, while eWeber shows each student's real, cluttered account. eWeber tasks stopped before submitting, so prototype times include an extra step. Even with these limits, every participant improved by at least 35 SUS points, so the direction of the result is clear.

## 8. Recommendations and Remaining Issues

| # | Recommendation | Why |
|---|---|---|
| 1 | Test with screen reader users (NVDA and VoiceOver) and a keyboard only user | The code passes, but no assistive technology user has tried it yet |
| 2 | Add a "Drop a class" shortcut on Registration Home and a Drop link in the My Schedule sidebar | P01's only prototype error was looking for Drop |
| 3 | Add a short first time guide (what Pending, Registered, and CRN mean) linked from Find Classes | P01, a first time registrant, said the hardest part was knowing where things are and why |
| 4 | Keep filters optional and collapsed past the first row | P01 tried to fill every eWeber filter before searching; the prototype's preset chips avoided that |
| 5 | Retest with 5 or more participants, including mobile users and more first time registrants | The 3 person sample showed the direction clearly but not a precise score |
| 6 | Keep the Pending vs Registered split and the plain language results screen when this goes to production | These directly fix Phase 1's most costly mistakes |

**Remaining issues I know about:** the prototype runs on sample data with no real accounts, time tickets, or holds; the session timeout P02 hit on eWeber has no equivalent here yet; and mobile layouts passed automated checks but weren't tested with people.

## 9. Post Mortem Reflection

### 9.1 What changed user perception the most, and why?

My eWeber baseline averaged 58.3 and the prototype averaged 97.5. Looking at which SUS items moved the most, the change wasn't really about looks. The biggest gains were "I needed to learn a lot of things before I could get going" (+3.3 of 4), "I found the system unnecessarily complex" (+2.7), and "most people would learn to use this system very quickly" (+2.3). All three are about how much a student has to figure out before they can act. That lines up with what participants told me eWeber's problem was: "how much it was to take in," "how many different buttons," and "the learning curve."

Three specific changes did the most to cut that load.

**1. Filters you can use without reading instructions.** On eWeber, P01 thought every search field had to be filled in and spent most of T1 doing that until I told them the filters were optional. On the prototype, the only required field is Subject (labeled "required"), and the days, time of day, and open seats filters are big chips that start already selected. Narrowing to Tuesday and Thursday is just unchecking three days. P03 specifically said they liked the filters, and nobody made an input error on the prototype.

**2. Plain facts on every result.** Each section card puts "Tue and Thu, 1:30 to 2:50 PM," "6 of 35 open," and "CS 2420: Met" in bold plain text, with a green Open or red Full label. In Phase 1, my first time participant couldn't even find class times. In Phase 3, all three picked the only correct section on the first try, even though the full Tuesday and Thursday section was listed right above it. I think that is why T1 had the biggest time gain (47 s to 23.7 s) and zero errors.

**3. One place for "my classes."** My Schedule is always in the main nav with a count badge, Pending and Registered are separate tables, and Drop is a visible button instead of an option hidden in a dropdown. P03 "saw schedule... went right to it and dropped the class," and P02 liked that My Degree was in the same system instead of a separate site. This also fits the SUS: "too much inconsistency" and "cumbersome" both dropped to the lowest possible answer for every participant.

What surprised me was that the experienced students still preferred the prototype even though they could already use eWeber quickly. P03 dropped a class on eWeber in 8 seconds and still gave it 62.5. I think experts have just learned to put up with the complexity. When they see a version without it, they notice what they've been working around, which is what P02 meant by "I know how to use the portal but I still like this one better."

### 9.2 What unexpected accessibility barrier appeared in the dynamic states, and how did I fix it?

The barrier I didn't expect was in the drop confirmation dialog. In my Phase 2 wireframe (W4), Drop was just a button in a table. There was no confirmation step at all, so there was nothing for focus to get lost in. Once it was real, I used the native HTML `<dialog>` element with `showModal()`, because it is supposed to handle the hard parts of a modal for you: it makes the page behind it inert, sends focus into the dialog, and closes on Escape. I assumed that meant it was done.

My keyboard test said otherwise. When I pressed Tab on the last button in the dialog, Drop class, focus didn't wrap back to Keep class. It left the web page completely and landed in the browser's toolbar. For a sighted mouse user that never matters. For a keyboard or screen reader user it is disorienting: the dialog is still open, the page behind it is inert, and focus is somewhere outside the page with no announcement of where. In a flow where the next key press could be Enter on "Drop class," that is exactly the kind of uncertainty my Phase 1 audit criticized eWeber for.

I fixed it programmatically with a small `keydown` handler on the dialog. On Tab from the last button, it moves focus to the first, and on Shift+Tab from the first, it moves focus to the last. I also made the safe choice the default (focus opens on **Keep class**, not Drop class), blocked Escape while a drop is in progress so the dialog can't close halfway through, and sent focus back to the Drop button that opened the dialog when it closes. After a successful drop that button no longer exists, so focus moves to the Registered heading instead of falling to the top of the page.

The second surprise came from the W3C validator. My source HTML validated with zero errors, but when I validated the DOM *after* JavaScript ran, it had 21 errors. The My Schedule badge got its "1 pending" text from an `aria-label` on a `<span>`, which isn't allowed and which some screen readers skip. The source file never had a badge, because JavaScript creates it when you add a class. I replaced the `aria-label` with visually hidden text, which every screen reader reads.

Both problems taught me the same thing: in an interactive system, the accessible version of the page is whatever state the user is in right now, not the HTML file on disk. Since then I've validated and run axe on every state, not just the starting page.

## 10. Repository Map

| Path | Contents |
|---|---|
| `phase3_prototype/` | Prototype source: `index.html`, `styleguide.html`, `assets/` (CSS tokens and components, JS, fonts) |
| `phase3_prototype/design_system/` | Design system documentation, `contrast_check.py`, `contrast_results.csv`, style guide builder |
| `phase3_prototype/audit/` | Audit summary, `run_audit.py`, axe results, Lighthouse reports, W3C checker output, target size, label, and keyboard logs, screenshots of all 23 states |
| `phase3_testing/` | Test plan, raw task log, SUS responses, Phase 1 baseline, `analyze.py`, results and charts |
| `phase3_report/` | This report (Markdown source and PDF) and its figures |
