/* Arsip di beranda: baca posts.json, tampilkan daftar tulisan. */
(function () {
  "use strict";
  var host = document.getElementById("archiveList");
  if (!host) return;
  fetch("posts.json", { cache: "no-store" })
    .then(function (r) {
      if (!r.ok) throw new Error("HTTP " + r.status);
      return r.json();
    })
    .then(function (data) {
      var posts = (data && data.posts) || [];
      host.innerHTML = "";
      if (!posts.length) {
        host.innerHTML = '<div class="soon-row"><h3>Belum ada tulisan</h3></div>';
        return;
      }
      posts.forEach(function (p) {
        var row = document.createElement("div");
        row.className = "soon-row";
        var h = document.createElement("h3");
        var a = document.createElement("a");
        a.href = "posts/post.html?slug=" + encodeURIComponent(p.slug);
        a.textContent = p.title;
        h.appendChild(a);
        row.appendChild(h);
        if (p.excerpt) {
          var ex = document.createElement("p");
          ex.textContent = p.excerpt;
          row.appendChild(ex);
        }
        var tag = document.createElement("span");
        tag.className = "tag-soon";
        tag.textContent = [p.date, p.category].filter(Boolean).join(" · ");
        row.appendChild(tag);
        host.appendChild(row);
      });
    })
    .catch(function () {
      host.innerHTML = '<div class="soon-row"><h3>Daftar tulisan belum termuat</h3></div>';
    });
})();
