# Design System: Weber State Registration (Phase 3)

The visual language for the Phase 3 prototype. Everything here is defined once as a CSS custom property in [`../assets/css/tokens.css`](../assets/css/tokens.css), and the [living style guide](../styleguide.html) is generated from those tokens with `build_styleguide.py`, so the documentation can't drift from the code.

## Design principles

1. **Plain facts first.** The Phase 1 interviews showed students could not find class times. Days, times, seats, and prerequisite status are the boldest text on every result.
2. **Status in words, color second.** Pending, Registered, Full, and Waitlist always appear as words in a pill. Color only reinforces them.
3. **Every action answers back.** Each button has a loading state, and each async action ends in a visible message that is also announced to screen readers.
4. **Big, forgiving targets.** Every interactive target is at least 44 by 44 px (`--target-min`).

## Color palette

Purple is the primary brand and action color (Weber purple). Teal is the secondary color, used for information and for the focus ring, because a focus ring in the brand color would disappear against purple buttons.

| Role | Token | Hex | Use |
|---|---|---|---|
| Primary | `--purple-700` | #492365 | Primary buttons, links, current nav item |
| Primary dark | `--purple-800` | #3A1D5F | Header bar |
| Primary darkest | `--purple-900` | #2A1446 | Pressed buttons, link hover |
| Primary hover | `--purple-600` | #5C2F80 | Primary button hover |
| Primary tints | `--purple-200`, `--purple-100`, `--purple-050` | #D9CCE8, #EFE9F6, #F8F5FB | Selected chips, nav hover, pending week blocks |
| Secondary | `--teal-800` | #0B4F5C | Focus ring on light backgrounds |
| Secondary | `--teal-700`, `--teal-100` | #0E6475, #E2F1F3 | Info notices |
| Neutral text | `--gray-900`, `--gray-700`, `--gray-600` | #1C1A22, #46424F, #5E5A68 | Body, secondary, and hint text |
| Neutral UI | `--gray-500` | #77737F | Form control borders (3:1 or better) |
| Neutral surfaces | `--gray-300`, `--gray-200`, `--gray-100`, `--white` | #CFCCD6, #E4E2E9, #F3F2F6, #FFFFFF | Dividers, disabled fill, page, cards |
| Success | `--success-700`, `--success-100` | #1B6B3A, #E6F4EB | Registered, Open, valid fields, success notices |
| Error | `--error-700`, `--error-100` | #B3261E, #FCEBEA | Field errors, Full, Drop, error notices |
| Warning | `--warning-700`, `--warning-500`, `--warning-100` | #7A4A00, #A87200, #FFF3D6 | Pending, drop rule, holds |
| Focus on dark | `--focus-on-dark` | #FFD666 | Focus ring inside the purple header |

### Contrast verification

`contrast_check.py` reads the tokens and checks every foreground and background pair the prototype uses: 43 pairs, all passing. Text needs 4.5:1 (SC 1.4.3). Control borders, focus rings, and other UI parts need 3:1 (SC 1.4.11). The lowest text pair is disabled button label at 5.21:1. Full results are in [`contrast_results.csv`](contrast_results.csv).

The checker caught one failure while building: the warning notice border (`--warning-500`, first #C98A00) was only 2.95:1 on white. I darkened it to #A87200 (4.14:1).

| Where it is used | Pair | Ratio | Needs | Result |
|---|---|---|---|---|
| Body text on page | `#1c1a22` on `#f3f2f6` | 15.44:1 | 4.5:1 | Pass |
| Body text on card | `#1c1a22` on `#ffffff` | 17.21:1 | 4.5:1 | Pass |
| Secondary text on card | `#46424f` on `#ffffff` | 9.76:1 | 4.5:1 | Pass |
| Hint text on card | `#5e5a68` on `#ffffff` | 6.69:1 | 4.5:1 | Pass |
| Hint text on page | `#5e5a68` on `#f3f2f6` | 6.00:1 | 4.5:1 | Pass |
| Link on card | `#492365` on `#ffffff` | 12.27:1 | 4.5:1 | Pass |
| Link on page | `#492365` on `#f3f2f6` | 11.01:1 | 4.5:1 | Pass |
| Primary button label | `#ffffff` on `#492365` | 12.27:1 | 4.5:1 | Pass |
| Primary button hover | `#ffffff` on `#5c2f80` | 9.66:1 | 4.5:1 | Pass |
| Primary button pressed | `#ffffff` on `#2a1446` | 16.32:1 | 4.5:1 | Pass |
| Secondary button label | `#492365` on `#ffffff` | 12.27:1 | 4.5:1 | Pass |
| Secondary button hover | `#2a1446` on `#efe9f6` | 13.72:1 | 4.5:1 | Pass |
| Danger button label | `#ffffff` on `#b3261e` | 6.54:1 | 4.5:1 | Pass |
| Danger button hover | `#ffffff` on `#8f1d17` | 8.91:1 | 4.5:1 | Pass |
| Danger outline label | `#b3261e` on `#ffffff` | 6.54:1 | 4.5:1 | Pass |
| Disabled button label | `#5e5a68` on `#e4e2e9` | 5.21:1 | 4.5:1 | Pass |
| Header text | `#ffffff` on `#3a1d5f` | 13.81:1 | 4.5:1 | Pass |
| Header term label | `#efe9f6` on `#3a1d5f` | 11.61:1 | 4.5:1 | Pass |
| Term select on header | `#ffffff` on `#2a1446` | 16.32:1 | 4.5:1 | Pass |
| Prototype banner | `#7a4a00` on `#fff3d6` | 6.78:1 | 4.5:1 | Pass |
| Nav current item | `#492365` on `#ffffff` | 12.27:1 | 4.5:1 | Pass |
| Nav hover | `#3a1d5f` on `#f8f5fb` | 12.79:1 | 4.5:1 | Pass |
| Selected chip | `#3a1d5f` on `#efe9f6` | 11.61:1 | 4.5:1 | Pass |
| Error text on card | `#b3261e` on `#ffffff` | 6.54:1 | 4.5:1 | Pass |
| Error text on error tint | `#b3261e` on `#fcebea` | 5.67:1 | 4.5:1 | Pass |
| Success text on success tint | `#1b6b3a` on `#e6f4eb` | 5.76:1 | 4.5:1 | Pass |
| Warning text on warning tint | `#7a4a00` on `#fff3d6` | 6.78:1 | 4.5:1 | Pass |
| Info text on info tint | `#0e6475` on `#e2f1f3` | 5.84:1 | 4.5:1 | Pass |
| Body text on warning notice | `#1c1a22` on `#fff3d6` | 15.61:1 | 4.5:1 | Pass |
| Body text on info notice | `#1c1a22` on `#e2f1f3` | 14.84:1 | 4.5:1 | Pass |
| Toast text | `#ffffff` on `#1c1a22` | 17.21:1 | 4.5:1 | Pass |
| Registered week block | `#ffffff` on `#492365` | 12.27:1 | 4.5:1 | Pass |
| Badge | `#ffffff` on `#492365` | 12.27:1 | 4.5:1 | Pass |
| Control border on card | `#77737f` on `#ffffff` | 4.62:1 | 3.0:1 | Pass |
| Control border on page | `#77737f` on `#f3f2f6` | 4.15:1 | 3.0:1 | Pass |
| Focus ring on card | `#0b4f5c` on `#ffffff` | 9.18:1 | 3.0:1 | Pass |
| Focus ring on page | `#0b4f5c` on `#f3f2f6` | 8.24:1 | 3.0:1 | Pass |
| Focus ring on header | `#ffd666` on `#3a1d5f` | 9.90:1 | 3.0:1 | Pass |
| Primary button edge on card | `#492365` on `#ffffff` | 12.27:1 | 3.0:1 | Pass |
| Error field border | `#b3261e` on `#fcebea` | 5.67:1 | 3.0:1 | Pass |
| Valid field border | `#1b6b3a` on `#ffffff` | 6.54:1 | 3.0:1 | Pass |
| Warning notice edge | `#a87200` on `#ffffff` | 4.14:1 | 3.0:1 | Pass |
| Nav current underline | `#492365` on `#ffffff` | 12.27:1 | 3.0:1 | Pass |

## Typography

| Token | Size | Font and weight | Line height | Use |
|---|---|---|---|---|
| `--fs-2xl` | 31 px (1.953rem) | Bricolage Grotesque 700 | 1.2 | Page title (h1) |
| `--fs-xl` | 25 px (1.5625rem) | Bricolage Grotesque 700 | 1.2 | Section heading (h2), dialog title |
| `--fs-lg` | 20 px (1.25rem) | Bricolage Grotesque 600 | 1.2 | Course heading (h3), brand |
| `--fs-md` | 18 px (1.125rem) | Atkinson Hyperlegible 400 | 1.55 | Lede paragraphs, section card titles |
| `--fs-base` | 16 px (1rem) | Atkinson Hyperlegible 400 and 700 | 1.55 | Body, labels, inputs, buttons |
| `--fs-sm` | 14 px (0.875rem) | Atkinson Hyperlegible 400 and 700 | 1.55 | Hints, captions, pills, table headers |

The scale is a 1.25 ratio (major third) from a 16 px base. **Atkinson Hyperlegible** was designed by the Braille Institute for low vision readers. It keeps similar characters apart (0 and O, 1 and l and I), which matters on a page full of course numbers, section numbers, and CRNs. **Bricolage Grotesque** gives headings a distinct, friendly voice. Both fonts are self hosted so the page doesn't depend on another server. All sizes are in rem so they scale with browser zoom and text size settings (SC 1.4.4).

## Spacing grid

A 4 px base unit on an 8 px grid. Component padding, gaps, and margins only use these steps.

| Token | Value | Typical use |
|---|---|---|
| `--sp-1` | 4 px | Label to field gap, pill padding |
| `--sp-2` | 8 px | Chip gaps, small button padding |
| `--sp-3` | 12 px | Paragraph spacing, table cell padding |
| `--sp-4` | 16 px | Card padding (mobile), page gutters |
| `--sp-5` | 24 px | Card padding (desktop), panel spacing |
| `--sp-6` | 32 px | Space between course groups |
| `--sp-7` | 48 px | Bottom of page |
| `--sp-8` | 64 px | Reserved for large layouts |

Layout: content is capped at 76rem (about 1216 px). Find Classes uses a two column grid (results plus a 20rem My Schedule sidebar) that collapses to one column below 62rem. Below 48rem the global nav becomes a Menu button, tables become stacked cards, and the filter form becomes one column. Everything reflows down to 320 px wide without horizontal scrolling (SC 1.4.10).

## Shape, elevation, motion

| Token | Value | Use |
|---|---|---|
| `--radius-sm` / `--radius` / `--radius-lg` | 4 / 8 / 12 px | Inputs / buttons and notices / cards and dialog |
| `--shadow-1` | Subtle two layer shadow | Cards and panels |
| `--shadow-2` | 0 8px 24px | Dialog and toast |
| `--dur` | 150 ms | Hover and press transitions (0 ms when the user prefers reduced motion) |
| `--target-min` | 44 px | Minimum height and width of every interactive target |

## Component states

Every component defines the same set of states. The [style guide page](../styleguide.html) shows them side by side.

| Component | Default | Hover | Focus (`:focus-visible`) | Active / pressed | Disabled | Other |
|---|---|---|---|---|---|---|
| Primary button | Purple fill, white text | Lighter purple | 3 px teal ring, 2 px offset | Darkest purple, moves down 1 px, inset shadow | Gray fill and text, `aria-disabled` with a reason | Loading spinner, "Added" success |
| Secondary / ghost / danger buttons | Outline or text style | Tinted fill | Same ring | Darker tint, moves down 1 px | Same as primary | Loading spinner on Drop |
| Text input | 2 px gray border | Purple border | Teal ring | (n/a) | Gray fill | Error: red border, tint, message with icon. Valid: green border and "Looks good" |
| Select | Same as input | Purple border | Teal ring | (n/a) | Gray fill | On dark header: yellow focus ring |
| Filter chip (checkbox) | Gray outline pill | Purple border, tint | Ring around the whole chip | Darker tint | Gray | Selected: purple tint and a check mark |
| Checkbox | Empty box | Purple box border | Ring around the row | (n/a) | (n/a) | Checked: purple box with check. Error: red box |
| Nav link | Plain text | Tint and light underline | Inset ring | Darker tint | (n/a) | Current page: purple text and 4 px underline, `aria-current="page"` |
| Section card | White card | Light purple border | (n/a, its buttons take focus) | (n/a) | (n/a) | Pending: amber border. Registered: green border |

### Why disabled buttons use `aria-disabled`

A real `disabled` button can't be focused, so keyboard and screen reader users never find out why it doesn't work. Buttons the user can fix (Register with nothing pending, Add with a missing prerequisite) use `aria-disabled="true"` plus `aria-describedby` pointing at the reason. They stay in the tab order, and pressing them announces the reason. Only Search for a term that hasn't opened yet uses real `disabled`, with a notice above the form explaining it.
