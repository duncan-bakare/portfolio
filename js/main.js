/*
  Duncan Bakare portfolio: custom JavaScript
  -------------------------------------------
  1. Theme toggle (light/dark, remembered in localStorage)
  2. Education tabs and module lists rendered from data.js
  3. Project explorer: filter, search and a detail modal (dynamic content)
  4. Live GitHub repositories from the GitHub REST API (dynamic content)
  5. Contact form validation that builds a pre-filled email
  6. Small extras: copy email, scroll reveal, navbar border, footer year
*/

(function () {
  "use strict";

  document.documentElement.classList.add("js");

  /* ---------- Helpers ---------- */

  // Escape text before putting it into innerHTML, so data can never inject markup
  function esc(value) {
    return String(value ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  const toastEl = document.getElementById("siteToast");
  const toast = toastEl ? bootstrap.Toast.getOrCreateInstance(toastEl, { delay: 2500 }) : null;
  function showToast(message) {
    if (!toast) return;
    document.getElementById("siteToastBody").textContent = message;
    toast.show();
  }

  /* =========================================================
     1. Theme toggle
     ========================================================= */
  const root = document.documentElement;
  const themeBtn = document.getElementById("themeToggle");

  function applyThemeButton(theme) {
    const icon = themeBtn.querySelector("i");
    const next = theme === "dark" ? "light" : "dark";
    icon.className = theme === "dark" ? "bi bi-sun" : "bi bi-moon";
    themeBtn.setAttribute("aria-label", "Switch to " + next + " theme");
    const tip = bootstrap.Tooltip.getInstance(themeBtn);
    if (tip) tip.setContent({ ".tooltip-inner": "Switch to " + next + " theme" });
  }

  themeBtn.addEventListener("click", function () {
    const next = root.getAttribute("data-bs-theme") === "dark" ? "light" : "dark";
    root.setAttribute("data-bs-theme", next);
    try { localStorage.setItem("theme", next); } catch (e) { /* ignore */ }
    applyThemeButton(next);
  });

  /* =========================================================
     2. Education: one tab per year, built from EDUCATION
     ========================================================= */
  function renderEducation() {
    const tabs = document.getElementById("yearTabs");
    const panes = document.getElementById("yearTabContent");
    if (!tabs || typeof EDUCATION === "undefined") return;

    const lastIndex = EDUCATION.length - 1; // open the most recent year first

    EDUCATION.forEach(function (year, i) {
      const id = "year-" + (i + 1);
      const active = i === lastIndex;

      tabs.insertAdjacentHTML("beforeend",
        '<li class="nav-item" role="presentation">' +
          '<button class="nav-link' + (active ? " active" : "") + '" id="' + id + '-tab" data-bs-toggle="tab" ' +
          'data-bs-target="#' + id + '" type="button" role="tab" aria-controls="' + id + '" aria-selected="' + active + '">' +
          esc(year.year) +
          "</button>" +
        "</li>");

      const items = year.modules.map(function (m) { return "<li>" + esc(m) + "</li>"; }).join("");

      panes.insertAdjacentHTML("beforeend",
        '<div class="tab-pane fade' + (active ? " show active" : "") + '" id="' + id + '" role="tabpanel" aria-labelledby="' + id + '-tab" tabindex="0">' +
          '<p class="text-meta small mb-2">' + esc(year.period) + (year.note ? " &middot; " + esc(year.note) : "") + "</p>" +
          '<ul class="module-list">' + items + "</ul>" +
        "</div>");
    });
  }

  /* =========================================================
     3. Project explorer
     ========================================================= */
  const grid = document.getElementById("projectGrid");
  const countEl = document.getElementById("projectCount");
  const searchInput = document.getElementById("projectSearch");
  const filterGroup = document.getElementById("projectFilters");
  const projectModalEl = document.getElementById("projectModal");
  const projectModal = projectModalEl ? new bootstrap.Modal(projectModalEl) : null;

  const state = { filter: "all", query: "", skill: null };

  function haystackOf(project) {
    return [project.title, project.context, project.summary, project.stack.join(" "), project.details.join(" ")]
      .join(" ")
      .toLowerCase();
  }

  // True if the project mentions any of the given terms
  function usesAny(project, terms) {
    const text = haystackOf(project);
    return terms.some(function (t) { return text.includes(t.toLowerCase()); });
  }

  function matches(project) {
    const inFilter = state.filter === "all" || project.categories.includes(state.filter);
    if (!inFilter) return false;
    if (state.skill && !usesAny(project, state.skill.terms)) return false;
    if (!state.query) return true;
    const text = haystackOf(project);
    return state.query.split(/\s+/).every(function (word) { return text.includes(word); });
  }

  function renderProjects() {
    if (!grid || typeof PROJECTS === "undefined") return;
    const visible = PROJECTS.filter(matches);

    if (visible.length === 0) {
      grid.innerHTML =
        '<div class="col-12"><div class="empty-state">No projects match that search. ' +
        '<button type="button" class="btn btn-link p-0 align-baseline" id="clearProjectSearch">Clear filters</button></div></div>';
      document.getElementById("clearProjectSearch").addEventListener("click", resetProjectFilters);
    } else {
      // Order: featured first, then projects with an image (full width), then a two-column grid.
      // If the grid ends on an odd card, that card spans the full row so there is no gap.
      const featured = visible.filter(function (p) { return p.featured; });
      const wide = visible.filter(function (p) { return !p.featured && p.image; });
      const rest = visible.filter(function (p) { return !p.featured && !p.image; });
      grid.innerHTML =
        featured.map(featuredCard).join("") +
        wide.map(wideCard).join("") +
        rest.map(function (p, i) {
          const lastOdd = rest.length % 2 === 1 && i === rest.length - 1;
          return projectCard(p, lastOdd ? "col-12" : "col-md-6");
        }).join("");
    }

    countEl.textContent = "Showing " + visible.length + " of " + PROJECTS.length + " projects";

    // The page height changed, so tell Scrollspy to re-measure the sections
    const spy = window.bootstrap && bootstrap.ScrollSpy.getInstance(document.body);
    if (spy) spy.refresh();
  }

  function stackTags(p, limit) {
    const shown = limit ? p.stack.slice(0, limit) : p.stack;
    return '<span class="stack-tags">' +
      shown.map(function (t) { return '<span class="badge">' + esc(t) + "</span>"; }).join("") +
      (limit && p.stack.length > limit ? '<span class="badge">+' + (p.stack.length - limit) + "</span>" : "") +
      "</span>";
  }

  function statusPill(p) {
    return '<span class="status-pill' + (p.status === "Live" ? " is-live" : "") + '">' + esc(p.status) + "</span>";
  }

  function projectCard(p, colClass) {
    return (
      '<div class="' + colClass + '">' +
        '<button type="button" class="project-card" data-project="' + esc(p.id) + '" aria-haspopup="dialog">' +
          '<span class="card-body-inner">' +
            '<span class="meta-row"><span>' + esc(p.context) + "</span>" + statusPill(p) + "</span>" +
            '<span class="card-title">' + esc(p.title) + "</span>" +
            '<span class="card-summary">' + esc(p.summary) + "</span>" +
            stackTags(p, 4) +
            '<span class="read-more">Read more <i class="bi bi-arrow-right" aria-hidden="true"></i></span>' +
          "</span>" +
        "</button>" +
      "</div>"
    );
  }

  function wideCard(p) {
    return (
      '<div class="col-12">' +
        '<button type="button" class="project-card project-wide" data-project="' + esc(p.id) + '" aria-haspopup="dialog">' +
          '<span class="card-thumb"><img src="' + esc(p.image) + '" alt="" ></span>' +
          '<span class="card-body-inner">' +
            '<span class="meta-row"><span>' + esc(p.context) + "</span>" + statusPill(p) + "</span>" +
            '<span class="card-title">' + esc(p.title) + "</span>" +
            '<span class="card-summary">' + esc(p.summary) + "</span>" +
            stackTags(p, 5) +
            '<span class="read-more">Read more <i class="bi bi-arrow-right" aria-hidden="true"></i></span>' +
          "</span>" +
        "</button>" +
      "</div>"
    );
  }

  // A small horizontal bar chart drawn with plain HTML and CSS widths
  function barChart(chart) {
    const max = Math.max.apply(null, chart.bars.map(function (b) { return b.value; }));
    return (
      '<span class="mini-chart" role="img" aria-label="' + esc(chart.label + ": " +
        chart.bars.map(function (b) { return b.name + " " + b.value + chart.unit; }).join(", ")) + '">' +
        '<span class="mini-chart-headline">' + esc(chart.headline) + "</span>" +
        '<span class="mini-chart-label">' + esc(chart.label) + "</span>" +
        chart.bars.map(function (b, i) {
          return (
            '<span class="bar-row">' +
              '<span class="bar-name">' + esc(b.name) + "</span>" +
              '<span class="bar-track"><span class="bar-fill' + (i === chart.bars.length - 1 ? " is-best" : "") +
                '" style="width:' + Math.max(4, (b.value / max) * 100).toFixed(1) + '%"></span></span>' +
              '<span class="bar-value">' + esc(b.value + chart.unit) + "</span>" +
            "</span>"
          );
        }).join("") +
      "</span>"
    );
  }

  function featuredCard(p) {
    const visual = p.image
      ? '<span class="featured-visual"><img src="' + esc(p.image) + '" alt="" ></span>'
      : (p.chart ? '<span class="featured-visual">' + barChart(p.chart) + "</span>" : "");
    return (
      '<div class="col-12">' +
        '<button type="button" class="project-card project-featured" data-project="' + esc(p.id) + '" aria-haspopup="dialog">' +
          '<span class="featured-text">' +
            '<span class="meta-row"><span>Featured &middot; ' + esc(p.context) + "</span>" + statusPill(p) + "</span>" +
            '<span class="card-title">' + esc(p.title) + "</span>" +
            '<span class="card-summary">' + esc(p.summary) + "</span>" +
            stackTags(p, 6) +
            '<span class="read-more">Read the full write-up <i class="bi bi-arrow-right" aria-hidden="true"></i></span>' +
          "</span>" +
          visual +
        "</button>" +
      "</div>"
    );
  }

  /* ---------- Skill to project links ---------- */
  const skillChip = document.getElementById("skillChip");

  function setSkill(skill) {
    state.skill = skill;
    if (skill) {
      skillChip.innerHTML = "Using " + esc(skill.label) + ' <span aria-hidden="true">&times;</span>';
      skillChip.classList.remove("d-none");
    } else {
      skillChip.classList.add("d-none");
    }
    renderProjects();
  }

  function initSkillLinks() {
    if (typeof PROJECTS === "undefined") return;
    document.querySelectorAll(".skill-list li[data-match]").forEach(function (li) {
      const terms = li.dataset.match.split("|");
      const count = PROJECTS.filter(function (p) { return usesAny(p, terms); }).length;
      if (count === 0) return;

      const label = li.textContent.trim();
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "skill-btn";
      btn.setAttribute("aria-label", label + ": show " + count + (count === 1 ? " project" : " projects"));
      btn.innerHTML = esc(label) + '<span class="skill-count" aria-hidden="true">' + count + "</span>";
      btn.addEventListener("click", function () {
        searchInput.value = "";
        state.query = "";
        state.filter = "all";
        filterGroup.querySelectorAll("[data-filter]").forEach(function (b) {
          const on = b.dataset.filter === "all";
          b.classList.toggle("active", on);
          b.setAttribute("aria-pressed", on);
        });
        setSkill({ label: label, terms: terms });
        const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        document.getElementById("projects").scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" });
        // Scrollspy can miss an instant jump, so after it has run, make sure Projects is marked
        setTimeout(function () {
          document.querySelectorAll("#siteNav .nav-link").forEach(function (a) {
            a.classList.toggle("active", a.getAttribute("href") === "#projects");
          });
        }, reduceMotion ? 150 : 900);
      });
      li.replaceChildren(btn);
      li.classList.add("is-linked");
    });

    skillChip.addEventListener("click", function () { setSkill(null); });
  }

  function setFilter(value) {
    state.filter = value;
    filterGroup.querySelectorAll("[data-filter]").forEach(function (btn) {
      const on = btn.dataset.filter === value;
      btn.classList.toggle("active", on);
      btn.setAttribute("aria-pressed", on);
    });
    renderProjects();
  }

  function resetProjectFilters() {
    searchInput.value = "";
    state.query = "";
    state.skill = null;
    skillChip.classList.add("d-none");
    setFilter("all");
  }

  function openProject(id) {
    const p = PROJECTS.find(function (x) { return x.id === id; });
    if (!p || !projectModal) return;

    document.getElementById("projectModalContext").textContent =
      p.context + (p.period ? " · " + p.period : "");
    document.getElementById("projectModalTitle").textContent = p.title;

    document.getElementById("projectModalBody").innerHTML =
      (p.image ? '<figure class="modal-figure"><img src="' + esc(p.image) + '" alt="' + esc(p.imageAlt || "") + '"></figure>' : "") +
      '<p class="lead-text mb-0">' + esc(p.summary) + "</p>" +
      (p.metric ? '<p class="metric-callout">' + esc(p.metric) + "</p>" : "") +
      '<h3 class="h6 text-uppercase subhead mt-4">What I did</h3>' +
      '<ul class="tight-list mb-4">' + p.details.map(function (d) { return "<li>" + esc(d) + "</li>"; }).join("") + "</ul>" +
      '<h3 class="h6 text-uppercase subhead">Built with</h3>' +
      '<div class="stack-tags mb-0">' + p.stack.map(function (s) { return '<span class="badge">' + esc(s) + "</span>"; }).join("") + "</div>";

    const footer = document.getElementById("projectModalFooter");
    let buttons = "";
    if (p.links && p.links.repo) {
      buttons += '<a class="btn btn-outline-ink" href="' + esc(p.links.repo) + '" target="_blank" rel="noopener">View code</a>';
    }
    if (p.links && p.links.live) {
      buttons += '<a class="btn btn-accent" href="' + esc(p.links.live) + '" target="_blank" rel="noopener">Open live site</a>';
    }
    buttons += '<button type="button" class="btn btn-outline-ink" data-bs-dismiss="modal">Close</button>';
    footer.innerHTML = buttons;

    projectModal.show();
  }

  function initProjects() {
    if (!grid) return;

    filterGroup.addEventListener("click", function (e) {
      const btn = e.target.closest("[data-filter]");
      if (btn) setFilter(btn.dataset.filter);
    });

    // Debounce: wait until typing pauses before re-rendering
    let timer;
    searchInput.addEventListener("input", function () {
      clearTimeout(timer);
      timer = setTimeout(function () {
        state.query = searchInput.value.trim().toLowerCase();
        renderProjects();
      }, 150);
    });

    // Event delegation: one listener handles every card, including re-rendered ones
    grid.addEventListener("click", function (e) {
      const card = e.target.closest("[data-project]");
      if (card) openProject(card.dataset.project);
    });

    renderProjects();
  }

  /* =========================================================
     4. Live GitHub repositories
     ========================================================= */
  const LANG_COLOURS = {
    Python: "#3572A5", JavaScript: "#f1e05a", TypeScript: "#3178c6", HTML: "#e34c26",
    CSS: "#663399", Java: "#b07219", "Jupyter Notebook": "#DA5B0B", HCL: "#844FBA",
    Shell: "#89e051", Go: "#00ADD8", Dockerfile: "#384d54",
  };
  const CACHE_KEY = "gh-repos-v1";
  const CACHE_MINUTES = 30;
  let repos = [];

  function repoSkeletons(n) {
    let html = "";
    for (let i = 0; i < n; i++) {
      html +=
        '<div class="col-md-6" aria-hidden="true"><div class="repo-card placeholder-glow">' +
          '<span class="placeholder col-6 mb-2"></span>' +
          '<span class="placeholder col-10"></span><span class="placeholder col-8 mb-3"></span>' +
          '<span class="placeholder col-4"></span>' +
        "</div></div>";
    }
    return html;
  }

  function timeAgo(iso) {
    const days = Math.floor((Date.now() - new Date(iso).getTime()) / 86400000);
    if (days < 1) return "today";
    if (days === 1) return "yesterday";
    if (days < 30) return days + " days ago";
    const months = Math.floor(days / 30);
    if (months < 12) return months + (months === 1 ? " month ago" : " months ago");
    const years = Math.floor(months / 12);
    return years + (years === 1 ? " year ago" : " years ago");
  }

  function sortRepos(list, by) {
    const copy = list.slice();
    if (by === "stars") copy.sort(function (a, b) { return b.stargazers_count - a.stargazers_count; });
    else if (by === "name") copy.sort(function (a, b) { return a.name.localeCompare(b.name); });
    else copy.sort(function (a, b) { return new Date(b.pushed_at) - new Date(a.pushed_at); });
    return copy;
  }

  function renderRepos() {
    const gridEl = document.getElementById("repoGrid");
    const by = document.getElementById("repoSort").value;
    const list = sortRepos(repos, by).slice(0, 6);

    gridEl.innerHTML = list.map(function (r) {
      const colour = LANG_COLOURS[r.language] || "var(--meta)";
      return (
        '<div class="col-md-6">' +
          '<a class="repo-card" href="' + esc(r.html_url) + '" target="_blank" rel="noopener">' +
            "<h3>" + esc(r.name) + "</h3>" +
            "<p>" + esc(r.description || "No description yet.") + "</p>" +
            '<span class="repo-meta">' +
              (r.language ? '<span><span class="lang-dot" style="background:' + colour + '"></span>' + esc(r.language) + "</span>" : "") +
              '<span><i class="bi bi-star" aria-hidden="true"></i> ' + r.stargazers_count + '<span class="visually-hidden"> stars</span></span>' +
              "<span>Updated " + timeAgo(r.pushed_at) + "</span>" +
            "</span>" +
          "</a>" +
        "</div>"
      );
    }).join("");
  }

  async function loadRepos() {
    const status = document.getElementById("repoStatus");
    const gridEl = document.getElementById("repoGrid");
    if (!gridEl) return;

    const user = (typeof PROFILE !== "undefined" && PROFILE.github) || "duncan-bakare";
    gridEl.innerHTML = repoSkeletons(4);

    // Use a recent cached copy if there is one, to stay well inside GitHub's rate limit
    try {
      const cached = JSON.parse(sessionStorage.getItem(CACHE_KEY) || "null");
      if (cached && Date.now() - cached.savedAt < CACHE_MINUTES * 60000) {
        repos = cached.data;
        finish(true);
        return;
      }
    } catch (e) { /* ignore broken cache */ }

    try {
      const res = await fetch("https://api.github.com/users/" + encodeURIComponent(user) + "/repos?per_page=100&sort=pushed", {
        headers: { Accept: "application/vnd.github+json" },
      });
      if (!res.ok) throw new Error("GitHub responded with " + res.status);
      const data = await res.json();
      repos = data.filter(function (r) { return !r.fork && !r.archived; });
      try { sessionStorage.setItem(CACHE_KEY, JSON.stringify({ savedAt: Date.now(), data: repos })); } catch (e) { /* ignore */ }
      finish(false);
    } catch (err) {
      console.warn("Could not load GitHub repositories:", err);
      status.textContent = "GitHub couldn't be reached just now.";
      gridEl.innerHTML =
        '<div class="col-12"><div class="empty-state">The repository list didn\'t load. ' +
        '<button type="button" class="btn btn-link p-0 align-baseline" id="retryRepos">Try again</button> ' +
        'or visit the profile directly.</div></div>';
      document.getElementById("retryRepos").addEventListener("click", loadRepos);
    }

    function finish(fromCache) {
      if (repos.length === 0) {
        status.textContent = "No public repositories yet.";
        gridEl.innerHTML = '<div class="col-12"><div class="empty-state">Public repositories will appear here as they are published.</div></div>';
        return;
      }
      const shown = Math.min(6, repos.length);
      status.textContent = "Showing " + shown + " of " + repos.length + " public repositories" + (fromCache ? " (cached)" : "");
      renderRepos();
    }
  }

  document.getElementById("repoSort").addEventListener("change", function () {
    if (repos.length) renderRepos();
  });

  /* =========================================================
     5. Contact details and form
     ========================================================= */
  function initContact() {
    const email = (typeof PROFILE !== "undefined" && PROFILE.email) || "";
    const phone = (typeof PROFILE !== "undefined" && PROFILE.phone) || "";
    const linkedin = (typeof PROFILE !== "undefined" && PROFILE.linkedin) || "#";

    document.querySelectorAll(".js-email-link").forEach(function (a) { a.href = "mailto:" + email; a.textContent = email; });
    document.querySelectorAll(".js-email-link-btn").forEach(function (a) { a.href = "mailto:" + email; });
    document.querySelectorAll(".js-phone-link").forEach(function (a) {
      a.href = "tel:+353" + phone.replace(/\s/g, "").replace(/^0/, "");
      a.textContent = phone;
    });
    document.querySelectorAll(".js-linkedin-link").forEach(function (a) { a.href = linkedin; });

    document.querySelectorAll(".js-copy-email").forEach(function (btn) {
      btn.addEventListener("click", async function () {
        try {
          await navigator.clipboard.writeText(email);
          showToast("Email address copied.");
        } catch (e) {
          showToast("Couldn't copy. The address is " + email);
        }
      });
    });

    const form = document.getElementById("contactForm");
    const message = document.getElementById("cfMessage");
    const counter = document.getElementById("cfCounter");

    message.addEventListener("input", function () {
      counter.textContent = message.value.length + " / 1000";
    });

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!form.checkValidity()) {
        form.classList.add("was-validated");
        const firstInvalid = form.querySelector(":invalid");
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      const name = form.name.value.trim();
      const subject = form.reason.value + " (from " + name + ")";
      const body = form.message.value.trim() + "\n\n" + name + "\n" + form.email.value.trim();

      window.location.href =
        "mailto:" + email + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);

      showToast("Opening your email app.");
      form.reset();
      form.classList.remove("was-validated");
      counter.textContent = "0 / 1000";
    });
  }

  /* =========================================================
     6. Extras
     ========================================================= */
  function initReveal() {
    const items = document.querySelectorAll(".reveal");
    if (!("IntersectionObserver" in window)) {
      items.forEach(function (el) { el.classList.add("is-visible"); });
      return;
    }
    const observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    }, { rootMargin: "0px 0px -10% 0px" });
    items.forEach(function (el) { observer.observe(el); });
    // Stagger items that share a parent so they arrive one after another
    document.querySelectorAll(".timeline").forEach(function (list) {
      list.querySelectorAll(".reveal").forEach(function (el, i) { el.style.transitionDelay = (i * 90) + "ms"; });
    });
  }

  function initNavbar() {
    const nav = document.querySelector(".site-nav");
    const onScroll = function () { nav.classList.toggle("is-scrolled", window.scrollY > 8); };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    // Close the mobile menu after a link is chosen
    const offcanvasEl = document.getElementById("navOffcanvas");
    offcanvasEl.querySelectorAll(".nav-link").forEach(function (link) {
      link.addEventListener("click", function () {
        const oc = bootstrap.Offcanvas.getInstance(offcanvasEl);
        if (oc) oc.hide();
      });
    });
  }

  // "Send a message" in the contact modal: close it, then jump to the form
  function initModalToForm() {
    const modalEl = document.getElementById("contactModal");
    let goToForm = false;
    document.getElementById("modalToContact").addEventListener("click", function () { goToForm = true; });
    modalEl.addEventListener("hidden.bs.modal", function () {
      if (!goToForm) return;
      goToForm = false;
      document.getElementById("contact").scrollIntoView();
      document.getElementById("cfName").focus({ preventScroll: true });
    });
  }

  /* ---------- Start ---------- */
  document.querySelectorAll('[data-bs-toggle="tooltip"]').forEach(function (el) {
    new bootstrap.Tooltip(el);
  });
  applyThemeButton(root.getAttribute("data-bs-theme"));
  renderEducation();
  initProjects();
  initSkillLinks();
  initContact();
  initReveal();
  initNavbar();
  initModalToForm();
  loadRepos();
  document.getElementById("year").textContent = new Date().getFullYear();
})();
