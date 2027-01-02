'use strict';
const hash94=async bytes=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),b=>b.toString(16).padStart(2,'0')).join('');
async function dir94(root,path,create=false){
 for(const part of path){require94(part&&part!=='.'&&part!=='..'&&!/[\\/]/.test(part));root=await root.getDirectoryHandle(part,{create})}
 return root
}
async function file94(root,name,optional=false){
 const parts=name.split('/'),last=parts.pop();
 try{return await(await(await dir94(root,parts)).getFileHandle(last)).getFile()}
 catch(e){if(optional&&e.name==='NotFoundError')return null;throw e}
}
const bytes94=async f=>new Uint8Array(await f.arrayBuffer());
async function new94(root,name,body){
 const parts=name.split('/'),last=parts.pop(),dir=await dir94(root,parts,true);
 try{await dir.getFileHandle(last);throw Error('Файл уже существует. Остановлено без замены.')}catch(e){if(e.name!=='NotFoundError')throw e}
 const f=await dir.getFileHandle(last,{create:true}),out=await f.createWritable();
 try{await out.write(body);await out.close()}catch(e){try{await out.abort()}catch{}throw e}
 const saved=await f.getFile();require94(saved.size===body.size,'Не совпадает размер файла '+name);
 for(let i=0;i<body.size;i+=8388608){
  const sum=async blob=>hash94(await blob.slice(i,i+8388608).arrayBuffer());
  require94(await sum(saved)===await sum(body),'Не удалось сверить файл '+name)
 }
}
async function invent94(dir,prefix='',list=new Map()){
 for await(const [name,h]of dir.entries()){
  if(!prefix&&name==='session.lock')continue;
  if(h.kind==='directory'){await invent94(h,prefix+name+'/',list);continue}
  const f=await h.getFile();list.set(prefix+name,[f.size,f.lastModified])
 }
 return list
}
function match94(left,right){
 require94(left.size===right.size&&Array.from(left).every(([n,[size,t]])=>right.get(n)?.[0]===size&&right.get(n)[1]===t),'Файлы мира менялись во время переноса. Закрой игру и синхронизацию сохранений.')
}
async function version94(src,doc){
 require94(doc.fmt===1&&doc.version==='pilot.8.1','Перезагрузи страницу для новой версии.');
 const file=async name=>{const f=await file94(src,name,true);return f?hash94(await f.arrayBuffer()):null};
 await file94(src,'level.dat');
 for(const [path,sum]of Object.entries(doc.check))require94(await file(path)===sum,'Не найден исходный файл «Нагорья» или он был изменён. Проверь версию. Файл '+path);
 const hashes=[];for(const path of Object.keys(doc.files))hashes.push(await file(path));
 const profiles=doc.profiles.filter(q=>q.hashes.every((v,i)=>v===hashes[i]));
 require94(profiles.length>0,'Набор заданий отличается от известных выпусков. Автоперенос остановлен, чтобы сохранить твои правки.');
 let profile=profiles[0];
 if(profiles.length>1){
  const [a,b]=profiles.map(q=>doc.maps[q.map]);
  // The two editions have the same datapack. Check only positions unique to the earlier map.
  let old=0,newer=0,total=0;
  for(const [name,group]of Object.entries(a)){
   const unique=Object.entries(group).filter(([i])=>!b[name]?.[i]);if(!unique.length)continue;
   const records=records94(await bytes94(await file94(src,name)));
   for(const [id,[first,last,ops]]of unique){
    const r=records.get(+id);total+=ops.length;if(r?.kind!==2)continue;
    const before=from64(doc.chunks[first]),after=from64(doc.chunks[last]);
    if(equal94(r.body,before)){old+=ops.length;continue}
    if(equal94(r.body,after)){newer+=ops.length;continue}
    const [orig,present,final]=await Promise.all([before,r.body,after].map(async c=>chunk94(await unpack94(c))));
    for(const [j] of ops){const k=present.block(j)?.key;if(k===orig.block(j)?.key)old++;else if(k===final.block(j)?.key)newer++}
   }
  }
  require94(Math.max(old,newer)>total*.80,'Не получилось однозначно определить выпуск карты. Файлы останутся на месте.');
  if(newer>old)profile=profiles[1]
 }
 return profile
}
const pos94=(s,j)=>[s.x+(j&15),Math.floor(j/256),s.z+((j>>4)&15)];
async function plan94(src,doc,profile,progress,zone){
 const edits=doc.maps[profile.map],stats={blocks:0,skipped:0,existing:0,files:0,regions:0,conflicts:[]};
 const denied=new Map(),parts=[],lookup=new Map(),entities=new Set();
 const reject=(group,pos,reason)=>{if(!denied.has(group))denied.set(group,{pos,reason,blocks:0})};
 const protect=([x,y,z])=>{if(Number.isFinite(x+y+z))entities.add([Math.floor(x),Math.floor(y),Math.floor(z)].join(','))};
 const people=await dir94(src,['players','data']).catch(e=>{if(e.name!=='NotFoundError')throw e});
 if(people)for await(const [name,f]of people.entries())if(f.kind==='file'&&name.endsWith('.dat')){
  const raw=await bytes94(await f.getFile()),data=parse94(raw[0]===31?await unpack94(raw,'gzip'):raw);
  for(const q of [data,data.Data?.v]){const p=q?.Pos||q?.pos;if(p?.t===9)protect(p.v.map(x=>x.v))}
 }
 let index=0;
 for(const [path,group]of Object.entries(edits)){
  progress('Сравниваю карту и постройки · '+(++index)+' из '+Object.keys(edits).length);
  const rec=records94(await bytes94(await file94(src,path)));
  const mobFile=await file94(src,path.replace('/region/','/entities/'),true);
  const mobs=mobFile?records94(await bytes94(mobFile)):new Map();
  for(const [num,[oldKey,newKey,ops]]of Object.entries(group)){
   const i=+num,record=rec.get(i),ent=mobs.get(i);
   const before=from64(doc.chunks[oldKey]),after=from64(doc.chunks[newKey]);
   const orig=chunk94(await unpack94(before)),final=chunk94(await unpack94(after));
   const part={path,i,orig,final,ops,after,queue:[]};parts.push(part);
   require94(orig.x===final.x&&orig.z===final.z);
   if(!record||record.kind!==2||(ent&&ent.kind!==2)){
    for(const [j,g]of ops)reject(g,pos94(orig,j),'Особый формат или отсутствующий участок');
    continue
   }
   if(ent){
    const data=parse94(await unpack94(ent.body));
    for(const tag of (data.Entities||data.entities)?.v||[]){
     const p=tag.v.Pos||tag.v.pos;if(p?.t===9)protect(p.v.map(x=>x.v))
    }
   }
   const exact=equal94(record.body,before);
   const current=exact?orig:chunk94(await unpack94(record.body));
   require94(current.x===orig.x&&current.z===orig.z,'Не совпадают координаты участка.');
   Object.assign(part,{current,exact});lookup.set(orig.x+','+orig.z,part)
  }
 }
 for(const part of parts){
  const {current,orig,final,ops}=part;if(!current)continue;
  for(const [j,g]of ops){
   const pos=pos94(orig,j),[x,y,z]=pos;
   const base=orig.block(j),now=current.block(j),next=final.block(j);
   if(now&&next&&now.key===next.key){stats.existing++;part.already=true;continue}
   part.queue.push([j,g]);
   if(denied.has(g))continue;
   if(!base||!now||!next||base.key!==now.key){reject(g,pos,'На этом месте игрок или игра изменили блок');continue}
   if(zone&&Math.abs(x-zone.x)<=zone.r&&Math.abs(z-zone.z)<=zone.r){reject(g,pos,'Выбранная тобой охраняемая зона');continue}
   // Include supports and headroom. Do not remove the floor under a farm, a container or a mob.
   around:for(let dx=-1;dx<=1;dx++)for(let dz=-1;dz<=1;dz++)for(let dy=-1;dy<=2;dy++){
    const u=x+dx,v=y+dy,w=z+dz;
    if(entities.has(u+','+v+','+w)){reject(g,[u,v,w],'Рядом игрок, животное или другая сущность');break around}
    const other=lookup.get((u&~15)+','+(w&~15));if(!other)continue;
    const k=id94(u,v,w);
    if(other.current.protect.has(k)&&(!other.orig.protect.has(k)||other.orig.block(k)?.name!=='minecraft:sign'&&!other.exact&&!other.orig.block(k)?.name.endsWith('_sign'))){reject(g,[u,v,w],'Рядом сундук, механизм или запланированное действие');break around}
    if(other.exact)continue;
    const value=other.current.block(k)?.key;
    if(value!==other.orig.block(k)?.key&&value!==other.final.block(k)?.key){reject(g,[u,v,w],'Рядом с правкой есть изменённые блоки');break around}
   }
  }
 }
 const plans=new Map();
 for(const part of parts){
  const {current,orig,final,ops,queue,path,i,after,exact}=part;
  const accepted=new Map();
  for(const [j,g]of current?queue:ops){
   if(denied.has(g)){denied.get(g).blocks++;stats.skipped++}
   else accepted.set(j,final.block(j))
  }
  if(!accepted.size)continue;
  if(!plans.has(path))plans.set(path,new Map());
  const body=exact&&accepted.size===ops.length?after:await pack94(rebuild94(current,accepted));
  plans.get(path).set(i,body);stats.blocks+=accepted.size
 }
 stats.regions=plans.size;stats.conflicts=[...denied.values()].filter(q=>q.blocks);
 return {plans,stats}
}

const mb94=n=>(n/1048576).toLocaleString('ru-RU',{maximumFractionDigits:0})+' МБ';
async function inspect94(src,doc,progress){
 progress('Проверяю выпуск и набор заданий…');
 const profile=await version94(src,doc);
 if(profile.map===-1)return {profile};
 progress('Считаю объём копий…');
 const list=await invent94(src);let size=0;
 for(const [n,[bytes]]of list){size+=bytes;if(n.endsWith('.mca')&&!bytes&&Object.hasOwn(doc.maps[profile.map],n))throw Error('Пустой регион '+n)}
 for(const n of Object.keys(doc.maps[profile.map]))require94(list.has(n),'Не найден регион карты '+n);
 return {profile,list,size}
}
async function run94(src,dest,doc,info,progress,zone=null){
 require94(info?.profile?.map>=0&&info.list,'Сначала выбери мир для переноса.');
 const where=await dest.resolve(src);
 require94(where&&where.length===1&&await src.resolve(dest)===null,'На втором шаге выбери родительскую папку saves, внутри которой находится выбранный мир.');
 const {profile,list,size}=info;
 match94(list,await invent94(src));
 const stamp=new Date().toISOString().replace(/[-:TZ.]/g,'').slice(0,14)+'-'+crypto.randomUUID().slice(0,5);
 const backupName='Nagorie-Backup-'+stamp,copyName='Nagorie-Live-'+stamp;
 for await(const n of dest.keys())require94(n!==backupName&&n!==copyName,'Такое имя уже занято. Запусти перенос ещё раз.');
 const backup=await dir94(dest,[backupName,'World'],true);
 let done=0,bytes=0;
 const step=(title,f)=>{bytes+=f.size;if(++done%20===0||f.size>3000000)progress(title+' · '+Math.min(100,Math.floor(bytes*100/size))+'% · '+done+' из '+list.size+' файлов')};
 const names=Array.from(list.keys()).filter(n=>n!=='level.dat');names.push('level.dat');
 for(const name of names){
  const f=await file94(src,name);await new94(backup,name,f);step('Создаю и сверяю резервную копию',f)
 }
 match94(list,await invent94(src));
 progress('Резервная копия проверена. Сравниваю участки…');
 const {plans,stats}=await plan94(backup,doc,profile,progress,zone);
 const copy=await dir94(dest,[copyName],true);
 const newNames=Object.keys(doc.files),fresh=new Map();
 for(let j=0;j<newNames.length;j++)if(profile.hashes[j]!==doc.profiles.at(-1).hashes[j]){
  const n=newNames[j],data=from64(doc.files[n]);
  require94(await hash94(data)===doc.profiles.at(-1).hashes[j],'Повреждён пакет заданий.');
  fresh.set(n,new Blob([data]));stats.files++
 }
 done=0;bytes=0;
 for(const n of newNames)if(!list.has(n)&&fresh.has(n))await new94(copy,n,fresh.get(n));
 for(const name of names){
  if(name==='level.dat')continue;
  const f=await file94(backup,name);
  const out=plans.has(name)?region94(await bytes94(f),plans.get(name)):fresh.get(name)||f;
  await new94(copy,name,out);step('Собираю новый мир',f)
 }
 const detail=stats.conflicts.map(({pos,reason,blocks})=>pos.join('  ')+'  ·  '+reason+'  ·  пропущено блоков — '+blocks);
 const report=['Нагорье. Перенос сохранения',profile.name+' → Живой мир · '+doc.version,'Исходный мир — '+src.name,'Копия для игры — '+copyName,'Резервная копия — '+backupName+'/World','Обновлено блоков — '+stats.blocks,'Уже совпадало — '+stats.existing,'Оставлено без изменений — '+stats.skipped,'Обновлено файлов заданий — '+stats.files,zone?'Охраняемый квадрат с центром X '+zone.x+', Z '+zone.z+' и радиусом '+zone.r+' блоков.':'',detail.length?'Сохранённые участки. Первая точка конфликта (X Y Z) для каждой группы связанных блоков.':'Конфликтов не обнаружено.',...detail].join('\r\n');
 await new94(copy,'Nagorie-update-'+stamp+'.txt',new Blob(['\ufeff'+report]));
 match94(list,await invent94(src));
 await new94(copy,'level.dat',await file94(backup,'level.dat'));
 return {backupName,copyName,stats,report}
}

if(typeof document!=='undefined'){
 const el=id=>document.getElementById(id);
 const show=s=>el('status').textContent=s;
 let source,folder,info,doc,busy=false;
 const lock=value=>{busy=value;el('control').disabled=value;el('status').setAttribute('aria-busy',String(value))};
 const supports=window.showDirectoryPicker&&window.CompressionStream&&window.DecompressionStream&&window.crypto?.subtle;
 if(!supports){el('control').hidden=true;show('Для переноса открой эту страницу на компьютере в Chrome или Edge.')}
 const fail=(e,running=false)=>{
  const friendly={AbortError:'Выбор папки отменён.',NotAllowedError:'Браузер не получил доступ к папке.',NotFoundError:'В папке нет нужных файлов. Выбери папку конкретного мира с level.dat.',NoModificationAllowedError:'Закрой игру и проверь доступ на запись.',QuotaExceededError:'На диске не хватает свободного места.',SecurityError:'Браузер заблокировал доступ к папке.'};
  show((friendly[e.name]||e.message)+' Исходное сохранение не изменено.'+(running?' Не открывай незавершённую копию. После устранения ошибки начни перенос заново.':''))
 };
 el('from').onclick=async()=>{
  source=folder=info=null;el('fromName').textContent='Внутри должен быть level.dat';el('toName').textContent='Выбери папку, где лежит твой мир';el('go').disabled=el('to').disabled=true;el('summary').hidden=true;lock(true);
  try{
   source=await window.showDirectoryPicker({id:'nagorieSource',mode:'read'});el('fromName').textContent=source.name;
   show('Загружаю список изменений…');
   if(!doc){const response=await fetch('merge94.json?v=94');require94(response.ok,'Не удалось получить обновление.');doc=await response.json()}
   info=await inspect94(source,doc,show);
   if(info.profile.map===-1){show('В этом мире уже установлены задания «Живого мира». Для pilot.8, pilot.8.1 и pilot.8.2 достаточно установить мод pilot.8.3.');return}
   el('summary').hidden=false;el('summary').textContent=info.profile.name+' · размер '+mb94(info.size)+'. Для двух копий оставь на диске не менее '+Math.ceil(info.size*2.15/1073741824+.25)+' ГБ.';
   el('to').disabled=false;show('Выпуск определён. Теперь выбери папку на один уровень выше.')
  }catch(e){fail(e)}finally{lock(false)}
 };
 el('to').onclick=async()=>{
  folder=null;el('go').disabled=true;lock(true);
  try{
   const root=await window.showDirectoryPicker({id:'nagorieSaves',mode:'readwrite',startIn:source});
   const inside=await root.resolve(source);
   require94(inside?.length===1,'Поднимись на один уровень выше папки «'+source.name+'». Выбери папку, где виден этот мир.');
   folder=root;el('toName').textContent=root.name+' · две новые папки рядом с «'+source.name+'»';el('go').disabled=false;show('Закрой Minecraft. Если хочешь защитить целую территорию, укажи её перед переносом.')
  }catch(e){el('toName').textContent='Папка не выбрана';fail(e)}finally{lock(false)}
 };
 window.addEventListener('beforeunload',e=>{if(busy){e.preventDefault();e.returnValue=true}});
 el('go').onclick=async()=>{
  if(!folder||!source||!info||busy)return;
  let zone=null;
  if(el('area').checked){
   const fields=['x','z','r'].map(el);
   if(!fields.every(x=>x.reportValidity()&&Number.isInteger(x.valueAsNumber))){show('Укажи X, Z и радиус целыми числами.');return}
   const [x,z,r]=fields.map(f=>f.valueAsNumber);zone={x,z,r}
  }
  lock(true);
  try{
   require94(await folder.requestPermission({mode:'readwrite'})==='granted'&&await source.requestPermission({mode:'read'})==='granted','Для переноса нужен доступ к выбранным папкам.');
   show('Сверяю исходные файлы…');
   const {copyName,backupName,stats,report}=await run94(source,folder,doc,info,show,zone);
   el('control').hidden=true;el('result').hidden=false;
   el('copy').textContent=copyName;el('backup').textContent=backupName+'/World';el('report').textContent=report;
   show('Готово. Обновлено блоков — '+stats.blocks+'. Пропущено — '+stats.skipped+'. '+(stats.skipped?'Проверь координаты в отчёте.':'Все правки карты применены или уже были в мире.'));
   el('status').scrollIntoView({block:'center'})
  }catch(e){fail(e,true)}finally{lock(false)}
 };
 el('area').onchange=()=>{el('bounds').hidden=!el('area').checked};
}
