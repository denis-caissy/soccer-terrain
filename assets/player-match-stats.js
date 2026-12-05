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
  const summarize = (name, matches) => {
    if (!matches) return null;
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
    return {goals, assists, rows};
  };
  const portrait = (name, stats) => {
    const cells = [[stats?.goals, 'Buts'], [stats?.assists, 'Passes décisives'], [stats ? stats.goals + stats.assists : undefined, 'Points']];
    return `<div class="player-match-overlay player-match-totals" role="group" aria-label="Statistiques de match de ${escape(name)}" data-wabi-block="Statistiques de match sur le portrait">${cells.map(([value, label]) => `<div><strong>${value ?? '—'}</strong><span>${label}</span></div>`).join('')}</div>`;
  };
  const details = (name, stats) => `<section class="player-match-stats match-detail-only" aria-label="Détail des matchs de ${escape(name)}">${!stats ? '<p>Historique des matchs indisponible.</p>' : stats.rows.length ? `<details><summary>Par match</summary><div class="player-match-rows">${stats.rows.join('')}</div></details>` : '<p>Aucun but ni passe décisive enregistré à ce nom.</p>'}</section>`;
  return {read, summarize, portrait, details};
})();
