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
    if (!size) section.open = false;
  };
  const opponentLabel = () => opponent.value.trim() || 'Adversaire';
  const updateScore = (side, input, section, name) => {
    const n = goalCount(input), plus = el(side + '-add'), minus = el(side + '-remove');
    plus.querySelector('strong').textContent = n;
    plus.setAttribute('aria-label', `Ajouter un but à ${name} : ${n}`);
    minus.setAttribute('aria-label', `Retirer un but à ${name}`);
    plus.disabled = n >= 99;
    minus.disabled = n === 0;
    updateRows(section, n);
  };
  const updateOpponent = () => {
    const label = opponentLabel();
    el('opponent-score-label').textContent = label;
    away.querySelector('summary').textContent = 'Buteurs et passeurs · ' + label;
    updateScore('away', awayScore, away, label);
  };
  opponent.addEventListener('input', updateOpponent);
  for (const [side, input, section, name] of [['home', homeScore, home, () => team], ['away', awayScore, away, opponentLabel]]) {
    for (const [verb, delta] of [['add', 1], ['remove', -1]]) {
      el(side + '-' + verb).addEventListener('click', () => {
        input.value = Math.max(0, Math.min(99, goalCount(input) + delta));
        updateScore(side, input, section, name());
        status.textContent = '';
      });
    }
  }
  const clock = el('match-clock'), toggleClock = el('clock-toggle'), resetClock = el('clock-reset');
  const mode = el('clock-mode'), stage = el('clock-phase'), detail = el('clock-format-detail'), custom = el('clock-custom');
  const countInput = el('clock-count'), periodInput = el('clock-period'), breakInput = el('clock-break');
  const limit = (value, low, high) => Math.min(high, Math.max(low, Math.trunc(Number(value)) || low));
  const timeText = sec => `${String(Math.floor(sec / 60)).padStart(2,'0')}:${String(sec % 60).padStart(2,'0')}`;
  const changeText = (node, text) => { if (node.textContent !== text) node.textContent = text; };
  let phases, index, elapsed, started, interval, used, finished;
  const stop = () => { clearInterval(interval); interval = null; started = null; };
  const build = () => {
    if (mode.value === 'free') return [{label:'Chrono libre', seconds:null}];
    const count = mode.value === 'summer' ? 3 : mode.value === 'tournament' ? 2 : limit(countInput.value,1,4);
    const minutes = mode.value === 'custom' ? limit(periodInput.value,1,90) : 20;
    const pause = mode.value === 'summer' ? 3 : limit(breakInput.value,0,30);
    const list = [];
    for (let i=1; i<=count; i++) {
      list.push({label:`Période ${i}/${count}`, seconds:minutes*60});
      if (i===count) break;
      if (mode.value==='tournament') list.push({label:'Mi-temps · durée libre', seconds:null, manual:true});
      else if (pause>0) list.push({label:`Pause ${i}/${count-1}`, seconds:pause*60});
    }
    return list;
  };
  const ceiling = phase => phase.seconds===null ? Infinity : phase.seconds*1000;
  const drawClock = (time = Date.now()) => {
    const phase = phases[index], cap = ceiling(phase), next = phases[index+1];
    const ms = Math.min(cap, elapsed + (started===null ? 0 : Math.max(0,time-started)));
    const done = ms >= cap;
    if (done && started!==null) { elapsed=cap; stop(); }
    changeText(clock, phase.manual ? '—' : timeText(phase.seconds===null ? Math.floor(ms/1000) : Math.ceil((cap-ms)/1000)));
    clock.setAttribute('aria-label', phase.seconds===null ? 'Temps écoulé' : 'Temps restant');
    changeText(stage, finished ? 'Fin du match' : phase.label + (done ? ' · terminée' : ''));
    changeText(toggleClock, finished ? 'Terminé' : done && !next ? 'Terminer le chrono' : phase.manual ? 'Lancer la période 2' : done
      ? next.manual ? 'Passer à la mi-temps' : next.label.startsWith('Pause') ? 'Lancer la pause' : 'Lancer la période suivante'
      : started!==null ? 'Suspendre' : elapsed ? 'Reprendre' : 'Démarrer');
    toggleClock.disabled=finished; resetClock.disabled=!used; mode.disabled=used;
    custom.hidden=mode.value!=='custom'||used;
    for (const field of [countInput,periodInput,breakInput]) field.disabled=custom.hidden;
    changeText(detail, mode.value==='summer' ? '3 × 20 min · 2 pauses de 3 min' : mode.value==='tournament' ? '2 × 20 min · mi-temps manuelle' : mode.value==='custom' && used ? `${countInput.value} × ${limit(periodInput.value,1,90)} min · pause ${limit(breakInput.value,0,30)} min` : '');
  };
  const clearClock = () => { stop(); index=0; elapsed=0; used=false; finished=false; phases=build(); drawClock(); };
  const start = time => { started=time; interval=setInterval(drawClock,200); };
  toggleClock.addEventListener('click', () => {
    const time = Date.now(); drawClock(time);
    if (finished) return;
    const phase = phases[index];
    used=true;
    if (phase.manual||elapsed>=ceiling(phase)) {
      if (index===phases.length-1) finished=true;
      else { elapsed=0; index++; if (!phases[index].manual) start(time); }
    } else if (started===null) start(time);
    else { elapsed+=Math.max(0,time-started); stop(); }
    drawClock(time);
  });
  custom.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.type === 'number') { e.preventDefault(); e.target.blur(); } });
  mode.addEventListener('change', clearClock);
  for (const field of [countInput,periodInput,breakInput]) field.addEventListener('input', () => { if (!used) clearClock(); });
  periodInput.addEventListener('blur', () => { periodInput.value=String(limit(periodInput.value,1,90)); });
  breakInput.addEventListener('blur', () => { breakInput.value=String(limit(breakInput.value,0,30)); });
  resetClock.addEventListener('click', clearClock);
  document.addEventListener('visibilitychange', () => drawClock());
  clearClock();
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
    homeScore.value = '0'; awayScore.value = '0';
    loadRows(home,[]); loadRows(away,[]); updateScore('home', homeScore, home, team); updateOpponent(); clearClock(); error.textContent = '';
  };
  cancel.addEventListener('click', () => { clear(); status.textContent = ''; opponent.focus(); });
  const edit = (m) => {
    clear(); status.textContent = ''; editing = m.id; opponent.value = m.opponent;
    homeScore.value = m.homeGoals.length; awayScore.value = m.awayGoals.length;
    loadRows(home,m.homeGoals); loadRows(away,m.awayGoals); updateScore('home', homeScore, home, team); updateOpponent();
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
