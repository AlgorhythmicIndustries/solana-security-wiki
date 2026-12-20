(function () {
  var KEY = "solana-security-wiki-theme";

  var SUN =
    '<svg class="theme-toggle-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"></circle><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"></path></svg>';
  var MOON =
    '<svg class="theme-toggle-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path></svg>';

  function currentTheme() {
    return document.documentElement.getAttribute("data-theme") === "dark"
      ? "dark"
      : "light";
  }

  function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    try {
      localStorage.setItem(KEY, theme);
    } catch (e) {
      /* private mode */
    }
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      meta.setAttribute("content", theme === "dark" ? "#0c1516" : "#f6fbfa");
    }
    syncToggle(theme);
  }

  function syncToggle(theme) {
    var btn = document.getElementById("theme-toggle");
    if (!btn) return;
    var isDark = theme === "dark";
    btn.setAttribute(
      "aria-label",
      isDark ? "Switch to light mode" : "Switch to dark mode",
    );
    btn.setAttribute("title", isDark ? "Light mode" : "Dark mode");
    btn.innerHTML =
      (isDark ? SUN : MOON) +
      '<span class="theme-toggle-label">' +
      (isDark ? "Light" : "Dark") +
      "</span>";
  }

  function setupNavigation(toggle) {
    const sidebar = document.querySelector(".sidebar");
    if (!sidebar) return;

    const header = document.createElement("header");
    header.className = "site-header";
    header.innerHTML = `
      <div class="header-inner">
        <a class="brand" href="/">Solana Security Wiki</a>
        <nav aria-label="Main">
          <div class="primary-links">
            <a href="/">Timeline</a>
            <a href="/investigations" aria-current="page">Investigations</a>
            <a href="/trends">Trends</a>
            <a href="/checklist">Checklist</a>
          </div>
          <details class="nav-menu">
            <summary aria-label="Menu">
              <span>Resources ⌄</span>
              <span class="mobile-menu summary-icon" aria-hidden="true">☰</span>
            </summary>
            <div class="nav-popover">
              <div class="mobile-menu"></div>
              <a href="/simds">Security SIMDs</a>
              <a href="/quantum-migration">Quantum migration</a>
              <a href="/videos">Video resources</a>
              <a href="/resources">Tools &amp; audit reports</a>
              <a href="/resources#references">References &amp; surveys</a>
            </div>
          </details>
        </nav>
      </div>`;
    const menu = header.querySelector("details");
    const mobileLinks = menu.querySelector(".nav-popover .mobile-menu");
    for (const link of header.querySelectorAll(".primary-links a")) {
      mobileLinks.append(link.cloneNode(true));
    }
    header.querySelector(".header-inner").append(toggle);
    sidebar.replaceWith(header);
    const closeOutside = (event) => {
      if (!menu.contains(event.target)) menu.open = false;
    };
    document.addEventListener("pointerdown", closeOutside);
    document.addEventListener("focusin", closeOutside);
    menu.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        menu.open = false;
        menu.querySelector("summary").focus();
      }
    });
  }

  var btn = document.getElementById("theme-toggle");
  if (btn) {
    setupNavigation(btn);
    let theme = "dark";
    try {
      if (localStorage.getItem(KEY) === "light") theme = "light";
    } catch {
      /* Use the default when storage is unavailable. */
    }
    applyTheme(theme);
    btn.addEventListener("click", function () {
      applyTheme(currentTheme() === "dark" ? "light" : "dark");
    });
  }
})();

/* ---- Funds-flow figure (figure.flowmap): stage stepper + tooltips ---- */
(function () {
  document.querySelectorAll("figure.flowmap").forEach(function (fig) {
    var tipsEl = fig.querySelector("script.fm-tips"), capsEl = fig.querySelector("script.fm-caps");
    if (!tipsEl || !capsEl) return;
    var tips = JSON.parse(tipsEl.textContent), caps = JSON.parse(capsEl.textContent);
    var box = fig.querySelector(".fm-scroll"), cap = fig.querySelector(".fm-cap");
    var tt = document.createElement("div"), pinned = null;
    tt.className = "fm-tt"; tt.hidden = true; box.appendChild(tt);
    function place(el, ev) {
      var b = box.getBoundingClientRect(), r = el.getBoundingClientRect();
      var x = ev && ev.clientX ? ev.clientX : r.left + r.width / 2, y = ev && ev.clientY ? ev.clientY : r.top + r.height / 2;
      var left = x - b.left + box.scrollLeft + 14, top = y - b.top + 14;
      var maxLeft = box.scrollLeft + box.clientWidth - tt.offsetWidth - 4;
      if (left > maxLeft) left = x - b.left + box.scrollLeft - tt.offsetWidth - 14;
      tt.style.left = Math.max(box.scrollLeft + 4, Math.min(left, maxLeft)) + "px";
      tt.style.top = Math.max(4, Math.min(top, box.clientHeight - tt.offsetHeight - 4)) + "px";
    }
    function show(el, ev) { tt.innerHTML = tips[+el.dataset.i]; tt.hidden = false; place(el, ev); }
    function unpin() { if (pinned) pinned.classList.remove("fm-pin"); pinned = null; tt.classList.remove("fm-pinned"); tt.hidden = true; }
    fig.querySelectorAll("[data-i]").forEach(function (el) {
      function pin(e) { e.stopPropagation(); unpin(); pinned = el; el.classList.add("fm-pin"); show(el, e); tt.classList.add("fm-pinned"); }
      el.addEventListener("mousemove", function (e) { if (!pinned) show(el, e); });
      el.addEventListener("mouseleave", function () { if (!pinned) tt.hidden = true; });
      el.addEventListener("focus", function () { if (!pinned) show(el); });
      el.addEventListener("blur", function () { if (!pinned) tt.hidden = true; });
      el.addEventListener("click", pin);
      el.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); pin(e); }
        if (e.key === "Escape") unpin();
      });
    });
    document.addEventListener("click", function (e) { if (pinned && !tt.contains(e.target)) unpin(); });
    fig.querySelectorAll(".fm-steps button").forEach(function (b) {
      b.addEventListener("click", function () {
        var s = b.dataset.s;
        fig.querySelectorAll(".fm-steps button").forEach(function (o) { o.setAttribute("aria-pressed", o === b ? "true" : "false"); });
        fig.classList.toggle("fm-focus", s !== "0");
        fig.querySelectorAll("svg [data-stage]").forEach(function (el) {
          el.classList.toggle("fm-on", s === "0" || el.dataset.stage.split(" ").indexOf(s) >= 0);
        });
        cap.textContent = caps[s]; unpin();
      });
    });
  });
})();

// Reports span several templates, some with collapsible sections.
(function () {
  const article = document.querySelector(".main > .article");
  if (!article) return;
  const nav = document.createElement("nav");
  nav.className = "report-nav";
  nav.setAttribute("aria-label", "Report sections");
  const title = document.createElement("h2");
  title.textContent = "On this page";
  nav.append(title);
  article.querySelectorAll(":scope > .article-section").forEach((section, index) => {
    const heading = section.querySelector("h2");
    if (!heading) return;
    if (!section.id) section.id = "report-section-" + (index + 1);
    const link = document.createElement("a");
    link.href = "#" + section.id;
    link.textContent = heading.textContent;
    link.addEventListener("click", () => {
      const fold = section.querySelector(":scope > details.section-fold");
      if (fold) fold.open = true;
    });
    nav.append(link);
  });
  if (nav.childElementCount > 1) article.before(nav);
})();
