"""Automated and scripted manual checks for the Phase 3 prototype.

What it does, for every screen and state in STATES:
  1. Saves the rendered DOM so it can be run through the W3C Nu checker
  2. Runs axe-core (WCAG 2.0/2.1 A and AA rules)
  3. Measures every visible interactive target (SC 2.5.5, 44 x 44 px)
  4. Checks that every form control has a <label for> association
Then it completes T1 and T2 with the keyboard only (Tab, Shift+Tab, Enter,
Space, Arrow keys, and typing digits) and logs the focus order and whether
a visible focus ring was drawn at each stop (SC 2.1.1, 2.4.3, 2.4.7).

Setup:  pip install playwright && playwright install chromium
        npm i axe-core   (set AXE_PATH if it is somewhere else)
Run:    python3 -m http.server 8765   (inside phase3_prototype/)
        python3 audit/run_audit.py
"""
import asyncio, csv, json, os, pathlib
from playwright.async_api import async_playwright

BASE = os.environ.get("PROTO_URL", "http://localhost:8765/")
AXE = pathlib.Path(os.environ.get("AXE_PATH", "node_modules/axe-core/axe.min.js"))
OUT = pathlib.Path(__file__).parent
for d in ["axe", "dom_snapshots", "keyboard", "screens"]:
    (OUT / d).mkdir(exist_ok=True)

INTERACTIVE = "a[href], button, input, select, textarea, summary, [tabindex]:not([tabindex='-1'])"


async def reset(page, width=1280):
    await page.set_viewport_size({"width": width, "height": 900})
    await page.goto(BASE + "index.html?reset#/home")
    await page.wait_for_timeout(300)


async def search_cs4110_tr(page):
    await page.goto(BASE + "index.html#/find"); await page.wait_for_timeout(200)
    await page.select_option("#subject", "CS")
    await page.fill("#course-number", "4110")
    for d in ["m", "w", "f"]:
        await page.click(f"label[for=f-days-{d}]")
    await page.click("#search-btn"); await page.wait_for_timeout(1300)


# ---------- each state: (name, width, setup coroutine) ----------
async def s_home(p): pass
async def s_home_hold(p):
    await p.evaluate("document.querySelector('#proto-controls').open = true")
    await p.click("label[for=ctl-hold]"); await p.wait_for_timeout(200)
async def s_find_empty(p):
    await p.goto(BASE + "index.html#/find"); await p.wait_for_timeout(200)
async def s_find_errors(p):
    await p.goto(BASE + "index.html#/find"); await p.wait_for_timeout(200)
    await p.fill("#course-number", "41")
    for d in ["m", "t", "w", "r", "f", "online"]:
        await p.click(f"label[for=f-days-{d}]" if d != "online" else "label[for=f-online-online]")
    await p.click("#search-btn"); await p.wait_for_timeout(300)
async def s_find_loading(p):
    await p.goto(BASE + "index.html#/find"); await p.wait_for_timeout(200)
    await p.select_option("#subject", "CS")
    await p.click("#search-btn"); await p.wait_for_timeout(350)
async def s_find_results(p): await search_cs4110_tr(p)
async def s_find_all_cs(p):
    await p.goto(BASE + "index.html#/find"); await p.wait_for_timeout(200)
    await p.select_option("#subject", "CS"); await p.click("#search-btn"); await p.wait_for_timeout(1300)
    await p.click("#sec-CS4110-003 .js-act"); await p.wait_for_timeout(2200)
    await p.click("#sec-CS3100-002 .js-act"); await p.wait_for_timeout(300)
    await p.click("#sec-CS4110-001 .js-details"); await p.wait_for_timeout(200)
async def s_find_summer(p):
    await p.select_option("#term-select", "2027SU"); await p.wait_for_timeout(200)
    await p.goto(BASE + "index.html#/find"); await p.wait_for_timeout(200)
async def s_schedule_pending(p):
    await search_cs4110_tr(p)
    await p.click("#sec-CS4110-003 .js-act"); await p.wait_for_timeout(2200)
    await p.goto(BASE + "index.html#/schedule"); await p.wait_for_timeout(200)
async def s_schedule_agree_error(p):
    await s_schedule_pending(p)
    await p.click("#register-btn"); await p.wait_for_timeout(300)
async def s_schedule_submitting(p):
    await s_schedule_pending(p)
    await p.click("label[for=agree]"); await p.click("#register-btn"); await p.wait_for_timeout(500)
async def s_results_success(p):
    await s_schedule_pending(p)
    await p.click("label[for=agree]"); await p.click("#register-btn"); await p.wait_for_timeout(2300)
async def s_results_race(p):
    await p.evaluate("document.querySelector('#proto-controls').open = true")
    await p.click("label[for=ctl-race]")
    await s_schedule_pending(p)
    await p.click("label[for=agree]"); await p.click("#register-btn"); await p.wait_for_timeout(2300)
async def s_drop_dialog(p):
    await p.goto(BASE + "index.html#/schedule"); await p.wait_for_timeout(200)
    await p.click("#row-ENGL1010-004 .js-sched"); await p.wait_for_timeout(300)
async def s_after_drop(p):
    await s_drop_dialog(p)
    await p.click("#drop-confirm"); await p.wait_for_timeout(1600)
async def s_degree(p):
    await p.goto(BASE + "index.html#/degree?highlight=CS%203100"); await p.wait_for_timeout(200)
async def s_finances(p):
    await p.goto(BASE + "index.html#/finances"); await p.wait_for_timeout(200)
async def s_help(p):
    await p.goto(BASE + "index.html#/help"); await p.wait_for_timeout(200)
async def s_styleguide(p):
    await p.goto(BASE + "styleguide.html"); await p.wait_for_timeout(300)
async def s_mobile_menu(p):
    await p.click("#menu-toggle"); await p.wait_for_timeout(200)

STATES = [
    ("01_home", 1280, s_home), ("02_home_hold", 1280, s_home_hold),
    ("03_find_empty", 1280, s_find_empty), ("04_find_validation_errors", 1280, s_find_errors),
    ("05_find_loading", 1280, s_find_loading), ("06_find_results_T1", 1280, s_find_results),
    ("07_find_conflict_and_prereq", 1280, s_find_all_cs), ("08_find_term_closed", 1280, s_find_summer),
    ("09_schedule_pending", 1280, s_schedule_pending), ("10_schedule_confirm_error", 1280, s_schedule_agree_error),
    ("11_schedule_submitting", 1280, s_schedule_submitting), ("12_results_success", 1280, s_results_success),
    ("13_results_seat_taken", 1280, s_results_race), ("14_drop_dialog_T2", 1280, s_drop_dialog),
    ("15_after_drop", 1280, s_after_drop), ("16_degree_prereq", 1280, s_degree),
    ("17_finances", 1280, s_finances), ("18_help", 1280, s_help), ("19_styleguide", 1280, s_styleguide),
    ("20_mobile_menu", 390, s_mobile_menu), ("21_mobile_results", 390, s_find_results),
    ("22_mobile_schedule", 390, s_schedule_pending), ("23_mobile_drop_dialog", 390, s_drop_dialog),
]

MEASURE_JS = """(sel) => {
  const out = [];
  const visible = (el) => { const r = el.getBoundingClientRect(); const cs = getComputedStyle(el);
    return r.width > 0 && r.height > 0 && cs.visibility !== 'hidden' && cs.display !== 'none' && !el.closest('[hidden]'); };
  const inDialogOrPage = (el) => { const d = document.querySelector('dialog[open]'); return d ? d.contains(el) : true; };
  document.querySelectorAll(sel).forEach((el) => {
    if (!visible(el) || !inDialogOrPage(el)) return;
    if (el.closest('.visually-hidden')) return;
    const r = el.getBoundingClientRect();
    const p = el.parentElement;
    const inline = el.tagName === 'A' && p && ['P','DD','LI','SPAN'].includes(p.tagName) && getComputedStyle(el).display === 'inline'
      && p.textContent.trim().length > el.textContent.trim().length + 2;
    const name = (el.getAttribute('aria-label') || el.innerText || el.value || el.id || '').trim().replace(/\\s+/g,' ').slice(0, 60);
    out.push({tag: el.tagName.toLowerCase(), id: el.id || '', name, w: Math.round(r.width*10)/10, h: Math.round(r.height*10)/10, inline});
  });
  return out;
}"""

LABEL_JS = """() => {
  const out = [];
  document.querySelectorAll('input, select, textarea').forEach((el) => {
    const lab = el.id ? document.querySelector(`label[for="${el.id}"]`) : null;
    out.push({id: el.id, type: el.type, explicit: !!lab, text: lab ? lab.innerText.trim().replace(/\\s+/g,' ').slice(0,60) : ''});
  });
  return out;
}"""


async def audit_states(browser):
    axe_src = AXE.read_text()
    summary, targets, labels = [], [], {}
    for name, width, setup in STATES:
        page = await browser.new_page()
        await reset(page, width)
        await setup(page)
        await page.screenshot(path=str(OUT / "screens" / f"{name}.png"), full_page=True)
        (OUT / "dom_snapshots" / f"{name}.html").write_text(await page.content())
        await page.add_script_tag(content=axe_src)
        res = await page.evaluate("""async () => {
          const r = await axe.run(document, {runOnly: {type: 'tag', values: ['wcag2a','wcag2aa','wcag21a','wcag21aa','best-practice']}});
          return {violations: r.violations.map(v => ({id: v.id, impact: v.impact, help: v.help, nodes: v.nodes.map(n => n.target.join(' '))})),
                  passes: r.passes.length, incomplete: r.incomplete.map(v => ({id: v.id, nodes: v.nodes.length}))};
        }""")
        (OUT / "axe" / f"{name}.json").write_text(json.dumps(res, indent=2))
        for t in await page.evaluate(MEASURE_JS, INTERACTIVE):
            t["state"] = name
            t["pass"] = (t["w"] >= 44 and t["h"] >= 44) or t["inline"]
            targets.append(t)
        for l in await page.evaluate(LABEL_JS):
            labels[l["id"] or f"{name}:{l['type']}"] = l
        summary.append({"state": name, "width": width, "violations": len(res["violations"]),
                        "violation_ids": " ".join(v["id"] for v in res["violations"]),
                        "rules_passed": res["passes"], "needs_review": " ".join(i["id"] for i in res["incomplete"])})
        print(f"{name:32} axe violations: {len(res['violations'])}  {summary[-1]['violation_ids']}")
        await page.close()

    with open(OUT / "axe_summary.csv", "w", newline="") as f:
        w = csv.DictWriter(f, fieldnames=list(summary[0].keys())); w.writeheader(); w.writerows(summary)

    # one row per unique control (smallest size seen across states)
    uniq = {}
    for t in targets:
        key = (t["tag"], t["id"] or t["name"])
        if key not in uniq or (t["w"] * t["h"]) < (uniq[key]["w"] * uniq[key]["h"]):
            uniq[key] = t
    with open(OUT / "target_size.csv", "w", newline="") as f:
        w = csv.DictWriter(f, fieldnames=["state", "tag", "id", "name", "w", "h", "inline", "pass"])
        w.writeheader(); w.writerows(sorted(uniq.values(), key=lambda t: (t["pass"], t["state"])))
    with open(OUT / "label_check.csv", "w", newline="") as f:
        w = csv.DictWriter(f, fieldnames=["id", "type", "explicit", "text"])
        w.writeheader(); w.writerows(labels.values())
    fails = [t for t in uniq.values() if not t["pass"]]
    print(f"targets measured: {len(uniq)} unique, {len(fails)} under 44x44 (non inline)")
    for t in fails: print("   SMALL", t)
    print(f"form controls: {len(labels)}, without <label for>: {sum(1 for l in labels.values() if not l['explicit'])}")


# ---------------- keyboard only run ----------------
FOCUS_JS = """() => {
  const el = document.activeElement;
  if (!el || el === document.body) return {tag: 'body', name: '', ring: false};
  const ringOf = (e) => { const cs = getComputedStyle(e); return cs.outlineStyle !== 'none' && parseFloat(cs.outlineWidth) >= 2; };
  const holder = el.closest('.chip, .check');
  const ring = ringOf(el) || (holder ? ringOf(holder) : false);
  const name = (el.getAttribute('aria-label') || (el.labels && el.labels[0] ? el.labels[0].innerText : '') || el.innerText || el.value || '').trim().replace(/\\s+/g,' ').slice(0, 70);
  return {tag: el.tagName.toLowerCase(), id: el.id || '', name, ring};
}"""


class KeyRun:
    def __init__(self, page, task):
        self.page, self.task, self.rows, self.n = page, task, [], 0

    async def key(self, k, note=""):
        await self.page.keyboard.press(k)
        await self.page.wait_for_timeout(60)
        self.n += 1
        f = await self.page.evaluate(FOCUS_JS)
        self.rows.append({"task": self.task, "step": self.n, "key": k, "tag": f["tag"], "id": f.get("id", ""),
                          "name": f["name"], "focus_ring_visible": f["ring"], "note": note})
        return f

    async def tab_to(self, match, limit=80, back=False):
        for _ in range(limit):
            f = await self.key("Shift+Tab" if back else "Tab")
            if match(f):
                return f
        raise RuntimeError(f"{self.task}: never reached target")


async def keyboard_runs(browser):
    page = await browser.new_page()
    await reset(page)
    # T1: find CS 4110 on Tue/Thu with open seats and register
    k = KeyRun(page, "T1")
    await k.tab_to(lambda f: f["name"].startswith("Find Classes"))
    await k.key("Enter", "open Find Classes")
    await k.tab_to(lambda f: f["id"] == "subject")
    await k.key("ArrowDown", "subject: Computer Science")
    await k.key("Tab")
    await page.keyboard.type("4110"); k.rows.append({"task": "T1", "step": "", "key": "type 4110", "tag": "input", "id": "course-number", "name": "", "focus_ring_visible": "", "note": "typed course number"})
    for d in ["Mon", "Wed", "Fri"]:
        await k.tab_to(lambda f, d=d: f["name"] == d)
        await k.key("Space", f"uncheck {d}")
    await k.tab_to(lambda f: f["name"].startswith("Only open"))
    await k.key("Space", "only open sections")
    await k.tab_to(lambda f: f["id"] == "search-btn")
    await k.key("Enter", "search"); await page.wait_for_timeout(1300)
    await k.tab_to(lambda f: "Add to my schedule CS 4110 section 003" in f["name"].replace("\n", " ") or ("Add to my schedule" in f["name"] and "003" in f["name"]))
    await k.key("Enter", "add section 003"); await page.wait_for_timeout(2200)
    await k.tab_to(lambda f: f["id"] == "aside-review")
    await k.key("Enter", "go to My Schedule")
    await k.tab_to(lambda f: f["id"] == "agree")
    await k.key("Space", "confirm charges")
    await k.tab_to(lambda f: f["id"] == "register-btn")
    await k.key("Enter", "register"); await page.wait_for_timeout(2300)
    t1_ok = await page.evaluate("document.querySelector('#reg-list').innerText.includes('CS 4110')") and \
        await page.evaluate("location.hash") == "#/results"
    t1 = k.rows

    # T2: drop ENGL 1010
    await reset(page)
    k = KeyRun(page, "T2")
    await k.tab_to(lambda f: f["name"].startswith("My Schedule"))
    await k.key("Enter", "open My Schedule")
    await k.tab_to(lambda f: f["name"].startswith("Drop") and "ENGL 1010" in f["name"])
    await k.key("Enter", "open drop dialog")
    f = await page.evaluate(FOCUS_JS)
    k.rows.append({"task": "T2", "step": "", "key": "(dialog opened)", "tag": f["tag"], "id": f["id"], "name": f["name"], "focus_ring_visible": f["ring"], "note": "initial focus in dialog"})
    trap = []
    for _ in range(4):
        trap.append((await k.key("Tab", "focus stays in dialog?"))["id"])
    await k.key("Escape", "Escape closes, focus returns to Drop")
    await k.key("Enter", "reopen dialog")
    await k.tab_to(lambda f: f["id"] == "drop-confirm")
    await k.key("Enter", "confirm drop"); await page.wait_for_timeout(1600)
    f = await page.evaluate(FOCUS_JS)
    k.rows.append({"task": "T2", "step": "", "key": "(after drop)", "tag": f["tag"], "id": f["id"], "name": f["name"], "focus_ring_visible": f["ring"], "note": "focus after drop"})
    t2_ok = not await page.evaluate("document.querySelector('#registered-wrap').innerText.includes('ENGL 1010')")
    in_dialog = all(i in ("drop-cancel", "drop-confirm") for i in trap)

    rows = t1 + k.rows
    with open(OUT / "keyboard" / "keyboard_focus_log.csv", "w", newline="") as f:
        w = csv.DictWriter(f, fieldnames=["task", "step", "key", "tag", "id", "name", "focus_ring_visible", "note"])
        w.writeheader(); w.writerows(rows)
    stops = [r for r in rows if r["focus_ring_visible"] != "" and r["tag"] != "body"]
    no_ring = [r for r in stops if r["focus_ring_visible"] is False]
    result = {"T1_completed_keyboard_only": bool(t1_ok), "T2_completed_keyboard_only": bool(t2_ok),
              "dialog_traps_focus": in_dialog, "key_presses_T1": len([r for r in t1 if r["step"] != ""]),
              "key_presses_T2": len([r for r in k.rows if r["step"] != ""]),
              "focus_stops_checked": len(stops), "stops_without_visible_ring": len(no_ring),
              "no_ring_examples": no_ring[:5]}
    (OUT / "keyboard" / "keyboard_summary.json").write_text(json.dumps(result, indent=2, default=str))
    print(json.dumps(result, indent=2, default=str))

    # focus ring screenshots
    await reset(page)
    await page.keyboard.press("Tab"); await page.wait_for_timeout(80)
    await page.screenshot(path=str(OUT / "keyboard" / "focus_skip_link.png"), clip={"x": 0, "y": 0, "width": 700, "height": 140})
    await page.goto(BASE + "index.html#/find"); await page.wait_for_timeout(200)
    await page.focus("#subject"); await page.keyboard.press("Tab"); await page.keyboard.press("Tab")
    await page.wait_for_timeout(80)
    box = await page.locator(".chip-group").first.bounding_box()
    await page.screenshot(path=str(OUT / "keyboard" / "focus_chip.png"), clip={"x": box["x"] - 10, "y": box["y"] - 10, "width": box["width"] + 20, "height": box["height"] + 20})
    await page.close()


async def main():
    async with async_playwright() as p:
        browser = await p.chromium.launch()
        await audit_states(browser)
        await keyboard_runs(browser)
        await browser.close()

asyncio.run(main())
