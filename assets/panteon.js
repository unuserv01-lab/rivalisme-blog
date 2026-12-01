/* Halaman Panteon: baca data/panteon.json, gambar ulang intro, grid tokoh,
 * dan catatan penutup. Gagal dimuat = isi hardcoded di HTML tetap tampil.
 * Gambar ikut tema (data-light/data-dark) seperti theme.js. */
(function () {
  "use strict";
  var intro = document.querySelector(".panteon-intro");
  var grid = document.querySelector(".panteon-grid");
  var note = document.querySelector(".panteon-note");
  if (!intro || !grid) return;

  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }
  function theme() {
    try {
      var t = localStorage.getItem("rivalisme-theme");
      if (t === "dark" || t === "light") return t;
    } catch (e) {}
    return "light";
  }

  fetch("data/panteon.json", { cache: "no-store" })
    .then(function (r) {
      if (!r.ok) throw new Error("HTTP " + r.status);
      return r.json();
    })
    .then(function (data) {
      if (!data) return;
      var t = theme();

      /* Intro: baris 1 + baris 2 (bagian emas dibungkus span.gold). */
      var l1 = data.judul_baris_1 || "";
      var l2 = data.judul_baris_2 || "";
      var gold = data.judul_emas || "";
      var l2html = esc(l2);
      if (gold && l2.indexOf(gold) !== -1) {
        l2html = esc(l2).split(esc(gold)).join('<span class="gold">' + esc(gold) + "</span>");
      }
      intro.innerHTML =
        '<p class="page-kicker"><b>' + esc(data.kicker || "") + "</b> / " + esc(data.section || "") + "</p>" +
        "<h1>" + esc(l1) + "<br>" + l2html + "</h1>" +
        '<p class="lede">' + esc(data.lede || "") + "</p>";

      /* Grid tokoh. */
      var figs = data.figures || [];
      if (figs.length) {
        var html = "";
        figs.forEach(function (f) {
          var cls = "panteon-card";
          if (f.featured) cls += " feature";
          if (f.tall) cls += " tall";
          var src = t === "dark" ? (f.image_dark || f.image_light) : f.image_light;
          html += '<figure class="' + cls + '">' +
            '<img src="' + esc(src || "") + '"' +
            ' data-light="' + esc(f.image_light || "") + '"' +
            ' data-dark="' + esc(f.image_dark || f.image_light || "") + '"' +
            ' alt="' + esc(f.name || "") + ' — patung marmer">' +
            "<figcaption>" +
            '<span class="p-num">' + esc(f.num || "") + "</span>" +
            "<h2>" + esc(f.name || "") + "</h2>" +
            '<p class="p-title">' + esc(f.title || "") + "</p>" +
            '<p class="p-line">' + esc(f.line || "") + "</p>" +
            "</figcaption></figure>";
        });
        grid.innerHTML = html;
      }

      if (note && data.note) note.textContent = data.note;
    })
    .catch(function () { /* biarkan isi hardcoded */ });
})();
