/* Daftar "Dalam Perjalanan" (#segera): baca data/segera.json, gambar ulang
 * baris-barisnya. Gagal dimuat = baris hardcoded di HTML tetap tampil. */
(function () {
  "use strict";
  var host = document.querySelector("#segera .soon-list");
  if (!host) return;

  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }

  fetch("data/segera.json", { cache: "no-store" })
    .then(function (r) {
      if (!r.ok) throw new Error("HTTP " + r.status);
      return r.json();
    })
    .then(function (data) {
      var rows = (data && data.rows) || [];
      if (!rows.length) return;
      var html = "";
      rows.forEach(function (w) {
        html += '<div class="soon-row"><h3>' + esc(w.title || "") + "</h3>" +
          "<p>" + esc(w.text || "") + "</p>" +
          '<span class="tag-soon">' + esc(w.tag || "") + "</span></div>";
      });
      host.innerHTML = html;
    })
    .catch(function () { /* biarkan baris hardcoded */ });
})();
