'use strict';
const from64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
async function digest(a){return [...new Uint8Array(await crypto.subtle.digest('SHA-256',a))].map(n=>n.toString(16).padStart(2,'0')).join('')}
async function patchRegion(bytes,changes,count){
 const old=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);
 if(bytes.length<8192||bytes.length%4096)throw Error('Повреждён файл региона');
 const header=bytes.slice(0,8192),dest=new DataView(header.buffer),parts=[header];
 let end=2;
 for(let i=0;i<1024;i++){
  const entry=old.getUint32(i*4);
  if(!entry){if(changes[i])count.kept++;continue}
  const offset=(entry>>>8)*4096,len=(entry&255)*4096;
  if(!len||offset<8192||offset+len>bytes.length)throw Error('Ошибка размера участка');
  let block=bytes.subarray(offset,offset+len);
  if(changes[i]){
   const [before,replacement]=changes[i],size=old.getUint32(offset);
   if(size<1||size+4>len)throw Error('Ошибка данных участка');
   let same=false;
   if(bytes[offset+4]===2){
    const stream=new Blob([block.subarray(5,size+4)]).stream().pipeThrough(new DecompressionStream('deflate'));
    same=(await digest(await new Response(stream).arrayBuffer()))===before;
   }
   if(same){
    const body=from64(replacement);
    block=new Uint8Array(Math.ceil((body.length+5)/4096)*4096);
    new DataView(block.buffer).setUint32(0,body.length+1);block[4]=2;block.set(body,5);
    count.patched++;
   }else count.kept++;
  }
  dest.setUint32(i*4,end*256+block.length/4096);parts.push(block);end+=block.length/4096;
 }
 return new Blob(parts)
}
async function resolveFile(root,path){
 const parts=path.split('/'),name=parts.pop();
 for(const n of parts)root=await root.getDirectoryHandle(n);
 return root.getFileHandle(name);
}
async function writeFresh(dir,name,body){
 try{await dir.getFileHandle(name);throw Error('Файл уже существует. Выбери пустую папку.')}catch(err){if(err.name!=='NotFoundError')throw err}
 const f=await dir.getFileHandle(name,{create:true}),out=await f.createWritable();
 try{await out.write(body);await out.close()}catch(err){try{await out.abort()}catch{}throw err}
 const saved=await f.getFile();
 if(saved.size!==body.size||await digest(await saved.arrayBuffer())!==await digest(await body.arrayBuffer()))throw Error('Не удалось сверить файл '+name)
}
async function updateWorld(src,target,manifest,progress){
 const count={kept:0,patched:0,files:0,bytes:0};
 if(await src.resolve(target)!==null||await target.resolve(src)!==null)throw Error('Выбери две отдельные папки рядом в saves.');
 for await(const entry of target.keys())throw Error('Для новой копии нужна пустая папка.');
 const file=async path=>(await resolveFile(src,path)).getFile();
 const level=await file('level.dat');
 for(const [name,sum]of Object.entries(manifest.check))if(await digest(await (await file(name)).arrayBuffer())!==sum)throw Error('Исходные файлы этой версии отличаются от «Трёх проходов».');
 const fresh=[];
 for(const [path,[hash,data]]of Object.entries(manifest.files)){
  let got=null;
  try{got=await digest(await (await file(path)).arrayBuffer())}catch(e){if(e.name!=='NotFoundError')throw e}
  if(got!==hash)throw Error('Набор заданий уже обновлён или изменён. Проверь версию. Файл '+path);
  if(!hash)fresh.push(path);
 }
 for(const path of Object.keys(manifest.regions))await file(path);
 async function copy(dir,to,prefix){
  for await(const [name,h]of dir.entries()){
   if(!prefix&&['level.dat','session.lock'].includes(name))continue;
   const path=prefix+name;
   if(h.kind==='directory'){await copy(h,await to.getDirectoryHandle(name,{create:true}),path+'/');continue}
   let body=await h.getFile();
   if(Object.hasOwn(manifest.files,path))body=new Blob([from64(manifest.files[path][1])]);
   if(Object.hasOwn(manifest.regions,path))body=await patchRegion(new Uint8Array(await body.arrayBuffer()),manifest.regions[path],count);
   await writeFresh(to,name,body);count.files++;count.bytes+=body.size;
   if(count.files%20===0)progress(count);
  }
  for(const path of fresh)if(path.substring(0,path.lastIndexOf('/')+1)===prefix)await writeFresh(to,path.slice(prefix.length),new Blob([from64(manifest.files[path][1])]));
 }
 await copy(src,target,'');
 if((await file('level.dat')).lastModified!==level.lastModified)throw Error('Сохранение менялось во время копирования. Полностью закрой игру.');
 await writeFresh(target,'level.dat',level);return count;
}
if(typeof document!=='undefined'){
 const el=id=>document.getElementById(id);
 let src,dest,busy=false;
 const show=s=>el('status').textContent=s;
 if(!window.showDirectoryPicker||!window.DecompressionStream){show('Для обновления открой эту страницу на компьютере в Chrome или Edge.');el('control').hidden=true}
 for(const id of ['from','to'])el(id).onclick=async()=>{
  try{
   const dir=await window.showDirectoryPicker({mode:id==='from'?'read':'readwrite'});
   if(id==='from'){src=dir}else{dest=dir}
   el(id+'Name').textContent=dir.name;el('go').disabled=!(src&&dest);
   show('Проверь выбранные папки и закрой Minecraft.');
  }catch(e){show('Папка не выбрана.')}
 };
 window.addEventListener('beforeunload',e=>{if(busy){e.preventDefault();e.returnValue=true}});
 el('go').onclick=async()=>{
  busy=true;el('control').disabled=true;
  try{
   show('Проверяю версию мира…');
   if(await src.requestPermission({mode:'read'})!=='granted'||await dest.requestPermission({mode:'readwrite'})!=='granted')throw Error('Нет доступа к папкам.');
   const response=await fetch('pilot8.json');if(!response.ok)throw Error('Не удалось скачать обновление.');
   const stats=await updateWorld(src,dest,await response.json(),c=>show('Скопировано '+Math.round(c.bytes/1048576)+' МБ. Проверено файлов — '+c.files+'. Не закрывай страницу.'));
   show('Готово. Новая папка «'+dest.name+'». Обновлено участков — '+stats.patched+'. Оставлено без изменений — '+stats.kept+'. Установи мод pilot.8.1. В списке миров выбери копию по имени папки под названием игры.');
  }catch(e){show('Обновление остановлено. '+(e.name==='NotFoundError'?'В выбранной папке нет нужных файлов «Нагорья».':e.message)+' Исходное сохранение не изменено. Для повтора выбери новую пустую папку.');el('control').disabled=false}
  finally{busy=false}
 };
}
