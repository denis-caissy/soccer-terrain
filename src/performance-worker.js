import { SaxesParser } from 'saxes';
const MAX=1_000_000_000, MAX_ROWS=50_000;
const err=(key)=>{ throw new Error(key); };
const safe=(s,n=180)=>typeof s==='string'?s.replace(/[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]/g,'').trim().slice(0,n):'';
const offsetDate=/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}(?:\.\d+)? [+-]\d{4}$/;
const qty=(s)=>typeof s==='string'&&/^[+]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/i.test(s)&&Number.isFinite(+s)?+s:null;
const slice=(f,a,b)=>f.slice(a,b).arrayBuffer().then(buf=>new DataView(buf));
const zipName=/^(?:[^/]+\/)*export\.xml$/i;
async function xmlStream(file){
 if(file.size>MAX)err('size');
 if(file.size<4)err('format');
 const z=(await slice(file,0,4)).getUint32(0,true);
 if(z!==0x04034b50&&z!==0x06054b50){if(/\.zip$/i.test(file.name))err('zip');return file.stream();}
 const start=Math.max(0,file.size-65557), tail=await slice(file,start,file.size);
 let e=tail.byteLength-22;while(e>=0&&(tail.getUint32(e,true)!==0x06054b50||e+22+tail.getUint16(e+20,true)!==tail.byteLength))e--;
 if(e<0)err('zip');
 const n=tail.getUint16(e+10,true), bytes=tail.getUint32(e+12,true), at=tail.getUint32(e+16,true);
 if(tail.getUint16(e+4,true)||tail.getUint16(e+6,true)||tail.getUint16(e+8,true)!==n||n===65535||bytes>20_000_000||at+bytes>start+e)err('zip');
 const cd=await slice(file,at,at+bytes);let pos=0, found=null;
 for(let i=0;i<n;i++){
  if(pos+46>bytes||cd.getUint32(pos,true)!==0x02014b50)err('zip');
  const len=cd.getUint16(pos+28,true), next=pos+46+len+cd.getUint16(pos+30,true)+cd.getUint16(pos+32,true);
  if(next>bytes)err('zip');
  const name=new TextDecoder().decode(new Uint8Array(cd.buffer,pos+46,len));
  if(zipName.test(name)){
   if(found)err('ambiguous');
   found={flags:cd.getUint16(pos+8,true),method:cd.getUint16(pos+10,true),crc:cd.getUint32(pos+16,true),size:cd.getUint32(pos+20,true),plain:cd.getUint32(pos+24,true),entry:cd.getUint32(pos+42,true),name};
  } pos=next;
 }
 if(!found)err('entry');
 if(found.plain===0xffffffff||found.size===0xffffffff)err('zip');
 if(found.plain>MAX)err('size');
 if(found.flags&0x0041||![0,8].includes(found.method)||found.entry+30>at)err('zip');
 const local=await slice(file,found.entry,found.entry+30);
 if(local.getUint32(0,true)!==0x04034b50||local.getUint16(8,true)!==found.method||local.getUint16(6,true)!==found.flags)err('zip');
 const from=found.entry+30,nl=local.getUint16(26,true),offset=from+nl+local.getUint16(28,true);
 if(offset+found.size>at||new TextDecoder().decode(await file.slice(from,from+nl).arrayBuffer())!==found.name)err('zip');
 let stream=file.slice(offset,offset+found.size).stream();
 if(found.method===8){try{stream=stream.pipeThrough(new DecompressionStream('deflate-raw'));}catch{err('decompression');}}
 const table=Uint32Array.from({length:256},(_,i)=>{let c=i;for(let j=0;j<8;j++)c=(c>>>1)^((c&1)?0xedb88320:0);return c;});
 let count=0,crc=0xffffffff;
 return stream.pipeThrough(new TransformStream({transform(chunk,controller){count+=chunk.length;if(count>found.plain)err('zip');for(const b of chunk)crc=(crc>>>8)^table[(crc^b)&255];controller.enqueue(chunk);},flush(){if(count!==found.plain||((crc^0xffffffff)>>>0)!==found.crc)err('zip');}}));
}
const quantities={RunningSpeed:['Vitesse de course', [['average','moyenne'],['maximum','maximale']]],HeartRate:['Fréquence cardiaque', [['average','moyenne'],['minimum','minimale'],['maximum','maximale']]], ActiveEnergyBurned:['Énergie active',[['sum','']]], StepCount:['Pas',[['sum','']]], DistanceWalkingRunning:['Distance marche/course',[['sum','']]], DistanceCycling:['Distance à vélo',[['sum','']]], DistanceSwimming:['Distance à la nage',[['sum','']]], DistanceWheelchair:['Distance en fauteuil',[['sum','']]], DistanceRowing:['Distance à l’aviron',[['sum','']]], DistancePaddleSports:['Distance à la pagaie',[['sum','']]], DistanceCrossCountrySkiing:['Distance en ski de fond',[['sum','']]], DistanceDownhillSnowSports:['Distance en descente',[['sum','']]], DistanceSkatingSports:['Distance en patinage',[['sum','']]]};
function put(w,key,label,value,unit){const n=qty(value),u=safe(unit,28);if(n!==null&&u&&w.metrics.length<48)w.metrics.push({key,label,value:n,unit:u});}
async function process(file){
 const parser=new SaxesParser(), workouts=[];let depth=0,root=false,w=null;
 parser.on('error',()=>err('format'));
 parser.on('opentag',({name,attributes:a})=>{
  depth++;if(depth>128)err('format');
  if(depth===1){if(name!=='HealthData')err('format');root=true;}
  if(depth===2&&name==='Workout'){
    if(workouts.length>=MAX_ROWS)err('rows');
    const v=safe(a.workoutActivityType,100),date=safe(a.startDate,45);
    // No identity, route, or other health records are retained.
    w={activity:v.replace(/^HKWorkoutActivityType/,''),date:offsetDate.test(date)?date:'',source:safe(a.sourceName),metrics:[],legacy:a};
    put(w,'duration','Durée',a.duration,a.durationUnit);
  }
  if(depth===3&&w&&name==='WorkoutStatistics'){
   const key=safe(a.type,100).replace(/^HKQuantityTypeIdentifier/,'');
   if(safe(a.type,100)!==`HKQuantityTypeIdentifier${key}`||!Object.hasOwn(quantities,key))return;
   const [label,fields]=quantities[key];for(const [field,tail] of fields)put(w,key+'-'+field,tail?label+' '+tail:label,a[field],a.unit);
  }
 });
 parser.on('closetag',({name})=>{
  if(depth===2&&name==='Workout'&&w){
   const {legacy:a}=w;
   if(!w.metrics.some(m=>m.key.startsWith('Distance')))put(w,'legacy-distance','Distance totale',a.totalDistance,a.totalDistanceUnit);
   if(!w.metrics.some(m=>m.key==='ActiveEnergyBurned-sum'))put(w,'legacy-energy','Énergie totale',a.totalEnergyBurned,a.totalEnergyBurnedUnit);
   delete w.legacy;
   // Keep only one unambiguous statistic for each unit/key, never sum conflicting totals.
   const seen=new Map();for(const m of w.metrics){const id=m.key+'\0'+m.unit;if(!seen.has(id))seen.set(id,m);else if(seen.get(id)?.value!==m.value)seen.set(id,null);}
   w.metrics=[...seen.values()].filter(Boolean);workouts.push(w);w=null;
  }depth--;
 });
 const stream=await xmlStream(file), reader=stream.getReader(),decoder=new TextDecoder('utf-8',{fatal:true});
 let count=0;try{while(true){const {value,done}=await reader.read();if(done)break;count+=value.length;if(count>MAX)err('size');parser.write(decoder.decode(value,{stream:true}));}parser.write(decoder.decode()).close();}finally{await reader.cancel().catch(()=>{});}
 if(!root)err('format');return workouts;
}
self.onmessage=async(e)=>{try{self.postMessage({workouts:await process(e.data)});}catch(e){const codes=['zip','size','rows','format','entry','ambiguous','decompression'];self.postMessage({error:codes.includes(e?.message)?e.message:'format'});}};
