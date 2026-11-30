/* Club Campestre · tema visual compartido por el menú y todos los juegos.
   - "clasico": cada juego con su propio diseño.
   - "manga": todos con el mismo estilo de cómic/manga (club-theme-manga.css).
   Se guarda en este dispositivo (localStorage) y se aplica antes de pintar la página. */
(function () {
  var KEY = 'cc_theme', THEMES = ['clasico', 'manga'];
  var d = document.documentElement;
  var me = document.currentScript;
  var base = me && me.src ? me.src.replace(/[^\/]*$/, '') : '/ClubCampestre/';
  function get() { try { var t = localStorage.getItem(KEY); return THEMES.indexOf(t) >= 0 ? t : 'clasico'; } catch (e) { return 'clasico'; } }
  // nombre del juego según la carpeta (bingo, wolvesville, monopoly, worms, puno, bloodyroar, ranking) o "menu"
  var seg = location.pathname.replace(base.replace(/^https?:\/\/[^\/]+/, ''), '').split('/').filter(Boolean)[0] || 'menu';
  if (/\.html?$/.test(seg)) seg = 'menu';
  d.setAttribute('data-game', seg.toLowerCase());
  function load(id, href) {
    if (document.getElementById(id)) return;
    var l = document.createElement('link'); l.id = id; l.rel = 'stylesheet'; l.href = href;
    (document.head || d).appendChild(l);
  }
  function apply(t) {
    d.setAttribute('data-theme', t);
    if (t === 'manga') {
      load('ccFontManga', 'https://fonts.googleapis.com/css2?family=Bangers&family=Comic+Neue:wght@700&display=swap');
      load('ccThemeManga', base + 'club-theme-manga.css?v=1');
    }
  }
  apply(get());
  window.ccTheme = {
    list: [{ id: 'clasico', name: 'Clásico', desc: 'Cada juego con su propio diseño' }, { id: 'manga', name: 'Manga', desc: 'Todos los juegos estilo cómic' }],
    get: get,
    set: function (t) { if (THEMES.indexOf(t) < 0) return; try { localStorage.setItem(KEY, t); } catch (e) {} apply(t); if (t === 'clasico') { var l = document.getElementById('ccThemeManga'); if (l) l.remove(); } }
  };
  // si cambias el tema en otra pestaña, esta también cambia
  window.addEventListener('storage', function (e) { if (e.key === KEY) window.ccTheme.set(get()); });
})();
