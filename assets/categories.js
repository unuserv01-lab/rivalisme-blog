/* Kartu kategori di beranda (#categories): baca data/categories.json,
 * gambar ulang grid. Gagal dimuat = kartu hardcoded di HTML tetap tampil.
 * Gambar ikut tema (data-light/data-dark) seperti theme.js. */
(function () {
  "use strict";
  var host = document.querySelector("#categories .grid-thoughts");
  if (!host) return;

  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }
  function theme() {
    try {
      var t = localStorage.getItem("rivalisme-theme");
      if (t === "dark" || t === "light") return t;
    } catch (e) {}
    return "light";
  }

  fetch("data/categories.json", { cache: "no-store" })
    .then(function (r) {
      if (!r.ok) throw new Error("HTTP " + r.status);
      return r.json();
    })
    .then(function (data) {
      var cards = (data && data.cards) || [];
      if (!cards.length) return;
      var t = theme();
      var html = "";
      cards.forEach(function (c) {
        var img = c.image || "";
        var imgDark = c.image_dark || "";
        var src = img;
        if (imgDark) src = t === "dark" ? imgDark : img;
        html += '<article class="' + esc(c.card_class || "card") + '">' +
          '<figure class="cat-fig"><img src="' + esc(src) + '"' +
          (imgDark ? ' data-light="' + esc(img) + '" data-dark="' + esc(imgDark) + '"' : "") +
          ' alt="' + esc(c.alt || c.title || "") + '"></figure>' +
          '<span class="cat-label ' + esc(c.label_class || "cat-atelier") + '">' + esc(c.label || "") + "</span>" +
          '<h3><a href="' + esc(c.link || "#") + '">' + esc(c.title || "") + "</a></h3>" +
          '<p class="ex">' + esc(c.excerpt || "") + "</p>" +
          '<div class="meta"><span class="read">' + esc(c.badge || "") + "</span></div>" +
          "</article>";
      });
      host.innerHTML = html;
    })
    .catch(function () { /* biarkan kartu hardcoded */ });
})();
