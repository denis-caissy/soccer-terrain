'use strict';
// Aliases only on this browser; no measurements or file data are persisted.
window.SoccerPlayers=(()=>{
 const pkey='soccer-terrain.aliases.v1', skey='soccer-terrain.participants.v1';
 let fallback=[], fallbackSelection;
 const read=(area,key,otherwise)=>{try{const text=window[area].getItem(key);return text===null?otherwise:JSON.parse(text);}catch{return otherwise;}};
 const write=(area,key,value)=>{try{window[area].setItem(key,JSON.stringify(value));}catch{}};
 const profiles=()=>{const list=read('localStorage',pkey,fallback);return Array.isArray(list)?list.filter(p=>p&&typeof p.id==='string'&&/^[a-f0-9-]{36}$/.test(p.id)&&typeof p.name==='string'&&p.name.length>0&&p.name.length<=24).map(p=>{const q={id:p.id,name:p.name};if(typeof p.photoUrl==='string'&&p.photoUrl.indexOf('data:image/')===0&&p.photoUrl.length<120000)q.photoUrl=p.photoUrl;if(typeof p.photoCutoutUrl==='string'&&p.photoCutoutUrl.indexOf('data:image/')===0&&p.photoCutoutUrl.length<600000)q.photoCutoutUrl=p.photoCutoutUrl;return q}).slice(0,24):[];};
 const update=list=>{fallback=list;write('localStorage',pkey,list);};
 function add(value){const name=value.trim().replace(/\s+/g,' '),list=profiles();if(!name||name.length>24)return {error:'Entre un surnom de 1 à 24 caractères.'};if(list.some(p=>p.name.toLocaleLowerCase('fr-CA')===name.toLocaleLowerCase('fr-CA')))return {error:'Ce surnom est déjà utilisé.'};if(list.length>=24)return {error:'Limite de 24 profils sur cet appareil.'};const p={id:crypto.randomUUID(),name};update([...list,p]);return {profile:p};}
 function participants(){const saved=fallbackSelection??read('localStorage',skey,null);const selected=saved??read('sessionStorage',skey,[]);if(saved===null&&Array.isArray(selected)&&selected.some(Boolean))write('localStorage',skey,selected);const ids=new Set(profiles().map(x=>x.id));if(!Array.isArray(selected))return [];const seen=new Set();return selected.slice(0,2).map(id=>{if(!ids.has(id)||seen.has(id))return '';seen.add(id);return id;});}
 function select(ids){fallbackSelection=undefined;write('localStorage',skey,ids);if(JSON.stringify(read('localStorage',skey,null))!==JSON.stringify(ids))fallbackSelection=ids;}
 function remove(id){update(profiles().filter(p=>p.id!==id));select(participants());}
 function setPhoto(id,url){const list=profiles();const idx=list.findIndex(p=>p.id===id);if(idx<0)return {error:'Profil introuvable.'};if(url!==null&&(typeof url!=='string'||url.indexOf('data:image/')!==0||url.length>=120000))return {error:'Photo trop lourde. Choisis une image plus petite.'};const next=list.map(p=>p.id===id?{id:p.id,name:p.name,photoUrl:url||undefined}:p);update(next);return {profile:next[idx]}; }
 function setCutout(id,url){const list=profiles();const idx=list.findIndex(p=>p.id===id);if(idx<0)return {error:'Profil introuvable.'};if(url!==null&&(typeof url!=='string'||url.indexOf('data:image/')!==0||url.length>=600000))return {error:'Détourage trop lourd.'};const next=list.map(p=>p.id===id?(url?{id:p.id,name:p.name,photoUrl:p.photoUrl,photoCutoutUrl:url}:(()=>{const q={id:p.id,name:p.name};if(p.photoUrl)q.photoUrl=p.photoUrl;return q})()):p);update(next);return {profile:next[idx]}; }
 function activeProfile(list, picks, slots){return list.find(p=>p.id===picks[0])??list.find(p=>slots!==2||p.id!==picks[1])??list[0];}
 return {profiles,participants,select,add,remove,setPhoto,setCutout,activeProfile};
})();
