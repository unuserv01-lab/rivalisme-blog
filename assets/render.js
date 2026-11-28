/* RIVALISME — render bersama untuk halaman Markdown (post + About).
 * Memakai marked.js yang di-vendor (assets/vendor/marked.min.js), jadi
 * situs tetap jalan tanpa CDN saat dibaca.
 *
 * Konvensi penulisan (dipakai template + CMS):
 * - Judul bab: "## 01 / Judul" -> angka dibungkus <span class="num">.
 * - Bab kritik: tambah " !!" di akhir judul, mis. "## 03 / Judul !!"
 *   -> h2 mendapat class "critique" dan " !!" dihapus.
 * - Puisi: blok ```poem ... ``` -> <pre class="poem">.
 * - Frontmatter: key: "nilai", daftar diawali "- ", blok ">" / "|".
 */
(function () {
  "use strict";

  function stripQuotes(v) {
    v = v.trim();
    if (v.length >= 2 && v[0] === '"' && v[v.length - 1] === '"') {
      return v.slice(1, -1).replace(/\\"/g, '"').replace(/\\\\/g, "\\");
    }
    if (v.length >= 2 && v[0] === "'" && v[v.length - 1] === "'") {
      return v.slice(1, -1).replace(/''/g, "'");
    }
    return v;
  }

  /* Parser frontmatter YAML sederhana (cukup untuk field yang dipakai CMS). */
  function parseFrontmatter(text) {
    var data = {};
    var body = text;
    var fm = text.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/);
    if (fm) {
      var raw = fm[1];
      body = fm[2].replace(/^\r?\n/, "");
      var lines = raw.split(/\r?\n/);
      var i = 0;
      while (i < lines.length) {
        var line = lines[i];
        var m = line.match(/^([A-Za-z0-9_]+):\s*(.*)$/);
        if (!m) { i++; continue; }
        var key = m[1];
        var val = m[2].trim();
        if (val === ">" || val === "|") {
          /* blok lipat: baris-baris berindentasi di bawahnya */
          var buf = [];
          i++;
          while (i < lines.length && /^(\s+)\S/.test(lines[i])) {
            buf.push(lines[i].replace(/^\s+/, ""));
            i++;
          }
          data[key] = val === ">" ? buf.join(" ") : buf.join("\n");
          continue;
        }
        if (val === "") {
          /* daftar "- item" */
          var arr = [];
          i++;
          while (i < lines.length) {
            var lm = lines[i].match(/^\s*-\s+(.*)$/);
            if (!lm) break;
            arr.push(stripQuotes(lm[1]));
            i++;
          }
          data[key] = arr;
          continue;
        }
        data[key] = stripQuotes(val);
        i++;
      }
    }
    return { data: data, body: body };
  }

  function escapeHtml(s) {
    return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }

  /* Render Markdown -> HTML, lalu samakan dengan gaya artikel yang ada. */
  function renderMarkdown(md) {
    var html = (window.marked && window.marked.parse)
      ? window.marked.parse(md)
      : "<pre>" + escapeHtml(md) + "</pre>";
    var box = document.createElement("div");
    box.innerHTML = html;

    /* h2: "NN / Judul" -> angka jadi <span class="num">; akhiran " !!" -> critique */
    var h2s = box.querySelectorAll("h2");
    for (var i = 0; i < h2s.length; i++) {
      var h = h2s[i];
      var t = h.textContent;
      var critique = false;
      if (/ !!\s*$/.test(t)) {
        critique = true;
        t = t.replace(/ !!\s*$/, "");
      }
      var nm = t.match(/^(\d{1,2}\s*\/\s*)([\s\S]*)$/);
      if (nm) {
        h.innerHTML = '<span class="num">' + escapeHtml(nm[1].trim()) + '</span> ' + escapeHtml(nm[2]);
      } else {
        h.textContent = t;
      }
      if (critique) h.classList.add("critique");
    }

    /* blok ```poem -> <pre class="poem"> */
    var codes = box.querySelectorAll("pre > code.language-poem");
    for (var j = 0; j < codes.length; j++) {
      var code = codes[j];
      var pre = code.parentNode;
      var np = document.createElement("pre");
      np.className = "poem";
      np.textContent = code.textContent.replace(/^\n+/, "").replace(/\n+$/, "");
      pre.parentNode.replaceChild(np, pre);
    }
    return box.innerHTML;
  }

  /* ---- Giscus (komentar) ----
   * Repo + kategori diisi di GISCUS_CONFIG di bawah. repo-id dan
   * category-id BARU ADA setelah aplikasi Giscus diinstall di repo
   * (langkahnya ada di laporan; nilainya diambil dari giscus.app).
   * mapping "specific" + term = slug, supaya tiap tulisan punya
   * Discussion sendiri walau semua lewat satu template post.html.
   */
  var GISCUS_CONFIG = {
    repo: "unuserv01-lab/rivalisme-blog",
    repoId: "ISI_REPO_ID_GISCUS",
    category: "Komentar",
    categoryId: "ISI_CATEGORY_ID_GISCUS",
    mapping: "specific",
    reactionsEnabled: "1",
    emitMetadata: "0",
    inputPosition: "bottom",
    lang: "id"
  };

  function giscusReady() {
    return GISCUS_CONFIG.repoId &&
      GISCUS_CONFIG.repoId.indexOf("ISI_") !== 0 &&
      GISCUS_CONFIG.categoryId &&
      GISCUS_CONFIG.categoryId.indexOf("ISI_") !== 0;
  }

  function injectGiscus(slug) {
    var host = document.getElementById("giscus");
    if (!host) return;
    host.innerHTML = "";
    if (!giscusReady()) {
      host.innerHTML = '<p class="giscus-note">Komentar (Giscus) aktif setelah repo-id dan category-id diisi — lihat catatan pemasangan.</p>';
      return;
    }
    var theme = "light";
    try {
      if (localStorage.getItem("rivalisme-theme") === "dark") theme = "dark";
    } catch (e) {}
    var s = document.createElement("script");
    s.src = "https://giscus.app/client.js";
    s.async = true;
    s.crossOrigin = "anonymous";
    s.setAttribute("data-repo", GISCUS_CONFIG.repo);
    s.setAttribute("data-repo-id", GISCUS_CONFIG.repoId);
    s.setAttribute("data-category", GISCUS_CONFIG.category);
    s.setAttribute("data-category-id", GISCUS_CONFIG.categoryId);
    s.setAttribute("data-mapping", GISCUS_CONFIG.mapping);
    s.setAttribute("data-term", slug);
    s.setAttribute("data-reactions-enabled", GISCUS_CONFIG.reactionsEnabled);
    s.setAttribute("data-emit-metadata", GISCUS_CONFIG.emitMetadata);
    s.setAttribute("data-input-position", GISCUS_CONFIG.inputPosition);
    s.setAttribute("data-theme", theme);
    s.setAttribute("data-lang", GISCUS_CONFIG.lang);
    host.appendChild(s);
  }

  window.RVL = {
    parseFrontmatter: parseFrontmatter,
    renderMarkdown: renderMarkdown,
    injectGiscus: injectGiscus,
    giscusReady: giscusReady
  };
})();
