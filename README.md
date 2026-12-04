# Weber State Registration Usability Project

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
