'use strict';
(() => {
  const team = 'Haute-Saint-Charles';
  const storageKey = 'soccer-terrain.matches.v1';
  const attendanceKey = 'soccer-terrain.attendance.v1';
  const scheduleKey = 'soccer-terrain.schedule.v1';
  const favoritesKey = 'soccer-terrain.favorites.v1';
  const challengesKey = 'soccer-terrain.challenges.v1';
  const progressKey = 'soccer-terrain.progress.v1';
  const guestsKey = 'soccer-terrain.guests.v1';
  const objectivesKey = 'soccer-terrain.objectives.v1';
  const equipmentKey = 'soccer-terrain.equipment.v1';
  const undoKey = 'soccer-terrain.undo.v1';
  const lot50Key = 'soccer-terrain.lot50.v1';
  const lot52Key = 'soccer-terrain.lot52.v1';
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
  let guardConfirmed = false;
  let lineup = {}, minutesPlayed = {}, matchEvents = [];
  let missedChancesLive = 0, momentumLive = '', ritualLeft = 0, ritualTimer = null;
  const validScore = s => /^\d{1,2}$/.test(s);
  const goalCount = e => validScore(e.value) ? Number(e.value) : 0;
  const element = (tag, text) => { const node = document.createElement(tag); if (text !== undefined) node.textContent = text; return node; };
  const profiles = () => window.SoccerPlayers?.profiles() || [];
  const nameKey = name => typeof name === 'string' ? name.normalize('NFC').trim().replace(/\s+/g, ' ').toLocaleLowerCase('fr-CA') : '';
  const todayISO = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  const fmtDate = iso => { if (!iso) return ''; try { return new Date(iso + 'T12:00:00').toLocaleDateString('fr-CA', { day: 'numeric', month: 'short', year: 'numeric' }); } catch { return iso; } };
  const cleanIds = v => Array.isArray(v) ? [...new Set(v.filter(x => typeof x === 'string' && x))] : [];
  const cleanMinuteValue = v => { const n = Number(v); return v !== '' && v != null && Number.isFinite(n) ? Math.max(0, Math.min(999, Math.round(n))) : undefined; };
  const cleanGoal = g => { const out = { scorer: typeof g?.scorer === 'string' ? g.scorer : '', assist: typeof g?.assist === 'string' ? g.assist : '' }; const minute = cleanMinuteValue(g?.minute); if (minute !== undefined) out.minute = minute; if (['pied droit','pied gauche','tête','coup de pied arrêté'].includes(g?.type)) out.type = g.type; if (['gauche','centre','droite'].includes(g?.zone)) out.zone = g.zone; return out; };
  const cleanEvents = v => Array.isArray(v) ? v.filter(e => e && typeof e.id === 'string' && e.id && ['goal','sub','injury','card','note'].includes(e.kind)).map(e => { const out = { id: e.id, kind: e.kind }; const minute = cleanMinuteValue(e.minute); if (minute !== undefined) out.minute = minute; for (const k of ['playerId','playerName','inId','inName','outId','outName','detail']) if (typeof e[k] === 'string' && e[k]) out[k] = e[k]; return out; }) : [];
  const cleanMinutesRecord = v => { const out = {}; if (v && typeof v === 'object' && !Array.isArray(v)) for (const [k, val] of Object.entries(v)) { const n = cleanMinuteValue(val); if (typeof k === 'string' && k && n !== undefined) out[k] = n; } return out; };
  const cleanStringRecord = v => { const out = {}; if (v && typeof v === 'object' && !Array.isArray(v)) for (const [k, val] of Object.entries(v)) if (typeof k === 'string' && k && typeof val === 'string' && val) out[k] = val; return out; };
  const cleanNumTs = v => { const n = Number(v); return v !== '' && v != null && Number.isFinite(n) && n > 0 ? Math.round(n) : undefined; };
  const cleanPreparedSubM = v => { if (!v || typeof v !== 'object' || typeof v.inId !== 'string' || !v.inId || typeof v.inName !== 'string' || !v.inName) return undefined; const o = { inId: v.inId, inName: v.inName }; if (typeof v.outId === 'string' && v.outId) o.outId = v.outId; if (typeof v.outName === 'string' && v.outName) o.outName = v.outName; return o; };
  const cleanHighlightsM = v => Array.isArray(v) ? v.filter(h => h && typeof h.id === 'string' && h.id && typeof h.text === 'string' && h.text.trim()).slice(0, 200).map(h => { const o = { id: h.id, text: h.text.trim().slice(0, 300) }; const at = cleanNumTs(h.at); if (at !== undefined) o.at = at; const mn = cleanMinuteValue(h.minute); if (mn !== undefined) o.minute = mn; return o; }) : [];
  const cleanMatch = m => { const o = { id: m.id, opponent: m.opponent, date: typeof m.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(m.date) ? m.date : undefined, homeGoals: Array.isArray(m.homeGoals) ? m.homeGoals.map(cleanGoal) : [], awayGoals: Array.isArray(m.awayGoals) ? m.awayGoals.map(cleanGoal) : [], presentIds: cleanIds(m.presentIds), absentIds: cleanIds(m.absentIds), events: cleanEvents(m.events), minutes: cleanMinutesRecord(m.minutes), lineup: cleanStringRecord(m.lineup) }; if (m.locked) o.locked = true; const la = cleanNumTs(m.lockedAt); if (la !== undefined) o.lockedAt = la; if (typeof m.mission === 'string' && m.mission.trim()) o.mission = m.mission.trim().slice(0, 200); if (typeof m.captainId === 'string' && m.captainId) o.captainId = m.captainId; if (typeof m.pinnedSetPieceId === 'string' && m.pinnedSetPieceId) o.pinnedSetPieceId = m.pinnedSetPieceId; const ps = cleanPreparedSubM(m.preparedSub); if (ps) o.preparedSub = ps; const bt = cleanStringRecord(m.benchTasks); if (Object.keys(bt).length) o.benchTasks = bt; const hm = cleanHighlightsM(m.highlightMoments); if (hm.length) o.highlightMoments = hm; if (typeof m.watchNote === 'string' && m.watchNote.trim()) o.watchNote = m.watchNote.trim().slice(0, 300); const mc52 = cleanMinuteValue(m.missedChances); if (mc52 !== undefined) o.missedChances = Math.min(99, mc52); if (['domine','equilibre','subit'].includes(m.momentum)) o.momentum = m.momentum; if (m.backupPlan && typeof m.backupPlan === 'object' && !Array.isArray(m.backupPlan)) { const bp = {}; if (typeof m.backupPlan.leading === 'string' && m.backupPlan.leading.trim()) bp.leading = m.backupPlan.leading.trim().slice(0, 300); if (typeof m.backupPlan.chasing === 'string' && m.backupPlan.chasing.trim()) bp.chasing = m.backupPlan.chasing.trim().slice(0, 300); if (['leading','chasing'].includes(m.backupPlan.active)) bp.active = m.backupPlan.active; if (Object.keys(bp).length) o.backupPlan = bp; } return o; };
  const cleanSchedule = x => { if (!x || typeof x.id !== 'string' || !x.id || typeof x.date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(x.date)) return null; return { id: x.id, date: x.date, kind: x.kind === 'match' ? 'match' : 'training', title: typeof x.title === 'string' ? x.title : '', opponent: typeof x.opponent === 'string' ? x.opponent : '', field: typeof x.field === 'string' ? x.field : '', time: typeof x.time === 'string' ? x.time : '', note: typeof x.note === 'string' ? x.note : '', weather: ['beau', 'pluie', 'orage', 'chaleur'].includes(x.weather) ? x.weather : undefined }; };
  const cleanFavorite = x => { if (!x || typeof x.id !== 'string' || !x.id || typeof x.name !== 'string' || !x.name) return null; return { id: x.id, name: x.name, drillIds: cleanIds(x.drillIds), minutes: cleanMinuteValue(x.minutes) ?? 0, theme: typeof x.theme === 'string' ? x.theme : '', createdAt: typeof x.createdAt === 'string' ? x.createdAt : undefined }; };
  const cleanChallenge = x => { if (!x || typeof x.id !== 'string' || !x.id || typeof x.date !== 'string' || !x.date || typeof x.playerId !== 'string' || !x.playerId) return null; return { id: x.id, date: x.date, playerId: x.playerId, playerName: typeof x.playerName === 'string' ? x.playerName : '', drillId: typeof x.drillId === 'string' ? x.drillId : '', drillName: typeof x.drillName === 'string' ? x.drillName : '', done: Boolean(x.done) }; };

  const EQUIP_ITEMS_M = ['Ballons', 'Cônes', 'Dossards', 'Trousse de secours', 'Eau'];
  const cleanGuest = x => { if (!x || typeof x.id !== 'string' || !x.id || typeof x.name !== 'string' || !x.name.trim() || typeof x.date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(x.date)) return null; return { id: x.id, name: x.name.trim().slice(0, 40), date: x.date, note: typeof x.note === 'string' && x.note.trim() ? x.note.trim().slice(0, 80) : undefined }; };
  const cleanObjective = x => { if (!x || typeof x.id !== 'string' || !x.id || typeof x.playerId !== 'string' || !x.playerId || typeof x.text !== 'string' || !x.text.trim()) return null; return { id: x.id, playerId: x.playerId, playerName: typeof x.playerName === 'string' ? x.playerName : '', text: x.text.trim().slice(0, 120), weekStart: typeof x.weekStart === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(x.weekStart) ? x.weekStart : todayISO(), done: Boolean(x.done), checkedDate: typeof x.checkedDate === 'string' ? x.checkedDate : undefined }; };
  const cleanEquipmentObj = v => { if (!v || typeof v !== 'object' || Array.isArray(v)) return null; const date = typeof v.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v.date) ? v.date : todayISO(); const checked = Array.isArray(v.checked) ? [...new Set(v.checked.filter(x => typeof x === 'string' && EQUIP_ITEMS_M.includes(x)))] : []; return { date, checked }; };
  const readEquipmentRaw = () => { try { return JSON.parse(localStorage.getItem(equipmentKey) || 'null'); } catch { return null; } };
  const readSyncList = (key, cleaner) => { try { const v = JSON.parse(localStorage.getItem(key) || '[]'); return Array.isArray(v) ? v.map(cleaner).filter(Boolean) : []; } catch { return []; } };
  const cleanSyncList = (value, cleaner) => Array.isArray(value) ? value.map(cleaner).filter(Boolean) : [];
  const cleanAttendance = a => ({ id: a.id, date: a.date, kind: a.kind === 'match' ? 'match' : 'training', presentIds: cleanIds(a.presentIds), absentIds: cleanIds(a.absentIds), label: typeof a.label === 'string' ? a.label : undefined });
  const cleanLot50EntryM = x => { if (!x || typeof x.id !== 'string' || !x.id) return null; const o = { id: x.id, date: typeof x.date === 'string' ? x.date : todayISO(), at: cleanNumTs(x.at) || Date.now() }; if (typeof x.playerId === 'string' && x.playerId) o.playerId = x.playerId; if (typeof x.playerName === 'string' && x.playerName) o.playerName = x.playerName; if (typeof x.kind === 'string' && x.kind) o.kind = x.kind; if (typeof x.text === 'string' && x.text) o.text = x.text.slice(0, 500); if (typeof x.photoUrl === 'string' && x.photoUrl.indexOf('data:image/') === 0 && x.photoUrl.length < 600000) o.photoUrl = x.photoUrl; if (typeof x.matchId === 'string' && x.matchId) o.matchId = x.matchId; const mn = cleanMinuteValue(x.minute); if (mn !== undefined) o.minute = mn; return o; };
  const cleanLot50ListM = v => Array.isArray(v) ? v.map(cleanLot50EntryM).filter(Boolean).slice(0, 200) : [];
  const cleanFormationM = x => { if (!x || typeof x.id !== 'string' || !x.id) return null; const o = { id: x.id, date: typeof x.date === 'string' ? x.date : todayISO(), formation: typeof x.formation === 'string' && x.formation ? x.formation : '2-3-1' }; if (typeof x.opponent === 'string' && x.opponent) o.opponent = x.opponent; if (typeof x.result === 'string' && x.result) o.result = x.result; if (typeof x.note === 'string' && x.note) o.note = x.note; o.lineupA = cleanIds(x.lineupA); o.lineupB = cleanIds(x.lineupB); return o; };
  const cleanAnnotationM = x => x && typeof x.id === 'string' && x.id && typeof x.drillId === 'string' && x.drillId && typeof x.path === 'string' && x.path ? { id: x.id, drillId: x.drillId, path: x.path.slice(0, 20000), at: cleanNumTs(x.at) || Date.now() } : null;
  const cleanLogisticsM = x => { if (!x || typeof x.id !== 'string' || !x.id) return null; const o = { id: x.id, date: typeof x.date === 'string' ? x.date : todayISO(), title: typeof x.title === 'string' && x.title ? x.title : 'Journée' }; for (const k of ['drivers', 'volunteers', 'meetingPoint', 'seats']) if (typeof x[k] === 'string' && x[k]) o[k] = x[k].slice(0, 300); return o; };
  const cleanInventoryM = x => { if (!x || typeof x.id !== 'string' || !x.id) return null; const found = {}; if (x.found && typeof x.found === 'object') for (const [k, val] of Object.entries(x.found)) { const n = Number(val); if (Number.isFinite(n)) found[k] = Math.max(0, Math.round(n)); } return { id: x.id, date: typeof x.date === 'string' ? x.date : todayISO(), found, missing: cleanIds(x.missing) }; };
  const cleanLot50 = v => { if (!v || typeof v !== 'object' || Array.isArray(v)) return null; const o = { positives: cleanLot50ListM(v.positives), journals: cleanLot50ListM(v.journals), badges: cleanLot50ListM(v.badges), formations: Array.isArray(v.formations) ? v.formations.map(cleanFormationM).filter(Boolean).slice(0, 80) : [], annotations: Array.isArray(v.annotations) ? v.annotations.map(cleanAnnotationM).filter(Boolean).slice(0, 60) : [], roles: cleanLot50ListM(v.roles), logistics: Array.isArray(v.logistics) ? v.logistics.map(cleanLogisticsM).filter(Boolean).slice(0, 60) : [], inventory: Array.isArray(v.inventory) ? v.inventory.map(cleanInventoryM).filter(Boolean).slice(0, 60) : [], precision: { teamA: 0, teamB: 0, rounds: 0 } }; if (v.precision && typeof v.precision === 'object') o.precision = { teamA: Math.max(0, Math.round(Number(v.precision.teamA) || 0)), teamB: Math.max(0, Math.round(Number(v.precision.teamB) || 0)), rounds: Math.max(0, Math.round(Number(v.precision.rounds) || 0)) }; const lw = cleanNumTs(v.lastWaterAt); if (lw !== undefined) o.lastWaterAt = lw; if (v.pocketLock) o.pocketLock = true; if (v.backup && typeof v.backup === 'object' && typeof v.backup.json === 'string') { const bat = cleanNumTs(v.backup.at); if (bat !== undefined) o.backup = { at: bat, json: v.backup.json.slice(0, 2000000) }; } return o; };
  const cleanLot52DateM = v => typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v) ? v : undefined;
  const cleanLot52NumM = (v, lo, hi) => { const n = Number(v); return v !== '' && v != null && Number.isFinite(n) ? Math.min(hi, Math.max(lo, Math.round(n))) : undefined; };
  const cleanLot52TestM = x => { if (!x || typeof x.id !== 'string' || !x.id || typeof x.playerId !== 'string' || !x.playerId || !['jonglage','navette'].includes(x.kind)) return null; const val = Number(x.value); if (!Number.isFinite(val) || val <= 0) return null; const o = { id: x.id, date: cleanLot52DateM(x.date) || todayISO(), playerId: x.playerId, kind: x.kind, value: val }; if (typeof x.playerName === 'string' && x.playerName) o.playerName = x.playerName; const at = cleanNumTs(x.at); if (at !== undefined) o.at = at; return o; };
  const cleanLot52SkillSnapM = x => { if (!x || typeof x.id !== 'string' || !x.id || typeof x.playerId !== 'string' || !x.playerId || !x.skills || typeof x.skills !== 'object') return null; const skills = {}; for (const k of ['passe','dribble','tir','defense']) { const n = cleanLot52NumM(x.skills[k], 0, 5); if (n !== undefined) skills[k] = n; } return { id: x.id, date: cleanLot52DateM(x.date) || todayISO(), playerId: x.playerId, skills }; };
  const cleanLot52LetterM = x => { if (!x || typeof x.id !== 'string' || !x.id || typeof x.playerId !== 'string' || !x.playerId) return null; const o = { id: x.id, playerId: x.playerId }; for (const k of ['season','force','memory','challenge']) if (typeof x[k] === 'string' && x[k]) o[k] = x[k].slice(0, 1000); return o; };
  const cleanLot52FieldM = x => { if (!x || typeof x.id !== 'string' || !x.id || typeof x.name !== 'string' || !x.name.trim()) return null; const o = { id: x.id, name: x.name.trim().slice(0, 120) }; for (const k of ['dressingRoom','parking','water','arrival']) if (typeof x[k] === 'string' && x[k]) o[k] = x[k].slice(0, 300); return o; };
  const cleanLot52StandingM = x => { if (!x || typeof x.id !== 'string' || !x.id || typeof x.team !== 'string' || !x.team.trim()) return null; const o = { id: x.id, team: x.team.trim().slice(0, 120) }; for (const k of ['played','won','drawn','lost','gf','ga']) o[k] = cleanLot52NumM(x[k], 0, 999) ?? 0; return o; };
  const cleanLot52AvailM = x => { const o = cleanLot50EntryM(x); if (!o) return null; if (typeof x.scheduleId === 'string' && x.scheduleId) o.scheduleId = x.scheduleId; return o; };
  const cleanLot52TeamM = x => { if (!x || typeof x.id !== 'string' || !x.id || typeof x.name !== 'string' || !x.name.trim()) return null; return { id: x.id, name: x.name.trim().slice(0, 120), playerIds: cleanIds(x.playerIds) }; };
  const cleanTrainingCycleM = (x) => {
    if (!x || typeof x.id !== 'string' || typeof x.teamId !== 'string' || !['technique','possession','relance','finition','pressing','defense','transition'].includes(x.theme) || !Number.isInteger(x.age) || x.age<8 || x.age>17 || !Number.isInteger(x.players) || x.players<1 || x.players>30 || ![15,30,45,60].includes(x.minutes)) return null;
    const completed = Array.isArray(x.completed) ? x.completed.filter(e=>e && typeof e.sessionId==='string' && cleanLot52DateM(e.date)).slice(0,4).map(e=>({sessionId:e.sessionId,date:e.date})) : [];
    return {id:x.id,teamId:x.teamId,theme:x.theme,age:x.age,players:x.players,minutes:x.minutes,completed};
  };
  const cleanLot52M = v => { if (!v || typeof v !== 'object' || Array.isArray(v)) return null; const o = { difficulty: {}, focusPhrase: typeof v.focusPhrase === 'string' ? v.focusPhrase.slice(0, 500) : '', tests: Array.isArray(v.tests) ? v.tests.map(cleanLot52TestM).filter(Boolean).slice(0, 300) : [], arrivals: cleanLot50ListM(v.arrivals), skillSnapshots: Array.isArray(v.skillSnapshots) ? v.skillSnapshots.map(cleanLot52SkillSnapM).filter(Boolean).slice(0, 200) : [], playerGoals: cleanLot50ListM(v.playerGoals), ideas: cleanLot50ListM(v.ideas), captainPlan: cleanLot50ListM(v.captainPlan), letters: Array.isArray(v.letters) ? v.letters.map(cleanLot52LetterM).filter(Boolean).slice(0, 100) : [], fields: Array.isArray(v.fields) ? v.fields.map(cleanLot52FieldM).filter(Boolean).slice(0, 60) : [], standings: Array.isArray(v.standings) ? v.standings.map(cleanLot52StandingM).filter(Boolean).slice(0, 60) : [], availabilities: Array.isArray(v.availabilities) ? v.availabilities.map(cleanLot52AvailM).filter(Boolean).slice(0, 300) : [], teams: Array.isArray(v.teams) ? v.teams.map(cleanLot52TeamM).filter(Boolean).slice(0, 40) : [], documents: Array.isArray(v.documents) ? v.documents.filter(d => d && typeof d.playerId === 'string' && d.playerId).map(d => ({ playerId: d.playerId, permission: Boolean(d.permission), fiche: Boolean(d.fiche), forms: Boolean(d.forms) })).slice(0, 100) : [], prematch: {}, parentView: Boolean(v.parentView) }; if (v.difficulty && typeof v.difficulty === 'object' && !Array.isArray(v.difficulty)) for (const [k, val] of Object.entries(v.difficulty)) { const n = cleanLot52NumM(val, -2, 2); if (typeof k === 'string' && k && n !== undefined) o.difficulty[k] = n; } if (v.prematch && typeof v.prematch === 'object' && !Array.isArray(v.prematch)) for (const [k, val] of Object.entries(v.prematch)) if (typeof k === 'string' && k && Array.isArray(val)) o.prematch[k] = cleanIds(val.filter(x => typeof x === 'string')).slice(0, 100); if (typeof v.activeTeamId === 'string' && v.activeTeamId) o.activeTeamId = v.activeTeamId; if (typeof v.quickTeamId === 'string') o.quickTeamId = v.quickTeamId; if (Array.isArray(v.trainingCycles)) o.trainingCycles = v.trainingCycles.map(cleanTrainingCycleM).filter(c=>c && o.teams.some(t=>t.id===c.teamId)); if (v.firstAid && typeof v.firstAid === 'object' && !Array.isArray(v.firstAid)) { const fa = { date: cleanLot52DateM(v.firstAid.date) || todayISO(), items: Array.isArray(v.firstAid.items) ? v.firstAid.items.filter(x => typeof x === 'string' && x).slice(0, 60) : [] }; const exp = cleanLot52DateM(v.firstAid.expiry); if (exp) fa.expiry = exp; o.firstAid = fa; } if (v.storm && typeof v.storm === 'object') { const st = cleanNumTs(v.storm.lastThunderAt); if (st !== undefined) o.storm = { lastThunderAt: st }; } if (v.shade && typeof v.shade === 'object' && !Array.isArray(v.shade)) { const sh = {}; const lst = cleanNumTs(v.shade.lastShadeAt); if (lst !== undefined) sh.lastShadeAt = lst; if (v.shade.noShelter) sh.noShelter = true; if (Object.keys(sh).length) o.shade = sh; } return o; };
  const readLot52RawM = () => { try { return JSON.parse(localStorage.getItem(lot52Key) || 'null'); } catch { return null; } };
  const readLot50RawM = () => { try { return JSON.parse(localStorage.getItem(lot50Key) || 'null'); } catch { return null; } };

  const validISODateM = v => typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v);
  const matchDateISO = () => validISODateM(dateInput.value) ? dateInput.value : todayISO();
  const readGuests = () => readSyncList(guestsKey, cleanGuest);
  const writeGuests = list => { try { localStorage.setItem(guestsKey, JSON.stringify(list.slice(0, 100))); } catch {} };
  const dayGuests = (iso = matchDateISO()) => readGuests().filter(g => g.date === iso);
  const matchRoster = () => [...profiles(), ...dayGuests().map(g => ({ id: g.id, name: g.name, guest: true }))];
  const nameByIdAll = () => { const m = new Map(profiles().map(p => [p.id, p.name])); for (const g of readGuests()) if (!m.has(g.id)) m.set(g.id, g.name); return m; };
  const buildRoster = () => { rosterEl.replaceChildren(); for (const player of matchRoster()) { const node = element('option'); node.value = player.name; rosterEl.append(node); } };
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
    const list = matchRoster();
    const absent = new Set(absentIds);
    if (!presenceTouched) return list.filter(p => !absent.has(p.id)).map(p => p.id);
    const present = new Set(presentIds);
    return list.filter(p => present.has(p.id) && !absent.has(p.id)).map(p => p.id);
  };
  const renderAttendance = () => {
    const wrap = el('attendance-rows'); if (!wrap) return;
    const list = matchRoster();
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
        presenceTouched = true; guardConfirmed = false; hideGuardWarnings(); status.textContent = ''; renderAttendance(); renderPickers(); updateFairAlert(); renderTournament();
      });
      const absentBtn = element('button', 'Absent'); absentBtn.type = 'button';
      absentBtn.setAttribute('aria-pressed', String(absent.has(player.id)));
      absentBtn.addEventListener('click', () => {
        const base = presenceTouched ? presentIds : list.map(p => p.id);
        presentIds = base.filter(x => x !== player.id);
        absentIds = absentIds.includes(player.id) ? absentIds.filter(x => x !== player.id) : [...absentIds, player.id];
        presenceTouched = true; guardConfirmed = false; hideGuardWarnings(); status.textContent = ''; renderAttendance(); renderPickers(); updateFairAlert(); renderTournament();
      });
      row.append(presentBtn, absentBtn);
      wrap.append(row);
    }
  };
  // ---------- Composition, temps de jeu, remplacements, voix, ligne du temps ----------
  const lineupPositions = ['Gardien', 'Défense', 'Milieu', 'Attaque', 'Banc'];
  const playerById = id => matchRoster().find(p => p.id === id) || null;
  const eventText = e => {
    const min = e.minute !== undefined && e.minute !== null && e.minute !== '' ? `${e.minute}e · ` : '';
    if (e.kind === 'goal') return `${min}But · ${e.scorer || e.playerName || 'Buteur non indiqué'}${e.assist ? ` · passe ${e.assist}` : ''}`;
    if (e.kind === 'sub') return `${min}Remplacement · ${e.outName || e.playerName || 'Joueur'} → ${e.inName || 'Entrant'}`;
    if (e.kind === 'injury') return `${min}Blessure · ${e.playerName || 'Joueur'}${e.detail ? ` · ${e.detail}` : ''}`;
    if (e.kind === 'card') return `${min}Carton · ${e.playerName || 'Joueur'}${e.detail ? ` · ${e.detail}` : ''}`;
    return `${min}${e.detail || e.playerName || 'Note'}`;
  };
  function timelineForMatch(match, goalsOverride = null) {
    const goals = goalsOverride || match?.homeGoals || [];
    const entries = [];
    goals.forEach((g, i) => { if (g && g.minute !== undefined && g.minute !== null && g.minute !== '') entries.push({ kind: 'goal', minute: g.minute, scorer: g.scorer, assist: g.assist, type: g.type, zone: g.zone, _order: i, text: eventText({ kind: 'goal', minute: g.minute, scorer: g.scorer, assist: g.assist }) + (g.type ? ` · ${g.type}` : '') + (g.zone ? ` · zone ${g.zone}` : '') }); });
    (match?.events || []).forEach((e, i) => entries.push({ ...e, _order: 1000 + i, text: eventText(e) }));
    entries.sort((a, b) => ((a.minute ?? 999) - (b.minute ?? 999)) || (a._order - b._order));
    return entries;
  }
  function fillPlayerSelect(select, selected = '') {
    if (!select) return;
    const current = select.value || selected;
    select.replaceChildren();
    const empty = element('option', 'Choisir'); empty.value = ''; select.append(empty);
    for (const player of matchRoster()) { const opt = element('option', player.name); opt.value = player.id; select.append(opt); }
    if ([...select.options].some(o => o.value === current)) select.value = current;
  }
  function updateFairAlert() {
    const alertEl = el('fair-alert'); if (!alertEl) return;
    const present = effectivePresentIds().map(playerById).filter(Boolean);
    const played = present.filter(pl => (minutesPlayed[pl.id] || 0) > 0);
    if (!present.length || !played.length) { alertEl.textContent = ''; return; }
    const max = Math.max(...played.map(pl => minutesPlayed[pl.id] || 0));
    const low = present.filter(pl => max - (minutesPlayed[pl.id] || 0) >= 10);
    alertEl.textContent = low.length ? `Temps équitable : ${low.map(pl => pl.name).join(', ')} ${low.length === 1 ? 'reste' : 'restent'} en retard de jeu — pense à les faire entrer.` : '';
  }
  function renderLineup() {
    const wrap = el('lineup-rows'); if (!wrap) return;
    const list = matchRoster();
    const emptyEl = el('lineup-empty'); if (emptyEl) emptyEl.hidden = list.length > 0;
    wrap.replaceChildren();
    for (const player of list) {
      const box = element('div'); box.className = 'lineup-player';
      const head = element('div'); head.className = 'lineup-player-head'; head.append(photoNode(player), element('span', player.name)); box.append(head);
      const label = element('label', 'Poste');
      const select = element('select'); select.setAttribute('aria-label', `Poste de ${player.name}`);
      for (const pos of ['', ...lineupPositions]) { const opt = element('option', pos || 'Choisir'); opt.value = pos; select.append(opt); }
      select.value = lineup[player.id] || '';
      select.addEventListener('change', () => { if (select.value) lineup[player.id] = select.value; else delete lineup[player.id]; status.textContent = ''; });
      label.append(select); box.append(label); wrap.append(box);
    }
  }
  function renderMinutes() {
    const wrap = el('minutes-rows'); if (!wrap) return;
    wrap.replaceChildren();
    for (const player of matchRoster()) {
      const box = element('div'); box.className = 'minute-player';
      const head = element('div'); head.className = 'lineup-player-head'; head.append(photoNode(player), element('span', player.name)); box.append(head);
      const label = element('label', 'Minutes jouées');
      const input = element('input'); input.type = 'number'; input.min = '0'; input.max = '999'; input.inputMode = 'numeric'; input.placeholder = '0';
      input.value = minutesPlayed[player.id] ?? '';
      input.setAttribute('aria-label', `Minutes jouées de ${player.name}`);
      input.addEventListener('input', () => { const n = cleanMinuteValue(input.value); if (n === undefined) delete minutesPlayed[player.id]; else minutesPlayed[player.id] = n; updateFairAlert(); renderTournament(); });
      label.append(input); box.append(label); wrap.append(box);
    }
  }
  function renderTimeline() {
    const listEl = el('timeline-list'); if (!listEl) return;
    listEl.replaceChildren();
    const entries = timelineForMatch({ homeGoals: collect(home, goalCount(homeScore)), events: matchEvents });
    const emptyEl = el('timeline-empty'); if (emptyEl) emptyEl.hidden = entries.length > 0;
    for (const entry of entries) {
      const li = element('li'); li.append(element('span', entry.text));
      if (entry.id && entry.kind !== 'goal') { const btn = element('button', 'Retirer'); btn.type = 'button'; btn.dataset.eventId = entry.id; btn.setAttribute('aria-label', `Retirer : ${entry.text}`); li.append(btn); }
      listEl.append(li);
    }
  }

  const readUndoEntries = () => { try { const v = JSON.parse(localStorage.getItem(undoKey) || '[]'); return Array.isArray(v) ? v.filter(x => x && typeof x.id === 'string' && x.id) : []; } catch { return []; } };
  const writeUndoEntries = list => { try { localStorage.setItem(undoKey, JSON.stringify(list.slice(0, 20))); } catch {} };
  const cleanStoredAtt = a => { if (!a || typeof a.id !== 'string' || !a.id || typeof a.date !== 'string') return null; return cleanAttendance(a); };
  const pushUndoEntry = entry => { if (!entry || typeof entry !== 'object') return null; entry.id = typeof entry.id === 'string' && entry.id ? entry.id : crypto.randomUUID(); entry.createdAt = entry.createdAt || Date.now(); if (typeof entry.label !== 'string' || !entry.label) entry.label = 'Modification'; const stored = { ...entry }; writeUndoEntries([stored, ...readUndoEntries().filter(x => x.id !== stored.id)].slice(0, 20)); return stored; };
  function restoreUndoById(id) {
    const entries = readUndoEntries();
    const entry = entries.find(x => x.id === id);
    if (!entry) return false;
    if (entry.kind === 'sync') {
      try { if (Array.isArray(entry.matchesBefore)) localStorage.setItem(storageKey, JSON.stringify(entry.matchesBefore)); } catch {}
      try { if (Array.isArray(entry.attendanceBefore)) localStorage.setItem(attendanceKey, JSON.stringify(entry.attendanceBefore.slice(0, 160))); } catch {}
    }
    if (entry.kind === 'match') {
      try {
        let ms = read();
        if (entry.previousMatch && entry.previousMatch.id === entry.matchId) { ms = ms.filter(m => m.id !== entry.matchId); ms.unshift(cleanMatch(entry.previousMatch)); }
        else ms = ms.filter(m => m.id !== entry.matchId);
        localStorage.setItem(storageKey, JSON.stringify(ms));
      } catch {}
    }
    const attId = entry.attendanceId || (entry.matchId ? `match-${entry.matchId}` : '');
    const prevAtt = cleanStoredAtt(entry.previousAttendance);
    if ((entry.kind === 'attendance' || entry.kind === 'match') && attId) {
      try {
        const al = readAttendance().filter(a => a.id !== attId);
        if (prevAtt) al.unshift(prevAtt);
        localStorage.setItem(attendanceKey, JSON.stringify(al.slice(0, 160)));
      } catch {}
    }
    writeUndoEntries(entries.filter(x => x.id !== id));
    return true;
  }
  function renderUndo() {
    const wrap = el('undo-list'); if (!wrap) return;
    wrap.replaceChildren();
    const entries = readUndoEntries();
    if (!entries.length) { const p0 = element('p', 'Aucune modification récente à annuler.'); p0.className = 'match-hint'; wrap.append(p0); return; }
    for (const en of entries) {
      const row = element('div'); row.className = 'undo-row';
      const left = element('div');
      left.append(element('strong', en.label || 'Modification'));
      let when = '';
      try { when = new Date(en.createdAt).toLocaleString('fr-CA'); } catch {}
      if (when) left.append(element('small', when));
      const btn = element('button', 'Restaurer'); btn.type = 'button'; btn.dataset.undoRestore = en.id;
      btn.setAttribute('aria-label', `Restaurer : ${en.label || 'Modification'}`);
      btn.addEventListener('click', () => {
        if (restoreUndoById(en.id)) status.textContent = `Modification annulée : ${en.label || 'restaurée'}.`;
        try { renderHistory(readSafe() || []); } catch {}
        renderLeaderboard(); renderUndo();
      });
      row.append(left, btn); wrap.append(row);
    }
  }
  function renderGuests() {
    const wrap = el('guest-list'); if (!wrap) return;
    wrap.replaceChildren();
    const guests = dayGuests(matchDateISO());
    if (!guests.length) { const p0 = element('p', 'Aucun invité ajouté pour ce match.'); p0.className = 'match-hint'; wrap.append(p0); return; }
    for (const g of guests) {
      const row = element('div'); row.className = 'guest-row';
      const left = element('div');
      const badge = element('span', ' Invité d’un jour'); badge.className = 'guest-badge';
      left.append(element('strong', g.name), badge);
      if (g.note) left.append(element('small', g.note));
      const btn = element('button', 'Retirer'); btn.type = 'button'; btn.dataset.guestRemove = g.id;
      btn.setAttribute('aria-label', `Retirer l’invité ${g.name}`);
      row.append(left, btn); wrap.append(row);
    }
  }
  el('guest-add')?.addEventListener('click', () => {
    const st = el('guest-status');
    const name = (el('guest-name')?.value || '').trim().slice(0, 40);
    const note = (el('guest-note')?.value || '').trim().slice(0, 80);
    if (!name) { if (st) st.textContent = 'Écris le prénom de l’invité d’un jour.'; return; }
    const cleaned = cleanGuest({ id: 'guest-' + crypto.randomUUID(), name, date: matchDateISO(), note: note || undefined });
    if (!cleaned) { if (st) st.textContent = 'Invité invalide : vérifie le nom.'; return; }
    writeGuests([cleaned, ...readGuests()].slice(0, 100));
    if (presenceTouched && !presentIds.includes(cleaned.id)) presentIds = [...presentIds, cleaned.id];
    absentIds = absentIds.filter(x => x !== cleaned.id);
    const nameEl = el('guest-name'); if (nameEl) nameEl.value = '';
    const noteEl = el('guest-note'); if (noteEl) noteEl.value = '';
    buildRoster(); renderAttendance(); renderMatchExtras(); renderPickers();
    if (st) st.textContent = `Invité ajouté pour ce match : ${name}. Il n’apparaît pas dans l’effectif de saison.`;
  });
  el('guest-list')?.addEventListener('click', e => {
    const btn = e.target.closest('button[data-guest-remove]'); if (!btn) return;
    const gid = btn.dataset.guestRemove;
    writeGuests(readGuests().filter(g => g.id !== gid));
    delete lineup[gid]; delete minutesPlayed[gid];
    presentIds = presentIds.filter(x => x !== gid);
    absentIds = absentIds.filter(x => x !== gid);
    buildRoster(); renderAttendance(); renderMatchExtras(); renderPickers();
    const st = el('guest-status'); if (st) st.textContent = 'Invité retiré pour ce match.';
  });
  dateInput.addEventListener('change', () => {
    guardConfirmed = false; hideGuardWarnings();
    buildRoster(); renderAttendance(); renderMatchExtras(); renderPickers();
  });
  function positionCounts() {
    const counts = {};
    let saved = [];
    try { saved = read(); } catch { saved = []; }
    for (const raw of saved) {
      const mm = cleanMatch(raw);
      if (editing && mm.id === editing) continue;
      for (const [pid, pos] of Object.entries(mm.lineup || {})) {
        if (!pos || pos === 'Banc') continue;
        if (!counts[pid]) counts[pid] = {};
        counts[pid][pos] = (counts[pid][pos] || 0) + 1;
      }
    }
    return counts;
  }
  function renderRotationHistory() {
    const out = el('rotation-history'); if (!out) return;
    const rosterNow = matchRoster();
    if (!rosterNow.length) { out.textContent = ''; return; }
    const counts = positionCounts();
    const parts = rosterNow.map(pl => {
      const c = counts[pl.id] || {};
      const detail = Object.entries(c).map(([pos, n]) => `${pos} ×${n}`).join(', ');
      return detail ? `${pl.name} : ${detail}` : `${pl.name} : aucun poste noté`;
    });
    out.textContent = 'Historique des postes : ' + parts.join(' · ');
  }
  el('rotation-suggest')?.addEventListener('click', () => {
    const out = el('rotation-result'); if (!out) return;
    out.replaceChildren();
    const counts = positionCounts();
    const eff = new Set(effectivePresentIds());
    const pool = matchRoster().filter(pl => eff.has(pl.id));
    const slots = [['Gardien', 1], ['Défense', 2], ['Milieu', 3], ['Attaque', 2]];
    const used = new Set();
    const scoreOf = (pl, pos) => { const c = counts[pl.id] || {}; return [c[pos] || 0, Object.values(c).reduce((a, b) => a + b, 0)]; };
    const lines = [];
    for (const [pos, count] of slots) {
      const candidates = pool.filter(pl => !used.has(pl.id));
      candidates.sort((a, b) => { const sa = scoreOf(a, pos), sb = scoreOf(b, pos); return sa[0] - sb[0] || sa[1] - sb[1] || pool.indexOf(a) - pool.indexOf(b); });
      const chosen = [];
      for (let i = 0; i < count && i < candidates.length; i++) { chosen.push(candidates[i]); used.add(candidates[i].id); if (chosen.length === 1 && lines.length && lines[lines.length - 1] === null) lines.pop(); }
      lines.push(`${pos} (${count}) : ${chosen.length ? chosen.map(pl => pl.name).join(', ') : '—'}`);
    }
    for (const pl of pool.filter(pl => !used.has(pl.id))) lines.push(`Banc : ${pl.name}`);
    for (const line of lines) out.append(element('p', line));
    const hint = element('p', 'Suggestion seulement : vérifie les préférences de chaque joueur avant de l’appliquer dans la Composition.');
    hint.className = 'match-hint'; out.append(hint);
  });
  function renderTournament() {
    const listEl = el('tournament-list'); const totEl = el('tournament-totals');
    if (!listEl || !totEl) return;
    const iso = matchDateISO();
    const brk = el('tournament-break')?.value || '15';
    let saved = [];
    try { saved = read(); } catch { saved = []; }
    const others = saved.map(cleanMatch).filter(mm => mm.date === iso && mm.id !== editing);
    if (!others.length) listEl.textContent = `Aucun autre match enregistré le ${fmtDate(iso) || iso}. Pause visée entre les matchs : ${brk} min.`;
    else listEl.textContent = `${others.length} autre(s) match(s) aujourd’hui (${fmtDate(iso) || iso}) : ${others.map(mm => `c. ${mm.opponent}`).join(', ')}. Pause visée : ${brk} min.`;
    totEl.replaceChildren();
    const byId = nameByIdAll();
    const totals = {};
    for (const mm of others) for (const [pid, mins] of Object.entries(mm.minutes || {})) totals[pid] = (totals[pid] || 0) + (Number(mins) || 0);
    for (const [pid, mins] of Object.entries(minutesPlayed)) totals[pid] = (totals[pid] || 0) + (Number(mins) || 0);
    const entries = Object.entries(totals).filter(([, v]) => v > 0).sort((a, b) => (byId.get(a[0]) || a[0]).localeCompare(byId.get(b[0]) || b[0], 'fr-CA'));
    if (!entries.length) { const p0 = element('p', 'Minutes cumulées aujourd’hui : aucune minute notée pour l’instant.'); p0.className = 'match-hint'; totEl.append(p0); return; }
    const ul = element('ul'); ul.className = 'tournament-totals-list';
    for (const [pid, total] of entries) ul.append(element('li', `${byId.get(pid) || pid} : ${total} min aujourd’hui`));
    totEl.append(ul);
  }
  el('tournament-break')?.addEventListener('change', renderTournament);
  let phoneTestTimerM = null, phoneTestEndM = 0, phoneTestMusicM = null, phoneTestWakeM = null, phoneTestLastBeepM = -1;
  function phoneBeepMatch(freq, dur, delay) {
    delay = delay || 0;
    try { ensureAudio(); } catch {}
    const ctx = phoneTestCtx();
    if (!ctx || ctx.state !== 'running') return;
    try {
      const t0 = ctx.currentTime + delay;
      const osc = ctx.createOscillator(), gain = ctx.createGain();
      osc.type = 'triangle'; osc.frequency.setValueAtTime(freq, t0);
      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.exponentialRampToValueAtTime(0.34, t0 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      osc.connect(gain); gain.connect(ctx.destination);
      osc.onended = () => { osc.disconnect(); gain.disconnect(); };
      osc.start(t0); osc.stop(t0 + dur + 0.02);
    } catch {}
  }
  function phoneTestCtx() { try { return audioCtx; } catch { return null; } }
  function stopPhoneTestMatch(updateUI) {
    if (phoneTestTimerM) { clearInterval(phoneTestTimerM); phoneTestTimerM = null; }
    if (phoneTestMusicM) { try { phoneTestMusicM.pause(); } catch {} phoneTestMusicM = null; }
    if (phoneTestWakeM) { try { void phoneTestWakeM.release().catch(() => {}); } catch {} phoneTestWakeM = null; }
    phoneTestEndM = 0;
    if (updateUI) {
      const c = el('phone-test-count'); if (c) c.textContent = '10';
      const b = el('phone-test-btn'); if (b) b.textContent = 'Tester le téléphone (10 s)';
      const st = el('phone-test-status'); if (st) st.textContent = 'Test arrêté.';
    }
  }
  async function startPhoneTestMatch() {
    if (phoneTestTimerM) { stopPhoneTestMatch(true); return; }
    try { ensureAudio(); } catch {}
    phoneTestLastBeepM = -1;
    try { phoneTestMusicM = new Audio('assets/pantheon-holiznacc0.mp3'); phoneTestMusicM.loop = true; const pr = phoneTestMusicM.play(); if (pr && pr.catch) pr.catch(() => {}); } catch {}
    try { if (navigator.wakeLock) phoneTestWakeM = await navigator.wakeLock.request('screen'); } catch { phoneTestWakeM = null; }
    try { navigator.vibrate?.(120); } catch {}
    phoneTestEndM = Date.now() + 10000;
    const btn = el('phone-test-btn'); if (btn) btn.textContent = 'Arrêter le test';
    const st = el('phone-test-status'); if (st) st.textContent = 'Test en cours : musique, gros décompte, bips dans les 5 dernières secondes, vibration et tentative d’écran toujours allumé.';
    phoneTestTimerM = setInterval(() => {
      const left = Math.max(0, Math.ceil((phoneTestEndM - Date.now()) / 1000));
      const c = el('phone-test-count'); if (c) c.textContent = String(left);
      if (left > 0 && left <= 5) {
        if (phoneTestMusicM) { try { phoneTestMusicM.pause(); } catch {} phoneTestMusicM = null; }
        if (phoneTestLastBeepM !== left) { phoneTestLastBeepM = left; phoneBeepMatch(left === 1 ? 1174 : 880, 0.14); }
      }
      if (left <= 0) {
        if (phoneTestTimerM) { clearInterval(phoneTestTimerM); phoneTestTimerM = null; }
        if (phoneTestMusicM) { try { phoneTestMusicM.pause(); } catch {} phoneTestMusicM = null; }
        if (phoneTestWakeM) { try { void phoneTestWakeM.release().catch(() => {}); } catch {} phoneTestWakeM = null; }
        phoneBeepMatch(880, 0.18, 0); phoneBeepMatch(1108, 0.18, 0.16); phoneBeepMatch(1318, 0.36, 0.32);
        try { navigator.vibrate?.([200, 90, 200]); } catch {}
        const b2 = el('phone-test-btn'); if (b2) b2.textContent = 'Tester le téléphone (10 s)';
        const s2 = el('phone-test-status'); if (s2) s2.textContent = 'Test terminé : tu dois avoir entendu la musique, les bips et senti la vibration.';
      }
    }, 200);
  }
  el('phone-test-btn')?.addEventListener('click', () => { if (phoneTestTimerM) stopPhoneTestMatch(true); else void startPhoneTestMatch(); });
  window.addEventListener('pagehide', () => stopPhoneTestMatch(false));
  function guardWarnings(candidate) {
    const warnings = [];
    const rosterNow = matchRoster();
    const byName = new Map(rosterNow.map(pl => [nameKey(pl.name), pl]));
    const presentSet = new Set(candidate.presentIds || []);
    const absentSet = new Set(candidate.absentIds || []);
    const lineupNow = candidate.lineup || {};
    (candidate.homeGoals || []).forEach((g, i) => {
      const scorerName = (g.scorer || '').trim();
      const assistName = (g.assist || '').trim();
      if (!scorerName) warnings.push(`But ${i + 1} : buteur manquant.`);
      else {
        const scorerP = byName.get(nameKey(scorerName));
        if (!scorerP) warnings.push(`But ${i + 1} : buteur « ${scorerName} » introuvable dans l’effectif du jour.`);
        else {
          if (absentSet.has(scorerP.id)) warnings.push(`But ${i + 1} : ${scorerP.name} est noté absent.`);
          else if (!presentSet.has(scorerP.id)) warnings.push(`But ${i + 1} : ${scorerP.name} n’est pas noté présent.`);
          if (lineupNow[scorerP.id] === 'Banc') warnings.push(`But ${i + 1} : ${scorerP.name} est placé au banc dans la Composition.`);
        }
      }
      if (assistName) {
        const assistP = byName.get(nameKey(assistName));
        if (!assistP) warnings.push(`But ${i + 1} : passeur « ${assistName} » introuvable dans l’effectif du jour.`);
        else {
          if (absentSet.has(assistP.id)) warnings.push(`But ${i + 1} : passeur ${assistP.name} est noté absent.`);
          else if (!presentSet.has(assistP.id)) warnings.push(`But ${i + 1} : passeur ${assistP.name} n’est pas noté présent.`);
        }
        if (scorerName && nameKey(assistName) === nameKey(scorerName)) warnings.push(`But ${i + 1} : le buteur et le passeur sont la même personne (${scorerName}).`);
      }
      if (g.minute !== undefined && g.minute !== null && g.minute !== '' && Number(g.minute) > 60) warnings.push(`But ${i + 1} : minute ${g.minute} semble impossible (plus de 60).`);
    });
    const allNames = nameByIdAll();
    for (const [pid, mins] of Object.entries(candidate.minutes || {})) {
      const pl = rosterNow.find(x => x.id === pid);
      const label = pl ? pl.name : (allNames.get(pid) || pid);
      if (Number(mins) > 60) warnings.push(`${label} : ${mins} minutes semble impossible (plus de 60).`);
      if (absentSet.has(pid)) warnings.push(`${label} : minutes notées alors que le joueur est absent.`);
      else if (presentSet.size && !presentSet.has(pid)) warnings.push(`${label} : minutes notées alors que le joueur n’est pas noté présent.`);
    }
    return [...new Set(warnings)];
  }
  function showGuardWarnings(warnings) {
    const ga = el('guard-alert'); if (!ga) return;
    ga.replaceChildren();
    ga.append(element('strong', 'Garde-fous avant l’enregistrement :'));
    const ul = element('ul');
    for (const w of warnings) ul.append(element('li', w));
    ga.append(ul);
    ga.append(element('p', 'Si c’est volontaire, appuie encore une fois sur Enregistrer pour confirmer. Toute modification du formulaire demande une nouvelle confirmation.'));
    ga.hidden = false;
  }
  function hideGuardWarnings() { const ga = el('guard-alert'); if (ga) { ga.hidden = true; ga.replaceChildren(); } }
  form.addEventListener('input', () => { guardConfirmed = false; hideGuardWarnings(); });
  form.addEventListener('change', () => { guardConfirmed = false; hideGuardWarnings(); });
  function renderMatchExtras() { renderLineup(); renderMinutes(); fillPlayerSelect(el('sub-out')); fillPlayerSelect(el('sub-in')); fillPlayerSelect(el('event-player')); renderTimeline(); updateFairAlert(); renderGuests(); renderRotationHistory(); renderTournament(); renderUndo(); }
  el('timeline-list')?.addEventListener('click', e => {
    const btn = e.target.closest('button[data-event-id]'); if (!btn) return;
    matchEvents = matchEvents.filter(ev => ev.id !== btn.dataset.eventId);
    renderTimeline(); const st = el('event-status'); if (st) st.textContent = 'Événement retiré de la ligne du temps.';
  });
  el('sub-add')?.addEventListener('click', () => {
    const outId = el('sub-out')?.value || '', inId = el('sub-in')?.value || '';
    const st = el('sub-status');
    if (!outId || !inId) { if (st) st.textContent = 'Choisis le joueur qui sort et celui qui entre.'; return; }
    if (outId === inId) { if (st) st.textContent = 'Le joueur qui sort et celui qui entre doivent être différents.'; return; }
    const outP = playerById(outId), inP = playerById(inId);
    const ev = { id: crypto.randomUUID(), kind: 'sub', outId, outName: outP?.name || '', inId, inName: inP?.name || '' };
    const minute = cleanMinuteValue(el('sub-minute')?.value); if (minute !== undefined) ev.minute = minute;
    matchEvents.push(ev); renderTimeline();
    if (st) st.textContent = `Remplacement noté : ${ev.outName} → ${ev.inName}. Le chrono du match continue.`;
  });
  el('event-add')?.addEventListener('click', () => {
    const kind = el('event-kind')?.value || 'note';
    const pid = el('event-player')?.value || '';
    const detail = (el('event-detail')?.value || '').trim();
    const st = el('event-status');
    if (kind === 'note' && !detail) { if (st) st.textContent = 'Écris un détail pour la note.'; return; }
    if (kind !== 'note' && !pid) { if (st) st.textContent = 'Choisis le joueur concerné.'; return; }
    const pl = pid ? playerById(pid) : null;
    const ev = { id: crypto.randomUUID(), kind, playerId: pid, playerName: pl?.name || '', detail };
    const minute = cleanMinuteValue(el('event-minute')?.value); if (minute !== undefined) ev.minute = minute;
    matchEvents.push(ev); renderTimeline();
    if (st) st.textContent = 'Événement ajouté à la ligne du temps.';
  });
  // Saisie vocale / phrase tapée
  const normalizeVoice = txt => String(txt || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase('fr-CA');
  const escapeRegExp = txt => String(txt).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  function findVoicePlayer(normText) {
    const list = matchRoster();
    const byFull = [...list].sort((a, b) => normalizeVoice(b.name).length - normalizeVoice(a.name).length)
      .find(pl => normalizeVoice(pl.name) && normText.includes(normalizeVoice(pl.name)));
    if (byFull) return byFull;
    for (const pl of list) {
      const first = normalizeVoice(pl.name).split(/\s+/)[0];
      if (first && first.length >= 3 && new RegExp(`(^|\\s|,|\\.)${escapeRegExp(first)}($|\\s|,|\\.)`).test(normText)) {
        const rivals = list.filter(q => normalizeVoice(q.name).split(/\s+/)[0] === first);
        if (rivals.length === 1) return pl;
      }
    }
    return null;
  }
  function cleanVoiceSegment(seg) {
    return seg.replace(/\b\d{1,3}\s*e(?:\s*minute)?\b/g, ' ').replace(/\bminute\s*\d{1,3}\b/g, ' ').replace(/\s+/g, ' ').trim().replace(/^[\s,:-]+|[\s,:-]+$/g, '');
  }
  function parseVoicePhrase(raw) {
    const text = normalizeVoice(raw).replace(/\s+/g, ' ').trim();
    const mm = text.match(/(?:a la\s*)?(\d{1,3})\s*e(?:\s*minute)?\b/) || text.match(/minute\s*(\d{1,3})/) || text.match(/(\d{1,3})\s*minute/);
    const minute = mm ? cleanMinuteValue(mm[1]) : undefined;
    const butPos = text.search(/\bbut\b/);
    const passePos = text.search(/\bpasse\b/);
    if (butPos < 0) return { minute };
    let scorerSeg = '', assistSeg = '';
    if (passePos > butPos) { scorerSeg = text.slice(butPos + 3, passePos); assistSeg = text.slice(passePos + 6); }
    else if (passePos >= 0) { assistSeg = text.slice(passePos + 6, butPos); scorerSeg = text.slice(butPos + 3); }
    else scorerSeg = text.slice(butPos + 3);
    const scorerP = findVoicePlayer(cleanVoiceSegment(scorerSeg));
    const assistP = assistSeg ? findVoicePlayer(cleanVoiceSegment(assistSeg)) : null;
    return { minute, scorer: scorerP?.name || '', assist: assistP?.name || '' };
  }
  function applyVoiceText(raw) {
    const st = el('voice-status');
    const parsed = parseVoicePhrase(raw);
    if (!parsed.scorer) { if (st) st.textContent = 'Je n’ai pas reconnu le buteur. Dis « but Théo, passe Lyam » avec un nom de joueur du profil.'; return false; }
    const goals = collect(home, goalCount(homeScore));
    const goal = { scorer: parsed.scorer, assist: parsed.assist || '' };
    if (parsed.minute !== undefined) goal.minute = parsed.minute;
    goals.push(goal);
    homeScore.value = String(goals.length);
    loadRows(home, goals);
    updateScore('home', homeScore, home, team);
    startRitual();
    renderTimeline();
    if (st) st.textContent = `But noté : ${goal.scorer}${goal.assist ? `, passe ${goal.assist}` : ''}${goal.minute !== undefined ? `, ${goal.minute}e` : ''}.`;
    return true;
  }
  let voiceRecognition = null, voiceListening = false;
  function setVoiceListening(on) {
    voiceListening = on;
    const btn = el('voice-toggle');
    if (btn) { btn.textContent = on ? '⏹ Arrêter' : '🎙 Parler'; btn.setAttribute('aria-pressed', String(on)); }
  }
  el('voice-apply')?.addEventListener('click', () => { const t = el('voice-text')?.value || ''; if (applyVoiceText(t)) el('voice-text').value = ''; });
  el('voice-toggle')?.addEventListener('click', () => {
    const st = el('voice-status');
    if (voiceListening) { try { voiceRecognition?.stop(); } catch {} setVoiceListening(false); return; }
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) { if (st) st.textContent = 'Saisie vocale non disponible dans ce navigateur : tape la phrase « but Théo, passe Lyam » ci-dessous.'; return; }
    try {
      voiceRecognition = new SR();
      voiceRecognition.lang = 'fr-CA'; voiceRecognition.interimResults = false; voiceRecognition.continuous = false;
      voiceRecognition.onresult = e => { const txt = e.results?.[0]?.[0]?.transcript || ''; const input = el('voice-text'); if (input) input.value = txt; if (txt) applyVoiceText(txt); };
      voiceRecognition.onerror = e => { if (st) st.textContent = `Micro non disponible (${e.error || 'erreur'}) : tape la phrase ci-dessous.`; };
      voiceRecognition.onend = () => setVoiceListening(false);
      voiceRecognition.start(); setVoiceListening(true);
      if (st) st.textContent = 'Écoute en cours… dis « but Théo, passe Lyam ».';
    } catch { if (st) st.textContent = 'Saisie vocale impossible ici : tape la phrase ci-dessous.'; setVoiceListening(false); }
  });
  // ---------- Lot 52 live extras : occasions manquées, momentum, rituel post-but ----------
  function renderLiveExtras() {
    const countEl = el('l52-missed-count'); if (countEl) countEl.textContent = String(missedChancesLive);
    document.querySelectorAll('[data-l52-momentum]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.l52Momentum === momentumLive)));
    const mm = el('l52-missed-minus'), mp = el('l52-missed-plus'); if (mm) mm.disabled = missedChancesLive <= 0; if (mp) mp.disabled = missedChancesLive >= 99;
  }
  function startRitual() {
    const box = el('l52-ritual'); if (!box) return;
    if (ritualTimer) clearInterval(ritualTimer);
    ritualLeft = 30; box.hidden = false;
    const tick = () => { if (ritualLeft <= 0) { clearInterval(ritualTimer); ritualTimer = null; box.hidden = true; return; } box.textContent = `But ! Replacez-vous · ${ritualLeft} s`; ritualLeft--; };
    tick(); ritualTimer = setInterval(tick, 1000);
  }
  el('l52-missed-plus')?.addEventListener('click', () => { missedChancesLive = Math.min(99, missedChancesLive + 1); renderLiveExtras(); });
  el('l52-missed-minus')?.addEventListener('click', () => { missedChancesLive = Math.max(0, missedChancesLive - 1); renderLiveExtras(); });
  document.querySelectorAll('[data-l52-momentum]').forEach(b => b.addEventListener('click', () => { momentumLive = b.dataset.l52Momentum || ''; renderLiveExtras(); }));
  // ---------- Goal rows & photo picker ----------
  function refreshRowSummary(row) {
    const s = row.querySelector('.goal-summary-text'); if (!s) return;
    const scorer = row.querySelector('[name=scorer]')?.value.trim() || '—';
    const assist = row.querySelector('[name=assist]')?.value.trim() || '—';
    const minute = row.querySelector('[name=minute]')?.value.trim();
    const gtype = row.querySelector('[name=type]')?.value.trim();
    const gzone = row.querySelector('[name=zone]')?.value.trim();
    s.textContent = `Buteur : ${scorer} · Passeur : ${assist}${minute ? ` · Minute : ${minute}e` : ''}${gtype ? ` · ${gtype}` : ''}${gzone ? ` · zone ${gzone}` : ''}`;
  }
  function renderPickers() {
    const rowsEl = home.querySelector('.rows');
    const list = matchRoster();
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
          guardConfirmed = false; hideGuardWarnings(); refreshRowSummary(row); renderPickers(); status.textContent = '';
        });
        grid.append(btn);
      }
      const clearBtn = element('button', 'Aucun'); clearBtn.type = 'button'; clearBtn.className = 'goal-photo-btn goal-photo-clear';
      clearBtn.setAttribute('aria-pressed', String(!current));
      clearBtn.addEventListener('click', () => {
        const target = row.querySelector(`[name=${pickerField}]`);
        if (target) target.value = '';
        guardConfirmed = false; hideGuardWarnings(); refreshRowSummary(row); renderPickers();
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
    const minuteWrap = element('label', 'Minute du but');
    const minuteInput = element('input'); minuteInput.name = 'minute'; minuteInput.type = 'number'; minuteInput.min = '0'; minuteInput.max = '120'; minuteInput.inputMode = 'numeric'; minuteInput.placeholder = 'ex. 23';
    minuteInput.addEventListener('input', () => { refreshRowSummary(row); renderTimeline(); });
    minuteWrap.append(minuteInput); manual.append(minuteWrap);
    const typeWrap = element('label', 'Type de but'); typeWrap.className = 'goal-type-wrap';
    const typeSelect = element('select'); typeSelect.name = 'type';
    for (const [val, lab] of [['', 'Non précisé'], ['pied droit', 'Pied droit'], ['pied gauche', 'Pied gauche'], ['tête', 'Tête'], ['coup de pied arrêté', 'Coup de pied arrêté']]) { const opt = element('option', lab); opt.value = val; typeSelect.append(opt); }
    typeSelect.addEventListener('input', () => { refreshRowSummary(row); renderTimeline(); });
    typeWrap.append(typeSelect); manual.append(typeWrap);
    const zoneWrap = element('label', 'Zone du but'); zoneWrap.className = 'goal-zone-wrap';
    const zoneSelect = element('select'); zoneSelect.name = 'zone';
    for (const [val, lab] of [['', 'Non précisée'], ['gauche', 'Gauche'], ['centre', 'Centre'], ['droite', 'Droite']]) { const opt = element('option', lab); opt.value = val; zoneSelect.append(opt); }
    zoneSelect.addEventListener('input', () => { refreshRowSummary(row); renderTimeline(); });
    zoneWrap.append(zoneSelect);
    const zonePitch = element('div'); zonePitch.className = 'lot52-zone-pitch'; zonePitch.setAttribute('role', 'group'); zonePitch.setAttribute('aria-label', 'Zone sur mini-terrain');
    for (const z of ['gauche', 'centre', 'droite']) { const zb = element('button', z[0].toUpperCase() + z.slice(1)); zb.type = 'button'; zb.className = 'lot52-zone-btn'; zb.dataset.zone = z; zb.setAttribute('aria-pressed', 'false'); zb.addEventListener('click', () => { zoneSelect.value = z; zonePitch.querySelectorAll('.lot52-zone-btn').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.zone === z))); refreshRowSummary(row); renderTimeline(); }); zonePitch.append(zb); }
    zoneWrap.append(zonePitch); manual.append(zoneWrap);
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
      if (side === 'home') startRitual();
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
  const stoppageBtn = el('clock-stoppage');
  const countInput = el('clock-count'), periodInput = el('clock-period'), breakInput = el('clock-break');
  const limit = (value, low, high) => Math.min(high, Math.max(low, Math.trunc(Number(value)) || low));
  const timeText = sec => `${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}`;
  const changeText = (node, text) => { if (node && node.textContent !== text) node.textContent = text; };
  let phases, index, elapsed, started, interval, used, finished;
  let autoAdvance = true, soundOn = true, soundBoosted = false;
  let signalKey = '', announcement = '', lastBeep = -1, audioCtx = null;
  let stoppage = false, visualTimer = null;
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
  const hideVisual = () => { if (visualTimer) { clearTimeout(visualTimer); visualTimer = null; } const box = el('match-visual-alert'); if (box) box.hidden = true; };
  const showVisual = text => { const box = el('match-visual-alert'), txt = el('match-visual-alert-text'); if (!box || !txt || !text) return; txt.textContent = text; box.hidden = false; if (visualTimer) clearTimeout(visualTimer); visualTimer = setTimeout(hideVisual, 6000); };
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
    showVisual(announcement);
    changeText(signalEl, announcement ? ' ' + announcement : '');
  };
  const updateClockToggles = () => {
    if (autoBtn) { autoBtn.textContent = `Auto : ${autoAdvance ? 'oui' : 'non'}`; autoBtn.setAttribute('aria-pressed', String(autoAdvance)); }
    if (soundBtn) { soundBtn.textContent = `🔊 ${soundOn ? 'oui' : 'non'}`; soundBtn.setAttribute('aria-pressed', String(soundOn)); }
  };
  autoBtn?.addEventListener('click', () => { autoAdvance = !autoAdvance; updateClockToggles(); });
  soundBtn?.addEventListener('click', () => { soundOn = !soundOn; if (soundOn) ensureAudio(); updateClockToggles(); });
  el('match-visual-alert-ok')?.addEventListener('click', hideVisual);
  stoppageBtn?.addEventListener('click', () => {
    ensureAudio();
    const time = Date.now();
    if (started !== null) { elapsed += Math.max(0, time - started); stop(); stoppage = true; announcement = 'Arrêt de jeu · minute conservée'; used = true; try { navigator.vibrate?.(80); } catch {} beep(660, 0.12); }
    else if (stoppage) { stoppage = false; announcement = ''; start(time); }
    drawClock(time);
  });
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
    changeText(stage, finished ? 'Fin du match' : phase.label + (done ? ' · terminée' : '') + (stoppage ? ' · Arrêt de jeu — minute conservée' : ''));
    changeText(signalEl, announcement ? ' ' + announcement : '');
    changeText(toggleClock, finished ? 'Terminé' : done && !next ? 'Terminer le chrono' : phase.manual ? 'Lancer la période 2' : done
      ? next.manual ? 'Passer à la mi-temps' : next.label.startsWith('Pause') ? 'Lancer la pause' : 'Lancer la période suivante'
      : started !== null ? 'Suspendre' : elapsed ? 'Reprendre' : 'Démarrer');
    toggleClock.disabled = finished; resetClock.disabled = !used; mode.disabled = used;
    if (stoppageBtn) { stoppageBtn.textContent = stoppage ? '▶ Reprendre (arrêt de jeu)' : '⏸ Arrêt de jeu'; stoppageBtn.setAttribute('aria-pressed', String(stoppage)); stoppageBtn.disabled = finished; }
    custom.hidden = mode.value !== 'custom' || used;
    for (const field of [countInput, periodInput, breakInput]) field.disabled = custom.hidden;
    changeText(detail, mode.value === 'summer' ? '3 × 20 min · 2 pauses de 3 min · enchaînement auto' : mode.value === 'tournament' ? '2 × 20 min · mi-temps manuelle' : mode.value === 'custom' && used ? `${countInput.value} × ${limit(periodInput.value, 1, 90)} min · pause ${limit(breakInput.value, 0, 30)} min` : '');
  };
  const clearClock = () => { stop(); index = 0; elapsed = 0; used = false; finished = false; signalKey = ''; announcement = ''; lastBeep = -1; stoppage = false; hideVisual(); phases = build(); drawClock(); };
  const start = time => { started = time; interval = setInterval(drawClock, 200); };
  toggleClock.addEventListener('click', () => {
    ensureAudio();
    if (stoppage) { stoppage = false; if (announcement === 'Arrêt de jeu · minute conservée') announcement = ''; }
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
  const collect = (section, n) => Array.from(section.querySelector('.rows').children).slice(0, n).map(row => { const g = { scorer: row.querySelector('[name=scorer]').value.trim(), assist: row.querySelector('[name=assist]').value.trim() }; const minute = cleanMinuteValue(row.querySelector('[name=minute]')?.value); if (minute !== undefined) g.minute = minute; const gt = row.querySelector('[name=type]')?.value.trim(); if (gt) g.type = gt; const gz = row.querySelector('[name=zone]')?.value.trim(); if (gz) g.zone = gz; return g; });
  const loadRows = (section, goals) => {
    section.querySelector('.rows').replaceChildren();
    updateRows(section, goals.length);
    Array.from(section.querySelector('.rows').children).forEach((row, i) => {
      row.querySelector('[name=scorer]').value = goals[i].scorer;
      row.querySelector('[name=assist]').value = goals[i].assist;
      const minuteInput = row.querySelector('[name=minute]'); if (minuteInput) minuteInput.value = goals[i].minute ?? '';
      const typeSelect = row.querySelector('[name=type]'); if (typeSelect) typeSelect.value = goals[i].type || '';
      const zoneSelect = row.querySelector('[name=zone]'); if (zoneSelect) { zoneSelect.value = goals[i].zone || ''; row.querySelectorAll('.lot52-zone-btn').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.zone === (goals[i].zone || '')))); }
    });
    refreshAllSummaries(); renderPickers(); renderTimeline();
  };
  const clear = () => {
    editing = null; form.reset(); save.textContent = 'Enregistrer le match'; cancel.hidden = true;
    homeScore.value = '0'; awayScore.value = '0';
    dateInput.value = todayISO();
    presentIds = []; absentIds = []; presenceTouched = false;
    lineup = {}; minutesPlayed = {}; matchEvents = [];
    missedChancesLive = 0; momentumLive = ''; if (ritualTimer) { clearInterval(ritualTimer); ritualTimer = null; } const ritualBox = el('l52-ritual'); if (ritualBox) ritualBox.hidden = true; renderLiveExtras();
    loadRows(home, []); updateScore('home', homeScore, home, team); updateOpponent(); renderAttendance(); renderMatchExtras(); setPickerField('scorer'); clearClock(); guardConfirmed = false; hideGuardWarnings(); error.textContent = '';
  };
  cancel.addEventListener('click', () => { clear(); status.textContent = ''; opponent.focus(); });
  const edit = (m) => {
    clear(); status.textContent = ''; editing = m.id; opponent.value = m.opponent;
    dateInput.value = m.date || todayISO();
    buildRoster();
    homeScore.value = m.homeGoals.length; awayScore.value = m.awayGoals.length;
    const list = matchRoster();
    absentIds = cleanIds(m.absentIds);
    presentIds = (m.presentIds && m.presentIds.length) ? cleanIds(m.presentIds) : list.filter(p => !absentIds.includes(p.id)).map(p => p.id);
    presenceTouched = true;
    const cleanM = cleanMatch(m); lineup = { ...cleanM.lineup }; minutesPlayed = { ...cleanM.minutes }; matchEvents = cleanM.events.map(e => ({ ...e }));
    missedChancesLive = cleanM.missedChances || 0; momentumLive = cleanM.momentum || ''; renderLiveExtras();
    loadRows(home, cleanM.homeGoals); updateScore('home', homeScore, home, team); updateOpponent(); renderAttendance(); renderMatchExtras();
    save.textContent = 'Enregistrer les modifications'; cancel.hidden = false; opponent.focus();
  };
  // ---------- Sheet image export ----------
  const currentMatch = () => ({
    id: editing || 'courant', opponent: opponent.value.trim() || 'Adversaire',
    date: /^\d{4}-\d{2}-\d{2}$/.test(dateInput.value) ? dateInput.value : todayISO(),
    homeGoals: collect(home, goalCount(homeScore)),
    awayGoals: Array.from({ length: goalCount(awayScore) }, () => ({ scorer: '', assist: '' })),
    missedChances: missedChancesLive, momentum: momentumLive || undefined,
    presentIds: effectivePresentIds(),
    absentIds: matchRoster().filter(p => absentIds.includes(p.id)).map(p => p.id),
    events: cleanEvents(matchEvents), minutes: cleanMinutesRecord(minutesPlayed), lineup: cleanStringRecord(lineup)
  });
  function matchSheetImage(match) {
    const byId = nameByIdAll();
    const presentNames = (match.presentIds || []).map(id => byId.get(id)).filter(Boolean);
    const absentNames = (match.absentIds || []).map(id => byId.get(id)).filter(Boolean);
    const canvas = document.createElement('canvas');
    const timeline = timelineForMatch(match);
    const minuteLines = Object.entries(match.minutes || {}).map(([id, mins]) => ({ name: byId.get(id) || id, mins })).filter(x => x.mins !== undefined);
    canvas.width = 1080; canvas.height = 1350 + Math.max(0, (timeline.length + minuteLines.length - 5) * 56);
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = '#171315'; ctx.fillRect(0, 0, 1080, canvas.height);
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
      const line = `${i + 1}. ${goal.minute !== undefined && goal.minute !== null && goal.minute !== '' ? `${goal.minute}e · ` : ''}${goal.scorer || 'Buteur non indiqué'}${goal.assist ? `  ·  Passe : ${goal.assist}` : ''}`;
      y = wrapLeft(line, 80, y, 920, 56);
    });
    if (timeline.length) {
      y += 36;
      ctx.fillStyle = '#FFDB8C'; ctx.font = '800 40px system-ui, sans-serif'; ctx.fillText('Ligne du temps', 80, y); y += 58;
      ctx.font = '600 34px system-ui, sans-serif'; ctx.fillStyle = '#FFFFFF';
      for (const entry of timeline) y = wrapLeft(entry.text, 80, y, 920, 52);
    }
    if (minuteLines.length) {
      y += 28;
      ctx.fillStyle = '#FFDB8C'; ctx.font = '800 40px system-ui, sans-serif'; ctx.fillText('Minutes jouées', 80, y); y += 58;
      ctx.font = '600 34px system-ui, sans-serif'; ctx.fillStyle = '#FFFFFF';
      for (const line of minuteLines) y = wrapLeft(`${line.name} : ${line.mins} min`, 80, y, 920, 52);
    }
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
  function trainingSummaryFor(playerId) {
    let logs = [];
    try { const v = JSON.parse(localStorage.getItem(progressKey) || '{"logs":[]}'); logs = Array.isArray(v?.logs) ? v.logs : (Array.isArray(v) ? v : []); } catch { logs = []; }
    const mine = logs.filter(x => Array.isArray(x.players) && x.players.includes(playerId));
    const totalMin = mine.reduce((a, x) => a + (Number(x.minutes) || 0), 0);
    const drillsSeen = [];
    for (const log of mine) for (const nm of (Array.isArray(log.drillNames) ? log.drillNames : [])) if (nm && !drillsSeen.includes(nm)) drillsSeen.push(nm);
    const since = new Date(); since.setDate(since.getDate() - 27);
    const sinceISO = since.getFullYear() + '-' + String(since.getMonth() + 1).padStart(2, '0') + '-' + String(since.getDate()).padStart(2, '0');
    const recent = mine.filter(x => typeof x.date === 'string' && x.date >= sinceISO);
    const recentMin = recent.reduce((a, x) => a + (Number(x.minutes) || 0), 0);
    return { sessions: mine.length, totalMin, recentSessions: recent.length, recentMin, drillsSeen: drillsSeen.slice(0, 6) };
  }
  function parentSummaryImage(match, player) {
    const m = cleanMatch(match);
    let goals = 0, assists = 0;
    for (const g of m.homeGoals) { if (nameKey(g.scorer) === nameKey(player.name)) goals++; if (nameKey(g.assist) === nameKey(player.name)) assists++; }
    const mins = m.minutes[player.id] ?? 0;
    const train = trainingSummaryFor(player.id);
    const canvas = document.createElement('canvas'); canvas.width = 1080; canvas.height = 1350;
    const ctx = canvas.getContext('2d'); if (!ctx) return;
    ctx.fillStyle = '#171315'; ctx.fillRect(0, 0, 1080, 1350);
    ctx.fillStyle = '#B71935'; ctx.fillRect(0, 0, 1080, 18);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#FFDB8C'; ctx.font = '800 34px system-ui, sans-serif';
    ctx.fillText('SOCCER HAUTE-SAINT-CHARLES', 540, 90);
    ctx.fillStyle = '#FFFFFF'; ctx.font = '900 64px system-ui, sans-serif';
    ctx.fillText(player.name.toUpperCase(), 540, 185);
    ctx.font = '700 36px system-ui, sans-serif'; ctx.fillStyle = '#FFE9EC';
    ctx.fillText(`Résumé du match · ${fmtDate(m.date) || 'Match'}`, 540, 245);
    ctx.font = '600 38px system-ui, sans-serif'; ctx.fillStyle = '#FFFFFF';
    ctx.fillText(`${team} ${m.homeGoals.length} — ${m.awayGoals.length} ${m.opponent}`, 540, 310);
    ctx.textAlign = 'left';
    const wrapLeft = (text, x, startY, maxW, lineH) => { let yy = startY; let line = ''; for (const word of String(text).split(' ')) { const trial = line ? `${line} ${word}` : word; if (line && ctx.measureText(trial).width > maxW) { ctx.fillText(line, x, yy); yy += lineH; line = word; } else { line = trial; } } if (line) ctx.fillText(line, x, yy); return yy + lineH; };
    const boxes = [['Buts', goals], ['Passes décisives', assists], ['Points', goals + assists], ['Minutes jouées', `${mins} min`]];
    boxes.forEach(([label, value], i) => {
      const bx = 80 + i * 235, by = 380;
      ctx.fillStyle = '#2a1d24'; ctx.fillRect(bx, by, 215, 165);
      ctx.strokeStyle = '#FFDB8C'; ctx.lineWidth = 3; ctx.strokeRect(bx, by, 215, 165);
      ctx.textAlign = 'center'; ctx.fillStyle = '#FFDB8C'; ctx.font = '900 58px system-ui, sans-serif';
      ctx.fillText(String(value), bx + 107, by + 78);
      ctx.fillStyle = '#FFFFFF'; ctx.font = '700 24px system-ui, sans-serif';
      ctx.fillText(label.toUpperCase(), bx + 107, by + 122);
      ctx.textAlign = 'left';
    });
    let y = 635;
    ctx.fillStyle = '#FFDB8C'; ctx.font = '800 40px system-ui, sans-serif'; ctx.fillText('Progrès récent', 80, y); y += 60;
    ctx.fillStyle = '#FFFFFF'; ctx.font = '600 36px system-ui, sans-serif';
    y = wrapLeft(`${train.recentSessions} séance(s) et ${train.recentMin} min d’entraînement dans les 4 dernières semaines · ${train.sessions} séance(s) suivie(s) au total.`, 80, y, 920, 54);
    y += 24;
    ctx.fillStyle = '#FFDB8C'; ctx.font = '800 40px system-ui, sans-serif'; ctx.fillText('Exercices faits', 80, y); y += 60;
    ctx.fillStyle = '#FFFFFF'; ctx.font = '600 36px system-ui, sans-serif';
    if (train.drillsSeen.length) { for (const nm of train.drillsSeen) y = wrapLeft(`· ${nm}`, 80, y, 920, 52); }
    else y = wrapLeft('Les exercices des séances suivies dans l’app apparaîtront ici.', 80, y, 920, 52);
    const slug = nameKey(player.name).replace(/[^a-z0-9]+/g, '-') || 'joueur';
    canvas.toBlob(blob => {
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url; a.download = `resume-${slug}-${(m.date || 'match').replace(/[^0-9-]/g, '') || 'match'}.png`;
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
        players: profiles().map(p => { const q = { id: p.id, name: p.name }; if (p.photoUrl) q.photoUrl = p.photoUrl; if (p.photoCutoutUrl) q.photoCutoutUrl = p.photoCutoutUrl; for (const k of ['strongFoot', 'skills', 'energyLevel', 'energyDate', 'returnStage', 'emergencyContact', 'jerseyNumber', 'laundryDone', 'birthDate', 'licenseExpiry', 'permissionExpiry', 'archived']) if (p[k] !== undefined) q[k] = p[k]; return q; }),
        matches: read().map(cleanMatch),
        attendance: readAttendance().map(cleanAttendance),
        schedule: readSyncList(scheduleKey, cleanSchedule),
        favorites: readSyncList(favoritesKey, cleanFavorite),
        challenges: readSyncList(challengesKey, cleanChallenge),
        guests: readSyncList(guestsKey, cleanGuest),
        objectives: readSyncList(objectivesKey, cleanObjective),
        equipment: cleanEquipmentObj(readEquipmentRaw()) || undefined,
        lot50: cleanLot50(readLot50RawM()) || undefined,
        lot52: cleanLot52M(readLot52RawM()) || undefined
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
      const syncMatchesBefore = existing.map(cleanMatch);
      const syncAttendanceBefore = readAttendance().map(cleanAttendance);
      const incoming = new Map(cleanMatches.map(m => [m.id, m]));
      const existingIds = new Set(existing.map(m => m.id));
      const merged = [...cleanMatches.filter(m => !existingIds.has(m.id)), ...existing.map(m => incoming.get(m.id) || m)];
      localStorage.setItem(storageKey, JSON.stringify(merged));
      const attMap = new Map(cleanAtt.map(a => [a.id, a]));
      const mergedAtt = [...cleanAtt, ...readAttendance().filter(a => !attMap.has(a.id))].slice(0, 160);
      localStorage.setItem(attendanceKey, JSON.stringify(mergedAtt));
      const cleanSched = cleanSyncList(parsed.schedule, cleanSchedule);
      const cleanFavs = cleanSyncList(parsed.favorites, cleanFavorite);
      const cleanChals = cleanSyncList(parsed.challenges, cleanChallenge);
      const cleanGuestsIn = cleanSyncList(parsed.guests, cleanGuest);
      const cleanObjectivesIn = cleanSyncList(parsed.objectives, cleanObjective);
      const cleanEquipmentIn = cleanEquipmentObj(parsed.equipment);
      const cleanLot50In = cleanLot50(parsed.lot50);
      const cleanLot52In = cleanLot52M(parsed.lot52);
      const mergeById = (incoming, key, cleaner, limit) => [...incoming, ...readSyncList(key, cleaner).filter(x => !incoming.some(y => y.id === x.id))].slice(0, limit);
      let extrasCount = 0;
      if (Array.isArray(parsed.schedule)) { localStorage.setItem(scheduleKey, JSON.stringify(mergeById(cleanSched, scheduleKey, cleanSchedule, 200))); extrasCount += cleanSched.length; }
      if (Array.isArray(parsed.favorites)) { localStorage.setItem(favoritesKey, JSON.stringify(mergeById(cleanFavs, favoritesKey, cleanFavorite, 100))); extrasCount += cleanFavs.length; }
      if (Array.isArray(parsed.challenges)) { localStorage.setItem(challengesKey, JSON.stringify(mergeById(cleanChals, challengesKey, cleanChallenge, 300))); extrasCount += cleanChals.length; }
      if (Array.isArray(parsed.guests)) { localStorage.setItem(guestsKey, JSON.stringify(mergeById(cleanGuestsIn, guestsKey, cleanGuest, 100))); extrasCount += cleanGuestsIn.length; }
      if (Array.isArray(parsed.objectives)) { localStorage.setItem(objectivesKey, JSON.stringify(mergeById(cleanObjectivesIn, objectivesKey, cleanObjective, 200))); extrasCount += cleanObjectivesIn.length; }
      if (cleanEquipmentIn) { localStorage.setItem(equipmentKey, JSON.stringify(cleanEquipmentIn)); extrasCount += 1; }
      if (cleanLot50In) { localStorage.setItem(lot50Key, JSON.stringify(cleanLot50In)); extrasCount += 1; try { window.dispatchEvent(new CustomEvent('soccer-lot50-changed')); } catch {} }
      if (cleanLot52In) { localStorage.setItem(lot52Key, JSON.stringify(cleanLot52In)); extrasCount += 1; try { window.dispatchEvent(new CustomEvent('soccer-lot52-changed')); } catch {} }
      try { pushUndoEntry({ kind: 'sync', matchesBefore: syncMatchesBefore, attendanceBefore: syncAttendanceBefore, label: 'Synchronisation importée' }); } catch {}
      buildRoster(); renderAttendance(); renderMatchExtras(); renderPickers(); refreshAllSummaries();
      renderHistory(merged); renderLeaderboard();
      syncStatus.textContent = `Import terminé : ${playerCount} joueur(s), ${cleanMatches.length} match(s), ${cleanAtt.length} présence(s), ${extrasCount} plan/favori/défi/invité/objectif/matériel/lot 50/lot 52.`;
    } catch { syncStatus.textContent = 'Import impossible : colle un JSON soccer-hsc-sync-v1 valide.'; }
  });
  // ---------- History & save ----------
  const renderHistory = (matches) => {
    const list = el('matches'); list.replaceChildren(); el('history').hidden = matches.length === 0;
    const byId = nameByIdAll();
    for (const rawM of matches) { const m = cleanMatch(rawM);
      const details = element('details');
      const dateText = m.date ? ` · ${fmtDate(m.date)}` : '';
      details.append(element('summary', `${team} ${m.homeGoals.length}–${m.awayGoals.length} ${m.opponent}${dateText}`));
      if (m.homeGoals.length) {
        const rows = element('ol');
        for (const g of m.homeGoals) rows.append(element('li', (g.minute !== undefined ? `${g.minute}e · ` : '') + (g.scorer || 'Buteur non indiqué') + (g.assist ? ' · Passe : ' + g.assist : '') + (g.type ? ' · ' + g.type : '') + (g.zone ? ' · zone ' + g.zone : '')));
        details.append(element('h3', team), rows);
      }
      if ((m.presentIds && m.presentIds.length) || (m.absentIds && m.absentIds.length)) {
        const names = ids => (ids || []).map(id => byId.get(id)).filter(Boolean).join(', ') || '—';
        details.append(element('p', `Présents : ${names(m.presentIds)} · Absents : ${names(m.absentIds)}`));
      }
      const lineupParts = ['Gardien', 'Défense', 'Milieu', 'Attaque', 'Banc'].map(pos => { const names = Object.entries(m.lineup || {}).filter(([, v]) => v === pos).map(([id]) => byId.get(id)).filter(Boolean); return names.length ? `${pos} : ${names.join(', ')}` : ''; }).filter(Boolean);
      if (lineupParts.length) details.append(element('p', `Composition : ${lineupParts.join(' · ')}`));
      const timeline = timelineForMatch(m);
      if (timeline.length) { const tl = element('ol'); for (const entry of timeline) tl.append(element('li', entry.text)); details.append(element('h3', 'Ligne du temps'), tl); }
      const minuteParts = Object.entries(m.minutes || {}).map(([id, mins]) => `${byId.get(id) || id} : ${mins} min`);
      if (minuteParts.length) details.append(element('p', `Minutes jouées : ${minuteParts.join(' · ')}`));
      const actions = element('div'); actions.className = 'match-history-actions';
      const button = element('button', 'Modifier'); button.type = 'button'; button.addEventListener('click', () => edit(m));
      const sheetBtn = element('button', 'Image à partager'); sheetBtn.type = 'button'; sheetBtn.addEventListener('click', () => matchSheetImage(m));
      actions.append(button, sheetBtn);
      const presentSet = new Set(cleanIds(m.presentIds));
      for (const pid of presentSet) { const plName = byId.get(pid); if (!plName) continue; const pb = element('button', `Résumé · ${plName}`); pb.type = 'button'; pb.addEventListener('click', () => parentSummaryImage(m, { id: pid, name: plName })); actions.append(pb); }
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
      const absent = matchRoster().filter(p => absentIds.includes(p.id)).map(p => p.id);
      const prevRaw = idx === -1 ? null : matches[idx];
      const prevLot50 = prevRaw ? { locked: prevRaw.locked, lockedAt: prevRaw.lockedAt, mission: prevRaw.mission, captainId: prevRaw.captainId, pinnedSetPieceId: prevRaw.pinnedSetPieceId, preparedSub: prevRaw.preparedSub, benchTasks: prevRaw.benchTasks, highlightMoments: prevRaw.highlightMoments, watchNote: prevRaw.watchNote, backupPlan: prevRaw.backupPlan } : {};
      const m = cleanMatch({ id: editing || crypto.randomUUID(), opponent: name, date, homeGoals: collect(home, goalCount(homeScore)), awayGoals, presentIds: present, absentIds: absent, events: matchEvents, minutes: minutesPlayed, lineup, missedChances: missedChancesLive, momentum: momentumLive || undefined, ...prevLot50 });
      const guardWarns = guardWarnings(m);
      if (guardWarns.length && !guardConfirmed) { guardConfirmed = true; showGuardWarnings(guardWarns); status.textContent = 'Vérifie les garde-fous ci-dessous, puis appuie encore sur Enregistrer pour confirmer.'; return; }
      const oldMatch = idx === -1 ? null : cleanMatch(matches[idx]);
      let oldAtt = null;
      try { const foundAtt = readAttendance().find(a => a.id === `match-${m.id}`); if (foundAtt) oldAtt = cleanStoredAtt(foundAtt); } catch {}
      if (idx === -1) matches.unshift(m); else matches[idx] = m;
      localStorage.setItem(storageKey, JSON.stringify(matches));
      writeAttendanceEntry({ id: `match-${m.id}`, date, kind: 'match', presentIds: present, absentIds: absent, label: `c. ${name}` });
      try { window.dispatchEvent(new CustomEvent('soccer-lot50-match-changed')); } catch {}
      try { window.dispatchEvent(new CustomEvent('soccer-lot52-match-changed', { detail: { id: m.id } })); } catch {}
      try { pushUndoEntry({ kind: 'match', matchId: m.id, previousMatch: oldMatch, attendanceId: `match-${m.id}`, previousAttendance: oldAtt, label: wasEditing ? `Match modifié c. ${name}` : `Match enregistré c. ${name}` }); } catch {}
    } catch { error.textContent = 'Impossible d’enregistrer dans ce navigateur. Vérifie ses réglages de stockage et réessaie.'; return; }
    renderHistory(matches); renderLeaderboard(); clear(); status.textContent = wasEditing ? 'Match mis à jour.' : 'Match enregistré.';
  });
  dateInput.value = todayISO();
  renderAttendance(); renderMatchExtras(); renderLiveExtras();
  try { const ms = read(); renderHistory(ms); renderLeaderboard(); } catch { error.textContent = 'Les matchs enregistrés dans ce navigateur ne sont pas accessibles.'; }
})();
