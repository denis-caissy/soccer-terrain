'use strict';
(() => {
  const team = 'Haute-Saint-Charles';
  const storageKey = 'soccer-terrain.matches.v1';
  const attendanceKey = 'soccer-terrain.attendance.v1';
  const el = (id) => document.getElementById(id);
  const form = el('match-form'), opponent = el('opponent'), homeScore = el('home-score'), awayScore = el('away-score');
  const cancel = el('cancel-edit'), save = el('save-match'), status = el('match-status'), error = el('match-error');
  const home = el('home-goals');
  const rosterEl = el('match-roster');
  const dateInput = el('match-date');
  let editing = null;
  let pickerField = 'scorer';
  let presentIds = [], absentIds = [], presenceTouched = false;
  let lbTab = 'points';
  let sideline = false;
  const validScore = s => /^\d{1,2}$/.test(s);
  const goalCount = e => validScore(e.value) ? Number(e.value) : 0;
  const element = (tag, text) => { const node = document.createElement(tag); if (text !== undefined) node.textContent = text; return node; };
  const profiles = () => window.SoccerPlayers?.profiles() || [];
  const nameKey = name => typeof name === 'string' ? name.normalize('NFC').trim().replace(/\s+/g, ' ').toLocaleLowerCase('fr-CA') : '';
  const todayISO = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  const fmtDate = iso => { if (!iso) return ''; try { return new Date(iso + 'T12:00:00').toLocaleDateString('fr-CA', { day: 'numeric', month: 'short', year: 'numeric' }); } catch { return iso; } };
  const cleanIds = v => Array.isArray(v) ? [...new Set(v.filter(x => typeof x === 'string' && x))] : [];
  const cleanGoal = g => ({ scorer: typeof g?.scorer === 'string' ? g.scorer : '', assist: typeof g?.assist === 'string' ? g.assist : '' });
  const cleanMatch = m => ({ id: m.id, opponent: m.opponent, date: typeof m.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(m.date) ? m.date : undefined, homeGoals: Array.isArray(m.homeGoals) ? m.homeGoals.map(cleanGoal) : [], awayGoals: Array.isArray(m.awayGoals) ? m.awayGoals.map(cleanGoal) : [], presentIds: cleanIds(m.presentIds), absentIds: cleanIds(m.absentIds) });
  const cleanAttendance = a => ({ id: a.id, date: a.date, kind: a.kind === 'match' ? 'match' : 'training', presentIds: cleanIds(a.presentIds), absentIds: cleanIds(a.absentIds), label: typeof a.label === 'string' ? a.label : undefined });
  const buildRoster = () => { rosterEl.replaceChildren(); for (const player of profiles()) { const node = element('option'); node.value = player.name; rosterEl.append(node); } };
  buildRoster();
  const read = () => {
    const value = JSON.parse(localStorage.getItem(storageKey) || '[]');
    if (!Array.isArray(value)) throw new Error('Invalid matches');
    return value;
  };
  const readSafe = () => { try { return read(); } catch { return null; } };
  const readAttendance = () => { try { const v = JSON.parse(localStorage.getItem(attendanceKey) || '[]'); return Array.isArray(v) ? v : []; } catch { return []; } };
  const writeAttendanceEntry = (entry) => {
    try {
      const clean = cleanAttendance(entry);
      const list = [clean, ...readAttendance().filter(a => a.id !== clean.id)].slice(0, 160);
      localStorage.setItem(attendanceKey, JSON.stringify(list));
    } catch {}
  };
  const photoNode = (player, sizeClass) => {
    const src = player.photoCutoutUrl || player.photoUrl;
    if (src && src.indexOf('data:image/') === 0) { const img = element('img'); img.src = src; img.alt = ''; img.className = sizeClass || ''; return img; }
    const span = element('span', (player.name || '?').trim().charAt(0).toUpperCase() || '?');
    span.className = 'picker-initial ' + (sizeClass || ''); span.setAttribute('aria-hidden', 'true');
    return span;
  };
  // ---------- Attendance ----------
  const effectivePresentIds = () => {
    const list = profiles();
    const absent = new Set(absentIds);
    if (!presenceTouched) return list.filter(p => !absent.has(p.id)).map(p => p.id);
    const present = new Set(presentIds);
    return list.filter(p => present.has(p.id) && !absent.has(p.id)).map(p => p.id);
  };
  const renderAttendance = () => {
    const wrap = el('attendance-rows'); if (!wrap) return;
    const list = profiles();
    el('attendance-empty').hidden = list.length > 0;
    wrap.replaceChildren();
    const eff = new Set(effectivePresentIds());
    const absent = new Set(absentIds);
    for (const player of list) {
      const row = element('fieldset'); row.className = 'attendance-row';
      const legend = element('legend'); legend.append(photoNode(player), element('span', player.name)); row.append(legend);
      const presentBtn = element('button', 'Présent'); presentBtn.type = 'button';
      presentBtn.setAttribute('aria-pressed', String(eff.has(player.id) && !absent.has(player.id)));
      presentBtn.addEventListener('click', () => {
        const base = presenceTouched ? presentIds : list.map(p => p.id);
        absentIds = absentIds.filter(x => x !== player.id);
        presentIds = base.includes(player.id) ? base.filter(x => x !== player.id) : [...base, player.id];
        presenceTouched = true; status.textContent = ''; renderAttendance(); renderPickers();
      });
      const absentBtn = element('button', 'Absent'); absentBtn.type = 'button';
      absentBtn.setAttribute('aria-pressed', String(absent.has(player.id)));
      absentBtn.addEventListener('click', () => {
        const base = presenceTouched ? presentIds : list.map(p => p.id);
        presentIds = base.filter(x => x !== player.id);
        absentIds = absentIds.includes(player.id) ? absentIds.filter(x => x !== player.id) : [...absentIds, player.id];
        presenceTouched = true; status.textContent = ''; renderAttendance(); renderPickers();
      });
      row.append(presentBtn, absentBtn);
      wrap.append(row);
    }
  };
  // ---------- Goal rows & photo picker ----------
  function refreshRowSummary(row) {
    const s = row.querySelector('.goal-summary-text'); if (!s) return;
    const scorer = row.querySelector('[name=scorer]')?.value.trim() || '—';
    const assist = row.querySelector('[name=assist]')?.value.trim() || '—';
    s.textContent = `Buteur : ${scorer} · Passeur : ${assist}`;
  }
  function renderPickers() {
    const rowsEl = home.querySelector('.rows');
    const list = profiles();
    Array.from(rowsEl.children).forEach((row, index) => {
      const grid = row.querySelector('.goal-photo-grid'); if (!grid) return;
      grid.replaceChildren();
      grid.setAttribute('aria-label', `${pickerField === 'scorer' ? 'Buteur du but' : 'Passeur du but'} ${index + 1}`);
      if (!list.length) { grid.append(element('span', 'Ajoute un joueur dans Profil pour choisir par photo.')); return; }
      const input = row.querySelector(`[name=${pickerField}]`);
      const current = input ? input.value.trim() : '';
      for (const player of list) {
        const btn = element('button'); btn.type = 'button'; btn.className = 'goal-photo-btn' + (current === player.name ? ' is-selected' : '');
        btn.setAttribute('aria-pressed', String(current === player.name));
        btn.append(photoNode(player), element('span', player.name));
        btn.addEventListener('click', () => {
          const target = row.querySelector(`[name=${pickerField}]`);
          if (target) target.value = player.name;
          refreshRowSummary(row); renderPickers(); status.textContent = '';
        });
        grid.append(btn);
      }
      const clearBtn = element('button', 'Aucun'); clearBtn.type = 'button'; clearBtn.className = 'goal-photo-btn goal-photo-clear';
      clearBtn.setAttribute('aria-pressed', String(!current));
      clearBtn.addEventListener('click', () => {
        const target = row.querySelector(`[name=${pickerField}]`);
        if (target) target.value = '';
        refreshRowSummary(row); renderPickers();
      });
      grid.append(clearBtn);
    });
  }
  const addRow = (index) => {
    const row = element('fieldset'); row.append(element('legend', 'But ' + (index + 1)));
    const summary = element('div'); summary.className = 'goal-picker-summary';
    summary.append(element('span', '')); summary.querySelector('span').className = 'goal-summary-text';
    const cancelBtn = element('button', 'Annuler ce but'); cancelBtn.type = 'button'; cancelBtn.className = 'goal-delete';
    cancelBtn.setAttribute('aria-label', `Annuler le but ${index + 1}`);
    cancelBtn.addEventListener('click', () => removeGoal(index));
    summary.append(cancelBtn); row.append(summary);
    const grid = element('div'); grid.className = 'goal-photo-grid'; grid.setAttribute('role', 'group'); row.append(grid);
    const manual = element('div'); manual.className = 'goal-manual';
    for (const [label, field] of [['Buteur', 'scorer'], ['Passe décisive', 'assist']]) {
      const wrapper = element('label', label), input = element('input');
      input.name = field; input.maxLength = 80;
      if (rosterEl.options.length) input.setAttribute('list', 'match-roster');
      input.addEventListener('input', () => { refreshRowSummary(row); renderPickers(); });
      wrapper.append(input); manual.append(wrapper);
    }
    row.append(manual);
    return row;
  };
  const updateRows = (section, size) => {
    const rows = section.querySelector('.rows');
    for (let i = rows.children.length; i < size; i++) rows.append(addRow(i));
    Array.from(rows.children).forEach((row, i) => { row.hidden = i >= size; });
    section.hidden = size === 0;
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
    const undo = el(side + '-undo');
    if (undo) { undo.disabled = n === 0; undo.setAttribute('aria-label', `Annuler le dernier but de ${name}`); }
    if (section) updateRows(section, n);
    if (side === 'home') { refreshAllSummaries(); renderPickers(); }
  };
  function refreshAllSummaries() { home.querySelectorAll('.rows fieldset').forEach(refreshRowSummary); }
  const updateOpponent = () => {
    const label = opponentLabel();
    el('opponent-score-label').textContent = label;
    updateScore('away', awayScore, null, label);
  };
  opponent.addEventListener('input', updateOpponent);
  const truncateHomeRows = (n) => {
    const rows = home.querySelector('.rows');
    while (rows.children.length > n) rows.removeChild(rows.lastElementChild);
  };
  function removeGoal(index) {
    const goals = collect(home, goalCount(homeScore));
    if (index < 0 || index >= goals.length) return;
    goals.splice(index, 1);
    homeScore.value = String(goals.length);
    loadRows(home, goals);
    updateScore('home', homeScore, home, team);
    status.textContent = `But ${index + 1} annulé.`;
  }
  for (const [side, input, section, name] of [['home', homeScore, home, () => team], ['away', awayScore, null, opponentLabel]]) {
    el(side + '-add').addEventListener('click', () => {
      const n = Math.min(99, goalCount(input) + 1);
      input.value = n;
      updateScore(side, input, section, name());
      status.textContent = '';
    });
    el(side + '-remove').addEventListener('click', () => {
      const n = Math.max(0, goalCount(input) - 1);
      input.value = n;
      if (side === 'home') truncateHomeRows(n);
      updateScore(side, input, section, name());
      status.textContent = '';
    });
    el(side + '-undo')?.addEventListener('click', () => {
      const n = Math.max(0, goalCount(input) - 1);
      input.value = n;
      if (side === 'home') truncateHomeRows(n);
      updateScore(side, input, section, name());
      status.textContent = side === 'home' ? 'Dernier but HSC annulé.' : `Dernier but de ${name()} annulé.`;
    });
  }
  const setPickerField = (field) => {
    pickerField = field;
    el('picker-scorer').setAttribute('aria-pressed', String(field === 'scorer'));
    el('picker-assist').setAttribute('aria-pressed', String(field === 'assist'));
    renderPickers();
  };
  el('picker-scorer')?.addEventListener('click', () => setPickerField('scorer'));
  el('picker-assist')?.addEventListener('click', () => setPickerField('assist'));
  // ---------- Clock with auto-advance, signals, boosted sound ----------
  const clockEl = el('match-clock'), toggleClock = el('clock-toggle'), resetClock = el('clock-reset');
  const mode = el('clock-mode'), stage = el('clock-phase'), detail = el('clock-format-detail'), custom = el('clock-custom');
  const signalEl = el('clock-signal');
  const autoBtn = el('clock-auto'), soundBtn = el('clock-sound');
  const countInput = el('clock-count'), periodInput = el('clock-period'), breakInput = el('clock-break');
  const limit = (value, low, high) => Math.min(high, Math.max(low, Math.trunc(Number(value)) || low));
  const timeText = sec => `${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}`;
  const changeText = (node, text) => { if (node && node.textContent !== text) node.textContent = text; };
  let phases, index, elapsed, started, interval, used, finished;
  let autoAdvance = true, soundOn = true, soundBoosted = false;
  let signalKey = '', announcement = '', lastBeep = -1, audioCtx = null;
  const stop = () => { clearInterval(interval); interval = null; started = null; };
  const build = () => {
    if (mode.value === 'free') return [{ label: 'Chrono libre', seconds: null }];
    const count = mode.value === 'summer' ? 3 : mode.value === 'tournament' ? 2 : limit(countInput.value, 1, 4);
    const minutes = mode.value === 'custom' ? limit(periodInput.value, 1, 90) : 20;
    const pause = mode.value === 'summer' ? 3 : limit(breakInput.value, 0, 30);
    const list = [];
    for (let i = 1; i <= count; i++) {
      list.push({ label: `Période ${i}/${count}`, seconds: minutes * 60 });
      if (i === count) break;
      if (mode.value === 'tournament') list.push({ label: 'Mi-temps · durée libre', seconds: null, manual: true });
      else if (pause > 0) list.push({ label: `Pause ${i}/${count - 1}`, seconds: pause * 60 });
    }
    return list;
  };
  const ceiling = phase => phase.seconds === null ? Infinity : phase.seconds * 1000;
  const ensureAudio = () => {
    try {
      if (!audioCtx) { const AC = window.AudioContext || window.webkitAudioContext; if (AC) audioCtx = new AC(); }
      if (audioCtx?.state === 'suspended') void audioCtx.resume().catch(() => {});
    } catch {}
  };
  const beep = (freq, dur = 0.16, delay = 0, vol = 0.3) => {
    if (!soundOn) return;
    const ctx = audioCtx;
    if (!ctx || ctx.state !== 'running') return;
    try {
      const t = ctx.currentTime + delay;
      const osc = ctx.createOscillator(), gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t);
      const peak = Math.min(0.85, vol * (soundBoosted ? 1.8 : 1));
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(peak, t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      osc.connect(gain); gain.connect(ctx.destination);
      osc.onended = () => { osc.disconnect(); gain.disconnect(); };
      osc.start(t); osc.stop(t + dur + 0.02);
    } catch {}
  };
  const signalTransition = (key, kind) => {
    if (signalKey === key) return;
    signalKey = key;
    if (kind === 'period') {
      beep(880, 0.18, 0); beep(1174, 0.18, 0.16); beep(1318, 0.34, 0.32);
      announcement = 'Reprise !';
      try { navigator.vibrate?.(soundBoosted ? [180, 80, 180] : 160); } catch {}
    } else if (kind === 'pause') {
      beep(784, 0.16, 0); beep(622, 0.16, 0.15); beep(440, 0.3, 0.3);
      announcement = 'Fin de période · pause';
      try { navigator.vibrate?.(120); } catch {}
    } else {
      beep(880, 0.18, 0); beep(1108, 0.18, 0.16); beep(1318, 0.4, 0.32);
      announcement = 'Fin du match';
      try { navigator.vibrate?.([200, 90, 200]); } catch {}
    }
    changeText(signalEl, announcement ? ' ' + announcement : '');
  };
  const updateClockToggles = () => {
    if (autoBtn) { autoBtn.textContent = `Auto : ${autoAdvance ? 'oui' : 'non'}`; autoBtn.setAttribute('aria-pressed', String(autoAdvance)); }
    if (soundBtn) { soundBtn.textContent = `🔊 ${soundOn ? 'oui' : 'non'}`; soundBtn.setAttribute('aria-pressed', String(soundOn)); }
  };
  autoBtn?.addEventListener('click', () => { autoAdvance = !autoAdvance; updateClockToggles(); });
  soundBtn?.addEventListener('click', () => { soundOn = !soundOn; if (soundOn) ensureAudio(); updateClockToggles(); });
  const drawClock = (time = Date.now()) => {
    let phase = phases[index];
    let cap = ceiling(phase);
    let next = phases[index + 1];
    let ms = Math.min(cap, elapsed + (started === null ? 0 : Math.max(0, time - started)));
    let done = ms >= cap;
    if (done && started !== null) {
      if (!next) {
        signalTransition(`${index}-end`, 'end');
        elapsed = cap; finished = true; stop();
      } else if (next.manual || !autoAdvance) {
        signalTransition(`${index}-pause`, 'pause');
        elapsed = cap; stop();
      } else {
        signalTransition(`${index}-${next.label}`, next.label.startsWith('Pause') ? 'pause' : 'period');
        index++; elapsed = 0; started = time; lastBeep = -1;
        phase = phases[index]; cap = ceiling(phase); next = phases[index + 1]; ms = 0; done = false;
      }
    }
    if (started !== null && Number.isFinite(cap) && !done) {
      const remaining = Math.ceil((cap - ms) / 1000);
      if (remaining <= 10 && remaining > 0 && remaining !== lastBeep) { lastBeep = remaining; beep(remaining === 1 ? 1174 : 880, 0.14); }
    }
    changeText(clockEl, phase.manual ? '—' : timeText(phase.seconds === null ? Math.floor(ms / 1000) : Math.ceil((cap - ms) / 1000)));
    clockEl.setAttribute('aria-label', phase.seconds === null ? 'Temps écoulé' : 'Temps restant');
    changeText(stage, finished ? 'Fin du match' : phase.label + (done ? ' · terminée' : ''));
    changeText(signalEl, announcement ? ' ' + announcement : '');
    changeText(toggleClock, finished ? 'Terminé' : done && !next ? 'Terminer le chrono' : phase.manual ? 'Lancer la période 2' : done
      ? next.manual ? 'Passer à la mi-temps' : next.label.startsWith('Pause') ? 'Lancer la pause' : 'Lancer la période suivante'
      : started !== null ? 'Suspendre' : elapsed ? 'Reprendre' : 'Démarrer');
    toggleClock.disabled = finished; resetClock.disabled = !used; mode.disabled = used;
    custom.hidden = mode.value !== 'custom' || used;
    for (const field of [countInput, periodInput, breakInput]) field.disabled = custom.hidden;
    changeText(detail, mode.value === 'summer' ? '3 × 20 min · 2 pauses de 3 min · enchaînement auto' : mode.value === 'tournament' ? '2 × 20 min · mi-temps manuelle' : mode.value === 'custom' && used ? `${countInput.value} × ${limit(periodInput.value, 1, 90)} min · pause ${limit(breakInput.value, 0, 30)} min` : '');
  };
  const clearClock = () => { stop(); index = 0; elapsed = 0; used = false; finished = false; signalKey = ''; announcement = ''; lastBeep = -1; phases = build(); drawClock(); };
  const start = time => { started = time; interval = setInterval(drawClock, 200); };
  toggleClock.addEventListener('click', () => {
    ensureAudio();
    const time = Date.now(); drawClock(time);
    if (finished) return;
    const phase = phases[index];
    used = true;
    if (phase.manual || elapsed >= ceiling(phase)) {
      if (index === phases.length - 1) { signalTransition(`${index}-end-manual`, 'end'); finished = true; }
      else {
        const nxt = phases[index + 1];
        if (!nxt.manual) signalTransition(`${index}-${nxt.label}-manual`, nxt.label.startsWith('Pause') ? 'pause' : 'period');
        elapsed = 0; index++; lastBeep = -1;
        if (!phases[index].manual) start(time);
      }
    } else if (started === null) { if (elapsed === 0) beep(1174, 0.1); start(time); }
    else { elapsed += Math.max(0, time - started); stop(); }
    drawClock(time);
  });
  custom.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.type === 'number') { e.preventDefault(); e.target.blur(); } });
  mode.addEventListener('change', clearClock);
  for (const field of [countInput, periodInput, breakInput]) field.addEventListener('input', () => { if (!used) clearClock(); });
  periodInput.addEventListener('blur', () => { periodInput.value = String(limit(periodInput.value, 1, 90)); });
  breakInput.addEventListener('blur', () => { breakInput.value = String(limit(breakInput.value, 0, 30)); });
  resetClock.addEventListener('click', clearClock);
  document.addEventListener('visibilitychange', () => drawClock());
  clearClock(); updateClockToggles();
  // ---------- Sideline mode ----------
  el('sideline-toggle')?.addEventListener('click', async () => {
    sideline = !sideline;
    soundBoosted = sideline;
    document.body.classList.toggle('sideline-mode', sideline);
    const btn = el('sideline-toggle');
    btn.setAttribute('aria-pressed', String(sideline));
    btn.textContent = sideline ? 'Quitter le bord de terrain' : 'Bord de terrain';
    try {
      if (sideline) await document.documentElement.requestFullscreen?.();
      else if (document.fullscreenElement) await document.exitFullscreen?.();
    } catch {}
  });
  // ---------- Collect / load / clear / edit ----------
  const collect = (section, n) => Array.from(section.querySelector('.rows').children).slice(0, n).map(row => ({ scorer: row.querySelector('[name=scorer]').value.trim(), assist: row.querySelector('[name=assist]').value.trim() }));
  const loadRows = (section, goals) => {
    section.querySelector('.rows').replaceChildren();
    updateRows(section, goals.length);
    Array.from(section.querySelector('.rows').children).forEach((row, i) => {
      row.querySelector('[name=scorer]').value = goals[i].scorer;
      row.querySelector('[name=assist]').value = goals[i].assist;
    });
    refreshAllSummaries(); renderPickers();
  };
  const clear = () => {
    editing = null; form.reset(); save.textContent = 'Enregistrer le match'; cancel.hidden = true;
    homeScore.value = '0'; awayScore.value = '0';
    dateInput.value = todayISO();
    presentIds = []; absentIds = []; presenceTouched = false;
    loadRows(home, []); updateScore('home', homeScore, home, team); updateOpponent(); renderAttendance(); setPickerField('scorer'); clearClock(); error.textContent = '';
  };
  cancel.addEventListener('click', () => { clear(); status.textContent = ''; opponent.focus(); });
  const edit = (m) => {
    clear(); status.textContent = ''; editing = m.id; opponent.value = m.opponent;
    dateInput.value = m.date || todayISO();
    homeScore.value = m.homeGoals.length; awayScore.value = m.awayGoals.length;
    const list = profiles();
    absentIds = cleanIds(m.absentIds);
    presentIds = (m.presentIds && m.presentIds.length) ? cleanIds(m.presentIds) : list.filter(p => !absentIds.includes(p.id)).map(p => p.id);
    presenceTouched = true;
    loadRows(home, m.homeGoals); updateScore('home', homeScore, home, team); updateOpponent(); renderAttendance();
    save.textContent = 'Enregistrer les modifications'; cancel.hidden = false; opponent.focus();
  };
  // ---------- Sheet image export ----------
  const currentMatch = () => ({
    id: editing || 'courant', opponent: opponent.value.trim() || 'Adversaire',
    date: /^\d{4}-\d{2}-\d{2}$/.test(dateInput.value) ? dateInput.value : todayISO(),
    homeGoals: collect(home, goalCount(homeScore)),
    awayGoals: Array.from({ length: goalCount(awayScore) }, () => ({ scorer: '', assist: '' })),
    presentIds: effectivePresentIds(),
    absentIds: profiles().filter(p => absentIds.includes(p.id)).map(p => p.id)
  });
  function matchSheetImage(match) {
    const byId = new Map(profiles().map(p => [p.id, p.name]));
    const presentNames = (match.presentIds || []).map(id => byId.get(id)).filter(Boolean);
    const absentNames = (match.absentIds || []).map(id => byId.get(id)).filter(Boolean);
    const canvas = document.createElement('canvas');
    canvas.width = 1080; canvas.height = 1350;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = '#171315'; ctx.fillRect(0, 0, 1080, 1350);
    ctx.fillStyle = '#B71935'; ctx.fillRect(0, 0, 1080, 18);
    ctx.fillStyle = '#FFDB8C'; ctx.font = '800 34px system-ui, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('SOCCER HAUTE-SAINT-CHARLES', 540, 90);
    ctx.fillStyle = '#FFFFFF';
    const sheetTitle = `${team} ${match.homeGoals.length} — ${match.awayGoals.length} ${match.opponent}`;
    ctx.font = '900 58px system-ui, sans-serif';
    const titleLines = [];
    let titleLine = '';
    for (const rawWord of sheetTitle.split(' ')) {
      let word = rawWord;
      while (word) {
        const trial = titleLine ? `${titleLine} ${word}` : word;
        if (ctx.measureText(trial).width <= 980) { titleLine = trial; word = ''; }
        else if (titleLine) { titleLines.push(titleLine); titleLine = ''; }
        else { let cut = 1; while (cut < word.length && ctx.measureText(word.slice(0, cut + 1)).width <= 980) cut++; titleLines.push(word.slice(0, cut)); word = word.slice(cut); }
      }
    }
    if (titleLine) titleLines.push(titleLine);
    let titleY = 175;
    titleLines.forEach(line => { ctx.fillText(line, 540, titleY); titleY += 68; });
    const dateY = titleY - 68 + 56;
    ctx.font = '600 34px system-ui, sans-serif'; ctx.fillStyle = '#FFE9EC';
    ctx.fillText(fmtDate(match.date) || 'Feuille de match', 540, dateY);
    ctx.textAlign = 'left';
    const wrapLeft = (text, x, startY, maxW, lineH) => { let yy = startY; let line = ''; for (const word of String(text).split(' ')) { const trial = line ? `${line} ${word}` : word; if (line && ctx.measureText(trial).width > maxW) { ctx.fillText(line, x, yy); yy += lineH; line = word; } else { line = trial; } } if (line) ctx.fillText(line, x, yy); return yy + lineH; };
    const scorersY = dateY + 90;
    ctx.fillStyle = '#FFDB8C'; ctx.font = '800 40px system-ui, sans-serif';
    ctx.fillText('Buteurs et passeurs HSC', 80, scorersY);
    ctx.font = '600 36px system-ui, sans-serif'; ctx.fillStyle = '#FFFFFF';
    let y = scorersY + 65;
    if (!match.homeGoals.length) { y = wrapLeft('Aucun but HSC enregistré.', 80, y, 920, 56); }
    match.homeGoals.forEach((goal, i) => {
      const line = `${i + 1}. ${goal.scorer || 'Buteur non indiqué'}${goal.assist ? `  ·  Passe : ${goal.assist}` : ''}`;
      y = wrapLeft(line, 80, y, 920, 56);
    });
    y += 36;
    ctx.fillStyle = '#FFDB8C'; ctx.font = '800 40px system-ui, sans-serif'; ctx.fillText('Présences', 80, y); y += 58;
    ctx.font = '600 34px system-ui, sans-serif'; ctx.fillStyle = '#FFFFFF';
    y = wrapLeft(`Présents : ${presentNames.length ? presentNames.join(', ') : '—'}`, 80, y, 920, 52);
    wrapLeft(`Absents : ${absentNames.length ? absentNames.join(', ') : '—'}`, 80, y, 920, 52);
    canvas.toBlob(blob => {
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `feuille-match-hsc-${(match.date || 'match').replace(/[^0-9-]/g, '') || 'match'}.png`;
      document.body.appendChild(a); a.click(); a.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 4000);
    }, 'image/png');
  }
  el('sheet-current')?.addEventListener('click', () => matchSheetImage(currentMatch()));
  // ---------- Leaderboard ----------
  function renderLeaderboard() {
    const body = el('leaderboard-body'); if (!body) return;
    document.querySelectorAll('[data-lb]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.lb === lbTab)));
    const matches = readSafe();
    if (!matches || !window.SoccerPlayerMatchStats?.leaderboard) { body.innerHTML = '<p>Classement indisponible.</p>'; return; }
    body.innerHTML = window.SoccerPlayerMatchStats.leaderboard(matches, profiles(), lbTab);
  }
  document.querySelectorAll('[data-lb]').forEach(b => b.addEventListener('click', () => { lbTab = b.dataset.lb; renderLeaderboard(); }));
  // ---------- Sync ----------
  el('sync-export')?.addEventListener('click', () => {
    const syncStatus = el('sync-status');
    try {
      const payload = {
        schema: 'soccer-hsc-sync-v1', exportedAt: new Date().toISOString(),
        players: profiles().map(p => { const q = { id: p.id, name: p.name }; if (p.photoUrl) q.photoUrl = p.photoUrl; if (p.photoCutoutUrl) q.photoCutoutUrl = p.photoCutoutUrl; return q; }),
        matches: read(),
        attendance: readAttendance()
      };
      const text = JSON.stringify(payload, null, 2);
      el('sync-text').value = text;
      try {
        const blob = new Blob([text], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url; a.download = 'soccer-hsc-sync.json';
        document.body.appendChild(a); a.click(); a.remove();
        window.setTimeout(() => URL.revokeObjectURL(url), 4000);
        syncStatus.textContent = 'Synchronisation exportée : fichier soccer-hsc-sync.json téléchargé et texte prêt à copier vers l’app Wabi.';
      } catch { syncStatus.textContent = 'Texte de synchronisation prêt à copier ci-dessous.'; }
    } catch { syncStatus.textContent = 'Export impossible : les matchs de ce navigateur ne sont pas accessibles.'; }
  });
  el('sync-import')?.addEventListener('click', () => {
    const syncStatus = el('sync-status');
    syncStatus.textContent = '';
    try {
      const parsed = JSON.parse(el('sync-text').value);
      if (!parsed || parsed.schema !== 'soccer-hsc-sync-v1') throw new Error('schema');
      const cleanMatches = (Array.isArray(parsed.matches) ? parsed.matches : []).filter(m => m && typeof m.id === 'string' && m.id && typeof m.opponent === 'string' && m.opponent.trim()).map(cleanMatch);
      const cleanAtt = (Array.isArray(parsed.attendance) ? parsed.attendance : []).filter(a => a && typeof a.id === 'string' && a.id && typeof a.date === 'string' && a.date).map(cleanAttendance);
      let playerCount = 0;
      if (Array.isArray(parsed.players) && window.SoccerPlayers?.importProfiles) playerCount = window.SoccerPlayers.importProfiles(parsed.players);
      const existing = read();
      const incoming = new Map(cleanMatches.map(m => [m.id, m]));
      const existingIds = new Set(existing.map(m => m.id));
      const merged = [...cleanMatches.filter(m => !existingIds.has(m.id)), ...existing.map(m => incoming.get(m.id) || m)];
      localStorage.setItem(storageKey, JSON.stringify(merged));
      const attMap = new Map(cleanAtt.map(a => [a.id, a]));
      const mergedAtt = [...cleanAtt, ...readAttendance().filter(a => !attMap.has(a.id))].slice(0, 160);
      localStorage.setItem(attendanceKey, JSON.stringify(mergedAtt));
      buildRoster(); renderAttendance(); renderPickers(); refreshAllSummaries();
      renderHistory(merged); renderLeaderboard();
      syncStatus.textContent = `Import terminé : ${playerCount} joueur(s), ${cleanMatches.length} match(s), ${cleanAtt.length} présence(s).`;
    } catch { syncStatus.textContent = 'Import impossible : colle un JSON soccer-hsc-sync-v1 valide.'; }
  });
  // ---------- History & save ----------
  const renderHistory = (matches) => {
    const list = el('matches'); list.replaceChildren(); el('history').hidden = matches.length === 0;
    const byId = new Map(profiles().map(p => [p.id, p.name]));
    for (const m of matches) {
      const details = element('details');
      const dateText = m.date ? ` · ${fmtDate(m.date)}` : '';
      details.append(element('summary', `${team} ${m.homeGoals.length}–${m.awayGoals.length} ${m.opponent}${dateText}`));
      if (m.homeGoals.length) {
        const rows = element('ol');
        for (const g of m.homeGoals) rows.append(element('li', (g.scorer || 'Buteur non indiqué') + (g.assist ? ' · Passe : ' + g.assist : '')));
        details.append(element('h3', team), rows);
      }
      if ((m.presentIds && m.presentIds.length) || (m.absentIds && m.absentIds.length)) {
        const names = ids => (ids || []).map(id => byId.get(id)).filter(Boolean).join(', ') || '—';
        details.append(element('p', `Présents : ${names(m.presentIds)} · Absents : ${names(m.absentIds)}`));
      }
      const actions = element('div'); actions.className = 'match-history-actions';
      const button = element('button', 'Modifier'); button.type = 'button'; button.addEventListener('click', () => edit(m));
      const sheetBtn = element('button', 'Image à partager'); sheetBtn.type = 'button'; sheetBtn.addEventListener('click', () => matchSheetImage(m));
      actions.append(button, sheetBtn);
      details.append(actions); list.append(details);
    }
  };
  form.addEventListener('submit', e => {
    e.preventDefault(); status.textContent = ''; error.textContent = '';
    const name = opponent.value.trim();
    if (!name || !validScore(homeScore.value) || !validScore(awayScore.value)) { error.textContent = 'Entre le nom de l’équipe adverse et les deux scores.'; return; }
    let matches;
    const wasEditing = Boolean(editing);
    try {
      matches = read();
      const idx = matches.findIndex(old => old.id === editing);
      const oldAwayGoals = idx === -1 ? [] : matches[idx].awayGoals;
      const awayGoals = Array.from({ length: goalCount(awayScore) }, (_, i) => oldAwayGoals[i] ?? { scorer: '', assist: '' });
      const date = /^\d{4}-\d{2}-\d{2}$/.test(dateInput.value) ? dateInput.value : todayISO();
      const present = effectivePresentIds();
      const absent = profiles().filter(p => absentIds.includes(p.id)).map(p => p.id);
      const m = { id: editing || crypto.randomUUID(), opponent: name, date, homeGoals: collect(home, goalCount(homeScore)), awayGoals, presentIds: present, absentIds: absent };
      if (idx === -1) matches.unshift(m); else matches[idx] = m;
      localStorage.setItem(storageKey, JSON.stringify(matches));
      writeAttendanceEntry({ id: `match-${m.id}`, date, kind: 'match', presentIds: present, absentIds: absent, label: `c. ${name}` });
    } catch { error.textContent = 'Impossible d’enregistrer dans ce navigateur. Vérifie ses réglages de stockage et réessaie.'; return; }
    renderHistory(matches); renderLeaderboard(); clear(); status.textContent = wasEditing ? 'Match mis à jour.' : 'Match enregistré.';
  });
  dateInput.value = todayISO();
  renderAttendance();
  try { const ms = read(); renderHistory(ms); renderLeaderboard(); } catch { error.textContent = 'Les matchs enregistrés dans ce navigateur ne sont pas accessibles.'; }
})();
