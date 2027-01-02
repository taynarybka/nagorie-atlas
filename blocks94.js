'use strict';
// Preserve unknown NBT tags byte for byte. Only replace block_states and invalidate derived caches.
const from64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
const unpack94=async (bytes,type='deflate')=>new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream(type))).arrayBuffer());
const pack94=async bytes=>new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(new CompressionStream('deflate'))).arrayBuffer());
const cat94=items=>{const out=new Uint8Array(items.reduce((n,a)=>n+a.length,0));let at=0;for(const x of items){out.set(x,at);at+=x.length}return out};
const equal94=(a,b)=>a.length===b.length&&a.every((v,i)=>v===b[i]);
const require94=(test,s='Не удалось разобрать данные мира.')=>{if(!test)throw Error(s)};
const int94=n=>[n>>>24,n>>>16&255,n>>>8&255,n&255];
const parse94=bytes=>{
 const view=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength),decoder=new TextDecoder();
 let p=0,count=0;
 const byte=()=>view.getUint8(p++),num=()=>{const v=view.getInt32(p);p+=4;return v};
 const str=()=>{let n=view.getUint16(p);p+=2;let s=decoder.decode(bytes.subarray(p,p+n));p+=n;return s};
 function value(t,start,depth){
  require94(depth<96&&++count<1500000&&t>0&&t<=12);
  const a={start,t,at:p};
  if(t===10){
   a.v=Object.create(null);
   for(;;){let pos=p,k=byte();if(!k)break;const name=str();a.v[name]=value(k,pos,depth+1)}
  }else if(t===9){
   a.kind=byte();let len=num();require94(len>=0&&len<=1500000);
   a.v=[];for(let i=0;i<len;i++)a.v.push(value(a.kind,p,depth+1))
  }else if(t===8)a.v=str();
  else if([7,11,12].includes(t)){a.n=num();require94(a.n>=0);p+=a.n*(t===7?1:t===11?4:8)}
  else{a.v=view[['','getInt8','getInt16','getInt32','getBigInt64','getFloat32','getFloat64'][t]](p);p+=[0,1,2,4,8,4,8][t]}
  require94(p<=bytes.length);a.end=p;return a
 }
 require94(byte()===10);str();let root=value(10,0,0).v;require94(p===bytes.length);return root
};
const id94=(x,y,z)=>y*256+((z&15)<<4)+(x&15);
function chunk94(bytes){
 const root=parse94(bytes),v=root.DataVersion?.v;
 require94(v===5141&&root.status?.v==='minecraft:full','Участок сохранён другой версией Minecraft или загружен не полностью.');
 const x=root.xPos.v*16,z=root.zPos.v*16,sections=new Map(),protect=new Set();
 const dv=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);
 for(const tag of root.sections.v){
  const sec=tag.v,states=sec.block_states;if(!states)continue;
  const sy=sec.Y.v,pal=states.v.palette,data=states.v.data;
  const entries=pal.v.map(entry=>{
   const s=entry.v,name=entry.t===8?s:s.id?.v??s['']?.v??s.Name?.v;
   require94(typeof name==='string');
   const props=Object.entries(s.properties?.v??s.Properties?.v??{}).map(([k,a])=>[k,a.v]).sort();
   const raw=bytes.subarray(entry.at,entry.end);
   return {key:name+JSON.stringify(props),name,raw:entry.t===8?cat94([[8,0,0],raw,[0]]):raw}
  });
  const n=entries.length,b=Math.max(4,Math.ceil(Math.log2(n))),per=Math.floor(64/b),mask=(1<<b)-1;
  require94(n>0&&n<=4096&&(n===1||data?.t===12&&data.n===Math.ceil(4096/per)));
  const read=i=>{
   if(n===1)return 0;
   let off=data.at+4+8*Math.floor(i/per),shift=i%per*b;
   const lo=dv.getUint32(off+4),hi=dv.getUint32(off);
   return (shift>=32?hi>>>(shift-32):shift===0?lo:(lo>>>shift|hi<<(32-shift)))&mask
  };
  sections.set(sy,{sec,states,entries,read})
 }
 for(const key of ['block_entities','block_ticks','fluid_ticks'])for(const tag of root[key]?.v||[]){
  const p=tag.v;protect.add(id94(p.x.v,p.y.v,p.z.v))
 }
 const block=j=>{let s=sections.get(Math.floor(j/4096));if(!s)return null;const item=s.entries[s.read(j&4095)];require94(item);return item};
 return {x,z,root,bytes,sections,block,protect}
}
function rebuild94(source,updates){
 const changes=[],bySection=new Map();
 for(const [j,item]of updates){
  const y=Math.floor(j/4096);if(!bySection.has(y))bySection.set(y,new Map());bySection.get(y).set(j&4095,item)
 }
 for(const [y,patch]of bySection){
  const {states,entries,read}=source.sections.get(y);
  const palette=[],ids=new Map(),blocks=new Uint16Array(4096);
  for(let i=0;i<4096;i++){
   const item=patch.get(i)||entries[read(i)];require94(item);
   if(!ids.has(item.key)){ids.set(item.key,palette.length);palette.push(item)}
   blocks[i]=ids.get(item.key)
  }
  const encoder=new TextEncoder(),n=palette.length;
  const parts=[[9,0,7],encoder.encode('palette'),[10,...int94(n)],...palette.map(q=>q.raw)];
  if(n>1){
   const b=Math.max(4,Math.ceil(Math.log2(n))),per=Math.floor(64/b),length=Math.ceil(4096/per),buf=new Uint8Array(length*8),view=new DataView(buf.buffer);
   for(let j=0;j<length;j++){
    let word=0n;
    for(let i=0;i<per&&j*per+i<4096;i++)word|=BigInt(blocks[j*per+i])<<BigInt(b*i);
    view.setBigUint64(j*8,word)
   }
   parts.push([12,0,4],encoder.encode('data'),int94(length),buf)
  }
  parts.push([0]);changes.push([states.at,states.end,cat94(parts)])
 }
 const drop=t=>{if(t)changes.push([t.start,t.end,new Uint8Array()])};
 for(const k of ['Heightmaps','heightmaps','isLightOn'])drop(source.root[k]);
 for(const s of source.root.sections.v){drop(s.v.BlockLight);drop(s.v.SkyLight)}
 let out=[],pos=0;
 for(const [a,b,v]of changes.sort((a,b)=>a[0]-b[0])){require94(a>=pos);out.push(source.bytes.subarray(pos,a),v);pos=b}
 out.push(source.bytes.subarray(pos));const raw=cat94(out),res=chunk94(raw);
 // Verify every state in touched sections, including those outside the author patch.
 for(const y of bySection.keys())for(let j=y*4096;j<(y+1)*4096;j++)require94(res.block(j).key===(updates.get(j)||source.block(j)).key,'Не прошла сверка блоков.');
 return raw
}
function records94(bytes){
 const view=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);
 require94(bytes.length>=8192&&bytes.length%4096===0,'Неверный размер региона.');
 const used=new Uint8Array(bytes.length/4096),records=new Map();
 for(let i=0;i<1024;i++){
  const n=view.getUint32(4*i);if(!n)continue;
  const offset=(n>>>8)*4096,last=offset+(n&255)*4096;
  require94(offset>=8192&&last<=bytes.length&&offset<last);
  for(let j=offset/4096;j<last/4096;j++){require94(!used[j]);used[j]=1}
  const size=view.getUint32(offset);require94(size>=1&&offset+size+4<=last);
  records.set(i,{kind:bytes[offset+4],body:bytes.subarray(offset+5,offset+size+4),raw:bytes.subarray(offset,last)})
 }
 return records
}
function region94(bytes,changes){
 const records=records94(bytes),head=bytes.slice(0,8192),out=[head],dv=new DataView(head.buffer);let end=2;
 for(const [i,r] of records){
  let raw=r.raw;
  if(changes.has(i)){
   const body=changes.get(i);
   raw=new Uint8Array(Math.ceil((body.length+5)/4096)*4096);
   require94(raw.length/4096<=255);new DataView(raw.buffer).setUint32(0,body.length+1);raw[4]=2;raw.set(body,5)
  }
  dv.setUint32(i*4,end*256+raw.length/4096);end+=raw.length/4096;out.push(raw)
 }
 return new Blob(out)
}
