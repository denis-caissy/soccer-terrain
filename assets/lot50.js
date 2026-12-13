'use strict';
/* Lot 50 - miroir site public de l'app v51 (Soccer terrain). Stockage local, memes cles que le site. */
(() => {
const LOT50_KEY='soccer-terrain.lot50.v1',MATCH_KEY='soccer-terrain.matches.v1',SCHED_KEY='soccer-terrain.schedule.v1',
FAV_KEY='soccer-terrain.favorites.v1',ATT_KEY='soccer-terrain.attendance.v1',PREF_KEY='soccer-terrain',
ALIAS_KEY='soccer-terrain.aliases.v1',TS_KEY='soccer-terrain.textsize.v1';
const FALLBACK_DRILLS=[{"id": "squats", "name": "Squats contrôlés", "category": "Force", "gear": "Chaise stable facultative", "setup": "Pieds à largeur confortable, espace dégagé.", "cue": "Talons au sol, genoux dans la direction des orteils."}, {"id": "pont", "name": "Pont fessier", "category": "Force", "gear": "Tapis facultatif", "setup": "Allonge-toi, genoux pliés, pieds au sol.", "cue": "Soulève le bassin sans cambrer le bas du dos."}, {"id": "acceleration", "name": "Accélération courte", "category": "Vitesse", "gear": "2 cônes; surface plane", "setup": "Marque une arrivée avec de l’espace libre derrière pour ralentir.", "cue": "Pousse le sol sur les premiers pas et ralentis progressivement."}, {"id": "pivots", "name": "Pivots calmes", "category": "Agilité", "gear": "4 cônes", "setup": "Place deux portes à 2 ou 3 pas de part et d’autre du départ.", "cue": "Ralentis avant de tourner et garde des petits appuis."}, {"id": "pieds-rapides", "name": "Pieds rapides, puis réagir", "category": "Agilité", "gear": "4 cônes", "setup": "Place deux portes devant toi, une à gauche et une à droite.", "cue": "Reste équilibré avant de partir; précision avant rapidité."}, {"id": "slalom", "name": "Slalom réactif", "category": "Agilité", "gear": "1 ballon et 4 cônes", "setup": "Espace les cônes d’environ deux grands pas. Laisse une sortie à droite et à gauche.", "cue": "Garde le ballon près du pied et lève brièvement les yeux."}, {"id": "mur", "name": "Première touche contre le mur", "category": "Technique", "gear": "1 ballon, 1 cône et un mur adapté", "setup": "Place-toi entre 2 et 4 m d’un mur sans fenêtres; garde l’espace libre.", "cue": "Ouvre le pied et oriente ta première touche loin du corps."}, {"id": "passe", "name": "Passe entre deux joueurs", "category": "Technique", "gear": "1 ballon et 2 cônes", "setup": "Forme une porte de 1 à 2 m entre deux partenaires espacés de 4 à 8 m selon leur aisance.", "cue": "Regarde le partenaire avant la passe, puis déplace-toi après la remise."}, {"id": "duel", "name": "1 contre 1 vers deux portes", "category": "Technique", "gear": "1 ballon et 4 cônes", "setup": "Place deux petites portes en bout de zone; matérialise les limites.", "cue": "Feinte d’un côté puis pars de l’autre en gardant le ballon maîtrisable."}, {"id": "milieu-epaule", "name": "Coup d’œil et contrôle orienté", "category": "Technique", "gear": "1 ballon, 4 cônes, un mur en solo.", "setup": "Trace deux portes à 45° à 2 m du point de réception, une de chaque côté.", "cue": "Regarde par-dessus l’épaule avant l’arrivée du ballon. Ouvre les hanches et oriente ton premier toucher."}, {"id": "milieu-appui", "name": "Passe et soutien en triangle", "category": "Technique", "gear": "1 ballon, 3 cônes et un mur en solo.", "setup": "Place trois repères en triangle, à environ 4 m les uns des autres.", "cue": "Après la passe, bouge tout de suite pour offrir un nouvel angle. Montre où tu veux le ballon."}, {"id": "defense-canal", "name": "Fermer l’axe et guider vers le côté", "category": "Agilité", "gear": "4 cônes, 1 ballon pour les variantes avec partenaire.", "setup": "Délimite un rectangle d’environ 5 × 8 m. Marque le milieu d’une ligne de fond comme zone à protéger.", "cue": "Ralentis à l’approche, reste de trois quarts et protège d’abord l’axe. Pas de tacle."}, {"id": "attaque-finition", "name": "Appel diagonal et finition au sol", "category": "Technique", "gear": "1 ballon, 3 cônes et une zone de tir dégagée.", "setup": "Fais une porte de 2 m. Place le repère de départ à 5–8 m, légèrement sur le côté.", "cue": "Pars en diagonale vers le ballon, pose le pied d’appui vers la cible et privilégie la précision."}, {"id": "gardien-ballons-bas", "name": "Se placer et capter un ballon au sol", "category": "Technique", "gear": "1 ballon souple, 2 cônes et un sol plat.", "setup": "Espace les cônes de 2 m. Place le gardien entre eux et le serveur à environ 4 m.", "cue": "Replace-toi derrière le ballon, fléchis et ramène-le contre toi. Pas de plongeon."}, {"id": "fentes", "name": "Fentes avant alternées", "category": "Force", "gear": "Sans ballon; repères au sol facultatifs", "setup": "Place deux repères à environ 60 cm, l’un derrière l’autre, dans un espace dégagé.", "cue": "Buste droit; le genou arrière descend sans toucher le sol."}, {"id": "planche", "name": "Planche abdominale", "category": "Force", "gear": "Tapis facultatif", "setup": "Allonge-toi face au sol, coudes sous les épaules.", "cue": "Corps en ligne droite; souffle sans retenir ta respiration."}, {"id": "reaction-vitesse", "name": "Réaction au signal", "category": "Vitesse", "gear": "2 cônes; surface plane", "setup": "Place deux cônes à 3 m l’un de l’autre, avec de l’espace derrière pour ralentir.", "cue": "Regarde le signal, pars vite, puis ralentis progressivement."}, {"id": "volée", "name": "Reprise de volée au mur", "category": "Technique", "gear": "1 ballon, 1 mur adapté ou un partenaire", "setup": "Place-toi à 2 ou 3 m d’un mur sans fenêtres, ou place un partenaire face à toi.", "cue": "Le genou au-dessus du ballon, pointe vers le bas; frappe avant que le ballon touche le sol."}, {"id": "conduite", "name": "Conduite de balle en zigzag", "category": "Technique", "gear": "1 ballon et 4 cônes", "setup": "Espace les cônes d’environ trois pas, en ligne ou en léger zigzag.", "cue": "Petites touches éloignées; lève brièvement les yeux entre les cônes."}, {"id": "pressing-milieu", "name": "Presser et reprendre au milieu", "category": "Technique", "gear": "1 ballon et 3 cônes", "setup": "Délimite une zone d’environ 8 × 12 m; place un repère central à protéger.", "cue": "Approche en rouvrant le chemin vers le porteur; prends le ballon seulement quand tu y es."}, {"id": "defense-garde", "name": "Garder son adversaire et intercepter", "category": "Agilité", "gear": "1 ballon et 4 cônes", "setup": "Délimite un rectangle de 5 × 8 m; place deux portes en bout de zone.", "cue": "Reste entre le porteur et le but; pas de tacle, vise l’interception."}, {"id": "gardien-plongeon", "name": "Plongeon latéral", "category": "Technique", "gear": "1 ballon souple, 2 cônes et un sol plat", "setup": "Place le gardien entre deux cônes espacés de 3 m; place le serveur à 3 ou 4 m.", "cue": "Mains ouvertes et basses; pousse avec la jambe intérieure et attrape à deux mains."}];
const DEF=()=>({positives:[],journals:[],badges:[],formations:[],annotations:[],roles:[],logistics:[],inventory:[],precision:{teamA:0,teamB:0,rounds:0},pocketLock:false});
const readJSON=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k)||'null');return v==null?d:v}catch{return d}};
const writeJSON=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}};
const esc=s=>String(s??'').replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
const norm=s=>String(s??'').normalize('NFC').trim().toLocaleLowerCase('fr-CA');
const normDash=s=>norm(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'');
const uid=()=>{try{return crypto.randomUUID()}catch{return 'id-'+Date.now()+'-'+Math.random().toString(36).slice(2,10)}};
const todayISO=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const fmtDate=iso=>{if(!iso)return '';try{return new Date(iso+'T12:00:00').toLocaleDateString('fr-CA',{day:'numeric',month:'short',year:'numeric'})}catch{return String(iso)}};
const fmtTime=ms=>new Date(ms).toLocaleTimeString('fr-CA',{hour:'2-digit',minute:'2-digit'});
const fmtDT=ms=>new Date(ms).toLocaleString('fr-CA');
function loadLot50(){const raw=readJSON(LOT50_KEY,null);const base=DEF();if(!raw||typeof raw!=='object')return base;
  const out={...base,...raw};
  for(const k of['positives','journals','badges','formations','annotations','roles','logistics','inventory']) if(!Array.isArray(out[k])) out[k]=[];
  if(!out.precision||typeof out.precision!=='object') out.precision={teamA:0,teamB:0,rounds:0};
  out.precision={teamA:Number(out.precision.teamA)||0,teamB:Number(out.precision.teamB)||0,rounds:Number(out.precision.rounds)||0};
  return out}
let lot50=loadLot50();
function saveLot50(patch){lot50={...lot50,...patch};writeJSON(LOT50_KEY,lot50);renderPocket();return lot50}
const players=()=>{try{return window.SoccerPlayers?.profiles()||[]}catch{return[]}};
const playerName=(id,list)=>{const p=(list||players()).find(x=>x.id===id);return p?p.name:(id||'')};
function updatePlayer(id,patch){try{if(window.SoccerPlayers?.updateExtras){window.SoccerPlayers.updateExtras(id,patch);return}}catch{}
  try{const list=readJSON(ALIAS_KEY,[]);if(Array.isArray(list))writeJSON(ALIAS_KEY,list.map(p=>p.id===id?{...p,...patch}:p))}catch{}}
const drillsAll=()=>{try{if(typeof drills!=='undefined'&&Array.isArray(drills)&&drills.length)return drills}catch{}return FALLBACK_DRILLS};
const readMatches=()=>{const v=readJSON(MATCH_KEY,[]);return Array.isArray(v)?v:[]};
const saveMatches=list=>writeJSON(MATCH_KEY,list);
const patchMatch=(id,patch)=>{const list=readMatches();const i=list.findIndex(m=>m.id===id);if(i<0)return null;list[i]={...list[i],...patch};saveMatches(list);try{window.dispatchEvent(new CustomEvent('soccer-lot50-match-changed',{detail:{id}}))}catch{}return list[i]};
const readSchedule=()=>{const v=readJSON(SCHED_KEY,[]);return Array.isArray(v)?v:[]};
const readFavorites=()=>{const v=readJSON(FAV_KEY,[]);return Array.isArray(v)?v:[]};
const readAttendance=()=>{const v=readJSON(ATT_KEY,[]);return Array.isArray(v)?v:[]};
const readPref=()=>{const v=readJSON(PREF_KEY,{});return v&&typeof v==='object'?v:{}};
function prefTextSize(){let ts='';try{ts=localStorage.getItem(TS_KEY)||''}catch{} if(['grand','tresGrand'].includes(ts))return ts;const p=readPref();return ['grand','tresGrand'].includes(p.textSize)?p.textSize:'normal'}
function applyTextSize(){const ts=prefTextSize();const r=document.documentElement;r.classList.toggle('lot50-text-grand',ts==='grand');r.classList.toggle('lot50-text-tres',ts==='tresGrand')}
const minutesOf=(pid,matches)=>{matches=matches||readMatches();return matches.reduce((s,m)=>s+(Number(m.minutes?.[pid])||0),0)};
const copyText=async text=>{try{await navigator.clipboard.writeText(text);return true}catch{try{const ta=document.createElement('textarea');ta.value=text;ta.style.position='fixed';ta.style.opacity='0';document.body.appendChild(ta);ta.select();const ok=document.execCommand('copy');ta.remove();return ok}catch{return false}}};
function download(name,text,type){try{const b=new Blob([text],{type});const u=URL.createObjectURL(b);const a=document.createElement('a');a.href=u;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),4000)}catch{}}
const section=(titre,inner)=>'<section class="lot50-card"><h3>'+esc(titre)+'</h3>'+inner+'</section>';
const chips=inner=>'<div class="lot50-chips">'+inner+'</div>';
const btn=(act,label,primary,disabled,extra)=>'<button type="button" data-l50="'+act+'" class="'+(primary?'lot50-primary':'lot50-secondary')+'"'+(disabled?' disabled':'')+(extra||'')+'>'+esc(label)+'</button>';
const opts=(list,valFn,labelFn,sel,emptyLabel)=>((emptyLabel!==undefined)?'<option value="">'+esc(emptyLabel)+'</option>':'')+list.map(x=>'<option value="'+esc(valFn(x))+'"'+(String(valFn(x))===String(sel??'')?' selected':'')+'>'+esc(labelFn(x))+'</option>').join('');
const ui={notice:'',matchSel:'',compareSel:'',prepOut:'',prepIn:'',mission:'',moment:'',formation:'2-3-1',formResult:'',formNote:'',benchShift:0,
 speakId:'',gearSel:[],reps:0,target:20,correctif:'passe',skill:'passe',demoIdx:0,drawPath:'',drawDrill:'',
 playerSel:'',journalText:'',journalPhoto:'',badgeText:'',roleKind:'Aide-coach',
 schedSel:'',arrivee:'15 min avant',latePlayer:'',frText:'',enText:'',dayFacts:'',search:'',
 logDate:todayISO(),logTitle:'',drivers:'',volunteers:'',meetPoint:'',seats:'',
 headSteps:[false,false,false,false],headTime:'',teams:[],counts:{Ballons:'',Cônes:'',Dossards:'',Trousse:'',Eau:''},
 restoreStep:false,backupText:'',stationsGroups:3};
let station={start:null,timer:null,tickAt:0};
let cooldown={left:180,running:false,timer:null};
function notice(msg){ui.notice=msg||'';renderAll()}
function noticeHTML(){return ui.notice?'<p class="lot50-notice" role="status">'+esc(ui.notice)+'</p>':''}
function selMatch(matches){return matches.find(m=>m.id===ui.matchSel)||matches[0]||null}
function matchRoster(match,list){const ids=[...(match?.presentIds||[]),...list.map(p=>p.id)];const seen=new Set();const out=[];
  for(const id of ids){if(seen.has(id))continue;seen.add(id);const p=list.find(x=>x.id===id);if(p)out.push(p);else if(match&&(match.presentIds||[]).includes(id))out.push({id,name:id})}
  return out}
function startersOf(m,list){return (m?.presentIds||[]).filter(id=>(m.lineup?.[id]??'Banc')!=='Banc').map(id=>playerName(id,list))}
function benchOf(m,list){return (m?.presentIds||[]).filter(id=>(m.lineup?.[id]??'Banc')==='Banc').map(id=>playerName(id,list))}

/* ---------- 1-10 Match ---------- */
function matchHTML(){
  const list=players(),matches=readMatches().map(m=>({...m,homeGoals:Array.isArray(m.homeGoals)?m.homeGoals:[],awayGoals:Array.isArray(m.awayGoals)?m.awayGoals:[],presentIds:Array.isArray(m.presentIds)?m.presentIds:[],lineup:m.lineup&&typeof m.lineup==='object'?m.lineup:{},minutes:m.minutes&&typeof m.minutes==='object'?m.minutes:{}}));
  const match=selMatch(matches);
  let h='<div class="lot50-stack"><h2>Outils match · 50 améliorations</h2>'+noticeHTML();
  if(!match)return h+section('Outils match · lot 50','<p class="lot50-micro">Enregistre un match, puis reviens ici : score adverse rapide, remplacement préparé, coup de pied arrêté épinglé, moment fort, résumé et mission de mi-temps s’y appliqueront.</p>')+'</div>';
  const other=matches.find(m=>m.id===(ui.compareSel||''))||matches.find(m=>m.id!==match.id);
  const roster=matchRoster(match,list);
  const present=roster.filter(p=>(match.presentIds||[]).includes(p.id));
  const bench=present.filter(p=>(match.lineup?.[p.id]??'Banc')==='Banc');
  const tasks=['Observer : noter qui est libre chez l’adversaire','Encourager un coéquipier précis','Préparer son entrée : lacets, eau, position','Suivre le pied faible du prochain vis-à-vis'];
  const minutesList=Object.entries(match.minutes||{}).map(([id,v])=>({name:playerName(id,list),v:Number(v)||0})).sort((a,b)=>b.v-a.v);
  const longest=minutesList.length?minutesList[minutesList.length-1]:null;
  const drills=drillsAll();
  h+='<div class="lot50-card"><h3>Match choisi</h3><label>c. adversaire<select data-l50-field="match-sel">'+opts(matches,m=>m.id,m=>('c. '+(m.opponent||'')+' · '+(m.date||'')),match.id)+'</select></label></div>';
  h+=section('1 · Score adverse rapide','<p class="lot50-micro">'+match.homeGoals.length+' — '+match.awayGoals.length+' c. '+esc(match.opponent)+'. Aucun buteur adverse demandé, comme convenu.</p>'+chips(btn('away-plus','Adverse +1',true)+btn('away-minus','Adverse −1',false,!match.awayGoals.length)));
  h+=section('2 · Remplacement préparé','<div class="lot50-grid"><label>Qui sort ?<select data-l50-field="prep-out">'+opts(present,p=>p.id,p=>p.name,ui.prepOut,'Choisir')+'</select></label><label>Qui entre ?<select data-l50-field="prep-in">'+opts(present,p=>p.id,p=>p.name,ui.prepIn,'Choisir')+'</select></label></div>'
    +chips(btn('prep-save','Préparer le remplacement',false,!ui.prepIn)+btn('prep-validate','Valider au prochain arrêt',true,!match.preparedSub))
    +(match.preparedSub?'<p class="lot50-micro">Préparé : '+esc(match.preparedSub.outName||playerName(match.preparedSub.outId,list)||'—')+' → '+esc(match.preparedSub.inName||playerName(match.preparedSub.inId,list))+'</p>':''));
  h+=section('3 · Coup de pied arrêté épinglé','<label>Épingler un exercice corner / coup franc<select data-l50-field="pinned">'+opts(drills,d=>d.id,d=>(d.name||d.id)+' — '+(d.category||''),match.pinnedSetPieceId||'','Aucun')+'</select></label>'
    +(match.pinnedSetPieceId?'<p class="lot50-micro">Épinglé : '+esc(drills.find(d=>d.id===match.pinnedSetPieceId)?.name||match.pinnedSetPieceId)+'</p>':''));
  h+=section('4 · Moment fort','<label>Belle action à raconter<input data-l50-field="moment" value="'+esc(ui.moment)+'" placeholder="ex. reprise de Théo sur centre de Lyam"></label>'
    +btn('moment-add','Marquer le moment fort',true,!ui.moment.trim())
    +((match.highlightMoments||[]).length?'<ul class="lot50-list">'+match.highlightMoments.map(x=>'<li>'+esc(x.text)+'</li>').join('')+'</ul>':''));
  h+=section('5 · Résumé de mi-temps en un écran','<p><strong>'+match.homeGoals.length+' — '+match.awayGoals.length+'</strong> c. '+esc(match.opponent)+'</p>'
    +'<p class="lot50-micro">Buteurs : '+esc(match.homeGoals.map(g=>g.scorer||'—').join(', ')||'aucun pour l’instant')+' · Minutes : '+esc(minutesList.map(x=>x.name+' '+x.v).join(' · ')||'non notées')+(longest?' · Plus long passage au banc (moins de minutes) : '+esc(longest.name)+' ('+longest.v+' min)':'')+'</p>');
  h+=section('6 · Mission de mi-temps','<label>Un seul objectif collectif<input data-l50-field="mission" value="'+esc(ui.mission)+'" placeholder="'+esc(match.mission||'ex. finir nos actions par un centre')+'"></label>'
    +btn('mission-save','Afficher pour la période suivante',false)+((match.mission)?'<p class="lot50-micro"><strong>Mission :</strong> '+esc(match.mission)+'</p>':''));
  const benchTasks=match.benchTasks||{};
  h+=section('7 · Banc actif','<p class="lot50-micro">'+(bench.length?bench.map((p,i)=>esc(p.name)+' : '+esc(benchTasks[p.id]||tasks[(i+ui.benchShift)%tasks.length])).join(' · '):'Aucun remplaçant au banc dans cette composition.')+'</p>'
    +btn('bench-rotate','Faire tourner les tâches',false,!bench.length));
  h+=section('8 · Verrouillage au coup de sifflet final','<p class="lot50-micro">'+(match.locked?('Match verrouillé le '+(match.lockedAt?fmtDT(match.lockedAt):'')+' — ferme-le et génère les résumés.'):'Verrouille seulement après la fin du match, avant les résumés.')+'</p>'
    +chips(btn('lock','Verrouiller le match',true,match.locked)+btn('unlock','Déverrouiller',false,!match.locked)));
  h+=section('9 · Comparer deux compositions','<div class="lot50-grid"><label>Composition A<select data-l50-field="match-sel">'+opts(matches,m=>m.id,m=>('c. '+(m.opponent||'')+' · '+(m.date||'')),match.id)+'</select></label><label>Composition B<select data-l50-field="compare-sel">'+opts(matches.filter(m=>m.id!==match.id),m=>m.id,m=>('c. '+(m.opponent||'')+' · '+(m.date||'')),other?.id||'','Choisir')+'</select></label></div>'
    +'<p class="lot50-micro"><strong>A — titulaires :</strong> '+esc(startersOf(match,list).join(', ')||'—')+' · <strong>banc :</strong> '+esc(benchOf(match,list).join(', ')||'—')+'</p>'
    +(other?'<p class="lot50-micro"><strong>B c. '+esc(other.opponent)+' — titulaires :</strong> '+esc(startersOf(other,list).join(', ')||'—')+' · <strong>banc :</strong> '+esc(benchOf(other,list).join(', ')||'—')+'</p>':'')
    +'<label>Capitaine du match A<select data-l50-field="captain">'+opts(present,p=>p.id,p=>p.name,match.captainId||'','Aucun')+'</select></label>');
  h+=section('10 · Journal des formations essayées','<div class="lot50-grid"><label>Formation<input data-l50-field="formation" value="'+esc(ui.formation)+'"></label><label>Résultat<input data-l50-field="form-result" value="'+esc(ui.formResult)+'" placeholder="ex. 3-1"></label></div>'
    +'<label>Ce qu’on en retient<input data-l50-field="form-note" value="'+esc(ui.formNote)+'" placeholder="ex. milieu débordé en 1re période"></label>'
    +btn('formation-save','Enregistrer la formation',false)
    +(lot50.formations.length?'<ul class="lot50-list">'+lot50.formations.slice(0,6).map(f=>'<li>'+esc(f.date+' · '+f.formation+(f.result?' · '+f.result:'')+(f.opponent?' c. '+f.opponent:'')+(f.note?' — '+f.note:''))+'</li>').join('')+'</ul>':''));
  return h+'</div>';
}

/* ---------- 11-20 Entrainement ---------- */
function stationStatusText(){const groups=ui.stationsGroups;if(!station.start)return 'Démarre les stations : groupe, station suivante et temps restant tournent automatiquement toutes les 4 minutes.';
  const el=Math.floor((Date.now()-station.start)/1000);const idx=Math.floor(el/240)%groups;const left=Math.max(0,240-(el%240));
  return 'Station '+(idx+1)+'/'+groups+' en cours · suivante : station '+(idx%groups+1)+' · reste '+Math.floor(left/60)+':'+String(left%60).padStart(2,'0')+' puis changement automatique.'}
function cooldownText(){const l=cooldown.left;return (l>120?'Marche lente, respiration calme.':l>60?'Étirements doux des jambes et des chevilles.':l>0?'Respiration lente, on se remercie pour la séance.':'Retour au calme terminé.')+' · '+Math.floor(l/60)+':'+String(l%60).padStart(2,'0')}
function correctDrills(drills){const corr={passe:['passe','mur','appui'],controle:['controle','reception','touche'],dribble:['dribble','slalom','duel'],finition:['tir','frappe','but'],vitesse:['acceleration','sprint','vitesse']};const keys=corr[ui.correctif]||[];
  return drills.filter(d=>keys.some(k=>normDash((d.name||'')+' '+(d.cue||'')+' '+(d.setup||'')).includes(k))).slice(0,6)}
function trainingHTML(){
  const list=players(),drills=drillsAll();
  const speak=drills.find(d=>d.id===ui.speakId)||drills[0];
  if(ui.speakId&&speak)ui.drawDrill=ui.drawDrill||speak.id;
  const gearList=[...new Set(drills.filter(d=>ui.gearSel.includes(d.id)).map(d=>d.gear).filter(Boolean))];
  const demo=list.length?list[ui.demoIdx%list.length]:null;
  const savedAnn=lot50.annotations.filter(a=>a.drillId===(ui.drawDrill||speak?.id));
  let h='<div class="lot50-stack"><h2>Outils entraînement · 50 améliorations</h2>'+noticeHTML();
  h+=section('11 · Stations tournantes','<div class="lot50-grid"><label>Groupes<select data-l50-field="stations-groups">'+[2,3,4].map(n=>'<option value="'+n+'"'+(ui.stationsGroups===n?' selected':'')+'>'+n+' groupes</option>').join('')+'</select></label></div>'
    +'<p class="lot50-micro" data-l50-station-status>'+esc(stationStatusText())+'</p>'+chips(btn('stations-toggle',station.start?'Redémarrer':'Démarrer les stations',false)+(station.start?btn('stations-stop','Arrêter',false):'')));
  h+=section('12 · Démonstrateur tournant','<p class="lot50-micro">'+(demo?esc(demo.name)+' montre le prochain exercice avant de commencer.':'Ajoute un joueur dans Profil pour tourner le démonstrateur.')+'</p>'+btn('demo-next','Joueur suivant',false,!list.length));
  h+=section('13 · Consigne lue à voix haute','<label>Exercice<select data-l50-field="speak">'+opts(drills,d=>d.id,d=>d.name||d.id,speak?.id||'')+'</select></label>'
    +btn('speak','Écouter la consigne',true,!speak)+(speak?'<p class="lot50-micro">'+esc(speak.setup||'')+' '+esc(speak.cue||'')+'</p>':''));
  h+=section('14 · Dessin sur un schéma','<svg data-l50-draw class="lot50-draw" viewBox="0 0 300 190" role="img" aria-label="Schéma à annoter au doigt"><rect width="300" height="190" rx="10" fill="#17603a"/><g fill="none" stroke="#fff" opacity=".75"><rect x="14" y="14" width="272" height="162" rx="6"/><path d="M150 14v162"/><circle cx="150" cy="95" r="18"/></g>'
    +(savedAnn.length?'<path d="'+esc(savedAnn[0].path)+'" fill="none" stroke="#ffffff" stroke-width="2" stroke-dasharray="5 4"/>':'')
    +(ui.drawPath?'<path data-l50-drawpath d="'+esc(ui.drawPath)+'" fill="none" stroke="#FFDB8C" stroke-width="3" stroke-linecap="round"/>':'')+'</svg>'
    +chips(btn('draw-clear','Effacer',false)+btn('draw-save','Conserver sur '+(speak?.name||'l’exercice'),true,!ui.drawPath))
    +'<p class="lot50-micro">'+lot50.annotations.length+' dessin(s) conservé(s). Dessine flèches et déplacements au doigt.</p>');
  h+=section('15 · Liste de matériel automatique','<div class="lot50-checks">'+drills.slice(0,12).map(d=>'<label><input type="checkbox" data-l50-gear="'+esc(d.id)+'"'+(ui.gearSel.includes(d.id)?' checked':'')+'> '+esc(d.name||d.id)+'</label>').join('')+'</div>'
    +'<p class="lot50-micro">'+esc(gearList.length?gearList.join(' · '):'Coche les exercices choisis : le matériel se génère ici.')+'</p>');
  h+=section('16 · Retour au calme guidé · 3 minutes','<p class="lot50-micro" data-l50-cooldown-status>'+esc(cooldownText())+'</p>'
    +chips(btn('cooldown-toggle',cooldown.running?'Pause':cooldown.left===180?'Démarrer':'Reprendre',false)+btn('cooldown-reset','Recommencer',false)));
  h+=section('17 · Compteur de répétitions solo','<label>Cible<input type="number" min="1" data-l50-field="target" value="'+esc(ui.target)+'"></label>'
    +'<p class="lot50-bigcount">'+ui.reps+' / '+ui.target+(ui.reps>=ui.target?' · cible atteinte':'')+'</p>'
    +chips(btn('rep-plus','+1 répétition',true)+btn('rep-minus','−1',false)+btn('rep-reset','Remise à zéro',false)));
  const corr=correctDrills(drills);
  h+=section('18 · Correctif du mois','<label>Erreur fréquente à corriger<select data-l50-field="correctif">'+[['passe','Passe imprécise'],['controle','Contrôle orienté'],['dribble','Dribble'],['finition','Finition'],['vitesse','Premier pas']].map(([v,l])=>'<option value="'+v+'"'+(ui.correctif===v?' selected':'')+'>'+l+'</option>').join('')+'</select></label>'
    +'<ul class="lot50-list">'+corr.map(d=>'<li>'+esc(d.name||d.id)+' — '+esc(d.cue||'')+'</li>').join('')+'</ul>'
    +(corr.length?btn('correctif-launch','Lancer ces exercices',false):''));
  h+=section('19 · Progression sur 4 semaines','<label>Habileté<select data-l50-field="skill">'+[['passe','Passe'],['dribble','Dribble'],['tir','Tir / finition']].map(([v,l])=>'<option value="'+v+'"'+(ui.skill===v?' selected':'')+'>'+l+'</option>').join('')+'</select></label>'
    +btn('progression-save','Créer la progression (favori réutilisable)',true));
  const age=readPref().age||12;
  h+=section('20 · Cartes imprimables','<p class="lot50-micro">Imprime les cartes des exercices pour coacher sans téléphone. U'+esc(age)+' · amatrices de papier bienvenues.</p>'+btn('print-cards','Imprimer les cartes d’exercices',false));
  h+='<div class="lot50-print-cards" aria-hidden="true"><h1>Soccer Haute-Saint-Charles — Cartes d’exercices · U'+esc(age)+'</h1>'+drills.slice(0,12).map((d,i)=>'<section><h2>'+(i+1)+'. '+esc(d.name||d.id)+'</h2><p>'+esc(d.category||'')+' · Matériel : '+esc(d.gear||'')+'</p><p>Installation : '+esc(d.setup||'')+'</p><p>Consigne : '+esc(d.cue||'')+'</p></section>').join('')+'</div>';
  return h+'</div>';
}
function bindDrawings(root){
  (root||document).querySelectorAll('[data-l50-draw]').forEach(svg=>{
    let drawing=false;
    const pt=e=>{const r=svg.getBoundingClientRect();if(!r.width)return null;return{x:Math.round((e.clientX-r.left)/r.width*300),y:Math.round((e.clientY-r.top)/r.height*190)}};
    svg.addEventListener('pointerdown',e=>{const p=pt(e);if(!p)return;drawing=true;try{svg.setPointerCapture(e.pointerId)}catch{}ui.drawPath=(ui.drawPath?ui.drawPath+' ':'')+'M'+p.x+' '+p.y;let path=svg.querySelector('[data-l50-drawpath]');if(!path){path=document.createElementNS('http://www.w3.org/2000/svg','path');path.setAttribute('data-l50-drawpath','');path.setAttribute('fill','none');path.setAttribute('stroke','#FFDB8C');path.setAttribute('stroke-width','3');path.setAttribute('stroke-linecap','round');svg.appendChild(path)}path.setAttribute('d',ui.drawPath)});
    svg.addEventListener('pointermove',e=>{if(!drawing)return;const p=pt(e);if(!p)return;ui.drawPath+=' L'+p.x+' '+p.y;const path=svg.querySelector('[data-l50-drawpath]');if(path)path.setAttribute('d',ui.drawPath)});
    const end=()=>{const was=drawing;drawing=false;if(was&&ui.drawPath)renderAll()};
    svg.addEventListener('pointerup',end);svg.addEventListener('pointercancel',end);svg.addEventListener('pointerleave',end);
  });
}

/* ---------- 21-30, 35, 41 Joueur ---------- */
function playerHTML(){
  const list=players(),matches=readMatches(),drills=drillsAll();
  let h='<div class="lot50-stack"><h2>Outils joueur · 50 améliorations</h2>'+noticeHTML();
  const player=list.find(p=>p.id===ui.playerSel)||list[0];
  if(!player)return h+section('Outils joueur · lot 50','<p class="lot50-micro">Ajoute un joueur dans Profil pour utiliser pied fort, journal, énergie, rôles, badges et album.</p>')+'</div>';
  const sorted=[...matches].sort((a,b)=>String(a.date||'').localeCompare(String(b.date||'')));
  const key=norm(player.name);
  const fg=sorted.find(m=>(m.homeGoals||[]).some(g=>norm(g.scorer)===key));
  const fa=sorted.find(m=>(m.homeGoals||[]).some(g=>norm(g.assist)===key));
  const fc=sorted.find(m=>m.captainId===player.id);
  const lessUsed=[...list].sort((a,b)=>minutesOf(a.id,matches)-minutesOf(b.id,matches));
  const weak=player.strongFoot==='gauche'?'droit':player.strongFoot==='droit'?'gauche':'pied';
  const suggested=drills.filter(d=>normDash((d.name||'')+' '+(d.cue||'')+' '+(d.gear||'')+' '+(d.setup||'')).includes(weak)||normDash((d.name||'')+' '+(d.cue||'')).includes('pied')).slice(0,3);
  const album={};
  matches.forEach(m=>{if((m.presentIds||[]).includes(player.id)){const yr=String(m.date||'').slice(0,4)||'Saison';(album[yr]=album[yr]||[]).push('Match c. '+(m.opponent||''))}});
  lot50.journals.filter(j=>j.playerId===player.id).forEach(j=>{const yr=String(j.date||'').slice(0,4)||'Saison';(album[yr]=album[yr]||[]).push(j.text||'Moment de séance')});
  h+='<label class="lot50-playerpick">Joueur<select data-l50-field="player-sel">'+opts(list,p=>p.id,p=>p.name,player.id)+'</select></label>';
  h+=section('21 · Actions positives invisibles',chips(['Retour défensif','Passe clé','Encouragement','Pressing','Appel sans ballon'].map(a=>btn('positive',a,false,false,' data-l50-text="'+esc(a)+'"')).join(''))
    +'<p class="lot50-micro">'+lot50.positives.filter(x=>x.playerId===player.id).length+' action(s) notée(s) pour '+esc(player.name)+', sans classement public.</p>');
  h+=section('22 · Pied fort et pied faible',chips([['droit','Pied droit'],['gauche','Pied gauche'],['deux','Deux pieds']].map(function(pair){var v=pair[0],l=pair[1];return btn('strong-foot',l,false,player.strongFoot===v,' data-l50-value="'+v+'"');}).join(''))
    +'<p class="lot50-micro">'+esc(suggested.length?('Exercices ciblés pied faible suggérés : '+suggested.map(d=>d.name||d.id).join(', ')):'Note le pied fort : on suggérera des exercices pour l’autre pied.')+'</p>');
  h+=section('23 · Journal du joueur','<label class="lot50-secondary lot50-filebtn">+ Photo du meilleur moment<input type="file" accept="image/*" data-l50-photo hidden></label>'
    +(ui.journalPhoto?'<img class="lot50-albumimg" src="'+esc(ui.journalPhoto)+'" alt="Aperçu du journal">':'')
    +'<label>Meilleur moment en une phrase<input data-l50-field="journal-text" value="'+esc(ui.journalText)+'" placeholder="ex. premier centre réussi"></label>'
    +btn('journal-save','Enregistrer dans le journal',true,!ui.journalText.trim()));
  h+=section('24 · État d’énergie en trois touches',chips(['Fatigué','Moyen','Excellent'].map(e=>btn('energy',e,false,player.energyLevel===e,' data-l50-text="'+esc(e)+'" aria-pressed="'+(player.energyLevel===e)+'"')).join(''))
    +'<p class="lot50-micro">'+esc(player.energyLevel?('Dernier état : '+player.energyLevel+' ('+(player.energyDate||'')+')'):'Touche après la séance pour repérer les grosses fatigues.')+'</p>');
  h+=section('25 · Rôles tournants','<p class="lot50-micro">Moins utilisés : '+esc(lessUsed.slice(0,3).map(p=>p.name).join(', ')||'—')+'</p>'
    +'<label>Rôle<select data-l50-field="role-kind">'+['Arbitre','Marqueur','Aide-coach'].map(r=>'<option'+(ui.roleKind===r?' selected':'')+'>'+r+'</option>').join('')+'</select></label>'
    +chips(btn('role-assign','Donner le rôle à '+player.name,false)+btn('role-least','Rôle au moins utilisé',false,!lessUsed[0])));
  h+=section('26 · Retour graduel après blessure',chips([['absent','Absent'],['leger','Léger'],['complet','Retour complet']].map(([v,l])=>btn('return-stage',l,false,player.returnStage===v,' data-l50-value="'+v+'" aria-pressed="'+(player.returnStage===v)+'"')).join('')));
  h+=section('27 · Évaluation du coach par habileté','<div class="lot50-grid">'+[['passe','Passe'],['dribble','Dribble'],['tir','Tir'],['defense','Défense']].map(([k,l])=>'<label>'+l+' (1 à 5)<input type="number" min="0" max="5" data-l50-skill="'+k+'" value="'+esc(player.skills?.[k]??'')+'"></label>').join('')+'</div><p class="lot50-micro">Évaluation privée du coach seulement — aucun classement public.</p>');
  h+=section('28 · Premières fois datées','<p class="lot50-micro">Premier but : '+esc(fg?fmtDate(fg.date||fg.id):'pas encore')+' · Première passe décisive : '+esc(fa?fmtDate(fa.date||fa.id):'pas encore')+' · Premier match capitaine : '+esc(fc?fmtDate(fc.date||fc.id):'pas encore')+'</p>');
  h+=section('29 · Badges d’effort et de plaisir','<label>Badge texte<input data-l50-field="badge-text" value="'+esc(ui.badgeText)+'" placeholder="ex. Effort du jour"></label>'
    +chips(btn('badge','Badge effort — '+player.name,false,false,' data-l50-kind="effort"')+btn('badge','Badge plaisir',false,false,' data-l50-kind="plaisir"'))
    +'<p class="lot50-micro">'+esc(lot50.badges.filter(x=>x.playerId===player.id).map(x=>x.text).join(' · ')||'Aucun badge pour l’instant.')+'</p>');
  h+=section('30 · Album du joueur par saison',(Object.keys(album).length?'<div class="lot50-grid">'+Object.entries(album).map(([yr,items])=>'<div><strong>'+esc(yr)+'</strong><ul class="lot50-list">'+items.map(t=>'<li>'+esc(t)+'</li>').join('')+'</ul></div>').join('')+'</div>':'<p class="lot50-micro">Les matchs et moments du journal se regrouperont ici par année.</p>')
    +((player.photoCutoutUrl||player.photoUrl)?'<img class="lot50-albumimg" src="'+esc(player.photoCutoutUrl||player.photoUrl)+'" alt="Photo de '+esc(player.name)+'">':''));
  const emergDigits=String(player.emergencyContact||'').replace(/[^0-9+]/g,'');
  h+=section('41 + 35 · Urgence, numéro et lavage','<label>Contact d’urgence (premier à appeler)<input data-l50-field="emergency" value="'+esc(player.emergencyContact||'')+'" placeholder="Nom et téléphone"></label>'
    +(emergDigits.length>=7?'<p class="lot50-micro">'+esc(player.emergencyContact)+' <a href="tel:'+esc(emergDigits)+'">Appeler maintenant</a></p>':'<p class="lot50-micro">'+esc(player.emergencyContact||'')+'</p>')
    +'<div class="lot50-grid"><label>Numéro de maillot<input data-l50-field="jersey" value="'+esc(player.jerseyNumber||'')+'" placeholder="ex. 9"></label><label class="lot50-checkline"><input type="checkbox" data-l50-field="laundry"'+(player.laundryDone?' checked':'')+'> Lavage fait</label></div>');
  return h+'</div>';
}

/* ---------- 31-50 Organisation ---------- */
function searchResultsHTML(q){
  q=norm(q);if(!q)return '';
  const out=[];const list=players(),matches=readMatches(),sched=readSchedule(),drills=drillsAll();
  list.filter(p=>norm(p.name).includes(q)).forEach(p=>out.push('Joueur : '+p.name));
  drills.filter(d=>norm((d.name||'')+' '+(d.category||'')).includes(q)).forEach(d=>out.push('Exercice : '+(d.name||d.id)));
  sched.filter(e=>norm((e.title||'')+' '+(e.opponent||'')+' '+(e.field||'')+' '+(e.date||'')).includes(q)).forEach(e=>out.push('Date : '+e.date+' · '+e.title));
  matches.filter(m=>norm(m.opponent).includes(q)).forEach(m=>out.push('Match c. '+m.opponent+' · '+fmtDate(m.date)));
  return out.length?'<ul class="lot50-list">'+out.map(r=>'<li>'+esc(r)+'</li>').join('')+'</ul>':'<p class="lot50-micro">Aucun résultat.</p>';
}
function departureText(entry){
  const equip=readJSON('soccer-terrain.equipment.v1',{checked:[]});
  const checked=Array.isArray(equip.checked)?equip.checked.join(', '):'';
  return ['Message de départ — '+(entry?((entry.kind==='match')?('Match c. '+(entry.opponent||entry.title)):entry.title)+' · '+fmtDate(entry.date)+(entry.time?' · départ / coup d’envoi '+entry.time:''):'Prochain événement'),
    'Arrivée : '+ui.arrivee, entry?.field?('Lieu : '+entry.field):'Lieu : à confirmer',
    'Matériel : '+(checked||'ballon, eau, protège-tibias'), entry?.weather?('Météo prévue : '+entry.weather):'Météo : à vérifier sur place',
    entry?.note?('Note : '+entry.note):'À tout à l’heure !'].join('\n');
}
function orgHTML(){
  const list=players(),matches=readMatches(),sched=readSchedule(),att=readAttendance();
  let h='<div class="lot50-stack"><h2>Parents, organisation et données · 50 améliorations</h2>'+noticeHTML();
  const ts=prefTextSize();
  h+=section('43 · Taille de texte conservée','<label>Taille du texte dans toute l’app<select data-l50-field="text-size">'+[['normal','Normale'],['grand','Grande'],['tresGrand','Très grande']].map(([v,l])=>'<option value="'+v+'"'+(ts===v?' selected':'')+'>'+l+'</option>').join('')+'</select></label><p class="lot50-micro">Quantité conservée pour le coach, sur toutes les pages.</p>');
  h+=section('42 · Verrouillage poche',btn('pocket-lock','Activer le verrouillage poche',false)+'<p class="lot50-micro">'+(lot50.pocketLock?'Verrouillage poche actif.':'Écran protégé contre les touches accidentelles entre les activités.')+'</p>');
  h+=section('44 · Recherche unique','<label>Retrouver en quelques lettres<input data-l50-field="search" value="'+esc(ui.search)+'" placeholder="joueur, exercice, match, date…"></label><div data-l50-search-results>'+searchResultsHTML(ui.search)+'</div>');
  const entry=sched.find(e=>e.id===ui.schedSel)||sched.find(e=>e.date>=todayISO())||sched[0];
  const departure=departureText(entry);
  h+=section('31 · Message de départ prêt à copier','<label>Événement du plan<select data-l50-field="sched-sel"><option value="">Prochain événement</option>'+opts(sched,e=>e.id,e=>(e.date||'')+' · '+(e.title||''),entry?.id||'')+'</select></label>'
    +'<label>Arrivée<input data-l50-field="arrivee" value="'+esc(ui.arrivee)+'"></label><textarea class="lot50-textarea" readonly rows="7" data-l50-departure>'+esc(departure)+'</textarea>'
    +btn('copy-departure','Copier le message de départ',false));
  const faq='FAQ parents — Soccer Haute-Saint-Charles\nRetard : écris-nous avant la séance, on ajuste les groupes.\nÉquipement : ballon, eau, protège-tibias et tenue de sport.\nLieu : terrain indiqué au plan de saison.\nAbsence : préviens le coach le plus tôt possible.';
  h+=section('32 · FAQ parents partageable','<textarea class="lot50-textarea" readonly rows="7">'+esc(faq)+'</textarea>'+btn('copy-faq','Copier la FAQ',false));
  h+=section('33 + 34 · Covoiturage et bénévoles du jour','<div class="lot50-grid">'
    +'<label>Date<input type="date" data-l50-field="log-date" value="'+esc(ui.logDate)+'"></label>'
    +'<label>Titre<input data-l50-field="log-title" value="'+esc(ui.logTitle)+'" placeholder="Tournoi / match"></label>'
    +'<label>Conducteurs et places<input data-l50-field="drivers" value="'+esc(ui.drivers)+'" placeholder="Nom · places libres"></label>'
    +'<label>Point de rencontre<input data-l50-field="meet-point" value="'+esc(ui.meetPoint)+'"></label>'
    +'<label>Places libres<input data-l50-field="seats" value="'+esc(ui.seats)+'" placeholder="ex. 4"></label>'
    +'<label>Bénévoles (banc, eau, ballons)<input data-l50-field="volunteers" value="'+esc(ui.volunteers)+'" placeholder="Noms choisis d’avance"></label></div>'
    +btn('logistics-save','Enregistrer la journée',false)
    +(lot50.logistics[0]?'<p class="lot50-micro">Dernier : '+esc(lot50.logistics[0].date+' · '+lot50.logistics[0].title+' · Conducteurs : '+(lot50.logistics[0].drivers||'—')+' · Bénévoles : '+(lot50.logistics[0].volunteers||'—')+' · Rencontre : '+(lot50.logistics[0].meetingPoint||'—'))+'</p>':''));
  h+=section('36 · Avis préparés en français et en anglais','<label>Avis (français)<textarea class="lot50-textarea" data-l50-field="fr-text" rows="4" placeholder="ex. Séance déplacée à 18 h au gymnase…">'+esc(ui.frText)+'</textarea></label>'
    +'<label>English version<textarea class="lot50-textarea" data-l50-field="en-text" rows="4" placeholder="English version — edit here before copying">'+esc(ui.enText)+'</textarea></label>'
    +btn('copy-bilingual','Copier l’avis FR + EN',false));
  const latestJournal=lot50.journals[0];
  h+=section('37 · Résumé racontable de fin de journée','<label>Trois faits marquants<textarea class="lot50-textarea" data-l50-field="day-facts" rows="4" placeholder="Un fait par ligne — sans tableau de statistiques">'+esc(ui.dayFacts)+'</textarea></label>'
    +(latestJournal?.photoUrl?'<img class="lot50-albumimg" src="'+esc(latestJournal.photoUrl)+'" alt="Photo du jour">':'')
    +btn('copy-day-summary','Copier le résumé',false));
  const lateMsg=ui.latePlayer?('Bonjour, petit mot pour '+playerName(ui.latePlayer,list)+' : on vous attend au terrain. Si vous êtes en retard ou absent, répondez ici, on ajustera les présences. Merci !'):'';
  h+=section('38 · Message de retard ou d’absence','<label>Joueur<select data-l50-field="late-player">'+opts(list,p=>p.id,p=>p.name,ui.latePlayer,'Choisir')+'</select></label>'
    +(lateMsg?'<textarea class="lot50-textarea" readonly rows="3">'+esc(lateMsg)+'</textarea>'+btn('copy-late','Copier le message',false):''));
  h+=section('39 · Protocole guidé après un coup à la tête','<ol class="lot50-steps">'+['Arrêter le jeu immédiatement','Retirer le joueur du terrain','Noter l’heure du coup','Ne pas le remettre en jeu'].map((s,i)=>'<li><label><input type="checkbox" data-l50-head="'+i+'"'+(ui.headSteps[i]?' checked':'')+'> '+esc(s)+(i===2&&ui.headTime?' — '+esc(ui.headTime):'')+'</label></li>').join('')+'</ol><p class="lot50-micro">Quand le doute persiste, on ne remet pas le joueur en jeu et on avise le parent.</p>');
  const elapsed=lot50.lastWaterAt?Math.max(0,Math.floor((Date.now()-lot50.lastWaterAt)/60000)):null;
  h+=section('40 · Rappels d’eau selon la chaleur','<p class="lot50-micro">'+esc(elapsed===null?'Aucune pause d’eau marquée pour l’instant.':elapsed<1?'Pause d’eau à l’instant.':('Dernière pause d’eau il y a '+elapsed+' min.'))+(elapsed!==null&&elapsed>=20?' · Pense à une pause d’eau maintenant, surtout par chaleur.':'')+'</p>'+btn('water-mark','Marquer une pause d’eau',false));
  h+=section('45 · Équipes équilibrées en un toucher',btn('make-teams','Former deux équipes équilibrées',true,!list.length)
    +(ui.teams.length?'<p class="lot50-micro"><strong>Équipe A :</strong> '+esc(ui.teams[0].join(', '))+'<br><strong>Équipe B :</strong> '+esc(ui.teams[1].join(', '))+'</p>':''));
  h+=section('46 · Petit tournoi de précision','<p class="lot50-micro">Manche '+lot50.precision.rounds+' · Équipe A : '+lot50.precision.teamA+' · Équipe B : '+lot50.precision.teamB+'</p>'
    +chips(btn('precision-a','Point équipe A',false)+btn('precision-b','Point équipe B',false)+btn('precision-round','Manche suivante',false)+btn('precision-reset','Remise à zéro',false)));
  h+=section('47 · Photo d’équipe de la saison','<div class="lot50-poster">'+list.map(p=>'<figure>'+((p.photoCutoutUrl||p.photoUrl)?'<img src="'+esc(p.photoCutoutUrl||p.photoUrl)+'" alt="'+esc(p.name)+'">':'<span>'+esc(String(p.name||'?').trim().charAt(0).toUpperCase()||'?')+'</span>')+'<figcaption>'+esc(p.name)+'</figcaption></figure>').join('')+'</div>'+btn('print-poster','Imprimer l’affiche d’équipe',false));
  h+=section('48 · Inventaire du sac au retour','<div class="lot50-grid">'+['Ballons','Cônes','Dossards','Trousse','Eau'].map(item=>'<label>'+esc(item)+' retrouvés<input type="number" min="0" data-l50-inv="'+esc(item)+'" value="'+esc(ui.counts[item]||'')+'" placeholder="0"></label>').join('')+'</div>'
    +btn('inventory-save','Compter et signaler les manques',false)
    +(lot50.inventory[0]?'<p class="lot50-micro">Dernier inventaire ('+esc(lot50.inventory[0].date)+') — manque : '+esc((lot50.inventory[0].missing||[]).join(', ')||'rien')+'</p>':''));
  h+=section('49 · Export de la saison en tableur',btn('export-csv','Télécharger le CSV (présences, minutes, buts, passes)',true));
  h+=section('50 · Sauvegarde manuelle datée','<p class="lot50-micro">'+esc(lot50.backup?('Dernière sauvegarde conservée : '+fmtDT(lot50.backup.at)+'.'):'Aucune sauvegarde manuelle pour l’instant.')+'</p>'
    +btn('backup-create','Créer la sauvegarde datée',true)
    +'<label>JSON de sauvegarde à restaurer<textarea class="lot50-textarea" data-l50-field="backup-text" rows="5" placeholder="Colle ici le JSON de sauvegarde téléchargé…">'+esc(ui.backupText)+'</textarea></label>'
    +(!ui.restoreStep?btn('backup-prepare','Préparer la restauration…',false,!ui.backupText.trim()&&!lot50.backup)
      :'<div class="lot50-alert"><p>La restauration remplace joueurs, matchs, plan, favoris et réglages par cette sauvegarde. Confirme seulement si c’est voulu.</p>'+chips(btn('backup-confirm','Confirmer la restauration',true)+btn('backup-cancel','Annuler',false))+'</div>'));
  return h+'</div>';
}

/* ---------- Sauvegarde / restauration ---------- */
function cleanPlayerForBackup(p){const q={id:p.id,name:p.name};if(p.photoUrl)q.photoUrl=p.photoUrl;if(p.photoCutoutUrl)q.photoCutoutUrl=p.photoCutoutUrl;
  for(const k of['strongFoot','skills','energyLevel','energyDate','returnStage','emergencyContact','jerseyNumber','laundryDone']) if(p[k]!==undefined)q[k]=p[k];return q}
function buildBackupObject(){
  const {backup:_b,...lotRest}=lot50;
  return {players:players().map(cleanPlayerForBackup),matches:readMatches(),schedule:readSchedule(),favorites:readFavorites(),settings:readPref(),lot50:lotRest};
}
function createBackup(){
  const obj=buildBackupObject();const json=JSON.stringify(obj,null,2);
  saveLot50({backup:{at:Date.now(),json}});download('soccer-hsc-sauvegarde.json',json,'application/json');
  notice('Sauvegarde manuelle datée du '+fmtDT(Date.now())+' créée et téléchargée.');
}
function validExtras(p){const q={id:p.id,name:String(p.name).trim()};if(typeof p.photoUrl==='string'&&p.photoUrl.indexOf('data:image/')===0)q.photoUrl=p.photoUrl;
  if(typeof p.photoCutoutUrl==='string'&&p.photoCutoutUrl.indexOf('data:image/')===0)q.photoCutoutUrl=p.photoCutoutUrl;
  if(['droit','gauche','deux'].includes(p.strongFoot))q.strongFoot=p.strongFoot;
  if(p.skills&&typeof p.skills==='object'&&!Array.isArray(p.skills))q.skills=p.skills;
  if(typeof p.energyLevel==='string')q.energyLevel=p.energyLevel; if(typeof p.energyDate==='string')q.energyDate=p.energyDate;
  if(['absent','leger','complet'].includes(p.returnStage))q.returnStage=p.returnStage;
  if(typeof p.emergencyContact==='string')q.emergencyContact=p.emergencyContact;
  if(typeof p.jerseyNumber==='string')q.jerseyNumber=p.jerseyNumber;
  if(typeof p.laundryDone==='boolean')q.laundryDone=p.laundryDone; return q}
function restoreBackupJSON(json){
  let data;try{data=JSON.parse(json)}catch{return false}
  if(!data||typeof data!=='object')return false;
  try{
    if(Array.isArray(data.players))writeJSON(ALIAS_KEY,data.players.filter(p=>p&&typeof p.id==='string'&&typeof p.name==='string'&&p.name.trim()).map(validExtras));
    if(Array.isArray(data.matches))writeJSON(MATCH_KEY,data.matches.filter(m=>m&&typeof m.id==='string'&&typeof m.opponent==='string'&&m.opponent.trim()));
    if(Array.isArray(data.schedule))writeJSON(SCHED_KEY,data.schedule.filter(a=>a&&typeof a.id==='string'&&typeof a.date==='string'));
    if(Array.isArray(data.favorites))writeJSON(FAV_KEY,data.favorites.filter(a=>a&&typeof a.id==='string'));
    if(data.settings&&typeof data.settings==='object'&&!Array.isArray(data.settings)){writeJSON(PREF_KEY,data.settings);try{if(data.settings.textSize)localStorage.setItem(TS_KEY,data.settings.textSize)}catch{}}
    if(data.lot50&&typeof data.lot50==='object'&&!Array.isArray(data.lot50)){lot50={...DEF(),...data.lot50,...(data.lot50.precision?{precision:{teamA:Number(data.lot50.precision.teamA)||0,teamB:Number(data.lot50.precision.teamB)||0,rounds:Number(data.lot50.precision.rounds)||0}}:{})};writeJSON(LOT50_KEY,lot50)}
    lot50=loadLot50();applyTextSize();renderPocket();return true;
  }catch{return false}
}
function exportCSV(){
  const list=players(),matches=readMatches(),att=readAttendance();
  const rows=[['Joueur','Présences','Minutes match','Buts','Passes décisives']];
  list.forEach(p=>{const pres=att.filter(a=>Array.isArray(a.presentIds)&&a.presentIds.includes(p.id)).length+matches.filter(m=>(m.presentIds||[]).includes(p.id)).length;
    const goals=matches.reduce((s,m)=>s+(m.homeGoals||[]).filter(g=>norm(g.scorer)===norm(p.name)).length,0);
    const assists=matches.reduce((s,m)=>s+(m.homeGoals||[]).filter(g=>norm(g.assist)===norm(p.name)).length,0);
    rows.push([p.name,String(pres),String(minutesOf(p.id,matches)),String(goals),String(assists)])});
  download('soccer-hsc-saison.csv',rows.map(r=>r.map(c=>'"'+String(c).replace(/"/g,'""')+'"').join(';')).join('\n'),'text/csv;charset=utf-8');
  notice('Export de la saison téléchargé en CSV.');
}

/* ---------- Actions ---------- */
function currentMatch(){const ms=readMatches();return selMatch(ms)}
function addLotEntry(bucket,entry){const cur=Array.isArray(lot50[bucket])?lot50[bucket]:[];saveLot50({[bucket]:[entry,...cur].slice(0,200)})}
function downscalePhoto(file){
  return new Promise(res=>{const r=new FileReader();r.onload=()=>{const img=new Image();img.onload=()=>{try{const max=320;const sc=Math.min(1,max/Math.max(img.naturalWidth||max,img.naturalHeight||max));const c=document.createElement('canvas');c.width=Math.max(1,Math.round((img.naturalWidth||max)*sc));c.height=Math.max(1,Math.round((img.naturalHeight||max)*sc));const x=c.getContext('2d');if(!x){res(String(r.result));return}x.drawImage(img,0,0,c.width,c.height);res(c.toDataURL('image/jpeg',0.72))}catch{res(String(r.result))}};img.onerror=()=>res('');img.src=r.result};r.onerror=()=>res('');r.readAsDataURL(file)});
}
async function handleAction(act,btnEl){
  const root=btnEl.closest('[data-l50-mount]')||document;
  const field=n=>root.querySelector('[data-l50-field="'+n+'"]');
  const fv=n=>field(n)?.value||'';
  try{
  switch(act){
    case 'away-plus':{const m=currentMatch();if(m){patchMatch(m.id,{awayGoals:[...(m.awayGoals||[]),{scorer:'',assist:''}]});notice('But adverse ajouté. Aucun buteur adverse demandé.')}break}
    case 'away-minus':{const m=currentMatch();if(m){patchMatch(m.id,{awayGoals:(m.awayGoals||[]).slice(0,-1)});notice('But adverse retiré.')}break}
    case 'prep-save':{const m=currentMatch();if(m&&ui.prepIn){patchMatch(m.id,{preparedSub:{outId:ui.prepOut||undefined,outName:ui.prepOut?playerName(ui.prepOut):undefined,inId:ui.prepIn,inName:playerName(ui.prepIn)}});notice('Remplacement préparé. Valide-le au prochain arrêt.')}break}
    case 'prep-validate':{const m=currentMatch();if(m?.preparedSub){const ps=m.preparedSub;patchMatch(m.id,{preparedSub:undefined,events:[...(m.events||[]),{id:uid(),kind:'sub',outId:ps.outId,outName:ps.outName,inId:ps.inId,inName:ps.inName}]});notice('Remplacement validé à l’arrêt.')}else notice('Aucun remplacement préparé à valider.');break}
    case 'moment-add':{const m=currentMatch();const t=(fv('moment')||ui.moment).trim();if(m&&t){patchMatch(m.id,{highlightMoments:[...(m.highlightMoments||[]),{id:uid(),text:t,at:Date.now()}]});ui.moment='';notice('Moment fort marqué.')}break}
    case 'mission-save':{const m=currentMatch();const t=(fv('mission')||ui.mission).trim();if(m&&(t||m.mission)){patchMatch(m.id,{mission:t||m.mission});ui.mission='';notice('Mission affichée pour la période suivante.')}break}
    case 'bench-rotate':{const m=currentMatch();if(m){ui.benchShift=(ui.benchShift+1)%4;const tasks=['Observer : noter qui est libre chez l’adversaire','Encourager un coéquipier précis','Préparer son entrée : lacets, eau, position','Suivre le pied faible du prochain vis-à-vis'];const present=(m.presentIds||[]);const rec={};present.filter(id=>(m.lineup?.[id]??'Banc')==='Banc').forEach((id,i)=>{rec[id]=tasks[(i+ui.benchShift)%tasks.length]});patchMatch(m.id,{benchTasks:rec});notice('Tâches du banc tournées.')}break}
    case 'lock':{const m=currentMatch();if(m){patchMatch(m.id,{locked:true,lockedAt:Date.now()});notice('Match verrouillé au coup de sifflet final.')}break}
    case 'unlock':{const m=currentMatch();if(m){patchMatch(m.id,{locked:false,lockedAt:undefined});notice('Match déverrouillé.')}break}
    case 'formation-save':{const m=currentMatch();const list=players();saveLot50({formations:[{id:uid(),date:todayISO(),opponent:m?.opponent,formation:ui.formation||'2-3-1',result:ui.formResult||undefined,note:ui.formNote||undefined,lineupA:m?startersOf(m,list):[],lineupB:m?benchOf(m,list):[]},...lot50.formations].slice(0,80)});notice('Formation enregistrée dans le journal.');break}
    case 'stations-toggle':{station.start=Date.now();if(station.timer)clearInterval(station.timer);station.timer=setInterval(()=>{const el=document.querySelector('[data-l50-station-status]');if(el)el.textContent=stationStatusText()},1000);notice('Stations démarrées : changement automatique toutes les 4 minutes.');break}
    case 'stations-stop':{if(station.timer)clearInterval(station.timer);station.timer=null;station.start=null;notice('Stations arrêtées.');break}
    case 'demo-next':{ui.demoIdx++;renderAll();break}
    case 'speak':{const d=drillsAll().find(x=>x.id===ui.speakId)||drillsAll()[0];if(!d){notice('Choisis un exercice.');break}try{if('speechSynthesis' in window){window.speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(d.name+'. '+(d.setup||'')+' '+(d.cue||''));u.lang='fr-CA';window.speechSynthesis.speak(u);notice('Consigne lue à voix haute.')}else notice('Lecture vocale indisponible sur cet appareil.')}catch{notice('Lecture vocale indisponible.')}break}
    case 'draw-clear':{ui.drawPath='';renderAll();break}
    case 'draw-save':{const d=drillsAll().find(x=>x.id===ui.speakId)||drillsAll()[0];if(!ui.drawPath||!d){notice('Dessine d’abord sur le schéma.');break}saveLot50({annotations:[{id:uid(),drillId:d.id,path:ui.drawPath,at:Date.now()},...lot50.annotations].slice(0,60)});notice('Dessin conservé sur le schéma.');break}
    case 'cooldown-toggle':{if(cooldown.left===0)cooldown.left=180;cooldown.running=!cooldown.running;if(cooldown.timer)clearInterval(cooldown.timer);if(cooldown.running){cooldown.timer=setInterval(()=>{cooldown.left=Math.max(0,cooldown.left-1);if(cooldown.left<=0){cooldown.running=false;clearInterval(cooldown.timer)}const el=document.querySelector('[data-l50-cooldown-status]');if(el)el.textContent=cooldownText();const b=document.querySelector('[data-l50="cooldown-toggle"]');if(b)b.textContent=cooldown.running?'Pause':cooldown.left===180?'Démarrer':'Reprendre'},1000)}renderAll();break}
    case 'cooldown-reset':{cooldown.running=false;cooldown.left=180;if(cooldown.timer)clearInterval(cooldown.timer);renderAll();break}
    case 'rep-plus':{ui.reps++;renderAll();break}
    case 'rep-minus':{ui.reps=Math.max(0,ui.reps-1);renderAll();break}
    case 'rep-reset':{ui.reps=0;renderAll();break}
    case 'correctif-launch':{const corr=correctDrills(drillsAll()).slice(0,3);let launched=false;try{if(window.startPlannedSession){window.startPlannedSession(corr);launched=true}}catch{}notice(launched?'Exercices correctifs lancés.':'Exercices correctifs prêts : '+corr.map(d=>d.name||d.id).join(', ')+'.');break}
    case 'progression-save':{const keys={passe:['passe','mur'],dribble:['dribble','slalom'],tir:['tir','frappe']}[ui.skill]||[];const picked=[];const seen=new Set();for(let w=0;w<4;w++){const f=drillsAll().find(d=>!seen.has(d.id)&&keys.some(k=>normDash((d.name||'')+' '+(d.cue||'')).includes(k)));if(f){seen.add(f.id);picked.push(f)}}if(!picked.length){notice('Aucun exercice trouvé pour cette habileté.');break}const favs=readFavorites();favs.unshift({id:uid(),name:'Progression '+ui.skill+' · 4 semaines',drillIds:picked.map(d=>d.id),minutes:picked.length*5,theme:'Technique',createdAt:new Date().toISOString()});writeJSON(FAV_KEY,favs);notice('Progression '+ui.skill+' enregistrée en favoris : '+picked.map(d=>d.name||d.id).join(', ')+'.');break}
    case 'print-cards':case 'print-poster':{window.print();break}
    case 'positive':{const p=players().find(x=>x.id===ui.playerSel)||players()[0];const t=btnEl.dataset.l50Text||'';if(p&&t){const cur=lot50.positives||[];addLotEntry('positives',{id:uid(),date:todayISO(),playerId:p.id,playerName:p.name,kind:t,text:t,at:Date.now()});notice('Action positive notée pour '+p.name+' : '+t+'.')}break}
    case 'strong-foot':{const p=players().find(x=>x.id===ui.playerSel)||players()[0];if(p){updatePlayer(p.id,{strongFoot:btnEl.dataset.l50Value});notice('Pied fort enregistré pour '+p.name+'.')}break}
    case 'journal-save':{const p=players().find(x=>x.id===ui.playerSel)||players()[0];const t=(fv('journal-text')||ui.journalText).trim();if(p&&t){addLotEntry('journals',{id:uid(),date:todayISO(),playerId:p.id,playerName:p.name,kind:'moment',text:t,photoUrl:ui.journalPhoto||p.photoUrl||undefined,at:Date.now()});ui.journalText='';ui.journalPhoto='';notice('Moment enregistré dans le journal de '+p.name+'.')}break}
    case 'energy':{const p=players().find(x=>x.id===ui.playerSel)||players()[0];if(p){updatePlayer(p.id,{energyLevel:btnEl.dataset.l50Text,energyDate:todayISO()});notice('Énergie notée : '+btnEl.dataset.l50Text+'.')}break}
    case 'role-assign':{const p=players().find(x=>x.id===ui.playerSel)||players()[0];if(p){addLotEntry('roles',{id:uid(),date:todayISO(),playerId:p.id,playerName:p.name,kind:ui.roleKind,text:ui.roleKind,at:Date.now()});notice('Rôle '+ui.roleKind+' donné à '+p.name+'.')}break}
    case 'role-least':{const list=players();if(list.length){const least=[...list].sort((a,b)=>minutesOf(a.id)-minutesOf(b.id))[0];ui.playerSel=least.id;addLotEntry('roles',{id:uid(),date:todayISO(),playerId:least.id,playerName:least.name,kind:ui.roleKind,text:ui.roleKind,at:Date.now()});notice('Rôle '+ui.roleKind+' donné au moins utilisé : '+least.name+'.')}break}
    case 'return-stage':{const p=players().find(x=>x.id===ui.playerSel)||players()[0];if(p){updatePlayer(p.id,{returnStage:btnEl.dataset.l50Value});notice('Étape de retour enregistrée.')}break}
    case 'badge':{const p=players().find(x=>x.id===ui.playerSel)||players()[0];const kind=btnEl.dataset.l50Kind||'effort';const t=(fv('badge-text')||ui.badgeText).trim()||(kind==='plaisir'?'Badge plaisir':'Badge effort');if(p){addLotEntry('badges',{id:uid(),date:todayISO(),playerId:p.id,playerName:p.name,kind,text:t,at:Date.now()});notice('Badge remis à '+p.name+' : '+t+'.')}break}
    case 'pocket-lock':{saveLot50({pocketLock:true});notice('Verrouillage poche activé.');break}
    case 'pocket-unlock':{saveLot50({pocketLock:false});notice('Écran déverrouillé.');break}
    case 'copy-departure':{const ta=root.querySelector('[data-l50-departure]');const text=ta?ta.value:departureText(null);notice(await copyText(text)?'Message de départ copié.':'Copie impossible ici : sélectionne le texte ci-dessus.');break}
    case 'copy-faq':{notice(await copyText('FAQ parents — retard, équipement, lieu et absence : préviens le coach, apporte ballon, eau et protège-tibias, arrive 15 min avant au lieu indiqué.')?'FAQ prête à coller copiée.':'Copie impossible : sélectionne le texte.');break}
    case 'logistics-save':{saveLot50({logistics:[{id:uid(),date:ui.logDate||todayISO(),title:ui.logTitle||'Journée',drivers:ui.drivers||undefined,volunteers:ui.volunteers||undefined,meetingPoint:ui.meetPoint||undefined,seats:ui.seats||undefined},...lot50.logistics].slice(0,60)});notice('Journée enregistrée : covoiturage et bénévoles conservés.');break}
    case 'copy-bilingual':{notice(await copyText('FR : '+ui.frText+'\nEN: '+ui.enText)?'Avis bilingue copié.':'Copie impossible : sélectionne les textes.');break}
    case 'copy-day-summary':{notice(await copyText(ui.dayFacts||'Belle journée de soccer à Haute-Saint-Charles.')?'Résumé copié.':'Copie impossible : sélectionne le texte.');break}
    case 'copy-late':{const t='Bonjour, petit mot pour '+playerName(ui.latePlayer)+' : on vous attend au terrain. Si vous êtes en retard ou absent, répondez ici, on ajustera les présences. Merci !';notice(await copyText(t)?'Message copié.':'Copie impossible.');break}
    case 'water-mark':{saveLot50({lastWaterAt:Date.now()});notice('Pause d’eau marquée.');break}
    case 'make-teams':{const list=players();const sorted=[...list].sort((a,b)=>minutesOf(b.id)-minutesOf(a.id));const a=[],b=[];sorted.forEach((p,i)=>{(i%2===0?a:b).push(p.name)});ui.teams=[a,b];notice('Équipes équilibrées générées en serpentin selon les minutes jouées.');break}
    case 'precision-a':{saveLot50({precision:{...lot50.precision,teamA:lot50.precision.teamA+1}});renderAll();break}
    case 'precision-b':{saveLot50({precision:{...lot50.precision,teamB:lot50.precision.teamB+1}});renderAll();break}
    case 'precision-round':{saveLot50({precision:{...lot50.precision,rounds:lot50.precision.rounds+1}});renderAll();break}
    case 'precision-reset':{saveLot50({precision:{teamA:0,teamB:0,rounds:0}});renderAll();break}
    case 'inventory-save':{const found={},missing=[];Object.entries(ui.counts).forEach(([k,v])=>{const n=Number(v)||0;found[k]=n;if(n===0)missing.push(k)});saveLot50({inventory:[{id:uid(),date:todayISO(),found,missing},...lot50.inventory].slice(0,60)});notice(missing.length?('Inventaire fait. Manque pour la prochaine séance : '+missing.join(', ')+'.'):'Inventaire complet, rien ne manque.');break}
    case 'export-csv':{exportCSV();break}
    case 'backup-create':{createBackup();break}
    case 'backup-prepare':{ui.restoreStep=true;renderAll();break}
    case 'backup-cancel':{ui.restoreStep=false;renderAll();break}
    case 'backup-confirm':{const json=(fv('backup-text')||ui.backupText).trim()||lot50.backup?.json||'';ui.restoreStep=false;ui.backupText='';notice(restoreBackupJSON(json)?'Sauvegarde restaurée.':'Restauration impossible : JSON invalide.');break}
  }}catch(err){notice('Action impossible ici : '+(err&&err.message?err.message:'erreur'))}
}
async function handleActionAsync(act,btnEl){return handleAction(act,btnEl)}

/* ---------- Champs ---------- */
function handleField(el){
  const f=el.dataset.l50Field||'';const v=el.type==='checkbox'?el.checked:el.value;const root=el.closest('[data-l50-mount]')||document;
  const rerender=()=>renderAll();
  switch(f){
    case 'match-sel':ui.matchSel=v;rerender();break;
    case 'compare-sel':ui.compareSel=v;rerender();break;
    case 'prep-out':ui.prepOut=v;break;
    case 'prep-in':ui.prepIn=v;{const b=root.querySelector('[data-l50="prep-save"]');if(b)b.disabled=!v}break;
    case 'pinned':{const m=currentMatch();if(m){patchMatch(m.id,{pinnedSetPieceId:v||undefined});notice(v?'Coup de pied arrêté épinglé.':'Aucun coup de pied arrêté épinglé.')}break}
    case 'captain':{const m=currentMatch();if(m){patchMatch(m.id,{captainId:v||undefined});notice(v?'Capitaine enregistré.':'Capitaine retiré.')}break}
    case 'moment':ui.moment=v;{const b=root.querySelector('[data-l50="moment-add"]');if(b)b.disabled=!v.trim()}break;
    case 'mission':ui.mission=v;break;
    case 'formation':ui.formation=v;break;
    case 'form-result':ui.formResult=v;break;
    case 'form-note':ui.formNote=v;break;
    case 'stations-groups':ui.stationsGroups=Math.max(1,Number(v)||3);{const el2=document.querySelector('[data-l50-station-status]');if(el2)el2.textContent=stationStatusText()}break;
    case 'speak':ui.speakId=v;ui.drawDrill=v;rerender();break;
    case 'target':ui.target=Math.max(1,Number(v)||1);rerender();break;
    case 'correctif':ui.correctif=v;rerender();break;
    case 'skill':ui.skill=v;break;
    case 'player-sel':ui.playerSel=v;rerender();break;
    case 'journal-text':ui.journalText=v;{const b=root.querySelector('[data-l50="journal-save"]');if(b)b.disabled=!v.trim()}break;
    case 'badge-text':ui.badgeText=v;break;
    case 'role-kind':ui.roleKind=v;break;
    case 'emergency':{const p=players().find(x=>x.id===ui.playerSel)||players()[0];if(p)updatePlayer(p.id,{emergencyContact:v});}break;
    case 'jersey':{const p=players().find(x=>x.id===ui.playerSel)||players()[0];if(p)updatePlayer(p.id,{jerseyNumber:v});}break;
    case 'laundry':{const p=players().find(x=>x.id===ui.playerSel)||players()[0];if(p){updatePlayer(p.id,{laundryDone:Boolean(v)});notice(v?'Lavage marqué fait.':'Lavage décoché.')}break}
    case 'text-size':{try{localStorage.setItem(TS_KEY,v)}catch{}const pref=readPref();pref.textSize=v;writeJSON(PREF_KEY,pref);applyTextSize();notice('Taille de texte conservée : '+v+'.');break}
    case 'search':{ui.search=v;const out=root.querySelector('[data-l50-search-results]');if(out)out.innerHTML=searchResultsHTML(v);break}
    case 'sched-sel':ui.schedSel=v;rerender();break;
    case 'arrivee':ui.arrivee=v;{const ta=root.querySelector('[data-l50-departure]');if(ta)ta.value=departureText(readSchedule().find(e=>e.id===ui.schedSel)||readSchedule().find(e=>e.date>=todayISO())||readSchedule()[0])}break;
    case 'late-player':ui.latePlayer=v;rerender();break;
    case 'fr-text':ui.frText=v;break;
    case 'en-text':ui.enText=v;break;
    case 'day-facts':ui.dayFacts=v;break;
    case 'log-date':ui.logDate=v;break;
    case 'log-title':ui.logTitle=v;break;
    case 'drivers':ui.drivers=v;break;
    case 'volunteers':ui.volunteers=v;break;
    case 'meet-point':ui.meetPoint=v;break;
    case 'seats':ui.seats=v;break;
    case 'backup-text':ui.backupText=v;{const b=root.querySelector('[data-l50="backup-prepare"]');if(b)b.disabled=!v.trim()&&!lot50.backup}break;
  }
  if(el.dataset.l50Gear!==undefined){const id=el.dataset.l50Gear;ui.gearSel=el.checked?[...new Set([...ui.gearSel,id])]:ui.gearSel.filter(x=>x!==id);rerender()}
  if(el.dataset.l50Skill){const p=players().find(x=>x.id===ui.playerSel)||players()[0];if(p){const skills={...(p.skills||{}),[el.dataset.l50Skill]:Math.min(5,Math.max(0,Number(el.value)||0))};updatePlayer(p.id,{skills})}}
  if(el.dataset.l50Head!==undefined){const i=Number(el.dataset.l50Head);ui.headSteps[i]=el.checked;if(i===2&&el.checked)ui.headTime=fmtTime(Date.now());if(i===2&&!el.checked)ui.headTime='';rerender()}
  if(el.dataset.l50Inv!==undefined){ui.counts[el.dataset.l50Inv]=el.value}
}

document.addEventListener('click',e=>{
  const b=e.target.closest?e.target.closest('[data-l50]'):null;if(!b)return;
  handleActionAsync(b.dataset.l50,b);
});
document.addEventListener('input',e=>{const d=e.target.dataset;if(!d)return;
  if(d.l50Field||d.l50Skill||d.l50Gear!==undefined||d.l50Head!==undefined)handleField(e.target);
  if(d.l50Inv!==undefined)ui.counts[d.l50Inv]=e.target.value;});
document.addEventListener('change',e=>{
  const t=e.target;if(!t||!t.dataset)return;
  if(t.hasAttribute('data-l50-photo')){const file=t.files&&t.files[0];if(file){downscalePhoto(file).then(url=>{if(url){ui.journalPhoto=url;renderAll();notice('Photo du journal prête.')}else notice('Photo illisible.')})}return}
  if(t.dataset.l50Field)handleField(t);
  if(t.dataset.l50Gear!==undefined)handleField(t);
  if(t.dataset.l50Skill)handleField(t);
  if(t.dataset.l50Head!==undefined)handleField(t);
  if(t.dataset.l50Inv!==undefined)ui.counts[t.dataset.l50Inv]=t.value;
});

/* ---------- Rendu ---------- */
function renderPocket(){
  let ov=document.querySelector('[data-l50-pocket]');
  if(lot50.pocketLock){if(!ov){ov=document.createElement('div');ov.className='lot50-pocket';ov.setAttribute('data-l50-pocket','');ov.setAttribute('role','dialog');ov.setAttribute('aria-label','Écran verrouillé');ov.innerHTML='<h3>Verrouillage poche actif</h3><p>Écran protégé contre les touches accidentelles entre les activités.</p><button type="button" data-l50="pocket-unlock" class="lot50-primary">Déverrouiller</button>';document.body.appendChild(ov)}}
  else if(ov)ov.remove();
}
function renderAll(){
  lot50=loadLot50();
  document.querySelectorAll('[data-l50-mount]').forEach(el=>{
    const kind=el.getAttribute('data-l50-mount');
    let html='';
    try{if(kind==='match')html=matchHTML();else if(kind==='training')html=trainingHTML();else if(kind==='player')html=playerHTML();else if(kind==='org')html=orgHTML()}catch(err){html='<div class="lot50-stack"><p class="lot50-notice">Outils lot 50 indisponibles ici.</p></div>'}
    el.innerHTML=html;
    if(kind==='training')bindDrawings(el);
  });
  renderPocket();applyTextSize();
}
function syncVisibility(){
  const home=document.getElementById('lot50-home');
  if(home){const isHome=!location.hash||location.hash==='#';home.style.display=isHome?'':'none'}
}
window.addEventListener('hashchange',syncVisibility);
window.addEventListener('soccer-lot50-match-changed',()=>{renderAll()});
window.addEventListener('soccer-lot50-changed',()=>{renderAll()});
window.addEventListener('storage',e=>{if(e.key===LOT50_KEY||e.key===MATCH_KEY||e.key===ALIAS_KEY)renderAll()});
applyTextSize();syncVisibility();renderAll();
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>{syncVisibility();renderAll()});else{syncVisibility();renderAll()}
window.SoccerLot50={render:renderAll,state:()=>lot50,getState:()=>lot50};
})();
