'use strict';
(() => {
  const team = 'Haute-Saint-Charles';
  const storageKey = 'soccer-terrain.matches.v1';
  const el = (id) => document.getElementById(id);
  const form = el('match-form'), opponent = el('opponent'), homeScore = el('home-score'), awayScore = el('away-score');
  const cancel = el('cancel-edit'), save = el('save-match'), status = el('match-status'), error = el('match-error');
  const home = el('home-goals'), away = el('away-goals');
  const roster = el('match-roster');
  let editing = null;
  const validScore = s => /^\d{1,2}$/.test(s);
  const goalCount = e => validScore(e.value) ? Number(e.value) : 0;
  const element = (tag, text) => { const node = document.createElement(tag); if (text !== undefined) node.textContent = text; return node; };
  for (const player of (window.SoccerPlayers?.profiles() || [])) {
    const node = element('option'); node.value = player.name; roster.append(node);
  }
  const read = () => {
    const value = JSON.parse(localStorage.getItem(storageKey) || '[]');
    if (!Array.isArray(value)) throw new Error('Invalid matches');
    return value;
  };
  const addRow = (index, isHome) => {
    const row = element('fieldset'); row.append(element('legend', 'But ' + (index+1)));
    for (const [label, field] of [['Buteur','scorer'], ['Passe décisive','assist']]) {
      const wrapper = element('label', label), input = element('input');
      input.name = field; input.maxLength = 80;
      if (isHome && roster.options.length) input.setAttribute('list','match-roster');
      wrapper.append(input); row.append(wrapper);
    }
    return row;
  };
  const updateRows = (section, size) => {
    const rows = section.querySelector('.rows');
    for (let i=rows.children.length; i<size; i++) rows.append(addRow(i, section===home));
    Array.from(rows.children).forEach((row,i)=>{ row.hidden = i>=size; });
    section.hidden = size===0;
  };
  const updateOpponent = () => {
    const label = opponent.value.trim() || 'Adversaire';
    el('opponent-score-label').textContent = label;
    away.querySelector('h2').textContent = label;
  };
  opponent.addEventListener('input', updateOpponent);
  homeScore.addEventListener('input', () => updateRows(home, goalCount(homeScore)));
  awayScore.addEventListener('input', () => updateRows(away, goalCount(awayScore)));
  const collect = (section, n) => Array.from(section.querySelector('.rows').children).slice(0,n).map(row => ({scorer: row.querySelector('[name=scorer]').value.trim(), assist: row.querySelector('[name=assist]').value.trim()}));
  const loadRows = (section, goals) => {
    section.querySelector('.rows').replaceChildren();
    updateRows(section, goals.length);
    Array.from(section.querySelector('.rows').children).forEach((row,i)=>{
      row.querySelector('[name=scorer]').value = goals[i].scorer;
      row.querySelector('[name=assist]').value = goals[i].assist;
    });
  };
  const clear = () => {
    editing = null; form.reset(); save.textContent = 'Enregistrer le match'; cancel.hidden = true;
    loadRows(home,[]); loadRows(away,[]); updateOpponent(); error.textContent = '';
  };
  cancel.addEventListener('click', () => { clear(); status.textContent = ''; opponent.focus(); });
  const edit = (m) => {
    clear(); status.textContent = ''; editing = m.id; opponent.value = m.opponent;
    homeScore.value = m.homeGoals.length; awayScore.value = m.awayGoals.length;
    loadRows(home,m.homeGoals); loadRows(away,m.awayGoals); updateOpponent();
    save.textContent = 'Enregistrer les modifications'; cancel.hidden = false; opponent.focus();
  };
  const renderHistory = (matches) => {
    const list = el('matches'); list.replaceChildren(); el('history').hidden = matches.length===0;
    for (const m of matches) {
      const details = element('details');
      details.append(element('summary', `${team} ${m.homeGoals.length}–${m.awayGoals.length} ${m.opponent}`));
      for (const [name,goals] of [[team,m.homeGoals],[m.opponent,m.awayGoals]]) {
        if (!goals.length) continue;
        const rows = element('ol');
        for (const g of goals) rows.append(element('li', (g.scorer || 'Buteur non indiqué') + (g.assist ? ' · Passe : '+g.assist : '')));
        details.append(element('h3',name),rows);
      }
      const button = element('button','Modifier'); button.type='button'; button.addEventListener('click',()=>edit(m));
      details.append(button); list.append(details);
    }
  };
  form.addEventListener('submit', e => {
    e.preventDefault(); status.textContent = ''; error.textContent = '';
    const name = opponent.value.trim();
    if (!name || !validScore(homeScore.value) || !validScore(awayScore.value)) { error.textContent='Entre le nom de l’équipe adverse et les deux scores.'; return; }
    let matches;
    const wasEditing = Boolean(editing);
    try {
      matches = read();
      const m = {id: editing || crypto.randomUUID(), opponent: name, homeGoals: collect(home,goalCount(homeScore)), awayGoals: collect(away,goalCount(awayScore))};
      const index = matches.findIndex(old=>old.id===m.id);
      if (index===-1) matches.unshift(m); else matches[index]=m;
      localStorage.setItem(storageKey,JSON.stringify(matches));
    } catch { error.textContent='Impossible d’enregistrer dans ce navigateur. Vérifie ses réglages de stockage et réessaie.'; return; }
    renderHistory(matches); clear(); status.textContent = wasEditing?'Match mis à jour.':'Match enregistré.';
  });
  try { renderHistory(read()); } catch { error.textContent='Les matchs enregistrés dans ce navigateur ne sont pas accessibles.'; }
})();
