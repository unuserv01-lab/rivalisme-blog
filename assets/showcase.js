/* Halaman Showcase NovelOS: baca data/showcase.json, gambar ulang isi
 * Dashboard / Cast Bible / Settings. Gagal dimuat = isi hardcoded di HTML
 * tetap tampil (tab + filter tetap diikat). */
(function () {
  "use strict";

  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  /* Tabs: Dashboard / Cast Bible / Settings (tombolnya statis). */
  function bindTabs() {
    var tabs = document.querySelectorAll(".app-tabs button");
    tabs.forEach(function (btn) {
      btn.addEventListener("click", function () {
        tabs.forEach(function (b) { b.classList.remove("active"); });
        btn.classList.add("active");
        document.querySelectorAll(".panel").forEach(function (p) { p.classList.remove("active"); });
        var panel = document.getElementById(btn.getAttribute("data-panel"));
        if (panel) panel.classList.add("active");
      });
    });
  }

  /* Filter proyek: All / Novels / Manhwa / Video (diikat ulang tiap render). */
  function bindFilter() {
    var chips = document.querySelectorAll("#filter-chips button");
    chips.forEach(function (chip) {
      chip.addEventListener("click", function () {
        chips.forEach(function (c) { c.classList.remove("active"); });
        chip.classList.add("active");
        var f = chip.getAttribute("data-filter");
        document.querySelectorAll(".pcard").forEach(function (card) {
          card.style.display = (f === "all" || card.getAttribute("data-kind") === f) ? "" : "none";
        });
      });
    });
  }

  function projectCard(p) {
    var meta = (p.meta || []).map(function (m, i) {
      return "<span" + (i === 0 ? "" : ' class="dim"') + ">" + esc(m) + "</span>";
    }).join("");
    return '<article class="pcard" data-kind="' + esc(p.kind || "") + '">' +
      '<div class="top"><span class="code">' + esc(p.code || "") + '</span>' +
      '<span class="pill ' + esc(p.pill_class || "") + '">' + esc(p.pill || "") + "</span></div>" +
      "<h3>" + esc(p.title || "") + "</h3>" +
      '<p class="premise">' + esc(p.premise || "") + "</p>" +
      '<div class="bar"><i style="width: ' + (Number(p.progress) || 0) + '%"></i></div>' +
      '<div class="meta-chips">' + meta + "</div></article>";
  }

  function castCard(c) {
    var rows = (c.rows || []).map(function (r) {
      var v = esc(r.v || "");
      if (r.swatch) {
        v = '<span class="swatch" style="background:' + esc(r.swatch) + '"></span>' + v;
      }
      return "<div><b>" + esc(r.k || "") + "</b> — " + v + "</div>";
    }).join("");
    return '<article class="ccard">' +
      '<div class="nm"><h3>' + esc(c.name || "") + '</h3>' +
      '<span class="pill outlining">' + esc(c.pill || "") + "</span></div>" +
      '<p class="role">' + esc(c.role || "") + "</p>" +
      '<div class="rows">' + rows + "</div></article>";
  }

  function render(d) {
    var q = function (s) { return document.querySelector(s); };

    var h1 = q(".app-head h1");
    if (h1 && d.title) h1.textContent = d.title;
    var sub = q(".app-head .sub");
    if (sub && d.subtitle) sub.textContent = d.subtitle;
    var bl = q(".budget-pill .lbl");
    if (bl && d.budget_label) bl.textContent = d.budget_label;
    var bv = q(".budget-pill .val");
    if (bv && d.budget_value) bv.textContent = d.budget_value;

    var note = q(".show-note");
    if (note && d.note_html) note.innerHTML = d.note_html;

    var ht = q(".honest .t");
    if (ht && d.honest_title) ht.textContent = d.honest_title;
    var hp = q(".honest p");
    if (hp && d.honest_text) hp.textContent = d.honest_text;

    var projects = d.projects || [];
    var ph = q(".proj-head h2");
    if (ph) ph.textContent = "Projects (" + projects.length + ")";
    var pc = q(".proj-head .count");
    if (pc && d.projects_count) pc.textContent = d.projects_count;

    var chipsHost = q("#filter-chips");
    if (chipsHost && d.filters) {
      chipsHost.innerHTML = d.filters.map(function (f, i) {
        var n = f.value === "all" ? projects.length
          : projects.filter(function (p) { return p.kind === f.value; }).length;
        return '<button' + (i === 0 ? ' class="active"' : "") +
          ' data-filter="' + esc(f.value) + '">' + esc(f.label) + " (" + n + ")</button>";
      }).join("");
    }

    var cardsHost = q("#p-dashboard .cards");
    if (cardsHost && projects.length) {
      cardsHost.innerHTML = projects.map(projectCard).join("");
    }
    bindFilter();

    var castHost = q("#castBody");
    if (castHost && d.cast_groups) {
      var ch = "";
      (d.cast_groups || []).forEach(function (g) {
        ch += '<p class="cast-group">' + esc(g.name || "") + "</p>";
        (g.characters || []).forEach(function (c) { ch += castCard(c); });
      });
      var kicker = q("#p-bible .sec-kicker");
      if (kicker && d.cast_title) kicker.textContent = d.cast_title;
      castHost.innerHTML = ch;
    }

    var setHost = q("#settingsBody");
    if (setHost && d.settings) {
      var sh = "";
      d.settings.forEach(function (r) {
        sh += '<div class="srow"><span class="k">' + esc(r.k || "") + '</span><span class="v">' +
          esc(r.v || "") + (r.note ? "<small>" + esc(r.note) + "</small>" : "") + "</span></div>";
      });
      (d.settings_notes || []).forEach(function (n) {
        sh += '<p class="snote">' + n + "</p>";
      });
      var skicker = q("#p-settings .sec-kicker");
      if (skicker && d.settings_title) skicker.textContent = d.settings_title;
      setHost.innerHTML = sh;
    }
  }

  bindTabs();
  bindFilter();

  fetch("data/showcase.json", { cache: "no-store" })
    .then(function (r) {
      if (!r.ok) throw new Error("HTTP " + r.status);
      return r.json();
    })
    .then(render)
    .catch(function () { /* biarkan isi hardcoded */ });
})();
