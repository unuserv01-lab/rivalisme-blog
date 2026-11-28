/* RIVALISME — tema terang / gelap.
   Pilihan tersimpan di localStorage ('rivalisme-theme').
   Gambar patung punya dua versi: data-light (krem) dan data-dark (hitam doff). */
(function () {
  var KEY = 'rivalisme-theme';
  function saved() {
    try { var t = localStorage.getItem(KEY); if (t === 'light' || t === 'dark') return t; } catch (e) {}
    return 'light';
  }
  function apply(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    try { localStorage.setItem(KEY, theme); } catch (e) {}
    var imgs = document.querySelectorAll('img[data-light][data-dark]');
    for (var i = 0; i < imgs.length; i++) {
      imgs[i].src = theme === 'dark' ? imgs[i].getAttribute('data-dark') : imgs[i].getAttribute('data-light');
    }
    var btn = document.getElementById('themeToggle');
    if (btn) btn.textContent = theme === 'dark' ? '\u2600 Terang' : '\u263E Gelap';
  }
  function init() {
    apply(saved());
    var btn = document.getElementById('themeToggle');
    if (btn) btn.addEventListener('click', function () { apply(saved() === 'dark' ? 'light' : 'dark'); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
