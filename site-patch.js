/* site-patch.js — примечания к сборке 13.9.0-night на главной «Полевого справочника». */
(function () {
  'use strict';
  var note = '<div class="patchnote"><h2>Сборка 13.9.0-night — что нового</h2><ul>' +
    '<li><b>Аврика перенесена на запад.</b> Континент, школы и камины Уагаду, Двора ткачей, Кургана эха и Египта теперь западнее; климат: запад тёплый и солнечный, восток холоднее, восточный берег Аврики зеленее.</li>' +
    '<li><b>Смерть без потерь.</b> Палочка, инструменты, мешочки, книги, именные вещи и надетaя броня остаются; остальное — 70/30. Метка гибели своя у каждого игрока и мира.</li>' +
    '<li><b>Железная дорога.</b> Большая линия замкнута в кольцо, рейсовые вагонетки с авторской моделью, остановки с кнопкой отправления из сиденья, энергорельсы и освещение; ветка Хогсмид — Северный разъезд сохранена.</li>' +
    '<li><b>Зима и интерьеры.</b> Тонкое снежное припорошение и снегопад по календарю мира; настоящие кровати и личные сундуки в спальнях, обжитые дома и классы, новые парки и текстуры отделки.</li>' +
    '<li><b>Золотой след и форма.</b> Маршрут от ног по текущему этажу с пересчётом при отклонении и клавишей N; форма факультета следует за распределением.</li>' +
    '<li><b>Косой переулок после школы.</b> Вернувшиеся торговцы снова продают палочку и школьные принадлежности; кошелёк и дневник доступны через /trigger.</li>' +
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
