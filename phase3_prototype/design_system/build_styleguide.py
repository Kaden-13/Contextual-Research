"""Builds ../styleguide.html (the living design system page) from tokens.css
and contrast_results.csv. Run after changing tokens: python3 build_styleguide.py"""
import csv, re, pathlib, html
here = pathlib.Path(__file__).parent
root = here.parent
css = (root / "assets/css/tokens.css").read_text()
tok = dict(re.findall(r"--([\w-]+):\s*(#[0-9a-fA-F]{6})", css))
rows = list(csv.DictReader(open(here / "contrast_results.csv")))

groups = [
  ("Primary (purple)", ["purple-900","purple-800","purple-700","purple-600","purple-200","purple-100","purple-050"]),
  ("Secondary (teal)", ["teal-800","teal-700","teal-100"]),
  ("Neutral", ["gray-900","gray-700","gray-600","gray-500","gray-300","gray-200","gray-100","white"]),
  ("Semantic", ["success-700","success-100","error-700","error-100","warning-700","warning-500","warning-100"]),
]
def swatch(n):
    v = tok[n]
    return f'<li class="sg-swatch"><span class="sg-swatch__chip" style="background:{v}"></span><code>--{n}</code><span>{v.upper()}</span></li>'
colors = "".join(f'<h3>{g}</h3><ul class="sg-swatches">{"".join(swatch(n) for n in ns)}</ul>' for g, ns in groups)

def sample(r):
    if r["Type"] == "ui":
        return f'<span class="sg-pair sg-pair--ui" style="background:{r["Background"]}" aria-hidden="true"><span style="border:3px solid {r["Foreground"]}"></span></span><span class="visually-hidden">Border sample</span>'
    return f'<span class="sg-pair" style="color:{r["Foreground"]};background:{r["Background"]}">Aa</span>'
table = "".join(
  f'<tr><th scope="row">{html.escape(r["Use"])}</th><td>{sample(r)}</td>'
  f'<td>{r["Ratio"]}:1</td><td>{r["Required"]}:1 ({"text" if r["Type"]=="text" else "UI part"})</td><td>{r["Result"]}</td></tr>' for r in rows)

type_rows = [("--fs-2xl","31px","Bricolage Grotesque 700","Page title (h1)"),("--fs-xl","25px","Bricolage Grotesque 700","Section heading (h2)"),
  ("--fs-lg","20px","Bricolage Grotesque 600","Course heading (h3)"),("--fs-md","18px","Atkinson Hyperlegible 400","Lede, section card title"),
  ("--fs-base","16px","Atkinson Hyperlegible 400 / 700","Body, labels, controls, buttons"),("--fs-sm","14px","Atkinson Hyperlegible 400 / 700","Hints, captions, pills")]
types = "".join(f'<tr><th scope="row"><code>{a}</code></th><td>{b}</td><td>{c}</td><td><span style="font-size:var({a});font-family:{"var(--font-head)" if "Bricolage" in c else "var(--font-body)"};font-weight:700">{d}</span></td></tr>' for a,b,c,d in type_rows)
spaces = "".join(f'<li><code>--sp-{i}</code> <span class="sg-space" style="width:var(--sp-{i})"></span> {px}px</li>' for i,px in [(1,4),(2,8),(3,12),(4,16),(5,24),(6,32),(7,48),(8,64)])

def btn_row(cls, label):
    states = [("Default",""),("Hover"," is-hover"),("Focus"," is-focus"),("Active"," is-active")]
    cells = "".join(f'<td><button type="button" class="btn {cls}{s}">{label}</button></td>' for _, s in states)
    cells += f'<td><button type="button" class="btn {cls}" aria-disabled="true">{label}</button></td>'
    cells += f'<td><button type="button" class="btn {cls} is-loading" aria-disabled="true"><span class="btn__spinner" aria-hidden="true"></span><span class="btn__label">Working</span></button></td>'
    return f'<tr><th scope="row"><code>.{cls}</code></th>{cells}</tr>'
buttons = "".join(btn_row(c, l) for c, l in [("btn--primary","Search"),("btn--secondary","Add another class"),("btn--ghost","Clear filters"),("btn--danger","Drop class"),("btn--danger-outline","Drop")])

page = f'''<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Design system | Weber State Registration prototype</title>
  <meta name="description" content="Design tokens, type scale, spacing grid, and component states for the Phase 3 registration prototype.">
  <link rel="icon" href="assets/favicon.svg" type="image/svg+xml">
  <link rel="stylesheet" href="assets/css/tokens.css">
  <link rel="stylesheet" href="assets/css/styles.css">
  <style>
    .sg-swatches {{ list-style:none; padding:0; display:grid; grid-template-columns:repeat(auto-fill,minmax(11rem,1fr)); gap:var(--sp-3); margin:0 0 var(--sp-5); }}
    .sg-swatch {{ display:grid; gap:2px; font-size:var(--fs-sm); }}
    .sg-swatch__chip {{ height:3.5rem; border-radius:var(--radius); border:1px solid var(--gray-300); }}
    .sg-table {{ width:100%; border-collapse:collapse; margin-bottom:var(--sp-5); }}
    .sg-table th, .sg-table td {{ text-align:left; padding:var(--sp-2) var(--sp-3); border-bottom:1px solid var(--border); vertical-align:middle; }}
    .sg-table thead th {{ background:var(--gray-100); font-size:var(--fs-sm); }}
    .sg-pair {{ display:inline-block; padding:2px var(--sp-3); border:1px solid var(--gray-300); border-radius:var(--radius-sm); font-weight:700; }}
    .sg-pair--ui span {{ display:block; width:1.75rem; height:1.1rem; border-radius:3px; }}
    .sg-space {{ display:inline-block; height:1rem; background:var(--purple-700); vertical-align:middle; margin:0 var(--sp-2); }}
    .sg-spaces {{ list-style:none; padding:0; }}
    .sg-scroll {{ overflow-x:auto; }}
    .sg-row {{ display:flex; flex-wrap:wrap; gap:var(--sp-3); align-items:center; margin-bottom:var(--sp-4); }}
    .sg-states td {{ padding:var(--sp-3); }}
  </style>
</head>
<body>
  <a class="skip-link" href="#main">Skip to main content</a>
  <header class="site-header">
    <div class="site-header__bar">
      <a class="brand" href="index.html"><span class="brand__mark" aria-hidden="true">W</span><span class="brand__name">Weber State Registration</span></a>
      <nav class="utility-nav" aria-label="Design system pages"><ul><li><a href="index.html">Open the prototype</a></li></ul></nav>
    </div>
  </header>
  <main id="main" tabindex="-1">
    <h1>Design system</h1>
    <p class="lede">The visual language for the Phase 3 registration prototype. Tokens live in <code>assets/css/tokens.css</code>. This page is built from those tokens, so it always matches the prototype.</p>

    <section class="panel" aria-labelledby="sg-color">
      <h2 id="sg-color">Color palette</h2>
      <p>Purple is the primary brand and action color. Teal is the secondary color, used for information and the focus ring. Semantic colors always come with words or an icon, never color alone.</p>
      {colors}
      <h3 id="sg-contrast">Contrast check (WCAG 2.1 SC 1.4.3 and 1.4.11)</h3>
      <div class="sg-scroll"><table class="sg-table">
        <caption class="visually-hidden">Contrast ratio of every color pair used in the prototype</caption>
        <thead><tr><th scope="col">Where it is used</th><th scope="col">Sample</th><th scope="col">Ratio</th><th scope="col">Needs</th><th scope="col">Result</th></tr></thead>
        <tbody>{table}</tbody></table></div>
    </section>

    <section class="panel" aria-labelledby="sg-type">
      <h2 id="sg-type">Typography</h2>
      <p>Atkinson Hyperlegible for body text (designed by the Braille Institute for low vision readers, with clearly different shapes for 0/O and 1/l/I). Bricolage Grotesque for headings. The scale uses a 1.25 ratio from a 16px base. Body line height is 1.55; headings use 1.2.</p>
      <div class="sg-scroll"><table class="sg-table">
        <caption class="visually-hidden">Type scale</caption>
        <thead><tr><th scope="col">Token</th><th scope="col">Size</th><th scope="col">Font and weight</th><th scope="col">Use</th></tr></thead>
        <tbody>{types}</tbody></table></div>
    </section>

    <section class="panel" aria-labelledby="sg-space">
      <h2 id="sg-space">Spacing grid</h2>
      <p>A 4px base unit on an 8px grid. Layouts snap to these steps. Every interactive target is at least <code>--target-min</code> (44px) tall and wide.</p>
      <ul class="sg-spaces">{spaces}</ul>
    </section>

    <section class="panel" aria-labelledby="sg-buttons">
      <h2 id="sg-buttons">Buttons: every state</h2>
      <p>Hover, focus, and active are forced with helper classes here so they can be compared side by side. Disabled uses <code>aria-disabled</code> so the button stays focusable and can explain why.</p>
      <div class="sg-scroll"><table class="sg-table sg-states">
        <caption class="visually-hidden">Button variants by state</caption>
        <thead><tr><th scope="col">Variant</th><th scope="col">Default</th><th scope="col">Hover</th><th scope="col">Focus</th><th scope="col">Active</th><th scope="col">Disabled</th><th scope="col">Loading</th></tr></thead>
        <tbody>{buttons}</tbody></table></div>
      <div class="sg-row"><button type="button" class="btn btn--primary is-success"><span class="btn__label">Added</span></button> <span>Inline success: the Add button confirms for 1.2 seconds, then becomes Remove.</span></div>
    </section>

    <section class="panel" aria-labelledby="sg-forms">
      <h2 id="sg-forms">Form controls and validation</h2>
      <div class="search-form__row">
        <div class="field"><label class="field__label" for="sg-a">Default</label><input id="sg-a" class="control" type="text" value="4110"></div>
        <div class="field"><label class="field__label" for="sg-b">Hover</label><input id="sg-b" class="control is-hover" type="text" value="4110"></div>
        <div class="field"><label class="field__label" for="sg-c">Focus</label><input id="sg-c" class="control is-focus" type="text" value="4110"></div>
        <div class="field"><label class="field__label" for="sg-d">Valid</label><div class="control-wrap"><input id="sg-d" class="control is-valid" type="text" value="4110" aria-describedby="sg-d-ok"><span class="control-wrap__ok" id="sg-d-ok">Looks good</span></div></div>
        <div class="field"><label class="field__label" for="sg-e">Error</label><input id="sg-e" class="control" type="text" value="41" aria-invalid="true" aria-describedby="sg-e-err"><p class="field-error" id="sg-e-err">Course number must be 4 digits, like 4110.</p></div>
        <div class="field"><label class="field__label" for="sg-f">Disabled</label><input id="sg-f" class="control" type="text" value="4110" disabled></div>
      </div>
      <h3>Filter chips</h3>
      <div class="chip-group__options">
        <label class="chip" for="sg-c1"><input type="checkbox" id="sg-c1"> <span>Default</span></label>
        <label class="chip is-hover" for="sg-c2"><input type="checkbox" id="sg-c2"> <span>Hover</span></label>
        <label class="chip" for="sg-c3"><input type="checkbox" id="sg-c3" checked> <span>Selected</span></label>
        <label class="chip is-focus" for="sg-c4"><input type="checkbox" id="sg-c4" checked> <span>Focus</span></label>
        <label class="chip" for="sg-c5"><input type="checkbox" id="sg-c5" disabled> <span>Disabled</span></label>
      </div>
      <h3>Checkbox</h3>
      <label class="check" for="sg-k1"><input type="checkbox" id="sg-k1"><span>Unchecked</span></label>
      <label class="check" for="sg-k2"><input type="checkbox" id="sg-k2" checked><span>Checked</span></label>
      <label class="check" for="sg-k3"><input type="checkbox" id="sg-k3" aria-invalid="true"><span>Error</span></label>
    </section>

    <section class="panel" aria-labelledby="sg-feedback">
      <h2 id="sg-feedback">Status and feedback</h2>
      <div class="sg-row">
        <span class="pill pill--open">Open</span><span class="pill pill--full">Full</span><span class="pill pill--pending">Pending</span>
        <span class="pill pill--registered">Registered</span><span class="pill pill--waitlist">On waitlist</span><span class="pill pill--conflict">Time conflict with COMM 1020</span>
      </div>
      <div class="notice notice--info"><p>Info notice: refund dates and neutral guidance.</p></div>
      <div class="notice notice--success"><p>Success notice: Done. You are registered for 1 class.</p></div>
      <div class="notice notice--warning"><p>Warning notice: the drop rule before you register.</p></div>
      <div class="notice notice--error"><p>Error notice: something needs to be fixed.</p></div>
      <div class="inline-msg inline-msg--error">Inline card error: CS 3100 section 002 overlaps CS 4110 section 003.</div>
      <p class="submit-status">Async status: Registering for 1 class.</p>
      <div class="skeleton" aria-hidden="true"></div>
    </section>
  </main>
  <footer class="site-footer"><div class="site-footer__inner"><p class="site-footer__fine">HCI Phase 3 design system by Kaden Donaldson.</p></div></footer>
</body>
</html>
'''
(root / "styleguide.html").write_text(page)
print("wrote styleguide.html")
