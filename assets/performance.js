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
let worker=null, rows=[], page=0, detailsCount=10;
function make(tag,text,className){const node=document.createElement(tag);if(text!==undefined)node.textContent=text;if(className)node.className=className;return node;}
function selectOptions(el,opts,preferred){el.replaceChildren(...opts.map(([k,v])=>new Option(v,k)));if(opts.some(([k])=>k===preferred))el.value=preferred;}
function status(text='',error=false){$('status').textContent=text;$('status').className=error?'error':'';}
function erase(){if(worker)worker.terminate();worker=null;rows=[];page=0;detailsCount=10;$('health-file').value='';$('erase').hidden=true;$('results').hidden=true;$('chart').replaceChildren();$('sessions').replaceChildren();$('activity').replaceChildren();$('metric').replaceChildren();$('chart-note').textContent='';$('page-label').textContent='';status();}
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
function show(workouts){
 rows=workouts.map((w,i)=>({...w,i,instant:w.date?Date.parse(w.date.replace(' ','T').replace(/ ([+-]\d{2})(\d{2})$/,'$1:$2')):NaN})).sort((a,b)=>(Number.isFinite(b.instant)?b.instant:-Infinity)-(Number.isFinite(a.instant)?a.instant:-Infinity)||a.i-b.i);
 const kinds=[...new Set(rows.map(w=>w.activity))].sort((a,b)=>activityLabel(a).localeCompare(activityLabel(b),'fr-CA'));
 selectOptions($('activity'),[['','Toutes les activités'],...kinds.filter(Boolean).map(k=>[k,activityLabel(k)])]);
 if(!rows.length){status('Aucune séance enregistrée dans ce fichier.');return;}
 status(`${rows.length} séance${rows.length>1?'s':''} importée${rows.length>1?'s':''}.`);$('results').hidden=false;setMetrics();drawChart();drawDetails();
}
$('health-file').addEventListener('change',e=>{
 const file=e.currentTarget.files[0];if(!file)return;erase();$('erase').hidden=false;status('Lecture du fichier sur cet appareil…');
 try{
  const active=new Worker(new URL('performance-worker.js',document.currentScript?.src||new URL('assets/performance.js',location.href)));
  worker=active;
  active.onmessage=e=>{if(worker!==active)return;active.terminate();worker=null;if(e.data.error){status(messages[e.data.error]||messages.format,true);return;}show(e.data.workouts);};
  active.onerror=()=>{if(worker!==active)return;active.terminate();worker=null;status('Le lecteur local n’a pas pu démarrer. Recharge cette page et réessaie.',true);};
  active.postMessage(file);
 }catch{status('Ce navigateur ne permet pas la lecture locale. Essaie avec Safari ou un autre navigateur à jour.',true);}
});
$('erase').addEventListener('click',()=>{erase();status('Import effacé.');$('health-file').focus();});
$('activity').addEventListener('change',()=>{page=0;detailsCount=10;setMetrics($('metric').value);drawChart();drawDetails();});
$('metric').addEventListener('change',()=>{page=0;drawChart();});
$('older').addEventListener('click',()=>{page++;drawChart();if($('older').disabled)$('recent').focus();});
$('recent').addEventListener('click',()=>{page--;drawChart();if($('recent').disabled)$('older').focus();});
window.addEventListener('pagehide',erase);
