/*
 * Weber State Registration, Phase 3 high fidelity prototype
 * Vanilla JS, no build step. Server calls are simulated with timers so the
 * loading, error, and recovery states can be tested with real users.
 *
 * Flow A: Find a section that fits my schedule  (Home > Find Classes > Add)
 * Flow B: Check eligibility, then register       (prereq status > My Degree > My Schedule > Register > Results)
 * Plus the Lab 05 T2 task: drop a registered class from My Schedule.
 */
(function () {
  "use strict";

  const DATA = window.REG_DATA;
  const STORE_KEY = "p3-registration-state-v1";
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  const DELAYS = {
    normal: { search: 900, add: 500, register: 1800, drop: 1200 },
    slow:   { search: 3500, add: 1500, register: 6500, drop: 4000 }
  };
  const SKELETON_AFTER_MS = 100;
  const STILL_WORKING_MS = 3000;
  const DAY_NAMES = { M: "Mon", T: "Tue", W: "Wed", R: "Thu", F: "Fri" };
  const DAY_LONG = { M: "Monday", T: "Tuesday", W: "Wednesday", R: "Thursday", F: "Friday" };
  const DAY_ORDER = ["M", "T", "W", "R", "F"];

  const VIEWS = {
    home:     { title: "Registration Home", crumb: [] },
    find:     { title: "Find Classes", crumb: ["home"] },
    schedule: { title: "My Schedule", crumb: ["home"] },
    results:  { title: "Registration results", crumb: ["home", "schedule"] },
    degree:   { title: "My Degree", crumb: ["home"] },
    finances: { title: "Finances", crumb: ["home"] },
    help:     { title: "Help and Glossary", crumb: ["home"] },
    signout:  { title: "Sign out", crumb: ["home"] }
  };

  /* ------------------------------------------------------------------ *
   * State (saved to localStorage so a reload mid task keeps progress)
   * ------------------------------------------------------------------ */
  function freshState() {
    return {
      termId: "2027SP",
      seats: Object.fromEntries(DATA.sections.map((s) => [s.id, s.taken])),
      waitCounts: Object.fromEntries(DATA.sections.map((s) => [s.id, s.waitlist])),
      registered: DATA.registered.slice(),
      pending: [],
      waitlisted: [],          // [{id, position}]
      dropped: [],
      lastQuery: null,
      lastResults: [],
      settings: { speed: "normal", race: false, hold: false },
      participant: "",
      log: [],
      sessionStart: Date.now()
    };
  }
  let state = load() || freshState();

  function load() {
    try {
      const raw = localStorage.getItem(STORE_KEY);
      return raw ? Object.assign(freshState(), JSON.parse(raw)) : null;
    } catch (e) { return null; }
  }
  function save() {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch (e) { /* private mode: keep in memory */ }
  }

  /* ------------------------------------------------------------------ *
   * Helpers
   * ------------------------------------------------------------------ */
  const sectionById = (id) => DATA.sections.find((s) => s.id === id);
  const courseOf = (s) => DATA.courses.find((c) => c.key === s.course);
  const seatsOpen = (s) => Math.max(0, s.capacity - state.seats[s.id]);
  const code = (s) => { const c = courseOf(s); return `${c.subject} ${c.number}`; };
  const label = (s) => `${code(s)} section ${s.section}`;
  const delay = (kind) => DELAYS[state.settings.speed][kind];
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;
  const termOpen = () => DATA.terms.find((t) => t.id === state.termId).open;
  const isSpring = () => state.termId === "2027SP";

  function esc(str) {
    return String(str).replace(/[&<>"']/g, (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  }
  function fmtClock(min) {
    const h = Math.floor(min / 60), m = min % 60;
    return { t: `${((h + 11) % 12) + 1}:${String(m).padStart(2, "0")}`, ap: h >= 12 ? "PM" : "AM" };
  }
  function fmtRange(s) {
    const a = fmtClock(s.start), b = fmtClock(s.end);
    return a.ap === b.ap ? `${a.t} to ${b.t} ${b.ap}` : `${a.t} ${a.ap} to ${b.t} ${b.ap}`;
  }
  function fmtDays(s, long) {
    const names = s.days.map((d) => (long ? DAY_LONG : DAY_NAMES)[d]);
    if (names.length <= 2) return names.join(" and ");
    return names.slice(0, -1).join(", ") + ", and " + names[names.length - 1];
  }
  function fmtWhen(s) {
    return s.start == null ? "Online, no set meeting time" : `${fmtDays(s)}, ${fmtRange(s)}`;
  }
  function overlaps(a, b) {
    if (a.start == null || b.start == null) return false;
    if (!a.days.some((d) => b.days.includes(d))) return false;
    return a.start < b.end && b.start < a.end;
  }
  const mine = () => [...state.registered, ...state.pending];
  function conflictFor(s) {
    if (!isSpring()) return null;
    const id = mine().find((other) => other !== s.id && overlaps(sectionById(other), s));
    return id ? sectionById(id) : null;
  }
  function sameCourseFor(s) {
    if (!isSpring()) return null;
    const id = mine().find((other) => other !== s.id && sectionById(other).course === s.course);
    return id ? sectionById(id) : null;
  }
  function credits(ids) { return ids.reduce((n, id) => n + courseOf(sectionById(id)).credits, 0); }
  function statusOf(id) {
    if (!isSpring()) return "none";
    if (state.registered.includes(id)) return "registered";
    if (state.pending.includes(id)) return "pending";
    if (state.waitlisted.some((w) => w.id === id)) return "waitlisted";
    return "none";
  }

  /* ------------------------------------------------------------------ *
   * Announcements, toast, session log
   * ------------------------------------------------------------------ */
  const srPolite = $("#sr-polite");
  const srAlert = $("#sr-alert");
  function announce(msg, urgent) {
    const el = urgent ? srAlert : srPolite;
    el.textContent = "";
    setTimeout(() => { el.textContent = msg; }, 60);
  }
  let toastTimer;
  function toast(msg) {
    const el = $("#toast");
    el.textContent = msg;
    el.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { el.hidden = true; }, 5000);
    announce(msg);
  }

  function log(type, detail = "") {
    state.log.push({
      participant: state.participant || "",
      time: new Date().toISOString(),
      seconds: ((Date.now() - state.sessionStart) / 1000).toFixed(1),
      view: currentView,
      type, detail
    });
    $("#ctl-count").textContent = state.log.length;
    save();
  }

  /* Button loading state: looks busy at once, stays focusable */
  function setBusy(btn, busy, text) {
    const lbl = $(".btn__label", btn);
    if (busy) {
      btn.dataset.idle = lbl.textContent;
      lbl.textContent = text;
      btn.classList.add("is-loading");
      btn.setAttribute("aria-disabled", "true");
    } else {
      lbl.textContent = btn.dataset.idle || lbl.textContent;
      btn.classList.remove("is-loading");
      btn.removeAttribute("aria-disabled");
    }
  }

  /* ------------------------------------------------------------------ *
   * Router
   * ------------------------------------------------------------------ */
  let currentView = "home";
  let firstRoute = true;

  function parseHash() {
    const raw = location.hash.replace(/^#\/?/, "");
    const [path, qs] = raw.split("?");
    const view = VIEWS[path] ? path : "home";
    return { view, params: new URLSearchParams(qs || "") };
  }

  function route() {
    const { view, params } = parseHash();
    const prev = currentView;
    currentView = view;

    $$(".view").forEach((v) => { v.hidden = v.dataset.view !== view; });
    $$(".global-nav a").forEach((a) => {
      const on = a.dataset.route === view || (view === "results" && a.dataset.route === "schedule");
      if (on) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
    });
    renderBreadcrumb(view);
    document.title = `${VIEWS[view].title} | Weber State Registration prototype`;
    collapseMenu();

    const renderers = { home: renderHome, find: renderFind, schedule: renderSchedule, results: renderResults,
      degree: renderDegree, finances: renderFinances };
    if (renderers[view]) renderers[view](params);

    if (!firstRoute) {
      log("page", `${prev} to ${view}${params.toString() ? " (" + params.toString() + ")" : ""}`);
      const target = view === "help" && params.get("section") === "advisor" ? $("#help-advisor") : $(`#view-${view} h1`);
      target.focus();
      window.scrollTo(0, 0);
    }
    firstRoute = false;

    if (view === "find" && params.get("go") === "1") runPrefilledSearch(params);
  }

  function renderBreadcrumb(view) {
    const ol = $("#breadcrumb-list");
    const parts = VIEWS[view].crumb.map((v) => `<li><a href="#/${v}">${VIEWS[v].title}</a></li>`);
    parts.push(`<li><span aria-current="page">${VIEWS[view].title}</span></li>`);
    ol.innerHTML = parts.join("");
  }

  /* Mobile menu */
  const menuBtn = $("#menu-toggle");
  const nav = $("#global-nav");
  const narrow = window.matchMedia("(max-width: 48rem)");
  function collapseMenu() {
    if (narrow.matches) { nav.dataset.collapsed = "true"; menuBtn.setAttribute("aria-expanded", "false"); }
  }
  function syncMenu() {
    if (narrow.matches) collapseMenu();
    else { delete nav.dataset.collapsed; menuBtn.setAttribute("aria-expanded", "false"); }
  }
  menuBtn.addEventListener("click", () => {
    const open = menuBtn.getAttribute("aria-expanded") === "true";
    menuBtn.setAttribute("aria-expanded", String(!open));
    nav.dataset.collapsed = String(open);
    if (!open) $("a", nav).focus();
  });
  narrow.addEventListener("change", syncMenu);
  syncMenu();

  /* ------------------------------------------------------------------ *
   * Shared renders
   * ------------------------------------------------------------------ */
  function renderShared() {
    const term = DATA.terms.find((t) => t.id === state.termId);
    $$("[data-term-name]").forEach((el) => { el.textContent = term.name; });
    $("#term-select").value = state.termId;
    const n = isSpring() ? state.pending.length : 0;
    const badge = $("#nav-badge");
    badge.hidden = n === 0;
    badge.innerHTML = `${n}<span class="visually-hidden"> pending</span>`;
    renderAside();
  }

  function renderAside() {
    const pend = isSpring() ? state.pending : [];
    const reg = isSpring() ? state.registered : [];
    $("#aside-summary").textContent = pend.length
      ? `${plural(pend.length, "class", "classes")} pending, not registered yet`
      : "No pending classes. Add a section to start.";
    $("#aside-list").innerHTML = [
      ...pend.map((id) => [id, "pending"]), ...reg.map((id) => [id, "registered"])
    ].map(([id, st]) => {
      const s = sectionById(id);
      return `<li><strong>${esc(code(s))}</strong> <span class="pill pill--${st}">${st === "pending" ? "Pending" : "Registered"}</span>
        <span class="when">${esc(fmtWhen(s))}</span></li>`;
    }).join("");
    $("#aside-credits").textContent = `${credits([...pend, ...reg])} credit hours (limit ${DATA.student.creditLimit})`;
    $("#aside-review").textContent = pend.length ? `Review and register (${pend.length})` : "Go to My Schedule";
  }

  /* ------------------------------------------------------------------ *
   * W1 Home
   * ------------------------------------------------------------------ */
  function renderHome() {
    renderShared();
    const term = DATA.terms.find((t) => t.id === state.termId);
    const win = $("#home-window").closest(".status-card");
    $("#home-window").textContent = term.open ? "Open now" : "Not open yet";
    $("#home-window-note").textContent = term.note;
    win.className = "status-card " + (term.open ? "status-card--ok" : "status-card--warn");

    const holds = $("#home-holds").closest(".status-card");
    if (state.settings.hold) {
      $("#home-holds").textContent = "1 hold: Advising";
      $("#home-holds-note").innerHTML = 'Meet with your advisor before you can register. <a class="text-link" href="#/help?section=advisor">Contact My Advisor</a>';
      holds.className = "status-card status-card--bad";
    } else {
      $("#home-holds").textContent = "No holds";
      $("#home-holds-note").textContent = "Nothing is blocking your registration.";
      holds.className = "status-card status-card--ok";
    }
    const reg = isSpring() ? state.registered : [], pend = isSpring() ? state.pending : [];
    $("#home-sched").textContent = `${reg.length} registered, ${pend.length} pending`;
    $("#deadline-list").innerHTML = DATA.deadlines.map((d) => `<dt>${esc(d.what)}</dt><dd>${esc(d.when)}</dd>`).join("");
  }

  /* ------------------------------------------------------------------ *
   * W2 Find Classes
   * ------------------------------------------------------------------ */
  const form = $("#search-form");
  const subjectSel = $("#subject");
  const numberInput = $("#course-number");
  const searchBtn = $("#search-btn");
  const resultsEl = $("#results");
  const statusEl = $("#results-status");
  let searching = false;

  subjectSel.insertAdjacentHTML("beforeend",
    DATA.subjects.map((s) => `<option value="${s.code}">${esc(s.name)} (${s.code})</option>`).join(""));

  function renderFind() {
    renderShared();
    const open = termOpen();
    $("#find-closed").hidden = open;
    $("#find-closed-text").textContent = open ? "" : DATA.terms.find((t) => t.id === state.termId).note + " You can look, but searching is turned off until then.";
    if (open) { searchBtn.disabled = false; } else { searchBtn.disabled = true; }
    if (state.lastQuery && open) renderResultsList(state.lastQuery, false);
    else if (!open) { resultsEl.innerHTML = ""; statusEl.textContent = "Search opens when registration opens for this term."; }
  }

  function fieldError(input, errEl, msg) {
    if (msg) {
      input.setAttribute("aria-invalid", "true");
      errEl.textContent = msg;
      errEl.hidden = false;
    } else {
      input.removeAttribute("aria-invalid");
      errEl.textContent = "";
      errEl.hidden = true;
    }
  }

  function checkNumber(showError) {
    const v = numberInput.value.trim();
    const ok = $("#course-number-ok");
    if (v === "") { ok.hidden = true; numberInput.classList.remove("is-valid"); fieldError(numberInput, $("#course-number-error"), ""); return true; }
    if (/^\d{4}$/.test(v)) {
      ok.hidden = false; numberInput.classList.add("is-valid");
      fieldError(numberInput, $("#course-number-error"), "");
      return true;
    }
    ok.hidden = true; numberInput.classList.remove("is-valid");
    if (showError) fieldError(numberInput, $("#course-number-error"), "Course number must be 4 digits, like 4110. Leave it blank to see every course.");
    return false;
  }
  numberInput.addEventListener("input", () => {
    if (numberInput.getAttribute("aria-invalid") === "true" || /^\d{4}$/.test(numberInput.value.trim())) checkNumber(true);
  });
  numberInput.addEventListener("blur", () => { if (!checkNumber(true)) log("input_error", "course number: " + numberInput.value); });
  subjectSel.addEventListener("change", () => { if (subjectSel.value) fieldError(subjectSel, $("#subject-error"), ""); });

  function readQuery() {
    const days = $$('input[name="days"]:checked', form).map((i) => i.value);
    return {
      subject: subjectSel.value,
      number: numberInput.value.trim(),
      days,
      online: $("#f-online-online").checked,
      tod: $$('input[name="tod"]:checked', form).map((i) => i.value),
      openOnly: $("#open-only").checked
    };
  }

  function validate(q) {
    const errors = [];
    fieldError(subjectSel, $("#subject-error"), q.subject ? "" : "Choose a subject to search.");
    if (!q.subject) errors.push({ el: subjectSel, msg: "Subject: choose a subject" });
    if (!checkNumber(true)) errors.push({ el: numberInput, msg: "Course number: use 4 digits" });
    const filterErr = $("#filter-error");
    let fmsg = "";
    if (!q.days.length && !q.online) fmsg = "Choose at least one day, or Online.";
    else if (q.days.length && !q.tod.length && !q.online) fmsg = "Choose at least one time of day.";
    filterErr.textContent = fmsg;
    filterErr.hidden = !fmsg;
    if (fmsg) errors.push({ el: $('input[name="days"]', form), msg: fmsg });
    return errors;
  }

  function matches(s, q) {
    const c = courseOf(s);
    if (c.subject !== q.subject) return false;
    if (q.number && c.number !== q.number) return false;
    if (q.openOnly && seatsOpen(s) === 0) return false;
    if (s.start == null) return q.online;
    if (!s.days.every((d) => q.days.includes(d))) return false;
    const tod = s.start < 720 ? "morning" : s.start < 1020 ? "afternoon" : "evening";
    return q.tod.includes(tod);
  }

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (searching || searchBtn.disabled) return;
    const q = readQuery();
    const errors = validate(q);
    if (errors.length) {
      errors[0].el.focus();
      announce(`${plural(errors.length, "problem", "problems")} with the search. ${errors.map((x) => x.msg).join(". ")}.`, true);
      log("input_error", errors.map((x) => x.msg).join("; "));
      return;
    }
    await runSearch(q);
  });

  async function runSearch(q) {
    searching = true;
    log("search", `${q.subject} ${q.number || "all"} days=${q.days.join("") || "none"} online=${q.online} tod=${q.tod.join("/")} open=${q.openOnly}`);
    setBusy(searchBtn, true, "Searching");
    resultsEl.setAttribute("aria-busy", "true");
    statusEl.textContent = "Searching for sections";
    const skel = setTimeout(() => { resultsEl.innerHTML = '<div class="skeleton"></div><div class="skeleton"></div><div class="skeleton"></div>'; }, SKELETON_AFTER_MS);
    await wait(delay("search"));
    clearTimeout(skel);
    searching = false;
    setBusy(searchBtn, false);
    resultsEl.setAttribute("aria-busy", "false");
    state.lastQuery = q;
    save();
    renderResultsList(q, true);
  }

  function runPrefilledSearch(params) {
    subjectSel.value = params.get("subject") || "";
    numberInput.value = params.get("number") || "";
    checkNumber(false);
    history.replaceState(null, "", "#/find");
    form.requestSubmit();
  }

  $("#clear-btn").addEventListener("click", () => {
    $$('input[type="checkbox"]', form).forEach((i) => { i.checked = i.name !== "openOnly"; });
    $("#filter-error").hidden = true;
    announce("Filters cleared. All days and times are selected.");
    log("filters_cleared");
  });

  function renderResultsList(q, announceCount) {
    const found = DATA.sections.filter((s) => matches(s, q));
    const subj = DATA.subjects.find((s) => s.code === q.subject).name;
    if (!found.length) {
      statusEl.textContent = `No sections match. Try more days or times.`;
      resultsEl.innerHTML = `<div class="notice notice--info"><p>No ${esc(q.subject)} ${esc(q.number)} sections fit those days and times.</p>
        <button type="button" class="btn btn--secondary js-widen">Show all days and times</button></div>`;
      $(".js-widen", resultsEl).addEventListener("click", () => {
        $$('input[type="checkbox"]', form).forEach((i) => { i.checked = i.name !== "openOnly"; });
        form.requestSubmit();
      });
      if (announceCount) log("search_result", "0 sections");
      return;
    }
    const groups = {};
    found.forEach((s) => { (groups[s.course] = groups[s.course] || []).push(s); });
    statusEl.textContent = `${plural(found.length, "section", "sections")} found in ${subj}${q.number ? " " + q.number : ""}.`;
    if (announceCount) log("search_result", `${found.length} sections`);

    resultsEl.innerHTML = Object.keys(groups).map((key) => {
      const c = DATA.courses.find((x) => x.key === key);
      return `<section class="course-group" aria-labelledby="cg-${key}">
        <div class="course-group__head">
          <h3 id="cg-${key}">${esc(c.subject)} ${esc(c.number)} ${esc(c.title)}</h3>
          <span class="course-group__meta">${plural(c.credits, "credit", "credits")}</span>
        </div>
        ${groups[key].map(sectionCard).join("")}
      </section>`;
    }).join("");
    bindResultEvents();
  }

  function sectionCard(s) {
    const c = courseOf(s);
    const open = seatsOpen(s);
    const st = statusOf(s.id);
    const conflict = st === "none" ? conflictFor(s) : null;
    const base = `sec-${s.id}`;
    const pills = [];
    if (st === "registered") pills.push('<span class="pill pill--registered">Registered</span>');
    if (st === "pending") pills.push('<span class="pill pill--pending">Pending</span>');
    if (st === "waitlisted") pills.push('<span class="pill pill--waitlist">On waitlist</span>');
    if (st === "none") pills.push(open ? '<span class="pill pill--open">Open</span>' : '<span class="pill pill--full">Full</span>');
    if (conflict) pills.push(`<span class="pill pill--conflict">Time conflict with ${esc(code(conflict))}</span>`);

    const seatsText = open ? `${open} of ${s.capacity} open` : `0 of ${s.capacity} open, ${state.waitCounts[s.id]} on waitlist`;
    const prereq = c.prereq
      ? (c.prereq.met
        ? `<dd class="prereq-met">${esc(c.prereq.course)}: Met</dd>`
        : `<dd class="prereq-missing">${esc(c.prereq.course)}: Not met</dd>`)
      : '<dd class="is-normal">None</dd>';

    let action = "", note = "";
    const name = `<span class="visually-hidden"> ${esc(label(s))}</span>`;
    if (st === "registered") {
      note = `<p class="action-note section-card__msg">You have a seat. To give it up, use Drop on <a href="#/schedule">My Schedule</a>.</p>`;
    } else if (st === "pending") {
      action = `<button type="button" class="btn btn--secondary js-act" data-act="remove" data-id="${s.id}">Remove from my schedule${name}</button>`;
      note = `<p class="action-note section-card__msg">Pending. Go to <a href="#/schedule">My Schedule</a> to register.</p>`;
    } else if (st === "waitlisted") {
      const pos = state.waitlisted.find((w) => w.id === s.id).position;
      action = `<button type="button" class="btn btn--secondary js-act" data-act="leave" data-id="${s.id}">Leave waitlist${name}</button>`;
      note = `<p class="action-note section-card__msg">You are number ${pos} on the waitlist.</p>`;
    } else if (c.prereq && !c.prereq.met) {
      action = `<button type="button" class="btn btn--primary js-act" data-act="add" data-id="${s.id}" aria-disabled="true" aria-describedby="${base}-why">Add to my schedule${name}</button>`;
      note = `<p class="action-note section-card__msg" id="${base}-why">You need ${esc(c.prereq.course)} before you can take this class.
        <a href="#/degree?highlight=${encodeURIComponent(c.prereq.course)}">See ${esc(c.prereq.course)} in My Degree</a></p>`;
    } else if (!open) {
      action = `<button type="button" class="btn btn--secondary js-act" data-act="waitlist" data-id="${s.id}">Join waitlist${name}</button>`;
    } else {
      action = `<button type="button" class="btn btn--primary js-act" data-act="add" data-id="${s.id}">
        <span class="btn__spinner" aria-hidden="true"></span><span class="btn__label">Add to my schedule</span>${name}</button>`;
    }

    return `<article class="section-card${st === "pending" ? " is-in-schedule" : ""}${st === "registered" ? " is-registered" : ""}" id="${base}" aria-labelledby="${base}-h">
      <div class="section-card__head">
        <h4 id="${base}-h">Section ${esc(s.section)}<span class="visually-hidden">, ${esc(code(s))}</span></h4>
        ${pills.join(" ")}
      </div>
      <dl class="facts">
        <div><dt>Days and times</dt><dd>${esc(fmtWhen(s))}</dd></div>
        <div><dt>Where</dt><dd class="is-normal">${esc(s.campus === "Online" ? "Online" : s.campus + ", " + s.room)}</dd></div>
        <div><dt>Seats</dt><dd class="is-normal">${esc(seatsText)}</dd></div>
        <div><dt>Prerequisite</dt>${prereq}</div>
      </dl>
      <div class="section-card__actions">
        ${action}
        <button type="button" class="btn btn--ghost details-toggle js-details" aria-expanded="false" aria-controls="${base}-details">
          Details<span class="visually-hidden"> for ${esc(label(s))}</span> <span class="chev" aria-hidden="true">&#9662;</span></button>
        ${note}
      </div>
      <div class="details-panel" id="${base}-details" hidden>
        <dl>
          <dt>Instructor</dt><dd>${esc(s.instructor)}</dd>
          <dt>CRN</dt><dd>${esc(s.crn)}</dd>
          <dt>Dates</dt><dd>January 11 to April 30, 2027</dd>
          <dt>Credits</dt><dd>${c.credits}</dd>
        </dl>
      </div>
      <div class="js-msg" id="${base}-msg"></div>
    </article>`;
  }

  function bindResultEvents() {
    $$(".js-details", resultsEl).forEach((b) => b.addEventListener("click", () => {
      const open = b.getAttribute("aria-expanded") === "true";
      b.setAttribute("aria-expanded", String(!open));
      $("#" + b.getAttribute("aria-controls")).hidden = open;
      log("details", (open ? "close " : "open ") + b.getAttribute("aria-controls"));
    }));
    $$(".js-act", resultsEl).forEach((b) => b.addEventListener("click", () => onSectionAction(b)));
  }

  function refreshResults(focusId, focusSel) {
    if (state.lastQuery) renderResultsList(state.lastQuery, false);
    renderShared();
    if (focusId) {
      const target = $(`#sec-${focusId} ${focusSel || ".js-act"}`) || $(`#sec-${focusId} .js-details`);
      if (target) target.focus();
    }
  }

  function showCardMsg(s, kind, html) {
    const box = $(`#sec-${s.id}-msg`);
    box.innerHTML = `<div class="inline-msg inline-msg--${kind}">${html}</div>`;
    return box;
  }

  async function onSectionAction(btn) {
    const s = sectionById(btn.dataset.id);
    const act = btn.dataset.act;
    if (btn.classList.contains("is-loading")) return;

    if (act === "add" && btn.getAttribute("aria-disabled") === "true") {
      const c = courseOf(s);
      announce(`Can't add ${label(s)}. You need ${c.prereq.course} first.`, true);
      log("blocked_add", `${label(s)} prereq ${c.prereq.course}`);
      return;
    }
    if (act === "remove") {
      state.pending = state.pending.filter((id) => id !== s.id);
      save(); log("remove_pending", label(s));
      refreshResults(s.id);
      toast(`${label(s)} removed from your schedule.`);
      return;
    }
    if (act === "leave") {
      state.waitlisted = state.waitlisted.filter((w) => w.id !== s.id);
      state.waitCounts[s.id] -= 1;
      save(); log("leave_waitlist", label(s));
      refreshResults(s.id);
      toast(`You left the waitlist for ${label(s)}.`);
      return;
    }
    if (act === "waitlist") {
      joinWaitlist(s);
      refreshResults(s.id);
      return;
    }

    /* add */
    const same = sameCourseFor(s);
    if (same) {
      const box = showCardMsg(s, "warning", `<p>You already have ${esc(label(same))} (${esc(fmtWhen(same))}) ${state.registered.includes(same.id) ? "registered" : "pending"}. You can only take one section of ${esc(code(s))}.</p>
        ${state.pending.includes(same.id) ? `<div class="form-actions"><button type="button" class="btn btn--secondary btn--small js-swap">Swap to section ${esc(s.section)}</button></div>` : ""}`);
      announce(`You already have ${label(same)}. You can only take one section of ${code(s)}.`, true);
      log("input_error", `duplicate course ${label(s)}`);
      const swap = $(".js-swap", box);
      if (swap) {
        swap.focus();
        swap.addEventListener("click", () => {
          state.pending = state.pending.filter((id) => id !== same.id).concat(s.id);
          save(); log("swap", `${label(same)} to ${label(s)}`);
          refreshResults(s.id);
          toast(`Swapped to ${label(s)}. It is Pending.`);
        });
      }
      return;
    }
    const conflict = conflictFor(s);
    if (conflict) {
      const pendingConflict = state.pending.includes(conflict.id);
      const box = showCardMsg(s, "error", `<p>${esc(label(s))} overlaps ${esc(label(conflict))} (${esc(fmtWhen(conflict))}). Pick a section at another time${pendingConflict ? `, or remove ${esc(code(conflict))} first` : ""}.</p>
        ${pendingConflict ? `<div class="form-actions"><button type="button" class="btn btn--secondary btn--small js-swap">Remove ${esc(code(conflict))} and add this one</button></div>` : ""}`);
      announce(`Time conflict. ${label(s)} overlaps ${label(conflict)}.`, true);
      log("input_error", `time conflict ${label(s)} with ${label(conflict)}`);
      const swap = $(".js-swap", box);
      if (swap) swap.addEventListener("click", () => {
        state.pending = state.pending.filter((id) => id !== conflict.id).concat(s.id);
        save(); log("swap", `${label(conflict)} to ${label(s)}`);
        refreshResults(s.id);
        toast(`${label(conflict)} removed. ${label(s)} added as Pending.`);
      });
      return;
    }
    if (credits([...mine(), s.id]) > DATA.student.creditLimit) {
      showCardMsg(s, "error", `<p>Adding this would put you over the ${DATA.student.creditLimit} credit limit.</p>`);
      announce("Over the credit limit.", true);
      return;
    }

    setBusy(btn, true, "Adding");
    await wait(delay("add"));
    state.pending.push(s.id);
    save(); log("add_pending", label(s));
    btn.classList.remove("is-loading");
    btn.classList.add("is-success");
    $(".btn__label", btn).textContent = "Added";
    toast(`${label(s)} added as Pending. Register from My Schedule to get your seat.`);
    renderShared();
    await wait(1200);
    refreshResults(s.id);
  }

  function joinWaitlist(s) {
    state.waitCounts[s.id] += 1;
    const position = state.waitCounts[s.id];
    state.waitlisted.push({ id: s.id, position });
    save(); log("join_waitlist", `${label(s)} position ${position}`);
    toast(`You joined the waitlist for ${label(s)}. You are number ${position}.`);
    return position;
  }

  /* ------------------------------------------------------------------ *
   * W4 My Schedule
   * ------------------------------------------------------------------ */
  const regForm = $("#register-form");
  const regBtn = $("#register-btn");
  const agree = $("#agree");
  let submitting = false;

  function schedTable(ids, kind) {
    if (!ids.length) {
      return kind === "pending"
        ? '<p class="empty">No pending classes. <a href="#/find">Find classes</a> to add some.</p>'
        : '<p class="empty">You are not registered in any classes for this term.</p>';
    }
    const rows = ids.map((id) => {
      const s = sectionById(id), c = courseOf(s);
      const btn = kind === "pending"
        ? `<button type="button" class="btn btn--secondary btn--small js-sched" data-act="remove" data-id="${id}">Remove<span class="visually-hidden"> ${esc(label(s))}</span></button>`
        : `<button type="button" class="btn btn--danger-outline btn--small js-sched" data-act="drop" data-id="${id}">Drop<span class="visually-hidden"> ${esc(label(s))}</span></button>`;
      const seats = kind === "pending" ? `<td data-label="Seats">${seatsOpen(s)} open</td>` : `<td data-label="Credits">${c.credits}</td>`;
      return `<tr id="row-${id}"><th scope="row" data-label="Class">${esc(code(s))} ${esc(c.title)}, section ${esc(s.section)}</th>
        <td data-label="Days and times">${esc(fmtWhen(s))}</td>${seats}<td>${btn}</td></tr>`;
    }).join("");
    return `<table class="sched-table"><caption class="visually-hidden">${kind === "pending" ? "Pending classes" : "Registered classes"}</caption>
      <thead><tr><th scope="col">Class</th><th scope="col">Days and times</th><th scope="col">${kind === "pending" ? "Seats" : "Credits"}</th><th scope="col"><span class="visually-hidden">Action</span></th></tr></thead>
      <tbody>${rows}</tbody></table>`;
  }

  function renderSchedule() {
    renderShared();
    const pend = isSpring() ? state.pending : [];
    const reg = isSpring() ? state.registered : [];
    $("#pending-count").textContent = `(${pend.length})`;
    $("#registered-count").textContent = `(${reg.length})`;
    $("#pending-wrap").innerHTML = schedTable(pend, "pending");
    $("#registered-wrap").innerHTML = schedTable(reg, "registered");
    $("#dropped-wrap").innerHTML = isSpring() && state.dropped.length
      ? `<p class="notice notice--info dropped-note">Dropped this session: ${state.dropped.map((id) => esc(label(sectionById(id)))).join(", ")}. It is no longer on your schedule. To take it again, add it from Find Classes.</p>` : "";

    const wl = isSpring() ? state.waitlisted : [];
    $("#waitlist-panel").hidden = !wl.length;
    $("#waitlist-wrap").innerHTML = wl.length ? `<ul class="sched-aside__list">${wl.map((w) => {
      const s = sectionById(w.id);
      return `<li><strong>${esc(label(s))}</strong>, number ${w.position} on the waitlist <span class="when">${esc(fmtWhen(s))}</span></li>`;
    }).join("")}</ul>` : "";

    $$(".js-sched").forEach((b) => b.addEventListener("click", () => onSchedAction(b)));

    /* register button state */
    const n = pend.length;
    regForm.hidden = n === 0 && !submitting;
    $(".btn__label", regBtn).textContent = `Register for ${plural(n, "class", "classes")}`;
    const blocked = $("#register-blocked");
    let reason = "";
    if (!termOpen()) reason = "Registration for this term is not open yet.";
    else if (state.settings.hold) reason = "An advising hold is blocking registration. Contact My Advisor to remove it.";
    else if (!n) reason = "Add a class to your schedule to register.";
    if (reason) {
      regBtn.setAttribute("aria-disabled", "true");
      regBtn.setAttribute("aria-describedby", "register-blocked");
      blocked.textContent = reason;
      blocked.hidden = false;
    } else if (!submitting) {
      regBtn.removeAttribute("aria-disabled");
      regBtn.removeAttribute("aria-describedby");
      blocked.hidden = true;
    }
    renderWeek([...pend.map((id) => [id, "pending"]), ...reg.map((id) => [id, "registered"])]);
  }

  function renderWeek(items) {
    const grid = $("#week-grid");
    const START = 480; /* 8:00 AM */
    const cells = ['<div class="week__day" style="grid-column:1"></div>'];
    DAY_ORDER.forEach((d, i) => cells.push(`<div class="week__day" style="grid-column:${i + 2}">${DAY_NAMES[d]}</div>`));
    for (let r = 0; r < 26; r += 2) {
      const label = fmtClock(START + r * 30);
      cells.push(`<div class="week__hour" style="grid-row:${r + 2} / span 2">${label.t.replace(":00", "")} ${label.ap}</div>`);
      cells.push(`<div class="week__line" style="grid-row:${r + 2}"></div>`);
    }
    const online = [];
    items.forEach(([id, kind]) => {
      const s = sectionById(id);
      if (s.start == null) { online.push(`${code(s)} (${kind})`); return; }
      const r0 = Math.floor((s.start - START) / 30) + 2;
      const span = Math.max(1, Math.ceil((s.end - s.start) / 30));
      s.days.forEach((d) => {
        const col = DAY_ORDER.indexOf(d) + 2;
        cells.push(`<div class="week__block week__block--${kind}" style="grid-column:${col};grid-row:${r0} / span ${span}">${esc(code(s))}</div>`);
      });
    });
    grid.innerHTML = cells.join("");
    $("#week-online").textContent = online.length ? `Online classes: ${online.join(", ")}` : "";
  }

  function onSchedAction(b) {
    const s = sectionById(b.dataset.id);
    if (b.dataset.act === "remove") {
      state.pending = state.pending.filter((id) => id !== s.id);
      save(); log("remove_pending", label(s));
      renderSchedule();
      $("#h-pending").setAttribute("tabindex", "-1");
      $("#h-pending").focus();
      toast(`${label(s)} removed from your schedule.`);
    } else {
      openDrop(s, b);
    }
  }

  regForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (submitting) { log("double_submit_blocked"); return; }
    if (regBtn.getAttribute("aria-disabled") === "true") {
      announce($("#register-blocked").textContent, true);
      log("blocked_register", $("#register-blocked").textContent);
      return;
    }
    if (!agree.checked) {
      agree.setAttribute("aria-invalid", "true");
      $("#agree-error").textContent = "Check the box to confirm you understand the charges, then select Register again.";
      $("#agree-error").hidden = false;
      agree.focus();
      announce("Check the box to confirm you understand the charges.", true);
      log("input_error", "register without confirmation");
      return;
    }
    submitting = true;
    const toRegister = state.pending.slice();
    log("register_submit", toRegister.map((id) => label(sectionById(id))).join("; "));
    setBusy(regBtn, true, "Registering");
    regForm.setAttribute("aria-busy", "true");
    const status = $("#register-status");
    status.textContent = `Registering for ${plural(toRegister.length, "class", "classes")}. This can take a few seconds.`;
    status.hidden = false;
    announce(status.textContent);
    const still = setTimeout(() => {
      status.textContent = "Still working. Please keep this page open.";
      announce(status.textContent);
    }, STILL_WORKING_MS);

    await wait(delay("register"));
    clearTimeout(still);

    const results = [];
    let raceUsed = false;
    toRegister.forEach((id) => {
      const s = sectionById(id);
      if (state.settings.race && !raceUsed) {
        raceUsed = true;
        state.seats[id] = s.capacity;
        results.push({ id, ok: false });
      } else if (seatsOpen(s) > 0) {
        state.seats[id] += 1;
        state.registered.push(id);
        results.push({ id, ok: true });
      } else {
        results.push({ id, ok: false });
      }
    });
    state.pending = state.pending.filter((id) => !toRegister.includes(id));
    state.lastResults = results;
    save();
    log("register_result", results.map((r) => `${label(sectionById(r.id))}=${r.ok ? "registered" : "full"}`).join("; "));

    submitting = false;
    setBusy(regBtn, false);
    regForm.setAttribute("aria-busy", "false");
    status.hidden = true;
    agree.checked = false;
    agree.removeAttribute("aria-invalid");
    $("#agree-error").hidden = true;
    location.hash = "#/results";
  });
  agree.addEventListener("change", () => {
    if (agree.checked) { agree.removeAttribute("aria-invalid"); $("#agree-error").hidden = true; }
  });

  /* ------------------------------------------------------------------ *
   * Drop dialog (T2)
   * ------------------------------------------------------------------ */
  const dialog = $("#drop-dialog");
  const dropConfirm = $("#drop-confirm");
  let dropTarget = null, dropOpener = null, dropping = false;

  function openDrop(s, opener) {
    dropTarget = s; dropOpener = opener;
    const c = courseOf(s);
    $("#drop-what").innerHTML = `<strong>${esc(code(s))} ${esc(c.title)}, section ${esc(s.section)}</strong><br>${esc(fmtWhen(s))}`;
    $("#drop-title").textContent = `Drop ${code(s)}?`;
    dialog.showModal();
    log("drop_dialog_open", label(s));
  }

  dialog.addEventListener("cancel", (e) => { if (dropping) e.preventDefault(); });
  /* Keep Tab inside the dialog. Chrome's native modal lets Tab leave the page
     into the browser toolbar, which strands keyboard and screen reader users. */
  dialog.addEventListener("keydown", (e) => {
    if (e.key !== "Tab") return;
    const items = $$("button", dialog).filter((b) => !b.hidden);
    const first = items[0], last = items[items.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });
  dialog.addEventListener("close", () => {
    if (dialog.returnValue === "cancel" || dialog.returnValue === "") {
      if (dropTarget) log("drop_cancelled", label(dropTarget));
      if (dropOpener && document.contains(dropOpener)) dropOpener.focus();
    }
    dialog.returnValue = "";
  });
  $("#drop-cancel").addEventListener("click", (e) => { if (dropping) e.preventDefault(); });

  dropConfirm.addEventListener("click", async () => {
    if (dropping || !dropTarget) return;
    dropping = true;
    const s = dropTarget;
    setBusy(dropConfirm, true, "Dropping");
    $("#drop-cancel").setAttribute("aria-disabled", "true");
    const st = $("#drop-status");
    st.textContent = `Dropping ${label(s)}`;
    st.hidden = false;
    announce(st.textContent);
    await wait(delay("drop"));
    state.registered = state.registered.filter((id) => id !== s.id);
    state.seats[s.id] -= 1;
    state.dropped.push(s.id);
    save(); log("drop_confirmed", label(s));
    dropping = false;
    setBusy(dropConfirm, false);
    $("#drop-cancel").removeAttribute("aria-disabled");
    st.hidden = true;
    dialog.returnValue = "dropped";
    dialog.close();
    dropTarget = null;
    renderSchedule();
    $("#h-registered").setAttribute("tabindex", "-1");
    $("#h-registered").focus();
    toast(`${label(s)} dropped. It is no longer on your schedule.`);
  });

  /* ------------------------------------------------------------------ *
   * W5 Registration results
   * ------------------------------------------------------------------ */
  function renderResults() {
    renderShared();
    const res = state.lastResults || [];
    const ok = res.filter((r) => r.ok), bad = res.filter((r) => !r.ok);
    const sum = $("#reg-summary");
    if (!res.length) {
      sum.className = "notice notice--info";
      sum.innerHTML = '<p>No registration has been submitted yet. <a href="#/schedule">Go to My Schedule</a>.</p>';
      $("#reg-list").innerHTML = "";
      return;
    }
    sum.className = "notice " + (bad.length ? "notice--warning" : "notice--success");
    const text = bad.length
      ? `${plural(ok.length, "class", "classes")} registered. ${plural(bad.length, "class needs", "classes need")} your attention.`
      : `Done. You are registered for ${plural(ok.length, "class", "classes")}.`;
    sum.innerHTML = `<p><strong>${esc(text)}</strong></p>`;
    announce(text, true);

    $("#reg-list").innerHTML = res.map((r) => {
      const s = sectionById(r.id), c = courseOf(s);
      if (r.ok) {
        return `<li><h2><span class="pill pill--registered">Registered</span> ${esc(code(s))} ${esc(c.title)}, section ${esc(s.section)}</h2>
          <p>${esc(fmtWhen(s))}. Your seat is saved.</p></li>`;
      }
      const waiting = state.waitlisted.find((w) => w.id === s.id);
      return `<li class="is-failed"><h2><span class="pill pill--full">Not registered</span> ${esc(code(s))} ${esc(c.title)}, section ${esc(s.section)}</h2>
        <p>This section filled up before your request went through. You do not have a seat.</p>
        ${waiting ? `<p><strong>You are number ${waiting.position} on the waitlist.</strong></p>` : `<div class="form-actions">
          <button type="button" class="btn btn--primary js-res-wait" data-id="${s.id}">Join waitlist<span class="visually-hidden"> for ${esc(label(s))}</span></button>
          <a class="btn btn--secondary" href="#/find?subject=${c.subject}&amp;number=${c.number}&amp;go=1">Find another section<span class="visually-hidden"> of ${esc(code(s))}</span></a></div>`}
      </li>`;
    }).join("");
    $$(".js-res-wait").forEach((b) => b.addEventListener("click", () => {
      joinWaitlist(sectionById(b.dataset.id));
      renderResults();
      $("#h-reg-results").focus();
    }));
  }

  /* ------------------------------------------------------------------ *
   * W6 My Degree
   * ------------------------------------------------------------------ */
  const DEGREE_PILL = {
    done: ["done", "Completed"], registered: ["registered", "Registered"],
    needed: ["needed", "Still needed"], blocked: ["blocked", "Needs a prerequisite"]
  };
  function renderDegree(params) {
    renderShared();
    const hl = params.get("highlight");
    const note = $("#degree-highlight");
    if (hl) {
      const item = DATA.degree.flatMap((g) => g.items).find((i) => i.course === hl);
      note.hidden = false;
      note.innerHTML = `<p><strong>${esc(hl)} is highlighted below.</strong> ${item && item.unlocks ? `You need it before ${esc(item.unlocks)}.` : ""} Use Find sections to add it.</p>`;
    } else note.hidden = true;

    $("#degree-groups").innerHTML = DATA.degree.map((g, gi) => `<section class="panel degree-group" aria-labelledby="dg-${gi}">
      <h2 id="dg-${gi}">${esc(g.group)}</h2>
      <ul class="degree-list">${g.items.map((i) => {
        let status = i.status;
        if (status === "registered" && !state.registered.some((id) => code(sectionById(id)) === i.course)) status = "needed";
        if (status === "needed" && state.registered.some((id) => code(sectionById(id)) === i.course)) status = "registered";
        const [cls, txt] = DEGREE_PILL[status];
        const [subj, num] = i.course.split(" ");
        const find = status === "needed" && DATA.courses.some((c) => c.subject === subj && c.number === num)
          ? `<a class="text-link" href="#/find?subject=${subj}&amp;number=${num}&amp;go=1">Find sections<span class="visually-hidden"> of ${esc(i.course)}</span></a>` : "";
        const why = status === "blocked" ? `<span class="action-note">Take ${esc(i.needs)} first.</span>` : "";
        return `<li class="${hl === i.course ? "is-highlight" : ""}"><span class="course">${esc(i.course)}</span>
          <span class="title">${esc(i.title)}</span><span class="pill pill--${cls}">${txt}</span>${why}${find}</li>`;
      }).join("")}</ul></section>`).join("");
  }

  /* ------------------------------------------------------------------ *
   * Finances
   * ------------------------------------------------------------------ */
  function renderFinances() {
    renderShared();
    const reg = isSpring() ? state.registered : [];
    const cr = credits(reg);
    const tuition = Math.min(cr, 12) * 271;
    $("#finance-list").innerHTML = `<dt>Registered credits</dt><dd>${cr}</dd>
      <dt>Estimated tuition</dt><dd>$${tuition.toLocaleString("en-US")}</dd>
      <dt>Pending classes</dt><dd>${isSpring() ? state.pending.length : 0} (not charged until registered)</dd>`;
  }

  /* ------------------------------------------------------------------ *
   * Term picker
   * ------------------------------------------------------------------ */
  $("#term-select").addEventListener("change", (e) => {
    state.termId = e.target.value;
    state.lastQuery = null;
    resultsEl.innerHTML = "";
    statusEl.textContent = "Choose a subject and select Search to see sections.";
    save(); log("term_change", state.termId);
    route();
    announce(`Term changed to ${DATA.terms.find((t) => t.id === state.termId).name}.`);
  });

  /* ------------------------------------------------------------------ *
   * Moderator controls and dead click logging
   * ------------------------------------------------------------------ */
  $("#ctl-participant").value = state.participant;
  $("#ctl-speed").value = state.settings.speed;
  $("#ctl-race").checked = state.settings.race;
  $("#ctl-hold").checked = state.settings.hold;
  $("#ctl-count").textContent = state.log.length;
  $("#ctl-participant").addEventListener("change", (e) => { state.participant = e.target.value.trim().toUpperCase(); save(); });
  $("#ctl-speed").addEventListener("change", (e) => { state.settings.speed = e.target.value; save(); });
  $("#ctl-race").addEventListener("change", (e) => { state.settings.race = e.target.checked; save(); });
  $("#ctl-hold").addEventListener("change", (e) => { state.settings.hold = e.target.checked; save(); route(); });

  $("#ctl-download").addEventListener("click", () => {
    const head = ["participant", "time", "seconds", "view", "type", "detail"];
    const csv = [head.join(",")].concat(state.log.map((r) =>
      head.map((k) => `"${String(r[k]).replace(/"/g, '""')}"`).join(","))).join("\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    a.download = `session_log_${state.participant || "unlabeled"}.csv`;
    document.body.appendChild(a); a.click(); a.remove();
  });

  $("#ctl-reset").addEventListener("click", () => {
    const keep = state.settings.speed;
    state = freshState();
    state.settings.speed = keep;
    save();
    form.reset();
    checkNumber(false);
    $$("[aria-invalid]").forEach((el) => el.removeAttribute("aria-invalid"));
    $$(".field-error").forEach((el) => { el.hidden = true; });
    resultsEl.innerHTML = "";
    statusEl.textContent = "Choose a subject and select Search to see sections.";
    $("#ctl-participant").value = "";
    $("#ctl-race").checked = false;
    $("#ctl-hold").checked = false;
    $("#ctl-count").textContent = "0";
    $("#proto-controls").open = false;
    location.hash = "#/home";
    route();
    announce("Prototype reset for the next participant.");
  });

  /* A click that lands on nothing interactive is logged as a possible dead click */
  document.addEventListener("click", (e) => {
    if (e.target.closest("a, button, input, select, label, summary, textarea, dialog, .proto-controls")) return;
    const el = e.target.closest("[id], h1, h2, h3, h4, dt, dd, th, td, li, p, span") || e.target;
    const desc = `${el.tagName.toLowerCase()}${el.id ? "#" + el.id : ""}: ${(el.textContent || "").trim().slice(0, 40)}`;
    log("click_noninteractive", desc);
  });

  /* ------------------------------------------------------------------ *
   * Boot
   * ------------------------------------------------------------------ */
  if (new URLSearchParams(location.search).has("reset")) { state = freshState(); save(); }
  window.addEventListener("hashchange", route);
  if (!location.hash) history.replaceState(null, "", "#/home");
  route();
})();
