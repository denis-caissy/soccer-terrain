'use strict';
window.SoccerPlayerMatchStats = (() => {
  const key = 'soccer-terrain.matches.v1';
  const nameKey = name => typeof name === 'string' ? name.normalize('NFC').trim().replace(/\s+/g, ' ').toLocaleLowerCase('fr-CA') : '';
  const escape = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const read = () => {
    try {
      const matches = JSON.parse(localStorage.getItem(key) || '[]');
      return Array.isArray(matches) ? matches : null;
    } catch { return null; }
  };
  const html = (name, matches) => {
    const start = `<section class="player-match-stats" aria-label="Statistiques de match de ${escape(name)}"><h3>Matchs</h3>`;
    if (!matches) return start + '<p>Historique des matchs indisponible.</p></section>';
    const player = nameKey(name);
    let goals = 0, assists = 0;
    const rows = [];
    for (const match of matches) {
      if (!match || !Array.isArray(match.homeGoals) || !Array.isArray(match.awayGoals) || typeof match.opponent !== 'string') continue;
      let scored = 0, assisted = 0;
      for (const goal of match.homeGoals) {
        if (player && nameKey(goal?.scorer) === player) scored++;
        if (player && nameKey(goal?.assist) === player) assisted++;
      }
      if (!scored && !assisted) continue;
      goals += scored; assists += assisted;
      rows.push(`<div><strong>c. ${escape(match.opponent)} · ${match.homeGoals.length}–${match.awayGoals.length}</strong><span>${scored} ${scored === 1 ? 'but' : 'buts'} · ${assisted} ${assisted === 1 ? 'passe décisive' : 'passes décisives'}</span></div>`);
    }
    return start + `<div class="player-match-totals"><div><strong>${goals}</strong><span>Buts</span></div><div><strong>${assists}</strong><span>Passes décisives</span></div><div><strong>${goals + assists}</strong><span title="Buts + passes décisives">Points</span></div></div>` + (rows.length ? `<details><summary>Par match</summary><div class="player-match-rows">${rows.join('')}</div></details>` : '<p>Aucun but ni passe décisive enregistré à ce nom.</p>') + '</section>';
  };
  return {read, html};
})();
