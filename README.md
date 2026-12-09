# Weber State Registration Usability Project

## Final HCI Showcase: Capstone Index

**Kaden Donaldson** · Human Computer Interaction · Fall 2026
**System:** Weber State University class registration (eWeber, Register for Classes)
**In one sentence:** A registration flow every Weber State student can finish on their own: find a section that fits, see if they’re eligible, and register by mouse, keyboard, or phone.

| Deliverable | Link |
| --- | --- |
| Slide deck with speaker notes (12 slides) | [View the deck in Google Slides](https://docs.google.com/presentation/d/1TJDk3MJdjJ-FjFXPdTN2z316L6F2p89uwkl9PGwHFh4/edit?usp=sharing) (open to Weber State accounts) |
| Exported PDF with speaker notes visible | [`final_showcase/Final_Presentation_With_Notes.pdf`](final_showcase/Final_Presentation_With_Notes.pdf) |
| 1 minute elevator pitch video (60 seconds, 75 max) | [Watch the pitch (50 seconds)](final_showcase/Elevator_Pitch_Kaden_Donaldson.mp4) · [script](final_showcase/Elevator_Pitch_Script.md) |
| Live Phase 3 interactive prototype | https://kaden-13.github.io/Contextual-Research/phase3_prototype/ |
| Design system and style guide | https://kaden-13.github.io/Contextual-Research/phase3_prototype/styleguide.html |
| Post-mortem reflection | [Bottom of this README](#post-mortem-reflection-final-showcase) |

**Headline results:** SUS rose from 58.3 on eWeber to 97.5 on the prototype (+39.2 points, all 3 participants improved, p = .006). Tasks took 41% less time with 80% fewer errors, and 6 of 6 tasks were finished without help. The prototype has 0 W3C errors, 0 axe violations across 23 states, and Lighthouse Accessibility 100.

### Semester project folders

| Phase | Folders | Main deliverable |
| --- | --- | --- |
| **Phase 1:** Usability Audit | [`01_problem_statement/`](01_problem_statement/), [`02_user_research/`](02_user_research/), [`03_heuristic_evaluation/`](03_heuristic_evaluation/), [`04_accessibility_audit/`](04_accessibility_audit/), [`05_report/`](05_report/), [`screenshots/`](screenshots/) | [`Phase1_Usability_Audit.pdf`](05_report/Phase1_Usability_Audit.pdf) |
| **Phase 2:** IA Blueprint | [`IA_Mapping/`](IA_Mapping/) (card sort, sitemaps, user flows, wireframes, semantic HTML plan), [`experiment_design/`](experiment_design/) (Lab 04) | [`Phase2_IA_Blueprint.pdf`](IA_Mapping/06_report/Phase2_IA_Blueprint.pdf) |
| **Phase 3:** Prototype and Verification | [`phase3_prototype/`](phase3_prototype/), [`phase3_testing/`](phase3_testing/), [`phase3_report/`](phase3_report/) | [`Phase3_Verification_Report.pdf`](phase3_report/Phase3_Verification_Report.pdf) |
| **Final Showcase** | [`final_showcase/`](final_showcase/) | Deck PDF with notes, pitch video, pitch script |

### Deck accessibility check

* All slide text is 36 px or larger on a 1920 × 1080 canvas, which is 18 pt or larger.
* Every text color passes WCAG 2.1 AA (4.5:1 or higher) against its background.
* Every screenshot has descriptive alt text, and charts are built from real text and shapes instead of images, so a screen reader reads the numbers.
* Each slide’s reading order puts the eyebrow and title first, then the body, matching the visual order.

---

> **Phase 3 live prototype:** https://kaden-13.github.io/Contextual-Research/phase3_prototype/
> **Design system:** https://kaden-13.github.io/Contextual-Research/phase3_prototype/styleguide.html
> **Phase 3 Verification Report:** [`phase3_report/Phase3_Verification_Report.pdf`](phase3_report/Phase3_Verification_Report.pdf) ([Markdown version](phase3_report/Phase3_Verification_Report.md))

## Phase 3: High Fidelity Prototype and Verification

| Folder | Contents |
| --- | --- |
| `phase3_prototype/` | Responsive high fidelity prototype source (HTML5, CSS3, JavaScript), see its `README.md` |
| `phase3_prototype/design_system/` | Typography scale, color palette, spacing grid, component states, contrast checker |
| `phase3_prototype/audit/` | W3C validation, axe, Lighthouse, target size, keyboard, and label audit results |
| `phase3_testing/` | Summative test plan, raw session data (3 participants, eWeber vs prototype), SUS scoring and analysis |
| `phase3_report/` | Final Verification Report (PDF and Markdown) and figures |

**Headline results:** SUS rose from 58.3 on eWeber to 97.5 on the prototype (+39.2, all 3 participants improved), tasks took 41% less time with 80% fewer errors, and the prototype has 0 W3C errors, 0 axe violations, and Lighthouse Accessibility 100.

---

# Phase 1: Usability Audit

**Author:** Kaden Donaldson
**Course:** Human Computer Interaction
**Target system:** Weber State University class search and registration (eWeber portal, Register for Classes app)

This repository is the documentation trail for a Phase 1 usability audit. It holds the research protocol, raw field notes, heuristic evaluation, accessibility audit, and the final report, so anyone picking this project up later can see the evidence behind each finding and recommendation.

## Repository Structure

| Folder | Contents |
| --- | --- |
| `01_problem_statement/` | Problem statement, target users, core tasks, and consequences |
| `02_user_research/` | Interview and observation protocol |
| `02_user_research/raw_notes/` | One notes file per participant (P1 and P2), unedited |
| `02_user_research/synthesis/` | Affinity mapping and thematic pain points |
| `03_heuristic_evaluation/` | Nielsen's 10 heuristics evaluation log with severity ratings |
| `04_accessibility_audit/` | WCAG 2.1 AA checklist, manual test results, findings |
| `04_accessibility_audit/scan_exports/` | WAVE scan screenshots |
| `screenshots/raw/` | Unedited screenshots captured during evaluation |
| `screenshots/annotated/` | Screenshots marked up for the report |
| `05_report/` | Report draft, and final `Phase1_Usability_Audit.pdf` |
| `experiment_design/` | Lab 04 controlled user study plan: report (`README.md` and `Lab04_Experiment_Plan.pdf`), research protocol, variable mapping tables, counterbalancing matrix, `data_dictionary.csv`, and data collection sheet |

## Method Summary

1. **Problem framing:** Defined the platform, users, core tasks, and consequences of failure.
2. **Contextual inquiry:** Observed 2 Weber State students, one new to registration and one experienced, completing 3 realistic registration tasks while thinking aloud, followed by a short semi structured interview.
3. **Synthesis:** Grouped quotes, errors, and breakdown points into themes using affinity mapping.
4. **Heuristic evaluation:** Walked through each step of the registration flow against Nielsen's 10 Usability Heuristics and rated each issue from 0 (no issue) to 4 (usability catastrophe).
5. **Accessibility audit:** Ran WAVE scans on 5 pages of the flow, then manually tested color contrast (SC 1.4.3), keyboard access and focus visibility (SC 2.4.7), and semantic structure and ARIA support.
6. **Report:** Combined all findings into an executive level report with annotated screenshots and a post mortem reflection.

## Privacy

* Participants are identified only as P1 and P2.
* No names, student IDs, grades, or other personal information are stored here.
* Sessions were not recorded. Data consists of observer notes only.
* Screenshots are taken by the researcher, not during sessions, and are cropped or blurred to remove personal details before being committed.

## Status

| Step | Status |
| --- | --- |
| Problem statement | Complete |
| Research protocol | Complete |
| User sessions (P1 and P2) | Complete |
| Synthesis | Complete |
| Heuristic evaluation | Complete |
| Accessibility audit | Complete |
| Final report | Complete (`05_report/Phase1_Usability_Audit.pdf`) |
| Lab 04 experiment plan | Complete (`experiment_design/README.md`) |

---

## Post-Mortem Reflection (Final Showcase)

### 1. Which HCI research method surprised me the most in how it reshaped my final interface, and why?

The card sort. Going in, I thought it would mostly confirm the menu I already had in my head. I figured students think about registration the way the system is built: a search tool, a schedule, a degree audit, and a billing page. The big pieces held up, since all three students put prerequisites with degree progress and all three made a finances group. The details are what changed my design.

The biggest surprise was class days and times. The freshman put them under search, but both seniors put them under schedule. I had been treating time as a search filter. Experienced students treat it as a planning question: which section fits my week. That one split is why my final interface puts days and times as the boldest fact on every section card and keeps a week view right next to the results instead of on a separate page. It also explains why the Phase 1 novice couldn’t find class times at all. In Phase 3, all three participants picked the right section on their first try, and T1 had zero errors.

The labels surprised me too. Nobody said “billing,” so my nav item became Finances. And because the freshman made seven groups and a senior made four, I went with five flat nav items and no sub menus so it would work for both. Twenty index cards ended up deciding more of my final layout than any heuristic did.

### 2. What was the hardest trade-off I had to make when distilling 15 weeks of work into a 60 second pitch and a 12 slide deck?

The hardest part was cutting the accessibility story down to a single number. The part of Phase 3 I learned the most from was that six of my eight accessibility fixes only showed up in dynamic states, like the drop dialog letting focus escape into the browser toolbar, and a badge that failed the W3C validator only after JavaScript ran. That is a real story, but it takes two minutes to explain, and the pitch has twenty seconds for proof. So the pitch just says “zero violations,” and the deck gives it one table row. The full version lives in the speaker notes and the Phase 3 report.

I also had to choose between the headline and the caveats. Three participants is the minimum, and I designed the prototype myself, so the SUS jump of 39 points shows direction and size, not a precise score. In a 60 second pitch there’s no room for that, so I kept the honest limits in the speaker notes and the README instead of leaving them out entirely.

The 18 point minimum on slides forced the same kind of choice on every slide. I couldn’t fit the similarity matrix, the full heuristic log, or the Lab 04 experiment plan in a readable size, so each slide got one idea, and the notes carry the reasoning. It made me realize that cutting is a design decision too. The question I kept asking was what a busy stakeholder needs to believe, and what they can look up later.
