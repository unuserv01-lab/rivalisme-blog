/* Halaman tulisan: baca ?slug=..., render posts/<slug>.md ke template. */
(function () {
  "use strict";
  function $(id) { return document.getElementById(id); }
  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }
  function boldFirstSentence(text) {
    var i = text.indexOf(". ");
    if (i === -1) return { bold: text, rest: "" };
    return { bold: text.slice(0, i + 1), rest: text.slice(i + 1) };
  }

  var slug = new URLSearchParams(window.location.search).get("slug") || "";
  slug = slug.replace(/[^a-z0-9-]/g, "");
  var content = $("postContent");

  if (!slug) {
    content.innerHTML = '<p>Tulisan tidak ditemukan. <a href="../index.html">Kembali ke semua tulisan</a>.</p>';
    return;
  }

  /* Template ini ada di posts/, jadi "slug.md" = posts/<slug>.md. */
  fetch(slug + ".md", { cache: "no-store" })
    .then(function (r) {
      if (!r.ok) throw new Error("HTTP " + r.status);
      return r.text();
    })
    .then(function (text) {
      var parsed = window.RVL.parseFrontmatter(text);
      var d = parsed.data || {};
      var title = d.title || slug;
      var cat = $("postCat");
      cat.className = "cat-label " + (d.category_class || "cat-lab");
      cat.textContent = d.category || "";
      $("postTitle").textContent = title;
      document.title = title + " — RIVALISME.";
      var desc = $("postDesc");
      if (desc && d.description) desc.setAttribute("content", d.description);
      var meta = $("postMeta");
      meta.innerHTML = "";
      (Array.isArray(d.meta) ? d.meta : []).forEach(function (m, i) {
        meta.appendChild(el("span", i === 0 ? "read" : "", m));
      });
      content.innerHTML = window.RVL.renderMarkdown(parsed.body || "");
      var evo = $("postEvolution");
      if (d.evolution) {
        var parts = boldFirstSentence(String(d.evolution));
        var p = $("postEvolutionText");
        p.innerHTML = "";
        p.appendChild(el("b", "", parts.bold));
        if (parts.rest) p.appendChild(document.createTextNode(" " + parts.rest));
        evo.hidden = false;
      } else {
        evo.hidden = true;
      }
      window.RVL.injectGiscus(slug);
    })
    .catch(function () {
      content.innerHTML = '<p>Tulisan "' + slug + '" tidak ditemukan. <a href="../index.html">Kembali ke semua tulisan</a>.</p>';
      window.RVL.injectGiscus(slug);
    });
})();
