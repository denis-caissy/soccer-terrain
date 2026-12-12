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

  const leaderboard = (matches, players, tab = 'points') => {
    if (!Array.isArray(matches)) return '<p>Historique des matchs indisponible.</p>';
    const map = new Map();
    const ensure = (name, player) => {
      const key = nameKey(name);
      if (!key) return null;
      const found = map.get(key);
      if (found) { if (player && !found.player) { found.player = player; found.name = player.name; } return found; }
      const row = { key, name: player ? player.name : String(name).trim(), player: player || null, goals: 0, assists: 0, form: [] };
      map.set(key, row);
      return row;
    };
    const byId = new Map((players || []).map(pl => [pl.id, pl]));
    (players || []).forEach(pl => ensure(pl.name, pl));
    for (const match of matches) {
      if (!match || !Array.isArray(match.homeGoals) || typeof match.opponent !== 'string') continue;
      for (const goal of match.homeGoals) {
        const scorer = ensure(goal?.scorer); if (scorer) scorer.goals++;
        const assist = ensure(goal?.assist); if (assist) assist.assists++;
      }
      (Array.isArray(match.presentIds) ? match.presentIds : []).forEach(id => { const pl = byId.get(id); if (pl) ensure(pl.name, pl); });
    }
    const recent = matches.slice(0, 5);
    map.forEach(row => {
      row.form = recent.flatMap(match => {
        if (!match || !Array.isArray(match.homeGoals)) return [];
        let pts = 0;
        for (const goal of match.homeGoals) { if (nameKey(goal?.scorer) === row.key) pts++; if (nameKey(goal?.assist) === row.key) pts++; }
        const attended = row.player ? (Array.isArray(match.presentIds) && match.presentIds.includes(row.player.id)) : false;
        return pts || attended ? [{ label: 'c. ' + match.opponent, points: pts }] : [];
      });
      row.formText = row.form.length ? row.form.map(f => f.label + ' · ' + f.points + ' pt' + (f.points === 1 ? '' : 's')).join(' · ') : 'Aucun point sur les 5 derniers matchs suivis';
    });
    const metric = r => tab === 'goals' ? r.goals : tab === 'assists' ? r.assists : r.goals + r.assists;
    const rows = [...map.values()].sort((a, b) => metric(b) - metric(a) || (b.goals + b.assists) - (a.goals + a.assists) || b.goals - a.goals || a.name.localeCompare(b.name, 'fr-CA'));
    if (!rows.length) return '<p>Aucun joueur enregistré pour le moment.</p>';
    return '<ol class="leaderboard-list">' + rows.map((r, i) => {
      const photo = r.player?.photoCutoutUrl || r.player?.photoUrl;
      const photoHtml = photo && photo.indexOf('data:image/') === 0 ? '<img src="' + escape(photo) + '" alt=""/>' : '<span aria-hidden="true">' + escape((r.name || '?').trim().charAt(0).toUpperCase() || '?') + '</span>';
      return '<li><span class="leaderboard-rank">' + (i + 1) + '</span><span class="leaderboard-photo">' + photoHtml + '</span><span class="leaderboard-id"><strong>' + escape(r.name) + '</strong><span>' + escape(r.formText) + '</span></span><span class="leaderboard-nums"><strong>' + (r.goals + r.assists) + '</strong><small>' + r.goals + ' B · ' + r.assists + ' P</small></span></li>';
    }).join('') + '</ol>';
  };
  return {read, summarize, portrait, details, leaderboard};
})();
