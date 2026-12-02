/* Club Campestre · tema visual compartido por el menú y todos los juegos.
   - "original": el primer diseño de cada página.
   - "clasico":  el diseño propio de cada juego (versión 2).
   - "manga":    todos con el mismo estilo de cómic (club-theme-manga.css, encima del clásico).
   Cada página marca sus estilos con <style data-cc-design="v2|original">; aquí se activa el que toca.
   Se guarda en este dispositivo (localStorage) y se aplica antes de pintar la página. */
(function () {
  var KEY = 'cc_theme', THEMES = ['original', 'clasico', 'manga'];
  // Tema fijo: por ahora todos los juegos usan el Clásico. Los otros temas siguen aquí como opción:
  // para volver a activarlos pon LOCK = null (y vuelve a mostrar el botón ⚙️ del menú).
  var LOCK = 'clasico';
  var d = document.documentElement;
  var me = document.currentScript;
  var base = me && me.src ? me.src.replace(/[^\/]*$/, '') : '/ClubCampestre/';
  function get() { if (LOCK) return LOCK; try { var t = localStorage.getItem(KEY); return THEMES.indexOf(t) >= 0 ? t : 'clasico'; } catch (e) { return 'clasico'; } }
  var seg = location.pathname.replace(base.replace(/^https?:\/\/[^\/]+/, ''), '').split('/').filter(Boolean)[0] || 'menu';
  if (/\.html?$/.test(seg)) seg = 'menu';
  d.setAttribute('data-game', seg.toLowerCase());

  var cur = get();
  function want() { return cur === 'original' ? 'original' : 'v2'; }
  function fix(el) {
    var k = el.getAttribute && el.getAttribute('data-cc-design'); if (!k) return;
    var m = k === want() ? 'all' : 'not all';
    if (el.media !== m) el.media = m;
  }
  function fixAll() { var l = document.querySelectorAll('[data-cc-design]'); for (var i = 0; i < l.length; i++) fix(l[i]); }
  // los <style> se van leyendo mientras carga la página: se corrigen apenas aparecen (antes de pintar)
  var mo = new MutationObserver(function (ms) {
    for (var i = 0; i < ms.length; i++) for (var j = 0; j < ms[i].addedNodes.length; j++) { var n = ms[i].addedNodes[j]; if (n.nodeType === 1) fix(n); }
  });
  mo.observe(d, { childList: true, subtree: true });
  document.addEventListener('DOMContentLoaded', function () { fixAll(); mo.disconnect(); });

  function load(id, href) {
    if (document.getElementById(id)) return;
    var l = document.createElement('link'); l.id = id; l.rel = 'stylesheet'; l.href = href;
    (document.head || d).appendChild(l);
  }
  function apply(t) {
    cur = t; d.setAttribute('data-theme', t);
    if (t === 'manga') {
      load('ccFontManga', 'https://fonts.googleapis.com/css2?family=Bangers&family=Comic+Neue:wght@700&display=swap');
      load('ccThemeManga', base + 'club-theme-manga.css?v=2');
    } else { var l = document.getElementById('ccThemeManga'); if (l) l.remove(); }
    fixAll();
  }
  apply(cur);
  window.ccTheme = {
    list: [
      { id: 'original', name: 'Original', desc: 'El primer diseño' },
      { id: 'clasico', name: 'Clásico', desc: 'Cada juego con su propio estilo' },
      { id: 'manga', name: 'Manga', desc: 'Todos los juegos estilo cómic' }
    ],
    get: get,
    locked: !!LOCK,
    set: function (t) { if (LOCK || THEMES.indexOf(t) < 0) return; try { localStorage.setItem(KEY, t); } catch (e) {} apply(t); }
  };
  window.addEventListener('storage', function (e) { if (e.key === KEY) apply(get()); });
})();
