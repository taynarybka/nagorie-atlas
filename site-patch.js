/* site-patch.js — примечания к сборке 13.8.0-fix1 на главной «Полевого справочника».
   Подключается после guide.js; ничего не ломает, только добавляет блок .patchnote. */
(function () {
  'use strict';
  var note = '<div class="patchnote"><h2>Сборка 13.8.0-fix1 — что исправлено в стартовом квесте</h2><ul>' +
    '<li><b>Гринготтс (шаг 3/11).</b> Покажи письмо кассиру: в зоне банка нажми ПКМ с письмом в руке — письмо откроется, и этап сразу засчитается (раньше этап не срабатывал). Shift + ПКМ пустой рукой по кассиру тоже работает.</li>' +
    '<li><b>Письмо «Первое сентября».</b> Страница 4 больше не обрезается: «Кнопка помощи вернёт на маршрут. Вдвоём — встречайтесь на перроне».</li>' +
    '<li><b>Подсказки.</b> Напоминание «Нужна подсказка? T → …» приходит раз в 3 минуты, а не каждые 50 секунд.</li>' +
    '</ul></div>';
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
