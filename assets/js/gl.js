/* GL Dining — shared interactions (no dependencies) */
(function () {
  "use strict";

  /* Where forms are delivered. Developer: replace with the owners' address /
     form endpoint (e.g. Formspree, Netlify Forms, or a small serverless mailer). */
  var GL_CONFIG = {
    recipient: "clairekiesling@gmail.com",       // Temporary email for testing, switch with owner's email
    endpoint: "https://formspree.io/f/xkjbwrow"     
  };
  window.GL_CONFIG = GL_CONFIG;

  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Hours + open now (America/Chicago) ---------- */
  var HOURS = {
    // 0 = Sunday ... 6 = Saturday. Closing after midnight counts past 24 (26 = 2am the next day).
    library: { 0: [11, 24], 1: [11, 24], 2: [11, 24], 3: [11, 24], 4: [11, 24], 5: [11, 26], 6: [11, 26] }
  };
  /* Closing hour if open right now (checks last night's late close first), otherwise null */
  function openUntil(week, now) {
    var prev = week[(now.day + 6) % 7], today = week[now.day];
    if (prev && prev[1] > 24 && now.hour < prev[1] - 24) return prev[1];
    if (today && now.hour >= today[0] && now.hour < today[1]) return today[1];
    return null;
  }
  function normanNow() {
    try {
      var parts = new Intl.DateTimeFormat("en-US", { timeZone: "America/Chicago", weekday: "short", hour: "numeric", minute: "numeric", hour12: false }).formatToParts(new Date());
      var map = {}; parts.forEach(function (p) { map[p.type] = p.value; });
      var days = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
      var h = parseInt(map.hour, 10) % 24;
      return { day: days[map.weekday], hour: h + parseInt(map.minute, 10) / 60 };
    } catch (e) { var d = new Date(); return { day: d.getDay(), hour: d.getHours() + d.getMinutes() / 60 }; }
  }
  function fmt(h) { h = h > 24 ? h - 24 : h; if (h === 24) return "midnight"; var ap = h >= 12 ? "pm" : "am"; var hh = h % 12 || 12; return hh + ap; }
  $$("[data-status]").forEach(function (el) {
    var key = el.getAttribute("data-status"); if (!HOURS[key]) return; var now = normanNow(); var today = HOURS[key][now.day];
    var until = openUntil(HOURS[key], now), open = until !== null;
    el.classList.add(open ? "open" : "closed");
    if (open) { el.textContent = "Open now · until " + fmt(until); }
    else {
      var opensAt = now.hour < today[0] ? today[0] : HOURS[key][(now.day + 1) % 7][0];
      el.textContent = "Closed · opens " + fmt(opensAt) + (now.hour < today[0] ? " today" : " tomorrow");
    }
  });
  /* "Today 11am–Midnight" with the full week on hover (laptop) or tap (phone).
     Markup: <span class="hours-pop [hours-up]" data-hours="library" [data-hours-style="pill"]></span> */
  var DAY_NAMES = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  function fmtCap(h) { h = h > 24 ? h - 24 : h; if (h === 24 || h === 0) return "Midnight"; if (h === 12) return "Noon"; var ap = h >= 12 ? "pm" : "am"; return (h % 12 || 12) + ap; }
  function rangeText(r) { return r ? fmtCap(r[0]) + "–" + fmtCap(r[1]) : "Closed"; }
  var chevron = '<svg class="ico hours-chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>';
  var openPops = [];
  function closePop(pop) { pop.classList.remove("is-open"); pop.querySelector(".hours-btn").setAttribute("aria-expanded", "false"); }
  $$("[data-hours]").forEach(function (pop, idx) {
    var key = pop.getAttribute("data-hours"), week = HOURS[key]; if (!week) return;
    var now = normanNow(), today = week[now.day];
    var open = openUntil(week, now) !== null;
    var pill = pop.getAttribute("data-hours-style") === "pill";
    var id = "hours-list-" + idx;
    var rows = "";
    for (var d = 0; d < 7; d++) {
      rows += '<tr' + (d === now.day ? ' class="today"' : "") + '><th scope="row">' + DAY_NAMES[d] + (d === now.day ? ' <span class="today-tag">Today</span>' : "") + "</th><td>" + rangeText(week[d]) + "</td></tr>";
    }
    pop.innerHTML =
      '<button type="button" class="hours-btn' + (pill ? " status " + (open ? "open" : "closed") : "") + '" aria-expanded="false" aria-controls="' + id + '">' +
      '<span class="sr-only">' + (open ? "Open now. " : "Closed now. ") + "</span>" +
      "Today " + rangeText(today) + chevron + "</button>" +
      '<div class="hours-list" id="' + id + '" role="group" aria-label="Hours for every day"><table><tbody>' + rows + "</tbody></table></div>";
    var btn = pop.querySelector(".hours-btn");
    btn.addEventListener("click", function (e) {
      e.stopPropagation();
      var willOpen = !pop.classList.contains("is-open");
      openPops.forEach(closePop);
      if (willOpen) { pop.classList.add("is-open"); btn.setAttribute("aria-expanded", "true"); }
    });
    openPops.push(pop);
  });
  if (openPops.length) {
    document.addEventListener("click", function (e) { openPops.forEach(function (p) { if (!p.contains(e.target)) closePop(p); }); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") openPops.forEach(function (p) { if (p.classList.contains("is-open")) { closePop(p); p.querySelector(".hours-btn").focus(); } }); });
  }

  $$(".hours[data-today]").forEach(function (t) {
    var d = normanNow().day; var row = $('tr[data-day="' + d + '"]', t); if (row) row.classList.add("today");
  });

  /* ---------- Campus map: aerial view + walking route to The Library ---------- */
  var mapEl = document.getElementById("campus-map");
  if (mapEl && window.L) {
    // Walking route, Bizzell Library → north on Elm Ave → west on Boyd St → 607 W Boyd St
    // (from OpenStreetMap walking directions). Points are [lat, lng].
    var ROUTE = [[35.207683,-97.44556],[35.207684,-97.446076],[35.207474,-97.44608],[35.207476,-97.44652],[35.207847,-97.446524],[35.208098,-97.446531],[35.2081,-97.446792],[35.208289,-97.447033],[35.20869,-97.447542],[35.208953,-97.447516],[35.209102,-97.447696],[35.209151,-97.447815],[35.20956,-97.447808],[35.209727,-97.447812],[35.210489,-97.447802],[35.210491,-97.447864],[35.210946,-97.447867],[35.211145,-97.447894],[35.211134,-97.449011],[35.211136,-97.449479],[35.211261,-97.449479]];
    var LIB = ROUTE[ROUTE.length - 1], START = ROUTE[0];
    var touch = window.matchMedia && window.matchMedia("(pointer: coarse)").matches;
    var map = L.map(mapEl, { scrollWheelZoom: false, dragging: !touch, tap: false, zoomControl: false, attributionControl: true });
    L.control.zoom({ position: "topright" }).addTo(map);
    L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}", {
      maxZoom: 19, attribution: "Imagery © Esri, Maxar, Earthstar Geographics"
    }).addTo(map);
    L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Transportation/MapServer/tile/{z}/{y}/{x}", { maxZoom: 19, opacity: .55 }).addTo(map);
    // Bold route: dark casing under a bright line so it reads on the photo
    L.polyline(ROUTE, { color: "#2B1D14", weight: 12, opacity: .75, lineJoin: "round", lineCap: "round", interactive: false }).addTo(map);
    L.polyline(ROUTE, { color: "#F2B544", weight: 7, opacity: 1, lineJoin: "round", lineCap: "round", interactive: false }).addTo(map);
    function label(latlng, html, cls, anchor) {
      return L.marker(latlng, { interactive: false, keyboard: false, icon: L.divIcon({ className: "map-label " + cls, html: html, iconSize: null, iconAnchor: anchor || [0, 0] }) }).addTo(map);
    }
    label(LIB, '<span class="pin-dot"></span><span class="pin-txt"><b>The Library</b>607 W Boyd St</span>', "map-lib");
    label(START, '<span class="pin-dot"></span><span class="pin-txt"><b>Bizzell Library</b>OU campus</span>', "map-start");
    if (mapEl.offsetWidth > 520) label([35.2059, -97.4425], '<span class="pin-txt">Memorial Stadium</span>', "map-place");
    map.fitBounds(L.latLngBounds(ROUTE).extend([35.2059, -97.4425]), { padding: [36, 36] });
  }

  /* ---------- Photo slideshow (home hub) ---------- */
  var groups = $$(".slides");
  if (groups.length) {
    var tick = 0, playing = !reduceMotion, pauseBtn = $(".pause-btn");
    function showAll() {
      groups.forEach(function (g) {
        var sl = $$(".slide", g), n = tick % sl.length;
        sl.forEach(function (x, k) { x.classList.toggle("is-active", k === n); x.setAttribute("aria-hidden", k === n ? "false" : "true"); });
      });
    }
    function syncPause() {
      if (!pauseBtn) return;
      pauseBtn.setAttribute("aria-label", playing ? "Pause photo slideshows" : "Play photo slideshows");
      $(".pause-txt", pauseBtn).textContent = playing ? "Pause photos" : "Play photos";
      $(".pause-ico", pauseBtn).innerHTML = playing ? '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="5" width="4" height="14" rx="1" fill="currentColor"/><rect x="14" y="5" width="4" height="14" rx="1" fill="currentColor"/></svg>' : '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z" fill="currentColor"/></svg>';
    }
    if (pauseBtn) pauseBtn.addEventListener("click", function () { playing = !playing; syncPause(); });
    setInterval(function () { if (playing) { tick++; showAll(); } }, 6000);
    showAll(); syncPause();
  }

  /* ---------- Tabs (ARIA pattern + #hash deep links) ---------- */
  $$("[data-tabs]").forEach(function (root) {
    var tabs = $$('[role="tab"]', root);
    var panels = tabs.map(function (t) { return document.getElementById(t.getAttribute("aria-controls")); });
    function select(tab, focus, push) {
      tabs.forEach(function (t, k) {
        var on = t === tab;
        t.setAttribute("aria-selected", on ? "true" : "false");
        t.tabIndex = on ? 0 : -1;
        panels[k].hidden = !on;
      });
      if (focus) tab.focus();
      if (push) { try { history.replaceState(null, "", "#" + tab.dataset.hash); } catch (e) {} }
    }
    tabs.forEach(function (t, k) {
      t.addEventListener("click", function () { select(t, false, true); });
      t.addEventListener("keydown", function (e) {
        var n = null;
        if (e.key === "ArrowRight") n = tabs[(k + 1) % tabs.length];
        if (e.key === "ArrowLeft") n = tabs[(k - 1 + tabs.length) % tabs.length];
        if (e.key === "Home") n = tabs[0];
        if (e.key === "End") n = tabs[tabs.length - 1];
        if (n) { e.preventDefault(); select(n, true, true); }
      });
    });
    function fromHash() {
      var h = (location.hash || "").replace("#", "");
      var t = tabs.filter(function (x) { return x.dataset.hash === h; })[0];
      select(t || tabs[0], false, false);
    }
    window.addEventListener("hashchange", fromHash);
    fromHash();
    // Links elsewhere on the page that open a tab
    $$("[data-open-tab]").forEach(function (a) {
      a.addEventListener("click", function (e) {
        var t = tabs.filter(function (x) { return x.dataset.hash === a.dataset.openTab; })[0];
        if (t) { e.preventDefault(); select(t, false, true); var top = root.getBoundingClientRect().top + window.scrollY - 70; window.scrollTo({ top: top, behavior: reduceMotion ? "auto" : "smooth" }); }
      });
    });
  });

  /* ---------- Menu: section switcher + dietary filters ---------- */
  $$("[data-menu]").forEach(function (menu) {
    var segBtns = $$("[data-section]", menu), groups = $$("[data-group]", menu);
    segBtns.forEach(function (b) {
      b.addEventListener("click", function () {
        segBtns.forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
        groups.forEach(function (g) { g.hidden = g.dataset.group !== b.dataset.section; });
      });
    });
    var chips = $$("[data-diet]", menu), live = $("[data-menu-live]", menu);
    chips.forEach(function (c) {
      c.addEventListener("click", function () {
        c.setAttribute("aria-pressed", c.getAttribute("aria-pressed") === "true" ? "false" : "true");
        var active = chips.filter(function (x) { return x.getAttribute("aria-pressed") === "true"; }).map(function (x) { return x.dataset.diet; });
        var shown = 0;
        $$(".menu-item", menu).forEach(function (it) {
          var tags = (it.dataset.tags || "").split(" ");
          var ok = active.every(function (a) { return tags.indexOf(a) > -1; });
          it.hidden = !ok; if (ok && !it.closest("[data-group]").hidden) shown++;
        });
        $$(".menu-group", menu).forEach(function (g) {
          var any = $$(".menu-item", g).some(function (it) { return !it.hidden; });
          g.querySelector(".empty") && (g.querySelector(".empty").hidden = any);
        });
        if (live) live.textContent = active.length ? shown + " dishes match" : "Showing all dishes";
      });
    });
  });

  /* ---------- Call popover: close on outside click / Esc ---------- */
  $$(".call-menu").forEach(function (dt) {
    document.addEventListener("click", function (e) { if (dt.open && !dt.contains(e.target)) dt.open = false; });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && dt.open) { dt.open = false; dt.querySelector("summary").focus(); } });
  });

  /* ---------- Mobile nav sheet ---------- */
  var toggle = $(".menu-toggle"), sheet = $("#mobile-nav");
  if (toggle && sheet) {
    var closeBtn = $(".mnav-close", sheet);
    function openNav() { sheet.hidden = false; toggle.setAttribute("aria-expanded", "true"); document.body.style.overflow = "hidden"; (sheet.querySelector("a") || closeBtn).focus(); }
    function closeNav() { sheet.hidden = true; toggle.setAttribute("aria-expanded", "false"); document.body.style.overflow = ""; toggle.focus(); }
    toggle.addEventListener("click", openNav);
    closeBtn.addEventListener("click", closeNav);
    sheet.addEventListener("keydown", function (e) { if (e.key === "Escape") closeNav(); });
  }

  /* ---------- Toast ---------- */
  var toastEl;
  function toast(msg) {
    if (!toastEl) { toastEl = document.createElement("div"); toastEl.className = "toast"; toastEl.setAttribute("role", "status"); document.body.appendChild(toastEl); }
    toastEl.textContent = msg; toastEl.classList.add("show");
    clearTimeout(toastEl._t); toastEl._t = setTimeout(function () { toastEl.classList.remove("show"); }, 3200);
  }
  window.glToast = toast;

  /* Copy phone number (fallback where tel: links don't work) */
  $$("[data-copy]").forEach(function (b) {
    b.addEventListener("click", function () {
      var v = b.getAttribute("data-copy");
      try { navigator.clipboard.writeText(v).then(function () { toast("Copied " + v); }, function () { toast(v); }); } catch (e) { toast(v); }
    });
  });

  /* ---------- Form validation ---------- */
  function validateField(f) {
    var wrap = f.closest(".field"); if (!wrap) return true;
    var ok = f.checkValidity();
    if (f.type === "tel" && f.value) ok = ok && f.value.replace(/\D/g, "").length >= 10;
    wrap.classList.toggle("has-error", !ok);
    f.setAttribute("aria-invalid", ok ? "false" : "true");
    return ok;
  }
  function validateGroup(scope) {
    var bad = [];
    $$("input, select, textarea", scope).forEach(function (f) { if (f.closest("[hidden]") && f.closest("[hidden]") !== scope && scope.contains(f.closest("[hidden]"))) return; if (!validateField(f)) bad.push(f); });
    // required checkbox/radio groups
    $$("[data-required-group]", scope).forEach(function (g) {
      var any = $$("input", g).some(function (i) { return i.checked; });
      g.classList.toggle("has-error", !any); if (!any) bad.push($("input", g));
    });
    if (bad.length) bad[0].focus();
    return bad.length === 0;
  }
  $$("form[data-gl-form]").forEach(function (form) {
    $$("input, select, textarea", form).forEach(function (f) {
      f.addEventListener("blur", function () { if (f.value) validateField(f); });
      f.addEventListener("input", function () { if (f.closest(".has-error")) validateField(f); });
      f.addEventListener("change", function () { var g = f.closest("[data-required-group]"); if (g) g.classList.remove("has-error"); });
    });
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!validateGroup(form)) { toast("Please fix the highlighted fields"); return; }
      var btn = $('[type="submit"]', form); if (btn) { btn.disabled = true; btn.textContent = "Sending…"; }
      var data = {}; new FormData(form).forEach(function (v, k) { data[k] = data[k] ? [].concat(data[k], v) : v; });
      data._to = GL_CONFIG.recipient; data._form = form.getAttribute("data-gl-form");
      var done = function () {
        var success = document.getElementById(form.getAttribute("data-success"));
        form.hidden = true; if (success) { success.hidden = false; success.focus(); }
      };
      if (GL_CONFIG.endpoint) {
        fetch(GL_CONFIG.endpoint, { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify(data) }).then(done, function () { if (btn) { btn.disabled = false; btn.textContent = "Try again"; } toast("Couldn't send. Please call us instead."); });
      } else { setTimeout(done, 700); /* prototype: simulate send */ }
    });
  });

  /* ---------- Careers multi-step ---------- */
  var app = $("#apply-form");
  if (app) {
    var panels = $$(".step-panel", app), stepsUI = $$(".steps li"), cur = 0;
    function go(n, quiet) {
      cur = n;
      panels.forEach(function (p, k) { p.hidden = k !== n; });
      stepsUI.forEach(function (s, k) { s.className = k < n ? "done" : (k === n ? "current" : ""); if (k === n) s.setAttribute("aria-current", "step"); else s.removeAttribute("aria-current"); });
      var h = panels[n].querySelector("h3"); if (h && !quiet) { h.tabIndex = -1; h.focus(); }
      if (n === panels.length - 1) buildReview();
    }
    $$("[data-next]", app).forEach(function (b) { b.addEventListener("click", function () { if (validateGroup(panels[cur])) go(cur + 1); else toast("A few things need your attention"); }); });
    $$("[data-back]", app).forEach(function (b) { b.addEventListener("click", function () { go(cur - 1); }); });
    $$("[data-edit]", app).forEach(function (b) { b.addEventListener("click", function () { go(parseInt(b.dataset.edit, 10)); }); });

    // Weekend evenings — owners rely on Fri/Sat nights
    var wkWarn = $("#weekend-note");
    $$('input[name="weekends"]', app).forEach(function (r) { r.addEventListener("change", function () { wkWarn.hidden = r.value !== "no" || !r.checked; }); });

    function buildReview() {
      var fd = new FormData(app), get = function (k) { return fd.getAll(k).join(", ") || "—"; };
      var labels = { library: "The Library", yes: "Yes", no: "No" };
      var nice = function (v) { return v.split(", ").map(function (x) { return labels[x] || x; }).join(", "); };
      $("#review").innerHTML =
        '<dl class="review-dl">' +
        "<dt>Name</dt><dd>" + esc(get("first") + " " + get("last")) + "</dd>" +
        "<dt>Contact</dt><dd>" + esc(get("email")) + "<br>" + esc(get("phone")) + "</dd>" +
                "<dt>Roles</dt><dd>" + esc(get("role")) + "</dd>" +
        "<dt>Fri &amp; Sat nights</dt><dd>" + esc(nice(get("weekends"))) + "</dd>" +
        "<dt>Shifts picked</dt><dd>" + fd.getAll("avail").length + " shifts</dd>" +
        "<dt>Start date</dt><dd>" + esc(get("start")) + "</dd></dl>";
    }
    function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
    go(0, true);
  }

  /* ---------- Menus page: category tabs (The Library) ---------- */
  var mroot = $("[data-menus]");
  if (mroot) {
    var cTabs = $$("[data-cat]", mroot), state = { r: "library", cat: "kitchen" };
    var mpanel = $("#menu-panel");
    function render(push) {
      cTabs.forEach(function (t) { var on = t.dataset.cat === state.cat; t.setAttribute("aria-selected", on ? "true" : "false"); t.tabIndex = on ? 0 : -1; if (on) mpanel.setAttribute("aria-labelledby", t.id); });
      $$("[data-panel]", mroot).forEach(function (p) { p.hidden = p.dataset.panel !== state.r + "-" + state.cat; });
      $$("[data-fine]", mroot).forEach(function (el) { el.hidden = state.cat !== "specials"; });
      if (push) { try { history.replaceState(null, "", "#" + state.r + "-" + state.cat); } catch (e) {} }
    }
    cTabs.forEach(function (t, k) {
      t.addEventListener("click", function () { state.cat = t.dataset.cat; render(true); });
      t.addEventListener("keydown", function (e) {
        var n = null;
        if (e.key === "ArrowRight") n = cTabs[(k + 1) % cTabs.length];
        if (e.key === "ArrowLeft") n = cTabs[(k - 1 + cTabs.length) % cTabs.length];
        if (n) { e.preventDefault(); state.cat = n.dataset.cat; render(true); n.focus(); }
      });
    });
    function fromHash() { var m = (location.hash || "").match(/^#library-(kitchen|drinks|specials)$/); if (m) { state.cat = m[1]; } render(false); }
    window.addEventListener("hashchange", fromHash);
    fromHash();
  }

  /* ---------- Contact: show rating when topic is a review ---------- */
  var topic = $("[data-topic]");
  if (topic) {
    var rf = $("#rating-field");
    topic.addEventListener("change", function () { rf.hidden = topic.value !== "review"; });
    // "Leave us a review" links arrive as contact.html?topic=review#message
    if (/[?&]topic=review\b/.test(location.search)) { topic.value = "review"; rf.hidden = false; }
  }

  /* Footer year */
  $$("[data-year]").forEach(function (el) { el.textContent = new Date().getFullYear(); });
})();
