/* Refonte categories - miroir site de l'app v53. Accueil seulement :
   barre Accueil / Entrainement / Match / Joueurs / Saison, une categorie a la fois
   (classe catview-* sur body, voir category-nav.css). Aucune donnee n'est supprimee :
   les sections cachees restent dans le DOM et leurs fonctions continuent de fonctionner. */
(function () {
  var KEY = 'soccer-terrain.category.v1';
  var VIEWS = ['accueil', 'entrainement', 'joueurs', 'saison'];
  function initial() {
    try {
      var q = new URLSearchParams(location.search).get('cat');
      if (q && VIEWS.indexOf(q) >= 0) return q;
    } catch (e) { /* ignore */ }
    try {
      var s = localStorage.getItem(KEY);
      if (s && VIEWS.indexOf(s) >= 0) return s;
    } catch (e) { /* ignore */ }
    return 'accueil';
  }
  function apply(view, scrollTop) {
    VIEWS.forEach(function (v) {
      document.body.classList.toggle('catview-' + v, v === view);
    });
    document.querySelectorAll('[data-catview]').forEach(function (b) {
      b.setAttribute('aria-pressed', String(b.getAttribute('data-catview') === view));
    });
    try { localStorage.setItem(KEY, view); } catch (e) { /* ignore */ }
    if (scrollTop) window.scrollTo(0, 0);
  }
  function hashState() {
    var h = location.hash || '';
    document.body.classList.toggle('cat-session', h === '#seance');
    document.body.classList.toggle('cat-sub', !!h && h !== '#seance');
  }
  function mount() {
    var app = document.getElementById('app');
    if (!app || document.querySelector('.category-nav')) return;
    var nav = document.createElement('nav');
    nav.className = 'category-nav';
    nav.setAttribute('aria-label', 'Cat\u00e9gories');
    [['accueil', 'Accueil', '🏠'], ['entrainement', 'Entra\u00eenement', '⚽'],
     ['match', 'Match', '🏆'], ['joueurs', 'Joueurs', '👤'], ['saison', 'Saison', '📅']]
    .forEach(function (d) {
      var el;
      if (d[0] === 'match') {
        el = document.createElement('a');
        el.href = 'match.html';
        el.setAttribute('data-catview-link', 'match');
      } else {
        el = document.createElement('button');
        el.type = 'button';
        el.setAttribute('data-catview', d[0]);
        el.addEventListener('click', function () { apply(d[0], true); });
      }
      el.innerHTML = '<span aria-hidden="true">' + d[2] + '</span> ' + d[1];
      nav.appendChild(el);
    });
    var resumed = false;
    try { resumed = !!localStorage.getItem('soccer-terrain.interrupted.v1'); } catch (e) { /* ignore */ }
    var next = document.createElement('section');
    next.className = 'next-action';
    next.setAttribute('aria-label', 'Prochain geste');
    next.innerHTML = '<p class="kicker">Prochain geste</p><h2>' +
      (resumed ? 'Reprends ta s\u00e9ance l\u00e0 o\u00f9 tu l\u2019as laiss\u00e9e' : 'Pr\u00eat pour le terrain ?') +
      '</h2><div class="next-action-row">' +
      '<button type="button" class="primary" data-nextview="entrainement">Pr\u00e9parer l\u2019entra\u00eenement</button>' +
      '<a class="next-action-link" href="match.html">Ouvrir un match</a>' +
      '<button type="button" data-nextview="joueurs">Joueur actif</button></div>';
    next.querySelectorAll('[data-nextview]').forEach(function (b) {
      b.addEventListener('click', function () { apply(b.getAttribute('data-nextview'), true); });
    });
    document.body.insertBefore(next, app);
    document.body.insertBefore(nav, next);
    apply(initial(), false);
    hashState();
    window.addEventListener('hashchange', hashState);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount);
  else mount();
})();
