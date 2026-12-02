'use strict';
const $=id=>document.getElementById(id);
const types={Soccer:'Soccer',Running:'Course',Walking:'Marche',Hiking:'Randonnée',Cycling:'Vélo',Swimming:'Natation',FunctionalStrengthTraining:'Renforcement fonctionnel',TraditionalStrengthTraining:'Musculation',HighIntensityIntervalTraining:'Intervalles à haute intensité',MixedCardio:'Cardio varié',Elliptical:'Elliptique',Rowing:'Aviron',Dance:'Danse',Yoga:'Yoga',Other:'Autre'};
const activityLabel=k=>Object.hasOwn(types,k)?types[k]:k?k.replace(/([a-z])([A-Z])/g,'$1 $2'):'Activité non indiquée';
const units={ 'count/min':'bpm','count':'','min':'min','s':'s','hr':'h','Cal':'kcal' };
const unitLabel=k=>Object.hasOwn(units,k)?units[k]:k;
const number=new Intl.NumberFormat('fr-CA',{maximumSignificantDigits:6});
const display=(n,u)=>[number.format(n),unitLabel(u)].filter(Boolean).join(' ');
const day=(w,short=false)=>w.date?(short?w.date.slice(8,10)+'/'+w.date.slice(5,7):w.date.slice(0,10)+' · '+w.date.slice(11,16)):'Date non indiquée';
const idOf=m=>m.key+'|'+m.unit;
const messages={size:'Fichier trop gros pour cet import (maximum 1 Go).', rows:'L’export dépasse la limite de 50 000 séances.', format:'Ce fichier ne peut pas être lu comme export Apple Santé. Choisis le ZIP d’origine ou export.xml.',zip:'Impossible de lire ce ZIP. Décompresse-le dans Fichiers, puis sélectionne export.xml.',entry:'Ce ZIP ne contient pas export.xml.',ambiguous:'Plusieurs fichiers export.xml dans ce ZIP. Choisis directement celui que tu veux ouvrir.',decompression:'Ce navigateur ne peut pas ouvrir ce ZIP. Décompresse-le dans Fichiers et sélectionne export.xml.'};
const svgNS='http://www.w3.org/2000/svg';
let worker=null, importTarget='', view='', rows=[], page=0, detailsCount=10;
const roster=window.SoccerPlayers, imports=new Map();
let activeID=roster.participants()[0]||'';
function make(tag,text,className){const node=document.createElement(tag);if(text!==undefined)node.textContent=text;if(className)node.className=className;return node;}
function selectOptions(el,opts,preferred){el.replaceChildren(...opts.map(([k,v])=>new Option(v,k)));if(opts.some(([k])=>k===preferred))el.value=preferred;}
function status(text='',error=false){$('status').textContent=text;$('status').className=error?'error':'';}
function stopImport(){if(worker)worker.terminate();worker=null;importTarget='';$('health-file').value='';}
function erase(){stopImport();imports.clear();view='';$('import-player').value='';syncProfiles();showView();status();}
function syncProfiles(){
 const profiles=roster.profiles(),names=new Map(profiles.map(p=>[p.id,p.name]));
 for(const id of imports.keys())if(!names.has(id))imports.delete(id);
 if(importTarget&&!names.has(importTarget))stopImport();
 if(!names.has(activeID))activeID='';
 const choice=profiles.map(p=>[p.id,p.name]), previous=$('import-player').value;
 selectOptions($('import-player'),[['','Choisir le joueur'],...choice],previous);
 $('health-file').disabled=!$('import-player').value;
 selectOptions($('active-player'),[['','Non sélectionné'],...choice],activeID);
 const saved=roster.participants().map(id=>names.get(id)).filter(Boolean);
 $('session-players').textContent=saved.length?'Participants de la dernière séance lancée ici : '+saved.join(' et ')+'.':'Aucun participant sélectionné dans une séance de cet onglet.';
 const list=$('player-list');list.replaceChildren();
 for(const p of profiles){const box=make('div',undefined,'player-row');box.append(make('span',p.name));if(imports.has(p.id)){const clear=make('button','Effacer son import','subtle');clear.type='button';clear.dataset.clear=p.id;clear.setAttribute('aria-label','Effacer l’import de '+p.name);box.append(clear);}const remove=make('button','Supprimer le profil','subtle');remove.type='button';remove.dataset.remove=p.id;remove.setAttribute('aria-label','Supprimer le profil de '+p.name);box.append(remove);list.append(box);}
 $('erase').hidden=!worker&&!imports.size;
}
function drawSpeed(){
 const chart=$('speed-chart'),values=$('speed-values');chart.replaceChildren();values.replaceChildren();
 const note=$('speed-note'),kind=$('speed-kind').value,profiles=roster.profiles(), names=new Map(profiles.map(p=>[p.id,p.name]));
 if(!activeID||!names.has(activeID)){note.textContent='Athlète actif non sélectionné. Choisis son profil pour le situer sur le graphique.';return;}
 const scope=new Set([...roster.participants().filter(Boolean), activeID]);
 const factors=new Map([['km/h',1],['m/s',3.6],['mi/h',1.609344],['mph',1.609344]]);
 const series=[];
 for(const [id,workouts] of imports){if(roster.participants().some(Boolean)&&!scope.has(id))continue;const pts=[];
  for(const w of workouts){if(w.activity!=='Running'||!Number.isFinite(w.instant))continue;const normalized=w.metrics.filter(m=>m.key==='RunningSpeed-'+kind&&factors.has(m.unit)).map(m=>m.value*factors.get(m.unit));if(!normalized.length||!normalized.every(v=>Number.isFinite(v)&&Math.abs(v-normalized[0])<=Math.max(1e-8,normalized[0]*0.0001)))continue;pts.push({t:w.instant,v:normalized[0],w});}
  // Multiple sources can record the same workout start; only keep a single unambiguous speed per timestamp.
  const unique=new Map();for(const p of pts){if(!unique.has(p.t))unique.set(p.t,p);else if(unique.get(p.t)?.v!==p.v)unique.set(p.t,null);}
  const samples=[...unique.values()].filter(Boolean).slice(0,16).reverse();if(samples.length)series.push({id,samples});
 }
 if(!series.length){note.textContent='Données insuffisantes : aucune vitesse enregistrée et datée pour cette mesure. Importe un export de course dans le bon profil.';return;}
 const points=series.flatMap(s=>s.samples), start=Math.min(...points.map(p=>p.t)), end=Math.max(...points.map(p=>p.t));
 const max=Math.max(5,Math.ceil(Math.max(...points.map(p=>p.v))/5)*5), hasActive=series.some(s=>s.id===activeID);
 note.textContent=`${kind==='average'?'Vitesse moyenne':'Vitesse maximale'} enregistrée, en km/h · jusqu’à 16 courses récentes par joueur. ${hasActive?'La ligne pleine met en évidence '+names.get(activeID)+'.':'Aucune mesure comparable pour '+names.get(activeID)+'.'}`;
 const S=(tag,attrs)=>{const el=document.createElementNS(svgNS,tag);for(const [k,v] of Object.entries(attrs))el.setAttribute(k,v);return el;};
 const svg=S('svg',{viewBox:'0 0 460 230',role:'img','aria-label':'Vitesse de course enregistrée en kilomètres par heure, selon la date'});
 const tx=(x,y,text)=>{const el=S('text',{x,y});el.textContent=text;svg.append(el);};
 const xx=t=>start===end?248:48+400*(t-start)/(end-start), yy=v=>193-168*v/max;
 for(let i=0;i<=4;i++){const y=yy(max*i/4);svg.append(S('line',{x1:48,x2:448,y1:y,y2:y,class:'guide'}));tx(4,y+4,number.format(max*i/4));}
 tx(4,16,'km/h');tx(48,218,new Date(start).toISOString().slice(0,10));if(start!==end)tx(365,218,new Date(end).toISOString().slice(0,10));
 const palette=['#fff7fa','#ff8797','#edbec9','#b6a1aa'];
 series.sort((a,b)=>Number(a.id===activeID)-Number(b.id===activeID));
 const legend=make('ul',undefined,'speed-legend'), all=make('details');all.append(make('summary','Voir les valeurs de la courbe'));
 series.forEach(({id,samples},i)=>{const isAct=id===activeID, color=isAct?'#ffdb8c':palette[i%palette.length],label=names.get(id)+(isAct?' · athlète actif':'');
  const li=make('li',label,isAct?'active-legend':'');li.style.setProperty('--series-color',color);legend.append(li);
  if(samples.length>1)svg.append(S('polyline',{points:samples.map(p=>`${xx(p.t)},${yy(p.v)}`).join(' '),fill:'none',stroke:color,'stroke-width':isAct?4:2,'stroke-dasharray':isAct?'none':'6 4'}));
  for(const p of samples){const c=S('circle',{cx:xx(p.t),cy:yy(p.v),r:isAct?5:3.5,fill:color});const title=S('title',{});title.textContent=`${label} · ${day(p.w)} · ${display(p.v,'km/h')}`;c.append(title);svg.append(c);}
  all.append(make('h3',label));const list=make('ul');for(const p of samples)list.append(make('li',`${day(p.w)} · ${display(p.v,'km/h')}`));all.append(list);
 });
 chart.append(svg,legend);values.append(all);
}
function bar(m,max){const svg=document.createElementNS(svgNS,'svg');svg.classList.add('bar');svg.setAttribute('viewBox','0 0 100 12');svg.setAttribute('preserveAspectRatio','none');svg.setAttribute('aria-hidden','true');for(const w of [100,max?100*(m.value/max):0]){const rect=document.createElementNS(svgNS,'rect');rect.setAttribute('width',w);rect.setAttribute('height',12);rect.setAttribute('rx',2);svg.append(rect);} return svg;}
function filtered(){return $('activity').value?rows.filter(w=>w.activity===$('activity').value):rows;}
function setMetrics(current=''){
 const metrics=new Map();for(const w of filtered())for(const m of w.metrics)if(!metrics.has(idOf(m)))metrics.set(idOf(m),[m.label,m.unit]);
 const labels=new Map();for(const [name] of metrics.values())labels.set(name,(labels.get(name)||0)+1);
 selectOptions($('metric'),[...metrics].sort((a,b)=>Number(!a[0].startsWith('duration|'))-Number(!b[0].startsWith('duration|'))||a[1][0].localeCompare(b[1][0],'fr-CA')).map(([k,[name,u]])=>[k,labels.get(name)>1?`${name} (${unitLabel(u)||u})`:name]),current);
 $('metric').disabled=!metrics.size;
}
function drawChart(){
 const selection=$('metric').value,wanted=filtered(),points=[];let max=0;
 for(const w of wanted){const m=w.metrics.find(m=>idOf(m)===selection);if(m){points.push({w,m});max=Math.max(max,m.value);}}
 const figure=$('chart');figure.replaceChildren();$('pages').hidden=points.length<=8;
 if(!points.length){$('chart-note').textContent='Aucune mesure chiffrée disponible pour ces séances.';return;}
 $('chart-note').textContent=`${points.length} séance${points.length>1?'s':''} avec cette mesure. Les barres partent de zéro; elles ne représentent pas des objectifs.`;
 const pages=Math.ceil(points.length/8);page=Math.max(0,Math.min(page,pages-1));
 const list=make('ol',undefined,'bars');
 for(const {w,m} of points.slice(page*8,(page+1)*8)){
  const li=make('li',undefined,'bar-row'), time=make(w.date?'time':'span',day(w,true));
  if(w.date){time.dateTime=w.date.slice(0,10);time.setAttribute('aria-label',day(w));}
  const value=make('span',display(m.value,m.unit),'bar-value');li.append(time,bar(m,max),value);list.append(li);
 }
 figure.append(list);
 figure.append(make('figcaption',`Échelle : 0 à ${display(max,points[0].m.unit)}`,'axis'));
 $('page-label').textContent=`${page+1} / ${pages}`;$('recent').disabled=page===0;$('older').disabled=page>=pages-1;
}
function drawDetails(){
 const selected=filtered(),host=$('sessions');host.replaceChildren();
 for(const w of selected.slice(0,detailsCount)){
  const detail=make('details',undefined,'session');detail.append(make('summary',`${activityLabel(w.activity)} · ${day(w)}`));
  if(w.source)detail.append(make('p','Source déclarée : '+w.source,'notice source'));
  if(w.metrics.length){const list=make('dl');for(const m of w.metrics)list.append(make('dt',m.label),make('dd',display(m.value,m.unit)));detail.append(list);}
  else detail.append(make('p','Aucune mesure chiffrée dans cette séance.','notice'));
  host.append(detail);
 }
 if(selected.length>detailsCount){const more=make('button','Plus de séances','subtle');more.type='button';more.addEventListener('click',()=>{detailsCount+=10;drawDetails();const first=$('sessions').querySelectorAll('summary')[detailsCount-10];first?.focus();});host.append(more);}
}
function showView(){
 const entries=roster.profiles().filter(p=>imports.has(p.id));
 if(!imports.has(view))view=entries[0]?.id||'';
 selectOptions($('view-player'),entries.map(p=>[p.id,p.name]),view);
 rows=imports.get(view)||[];page=0;detailsCount=10;
 $('results').hidden=!rows.length;
 const kinds=[...new Set(rows.map(w=>w.activity))].sort((a,b)=>activityLabel(a).localeCompare(activityLabel(b),'fr-CA'));
 selectOptions($('activity'),[['','Toutes les activités'],...kinds.filter(Boolean).map(k=>[k,activityLabel(k)])]);
 setMetrics();drawChart();drawDetails();drawSpeed();
}
$('player-form').addEventListener('submit',e=>{e.preventDefault();const {error,profile}=roster.add($('nickname').value);$('player-status').textContent=error||'Profil ajouté : '+profile.name;if(error)return;e.currentTarget.reset();syncProfiles();});
$('player-list').addEventListener('click',e=>{const id=e.target.dataset.remove||e.target.dataset.clear;if(!id)return;const p=roster.profiles().find(p=>p.id===id);if(!p)return;
 if(e.target.dataset.remove&&!confirm('Supprimer le profil « '+p.name+' » et son import dans cet onglet?'))return;
 if(importTarget===id)stopImport();imports.delete(id);if(e.target.dataset.remove)roster.remove(id);
 syncProfiles();showView();$('player-status').textContent=e.target.dataset.remove?'Profil supprimé.':'Import de '+p.name+' effacé.';status();
});
$('import-player').addEventListener('change',()=>{$('health-file').disabled=!$('import-player').value;});
$('view-player').addEventListener('change',()=>{view=$('view-player').value;showView();});
$('active-player').addEventListener('change',()=>{activeID=$('active-player').value;drawSpeed();});
$('speed-kind').addEventListener('change',drawSpeed);
$('health-file').addEventListener('change',e=>{
 const file=e.currentTarget.files[0],id=$('import-player').value,profile=roster.profiles().find(p=>p.id===id);if(!file||!profile)return;
 stopImport();importTarget=id;status('Lecture locale pour '+profile.name+'…');
 const finish=(message,error=false)=>{stopImport();$('import-player').value='';syncProfiles();status(message,error);};
 try{
  const active=new Worker(new URL('assets/performance-worker.js',location.href));worker=active;syncProfiles();
  // Capture the chosen profile at file selection, regardless of later dropdown changes.
  active.onmessage=e=>{if(worker!==active)return;if(e.data.error){finish(messages[e.data.error]||messages.format,true);return;}
   const n=e.data.workouts.length;if(!n){finish('Aucune séance enregistrée dans ce fichier.');return;}
   const sorted=e.data.workouts.map((w,i)=>({...w,i,instant:w.date?Date.parse(w.date.replace(' ','T').replace(/ ([+-]\d{2})(\d{2})$/,'$1:$2')):NaN})).sort((a,b)=>(Number.isFinite(b.instant)?b.instant:-Infinity)-(Number.isFinite(a.instant)?a.instant:-Infinity)||a.i-b.i);
   imports.set(id,sorted);view=id;finish(`${n} séance${n>1?'s':''} · ${profile.name}`);showView();};
  active.onerror=()=>{if(worker===active)finish('Le lecteur local n’a pas pu démarrer. Recharge cette page et réessaie.',true);};
  active.postMessage(file);
 }catch{finish('Ce navigateur ne permet pas la lecture locale. Essaie avec Safari ou un autre navigateur à jour.',true);}
});
$('erase').addEventListener('click',()=>{erase();status('Tous les imports ont été effacés.');$('import-player').focus();});
window.addEventListener('storage',e=>{if(e.key===null||e.key==='soccer-terrain.aliases.v1'){syncProfiles();showView();status();}});
syncProfiles();showView();
$('activity').addEventListener('change',()=>{page=0;detailsCount=10;setMetrics($('metric').value);drawChart();drawDetails();});
$('metric').addEventListener('change',()=>{page=0;drawChart();});
$('older').addEventListener('click',()=>{page++;drawChart();if($('older').disabled)$('recent').focus();});
$('recent').addEventListener('click',()=>{page--;drawChart();if($('recent').disabled)$('older').focus();});
window.addEventListener('pagehide',erase);
