/* Halaman About: render content/about.md ke #about-content. */
(function () {
  "use strict";
  fetch("content/about.md", { cache: "no-store" })
    .then(function (r) {
      if (!r.ok) throw new Error("HTTP " + r.status);
      return r.text();
    })
    .then(function (text) {
      var parsed = window.RVL.parseFrontmatter(text);
      document.getElementById("aboutContent").innerHTML =
        window.RVL.renderMarkdown(parsed.body || "");
    })
    .catch(function () {
      document.getElementById("aboutContent").innerHTML =
        "<p>Isi About belum termuat. Coba muat ulang halaman.</p>";
    });
})();
