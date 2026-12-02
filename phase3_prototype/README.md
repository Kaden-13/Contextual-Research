# Phase 3 Prototype: Weber State Registration (High Fidelity)

**Live prototype:** https://kaden-13.github.io/Contextual-Research/phase3_prototype/
**Design system page:** https://kaden-13.github.io/Contextual-Research/phase3_prototype/styleguide.html

A responsive, high fidelity prototype of the redesigned class registration flow, built in semantic HTML5, CSS3, and vanilla JavaScript with no build step. It implements the information architecture from my Phase 2 IA Blueprint (global nav with Registration Home, Find Classes, My Schedule, My Degree, and Finances) and both Phase 2 user flows end to end.

Run it locally: open `index.html` in a browser, or run `python3 -m http.server` in this folder and go to `http://localhost:8000`.

## What the prototype covers

| Phase 2 flow | Screens (wireframe ID) | Where to try it |
|---|---|---|
| **Flow A: Find a section that fits my schedule** | W1 Registration Home > W2 Find Classes (day, time of day, and open seat filters) > W3 section details inline > Add as Pending | Find Classes, Subject: Computer Science, Course number 4110, uncheck Mon, Wed, Fri |
| **Flow B: Check eligibility, then register** | Prerequisite status on every result > W6 My Degree (missing prerequisite highlighted) > W4 My Schedule review > W5 Registration results | Search all CS classes and look at CS 4230, then register from My Schedule |
| **Lab 05 T2: Drop a class** | W4 My Schedule > Drop confirmation dialog | My Schedule > Drop on ENGL 1010 |

The sample data is built around the Lab 05 task cards, so the same protocol works on this prototype:

* **T1:** CS 4110 has five sections. Only **section 003** meets Tuesday and Thursday and has open seats. Section 002 is Tuesday and Thursday but full, so a participant who doesn't read seat status ends up at the waitlist instead.
* **T2:** ENGL 1010 section 004 starts out registered for Spring 2027.

## Interactive states

Every interactive component has default, hover, focus (`:focus-visible` ring), active, and disabled states. The full gallery is on the [design system page](styleguide.html).

| State | How to see it |
|---|---|
| Inline field validation | Type `41` in Course number and leave the field, or search with no subject |
| Inline success | Type `4110`: the field shows "Looks good". Add a section: the button confirms "Added" |
| Loading spinner and skeletons | Search (skeleton cards appear after 100 ms) |
| Disabled with a reason | CS 4230 Add button (missing prerequisite); Register button with nothing pending; switch the term to Summer 2027 |
| Time conflict with a fix | Add CS 4110 003, then Add CS 3100 002 |
| Confirmation error | On My Schedule, select Register without checking the box |
| Async submit with "still working" | Prototype controls > Simulated network: Slow, then register |
| Partial failure and recovery | Prototype controls > "Someone takes the last seat", then register |
| Modal dialog | Drop on any registered class |
| Hold blocks registration | Prototype controls > "Student has an advising hold" |

## Moderator controls (for usability testing)

Open **Prototype controls** in the footer.

* **Participant code:** labels the session log.
* **Download session log (CSV):** every page view, search, add, register, drop, validation error, and click on something that isn't interactive, with a timestamp and seconds since reset. This backs up the hand timing in the logging sheet and helps count errors.
* **Reset for next participant:** puts the sample data, schedule, and log back to the start. You can also load `index.html?reset`.

Progress is saved in the browser, so reloading mid task does not lose anything.

## Folder map

| Path | Contents |
|---|---|
| `index.html` | The prototype (single page app, one `<section>` per screen) |
| `styleguide.html` | Living design system page, built from the tokens |
| `assets/css/tokens.css` | Design tokens: color, type, spacing, shape, motion |
| `assets/css/styles.css` | Components and their states, responsive rules |
| `assets/js/data.js` | Sample courses, sections, schedule, and degree data |
| `assets/js/app.js` | Router, rendering, validation, simulated server, session log |
| `assets/fonts/` | Atkinson Hyperlegible and Bricolage Grotesque (self hosted) |
| `design_system/` | Design system documentation, contrast checker, style guide builder |
| `audit/` | W3C validation, axe, Lighthouse, target size, keyboard, and label results, plus screenshots of every state |
