/* Categories - miroir site de l'app v54. Accueil seulement :
   barre fixe en bas Accueil / Entrainement / Match / Joueurs / Saison, toujours visible,
   une categorie a la fois (classe catview-* sur body, voir category-nav.css).
   Pas de carte « Prochain geste » : le vrai accueil s'affiche des le depart.
   Toucher une categorie pendant une seance ou une fiche quitte cette vue en un toucher ;
   le changement de hash declenche la persistance de la seance interrompue cote accueil
   (chrono et joueur actif conserves). Aucune donnee n'est supprimee : les sections
   cachees restent dans le DOM et leurs fonctions continuent de fonctionner. */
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
  function leaveRoute() {
    if (location.hash) location.hash = '';
  }
  function groupTools() {
    if (document.querySelector('details.more-tools')) return;
    var groups = [
      ['training', 'more-tools-training'],
      ['player', 'more-tools-joueurs'],
      ['org', 'more-tools-saison'],
      ['match', 'more-tools-match']
    ];
    groups.forEach(function (g) {
      var mounts = [];
      ['data-l50-mount', 'data-l52-mount'].forEach(function (attr) {
        document.querySelectorAll('[' + attr + '="' + g[0] + '"]').forEach(function (m) { mounts.push(m); });
      });
      if (!mounts.length) return;
      var first = mounts.filter(function (m) { return m.hasAttribute('data-l52-mount'); })[0] || mounts[0];
      if (!first.parentNode) return;
      var det = document.createElement('details');
      det.className = 'more-tools ' + g[1];
      var sum = document.createElement('summary');
      sum.textContent = 'Plus d\u2019outils';
      det.appendChild(sum);
      first.parentNode.insertBefore(det, first);
      mounts.forEach(function (m) { det.appendChild(m); });
    });
  }
  function mount() {
    groupTools();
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
        el.addEventListener('click', leaveRoute);
      } else {
        el = document.createElement('button');
        el.type = 'button';
        el.setAttribute('data-catview', d[0]);
        el.addEventListener('click', function () { leaveRoute(); apply(d[0], true); });
      }
      el.innerHTML = '<span aria-hidden="true">' + d[2] + '</span> ' + d[1];
      nav.appendChild(el);
    });
    document.body.insertBefore(nav, app);
    apply(initial(), false);
    hashState();
    window.addEventListener('hashchange', hashState);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount);
  else mount();
})();
