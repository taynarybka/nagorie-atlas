/* site-patch.js — ссылки на текущую сборку на главной «Полевого справочника». */
(function () {
  'use strict';
  var note = '<div class="patchnote"><a href="index.html#new/paths">Что изменилось в «Нагорье»</a> · <a href="index.html#new/setup">Скачать мир и мод</a></div>';
  function patch() {
    var hero = document.querySelector('.hero');
    if (!hero || hero.querySelector('.patchnote')) return;
    var u = hero.querySelector('.update');
    if (u) u.insertAdjacentHTML('afterend', note);
    else hero.insertAdjacentHTML('beforeend', note);
  }
  function start() {
    patch();
    try { new MutationObserver(patch).observe(document.getElementById('stage') || document.body, { childList: true }); } catch (e) {}
    window.addEventListener('hashchange', function () { setTimeout(patch, 40); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
