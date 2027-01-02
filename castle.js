'use strict';
const $=q=>document.getElementById(q),canvas=$('model'),ctx=canvas.getContext('2d'),lines=$('lines'),pen=lines.getContext('2d');
const NX=608,NZ=528,N=NX*NZ,OX=7968,OZ=-2816;
const limit=(v,a,b)=>Math.max(a,Math.min(v,b)),mobile=()=>innerWidth<=780;
const zones={0:'Весь замок'};
let W,H,D,frame=0,toast,mode='castle',height=253,pose={x:8260,y:131,z:-2550,s:1},yaw=.51,angle=.62;
let tags=true,pan=false,rooms,nodes,edges,points,track=[],steps=[],start=0,goal=1001,part=0,selected=null;
let normalView,outerView,cap=new Int16Array(N),blocks,offsets=new Uint32Array(N+1),indices=new Int32Array(N),tops=new Int16Array(N),low,high,dirty=true;
const palette=['000000','cbb7a1','efdfc5','776b6c','43565d','7ca2ab','cea176','508984','ad4146','61805b','506d9d','d6a649','86578f','aa774f','bc9068','75462e','ffe095','d3ac74','429978','967f75','df9a43','60585a','556453','365b74','51734b','325947','8da45e','f4efe5','e4c08e','b3a78e','816448','c5a161','d38e97'];
const colors=palette.map(hex=>Array.from({length:156},(_,j)=>{
 const rgb=parseInt(hex,16),ch=shift=>limit(Math.round(((rgb>>shift)&255)*j/100),0,255);
 return (0xff000000|ch(0)<<16|ch(8)<<8|ch(16))>>>0
}));
async function unpack(data){
 const raw=Uint8Array.from(atob(data),s=>s.charCodeAt(0));
 const stream=new Blob([raw]).stream().pipeThrough(new DecompressionStream('gzip'));
 return new Response(stream).arrayBuffer()
}
function inform(msg){clearTimeout(toast);$('toast').textContent=msg;$('toast').hidden=false;toast=setTimeout(()=>$('toast').hidden=true,3600)}
const xyz=([x,y,z])=>'X '+x+'　Y '+y+'　Z '+z;
const pOf=id=>rooms[id].slice(1,4);
const idOf=p=>points.get(p.join());
async function init(){
 const [model,nav,outer]=await Promise.all(castleData.map(unpack));
 function parse(m){const count=new Uint8Array(m,0,N);offsets=new Uint32Array(N+1);
 blocks=new Uint16Array(m,N);
 for(let i=0;i<N;i++)offsets[i+1]=offsets[i]+count[i]*3;
 if(offsets[N]!==blocks.length)throw Error('Размер модели');
 return {blocks,offsets}}
 normalView=parse(model);outerView=parse(outer);
 const d=JSON.parse(new TextDecoder().decode(nav));
 rooms=d.rooms;nodes=d.nodes;edges=nodes.map(()=>[]);points=new Map(nodes.map((p,i)=>[p.join(),i]));
 for(let [i,j] of d.edges){edges[i].push(j);edges[j].push(i)}
 bind81();resize();readLink();$('loading').hidden=true;
 new ResizeObserver(resize).observe($('scene'));window.addEventListener('hashchange',readLink)
}
function resize(){
 W=canvas.clientWidth;H=canvas.clientHeight;if(!W||!H)return;
 D=Math.min(devicePixelRatio||1,2,Math.sqrt(2350000/(W*H)));
 for(let c of [canvas,lines]){c.width=Math.round(W*D);c.height=Math.round(H*D)}
 if(!track.length)return;
 if(outdoor()){fitGround(false);return}
 if(mode==='castle')overview();else if(mode==='route')whole();else if(mode==='room')roomView();else if(mode==='step')focus(part);else request()
}
function bbox(){
 if(outdoor()){
  const portrait=W<H,wide=W>450;
  const x=portrait?8:wide?18:6,right=portrait?12:wide?58:36;
  const top=wide?77:56,bot=view81==='walk'||view81==='step'?73:18;
  return [x,top,W-right,H-bot]
 }
 const x=mobile()?20:25,right=mobile()?44:62,y=mobile()?55:75,bottom=mobile()?64:102;
 return [x,y,W-right,H-bottom]
}
function project([x,y,z]){
 const c=Math.cos(yaw),s=Math.sin(yaw),a=x-pose.x,b=z-pose.z;
 return [W/2+(a*c-b*s)*pose.s,H/2+((a*s+b*c)*Math.sin(angle)-(y-pose.y)*Math.cos(angle))*pose.s]
}
function fit(path,margin,maxScale){
 const c=Math.cos(yaw),s=Math.sin(yaw),sn=Math.sin(angle),cs=Math.cos(angle);
 let l=Infinity,r=-Infinity,t=Infinity,b=-Infinity;
 for(let [x,y,z] of path){
  let u=x*c-z*s,v=(x*s+z*c)*sn-y*cs;
  l=Math.min(l,u);r=Math.max(r,u);t=Math.min(t,v);b=Math.max(b,v)
 }
 let [left,top,right,bot]=bbox(),y=path[Math.floor(path.length/2)][1];
 const scale=limit(Math.min((right-left)/(r-l+margin),(bot-top)/(b-t+margin)),outdoor()?.046:.18,maxScale);
 const u=(l+r)/2+(W-left-right)/2/scale,v=((t+b)/2+y*cs+(H-top-bot)/2/scale)/sn;
 pose={x:c*u+s*v,y,z:c*v-s*u,s:scale};request()
}
function cut(y){
 height=y;dirty=true;$('cut').value=y;$('level').textContent=y===253?'все':mode==='route'?'по пути':'Y '+y;
 $('cut').setAttribute('aria-valuetext',y===253?'Весь замок':'Y '+y);
 $('down').disabled=y<=-24;$('up').disabled=y===253;request()
}
function reveal(){
 // Find the level of the nearest route tile so low corridors stay visible below taller roofs.
 const seen=new Uint8Array(N), q=new Uint32Array(N);
 let end=0;
 for(const [x,y,z] of track){
  const i=(z-OZ)*NX+x-OX;
  if(!seen[i]){cap[i]=y+38;q[end++]=i;seen[i]=1}
  else cap[i]=Math.max(cap[i],y+38)
 }
 function push(i,j){if(!seen[j]&&j>=0&&j<N){seen[j]=1;cap[j]=cap[i];q[end++]=j}}
 for(let k=0;k<end;k++){
  const i=q[k];if(i%NX>0)push(i,i-1);if(i%NX<NX-1)push(i,i+1);push(i,i+NX);push(i,i-NX)
 }
}
function rebuild(){
 ({blocks,offsets}=height===253?outerView:normalView);
 if(mode==='route')reveal();
 // Clip the actual block columns above head height, without combining stacked corridors.
 low=height===253?89:mode==="route"?Math.min(...track.map(p=>p[1]))+32:mode==="step"?Math.min(track[steps[part].a][1],track[steps[part].b][1])+32:height+36-10;high=height===253?288:height+36+2;
 for(let i=0;i<N;i++){
  const end=offsets[i+1],base=offsets[i];let j=end-3;
  const roof=mode==='route'?cap[i]:high;while(j>=base&&blocks[j]>=roof)j-=3;
  indices[i]=j>=base&&blocks[j+1]>low?j:-1;
  tops[i]=indices[i]===-1?low:Math.min(blocks[j+1],roof);
 }
 dirty=false
}
function request(){if(!frame)frame=requestAnimationFrame(()=>{frame=0;if(!W||!H||!track.length)return;if(outdoor())groundPaint();else{paint();overlay()}})}
function paint(){
 if(dirty)rebuild();
 const w=canvas.width,h=canvas.height,buf=ctx.createImageData(w,h),pixels=new Uint32Array(buf.data.buffer);
 const scale=pose.s*D,co=Math.cos(yaw),si=Math.sin(yaw),vx=si>=0?1:-1,vz=co>=0?1:-1;
 const sy=scale*Math.sin(angle),dy=scale*Math.cos(angle),radius=.5*(Math.abs(co)+Math.abs(si))*scale;
 const xoff=OX-pose.x,zoff=OZ-pose.z,y0=pose.y+36;
 const invSi=1/(Math.abs(si)<1e-8?1e-8:si),invCo=1/(Math.abs(co)<1e-8?1e-8:co);
 // Orthographic software rasterizer. Traverse columns back to front and project the
 // two visible side faces and the cap of every occupied run onto each pixel column.
 for(let z=vz>0?0:NZ-1;z>=0&&z<NZ;z+=vz){
  const q=(z+zoff),u0=w/2-q*si*scale,v0=h/2+q*co*sy+dy*y0;
  for(let x=vx>0?0:NX-1;x>=0&&x<NX;x+=vx){
   const i=z*NX+x,j=indices[i];if(j<0)continue;
   const u=u0+(x+xoff)*co*scale;if(u+radius<0||u-radius>w)continue;
   const v=v0+(x+xoff)*si*sy;
   if(v-dy*tops[i]-radius>h||v-dy*low+radius<0)continue;
   const a=Math.max(0,Math.ceil(u-radius-.5)),b=Math.min(w,Math.ceil(u+radius-.5));
   if(a>=b)continue;const base=offsets[i],light=(((x*373+z*227)^(x*193-z*19))&7)-3;
   const shade=(tops[i-1]>tops[i]?10:0)+(tops[i-NX]>tops[i]?11:0)+(tops[i+1]>tops[i]?4:0)+(tops[i+NX]>tops[i]?5:0);
   let first=base;
   while(first<j&&blocks[first+1]<=low)first+=3;
   for(let px=a;px<b;px++){
    const dx=(px+.5-u)/scale;
    const ax=(vx*.5-co*dx)*invSi,bz=(vz*.5+si*dx)*invCo;
    const far=Math.max(ax-Math.abs(invSi),bz-Math.abs(invCo)),near=Math.min(ax,bz);
    const front=v+near*sy-.5,back=v+far*sy-.5;
    const side=ax<bz?(vx>0?58:73):(vz>0?79:55);
    for(let k=first;k<=j;k+=3){
     const top=Math.min(blocks[k+1],tops[i]),baseY=Math.max(blocks[k],low);
     const tone=colors[blocks[k+2]],yEnd=Math.min(h,Math.ceil(front-dy*baseY)),yStart=Math.max(0,Math.ceil(front-dy*top));
     const lit=blocks[k+2]===16?22:0;
     if(yEnd>yStart){
      const color=tone[side+light+lit];
      for(let py=yStart*w+px,end=yEnd*w;py<end;py+=w)pixels[py]=color
     }
     if(k===j||blocks[k+3]>top){
      const color=tone[100+light-(k===j?shade:16)+lit];
      for(let py=Math.max(0,Math.ceil(back-dy*top))*w+px,end=Math.min(h,yStart)*w;py<end;py+=w)pixels[py]=color
     }
    }
   }
  }
 }
 ctx.putImageData(buf,0,0)
}

const atlasKey={1004:2004,1005:2005,"0": 0, "13": 13, "15": 15, "16": 16, "36": 36, "39": 39, "74": 74, "75": 75, "76": 76, "77": 77, "78": 78, "79": 79, "80": 80, "81": 81, "82": 82, "83": 83, "84": 84, "85": 85, "86": 86, "87": 87, "88": 88, "89": 89, "90": 90, "91": 91, "92": 92, "93": 93, "94": 94, "95": 95, "96": 96, "97": 97, "98": 98, "99": 99, "100": 100, "101": 101, "102": 102, "103": 103, "104": 104, "105": 105, "128": 130, "745": 745, "810": 810, "1001": null, "1002": null, "1003": 888, "1150": 784, "1151": 785, "1152": 786, "1153": 787, "1154": 788, "1155": 789, "1156": 790, "1157": 791, "1290": null, "1291": null, "1292": null, "1293": null, "35": 35, "119": 121, "120": 122, "121": 123, "122": 124, "123": 125, "124": 126, "125": 127, "126": 128, "127": 129, "1158": 792, "60": 60, "61": 61, "62": 62, "63": 63, "361": 363, "1301": null, "1302": null, "1303": null, "1304": null, "201": 203, "202": 204, "208": 210, "211": 213, "212": 214, "213": 215, "214": 216, "215": 217, "216": 218, "217": 219, "218": 220, "219": 221, "220": 222, "221": 223, "222": 224, "223": 225, "224": 226, "225": 227, "226": 228, "227": 229, "237": 239, "248": 250, "258": 260, "269": 271, "275": 277};
function pathFor(a,b){
 const src=idOf(pOf(a)),dst=idOf(pOf(b)),prev=new Int32Array(nodes.length).fill(-1),q=[src];
 prev[src]=src;
 for(let j=0;j<q.length&&prev[dst]===-1;j++){
  const u=q[j];
  for(let v of edges[u])if(prev[v]<0){q.push(v);prev[v]=u}
 }
 if(prev[dst]<0)throw Error('Нет связного прохода');
 const result=[];
 for(let j=dst;j!==src;j=prev[j])result.push(nodes[j]);
 return [nodes[src],...result.reverse()]
}
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]);
const dir=([x,y,z],[u,h,w])=>x!==u?(x<u?'на восток':'на запад'):z!==w?(z<w?'на юг':'на север'):'по лестнице';
function directions(path){
 const runs=[];
 for(let i=0;i<path.length-1;i++){
  const a=path[i],b=path[i+1],d=dir(a,b),up=Math.sign(b[1]-a[1]),last=runs.at(-1);
  if(last&&d===last.d&&last.up===up)last.b=i+1;
  else runs.push({a:i,b:i+1,d,up})
 }
 // Keep ascent boundaries, group a switchback staircase, retain every point in the map.
 const list=[];
 for(let r of runs){
  const last=list.at(-1);
  if(r.up&&last?.up===r.up&&last.b===r.a&&last.d!=='по лестнице'&&r.d!=='по лестнице'){
   last.b=r.b;last.d='по ступеням';continue
  }
  list.push({...r})
 }
 for(let i=0;i<list.length-1;){
  const a=list[i],b=list[i+1],c=list[i+2];
  if(a.up&&c&&a.up===c.up&&!b.up&&b.b-b.a<=3&&![a.d,c.d].includes('по лестнице')){
   a.b=c.b;a.d='по ступеням';list.splice(i+1,2);continue;
  }
  if(!a.up&&!b.up&&b.b-a.a<=5){a.b=b.b;a.d='по золотой линии';list.splice(i+1,1);continue}
  i++;
 }
 for(const s of list){
  const a=path[s.a],b=path[s.b];
  s.text=s.up?(s.up>0?'Подъём ':'Спуск ')+s.d+' до Y '+b[1]:(s.b-s.a)+' бл. '+s.d;
 }
 list.push({a:path.length-1,b:path.length-1,text:'Цель · '+rooms[goal][0]});
 return list
}
function refresh(){
 track=pathFor(start,goal);steps=directions(track);part=0;selected=null;
 $('from').lastElementChild.textContent=rooms[start][0];$('to').lastElementChild.textContent=rooms[goal][0];
 for(const [id,k] of [[start,'from'],[goal,'to']])$(k).title=rooms[id][0]+' · '+xyz(pOf(id));
 const [name,x,y,z,area,no]=rooms[goal];
 $('coords').textContent=xyz([x,y,z]);$('flat').href='atlas.html#0/'+x+'/'+z+'/5'+(atlasKey[goal]!=null?'/'+atlasKey[goal]:'');
 $('info').textContent=(area===0?'':zones[area]+' · ')+(track.length-1)+' бл. · Y '+rooms[start][2]+' → '+y+(no?' · Камин № '+no:'');
 const stepsUI=$('steps');stepsUI.replaceChildren();
 steps.forEach((s,i)=>{
  let b=document.createElement('button');b.innerHTML='<b>'+(i+1)+'</b><span></span><small></small>';
  b.children[1].textContent=s.text;b.children[2].textContent=xyz(track[s.a]);
  b.title='Показать участок '+(i+1)+' из '+steps.length;b.onclick=()=>focus(i);stepsUI.append(b);
 });
 stepUI(0);stepsUI.scrollTop=0;document.title=name+' · Хогвартс в 3D | Нагорье'
}
function stepUI(i){
 part=i;$('prev').disabled=i===0&&mode==='step';$('next').disabled=i===steps.length-1;
 $('stepcount').textContent='Участок '+(i+1)+' из '+steps.length;
 const list=$('steps');
 for(let b of list.children)b.removeAttribute('aria-current');
 const active=list.children[i];active.setAttribute('aria-current','true');
 if(!mobile()){
  const top=active.getBoundingClientRect().top-list.getBoundingClientRect().top;
  if(top<0||top+active.offsetHeight>list.clientHeight)list.scrollTop+=top-12
 }
}
function setMode(m){
 mode=m;groundUI(outdoor());
 for(const [btn,key] of [['castle','castle'],['room','room'],['route','route']])$(btn).setAttribute('aria-pressed',mode===key);
 $('above').setAttribute('aria-pressed',angle>1.56);$('tags').setAttribute('aria-pressed',tags)
}
function remember(){
 const h='#'+start+'/'+goal+'/'+mode+(mode==='step'?'/'+part:mode==='cut'?'/'+height:'');
 if(h!==location.hash)history.replaceState(null,'',h)
}
function fitCastle(){ fit([[7989,82,-2430],[8100,190,-2758],[8488,181,-2740],[8500,220,-2550],[8500,60,-2350],[8260,94,-2340],[8060,190,-2550]],mobile()?26:66,3.8);}
function overview(){
 yaw=.49;angle=.60;setMode('castle');cut(253);
 document.title='Хогвартс в 3D — комнаты, этажи и окрестности | Нагорье';
 fitCastle();
 stepUI(0);remember()
}
function whole(){
 angle=1.04;yaw=.24;setMode('route');cut(Math.max(...track.map(p=>p[1])));
 fit(track,34,13);stepUI(0);remember()
}

function roomView(){
 angle=1.05;yaw=.34;setMode('room');cut(rooms[goal][2]);
 fit([pOf(goal)],mobile()?43:57,22);stepUI(steps.length-1);remember()
}
function focus(n){
 if(!steps[n])return;
 angle=1.11;yaw=0;setMode('step');const s=steps[n],way=track.slice(s.a,s.b+1);
 cut(Math.max(...way.map(p=>p[1])));fit(way,25,18);stepUI(n);remember()
}
function slice(y){
 if(y>=194)return overview();
 y=limit(y,-24,193);setMode('cut');const before=pose.y;pose.y=y;
 if(height===253&&Math.abs(before-y)>13){pose.x=rooms[goal][1];pose.z=rooms[goal][3]}
 cut(y);remember()
}
function readLink(){
 const [a,b,m,p]=location.hash.slice(1).split('/');
 if(a==='grounds'){if(!track.length)refresh();open81(b==='all'?-1:Number(b),m,Number(p));return}
 if(rooms[a]&&rooms[b]&&rooms[a][4]===rooms[b][4]&&a!==b){start=+a;goal=+b}else{start=0;goal=1001}
 refresh();
 if(m==='room')roomView();else if(m==='route')whole();else if(m==='step'&&steps[Number(p)])focus(Number(p));else if(m==='cut'&&Number.isInteger(+p)){roomView();slice(+p)}else overview()
}
function choose(id,from=false){

 if(from){
  if(id===goal){[start,goal]=[goal,start]}else start=id
 }else{
  if(id===start){start=goal}
  goal=id
 }
 refresh();whole()
}
function optionFilter(){
 const norm=s=>s.toLowerCase().replaceAll('ё','е').trim();
 const q=norm($('filter').value),container=$('choices'),source=selected==='from';container.replaceChildren();
 const current=rooms[goal][4];
 const alias={1400:'клубы центральный зал',1401:'клубы зал под школой',1402:'башня фамильяров',1403:'западные залы склеп',1404:'слизерин подземелья',1405:'зал карт выручай-комната',1004:'огород ростки посадка урожай теплица',1005:'мост стекло переход',96:'совятня',1002:'совятня почтмейстер заказ доставка',1001:'распределение шляпа',76:'зелья зельеварение',128:'невилл',95:'больничное крыло',74:'заклинания',0:'вход',86:'библиотека',35:'карта',13:'пристань'};
 for(let group of [current,...Object.keys(zones).map(Number).filter(x=>x!==current)]){
  if(source&&group!==current)continue;
  const ids=Object.keys(rooms).map(Number).filter(id=>{
   let [name,x,y,z,g,no]=rooms[id],s=norm(name+' '+(no?'камин № '+no:'')+' '+(alias[id]||'')+' '+x+' '+y+' '+z);
   return g===group&&(!q||q.split(/\s+/).every(w=>s.includes(w)))
  }).sort((a,b)=>Number(b===0)-Number(a===0)||rooms[a][0].localeCompare(rooms[b][0],'ru'));
  if(!ids.length)continue;
  let h=document.createElement('h3');h.textContent=zones[group]+' · '+ids.length;container.append(h);
  for(let i of ids){
   let el=document.createElement('button');el.textContent=rooms[i][0];el.dataset.id=i;
   let y=document.createElement('small');y.textContent=(rooms[i][5]?'№ '+rooms[i][5]+' · ':'')+'Y '+rooms[i][2];el.append(y);
   el.onclick=()=>{$('picker').close();choose(i,source)};container.append(el)
  }
 }
 if(!container.children.length)container.textContent='Точка не найдена. Попробуй другое название.';
 container.scrollTop=0
}
function picker(k){
 selected=k;$('picktitle').textContent=k==='from'?'Откуда идти':'Куда идти';$('filter').value='';optionFilter();$('picker').showModal();if(!mobile())$('filter').focus()
}

function overlay(){
 pen.setTransform(D,0,0,D,0,0);pen.clearRect(0,0,W,H);
 $('north').firstElementChild.style.transform='rotate('+(yaw*180/Math.PI)+'deg)';
 $('labels').replaceChildren();pen.lineCap='round';pen.lineJoin='round';
 const range=steps[part],isStep=mode==='step',full=mode==='castle';
 function draw(color,width,kind){
  pen.lineWidth=width;pen.strokeStyle=color;pen.beginPath();let drawing=false;
  for(let i=1;i<track.length;i++){
   let a=track[i-1],b=track[i];
   const lit=isStep?i>range.a&&i<=range.b:mode==='route'?cap[(b[2]-OZ)*NX+b[0]-OX]===b[1]+38:full||Math.abs(height-b[1])<=2;
   if(kind!==lit){drawing=false;continue}
   if(!drawing)pen.moveTo(...project(a));
   pen.lineTo(...project(b));drawing=true
  }
  pen.stroke()
 }
 if(!full){
  pen.globalAlpha=isStep?.25:1;pen.setLineDash([5,6]);draw('#211419c4',5,false);draw('#fff6dcc9',2,false);pen.setLineDash([]);pen.globalAlpha=1;
  draw('#461807f0',8,true);draw('#ed8f22',5,true);draw('#ffe89a',2,true)
 }
 const reserved=[],small=mobile(),left=4,right=W-(small?48:64),top=small?50:70,bottom=H-(small?56:98);
 const label=(i,p,text,cls,priority)=>{
  const [x,y]=project(p);
  if(x<0||x>W||y<0||y>H)return;
  pen.font=(small?'11':'13')+'px Onest';
  const w=Math.min(W-68,pen.measureText(text).width+(small?17:24)),h=small?24:29;
  let u=limit(x,left+w/2,right-w/2),v=y-15;
  if(priority)v=limit(v,top+h,bottom);
  let rect=[u-w/2,v-h,u+w/2,v];
  if(v>bottom||v-h<top||Math.abs(x-u)>w/2+14||reserved.some(r=>r[0]<rect[2]+5&&r[2]>rect[0]-5&&r[1]<rect[3]+3&&r[3]>rect[1]-3))return;
  reserved.push(rect);
  pen.beginPath();pen.moveTo(x,y);pen.lineTo(u,v);pen.lineWidth=1.2;pen.strokeStyle='#ffdfab';pen.stroke();
  pin(p,cls==='origin'?'#942234':'#fff0c1',3);
  const el=document.createElement('button');el.className=cls;el.textContent=text;el.style.left=u+'px';el.style.top=v+'px';el.title=rooms[i][0]+' · '+xyz(pOf(i));el.setAttribute('aria-label','Открыть срез · '+rooms[i][0]);
  el.onclick=()=>{if(i===start&&rooms[i][4]===rooms[goal][4])focus(0);else{if(goal!==i)choose(i);roomView()}};$('labels').append(el)
 };
 function pin(p,color,r){
  const [x,y]=project(p);
  pen.beginPath();pen.arc(x,y,r,0,Math.PI*2);pen.fillStyle=color;pen.fill();pen.lineWidth=2;pen.strokeStyle='#311a12';pen.stroke()
 }
 if(!full){
  pin(track[0],'#fff4d6',5);pin(track.at(-1),'#ffb73b',7);
  if(isStep){pin(track[range.a],'#fff5dc',6);pin(track[range.b],'#ffb73b',6)}
 }
 const preferred=full?(small?[1001,94,89,0,96,86]:[89,94,1001,90,91,96,0,86,128,1003,98,85,16,13]):[goal,start,1001,0,94,96,86,74,75,95,89,82];
 if(!tags)return;
 const candidates=full?preferred:[...new Set([...preferred,...Object.keys(rooms).map(Number)])];
 for(let i of candidates){
  const p=pOf(i),isGoal=i===goal,isStart=i===start;
  if(!full&&(!isGoal&&!isStart)&&(Math.abs(p[1]-height)>2||rooms[i][4]!==rooms[goal][4]))continue;
  if(mode==='cut'&&Math.abs(p[1]-height)>2)continue;
  if(!full&&mode==='route'&&!isGoal&&!isStart)continue;
  if(mode==='step'&&!isGoal&&!isStart)continue;
  if(!full&&mode!=='route'&&Math.abs(p[1]-height)>6)continue;
  if(full){
   const cell=(p[2]-OZ)*NX+p[0]-OX;
   p[1]=Math.max(p[1],tops[cell]-36)
  }
  const short=full?{90:'Гриффиндор',91:'Когтевран',1001:'Зал распределения',128:'Башня директора',85:'Оранжереи'}:{};
  label(i,p,short[i]||rooms[i][0],isGoal?'goal':isStart?'origin':'',isGoal||isStart)
 }
}
function zoom(factor,x=W/2,y=H/2){
 const n=limit(pose.s*factor,outdoor()?.046:.18,outdoor()?16:58),u=(x-W/2)*(1/pose.s-1/n),v=(y-H/2)*(1/pose.s-1/n)/Math.sin(angle);
 pose.x+=u*Math.cos(yaw)+v*Math.sin(yaw);pose.z+=v*Math.cos(yaw)-u*Math.sin(yaw);pose.s=n;request()
}
function rotate(dx,dy){
 yaw+=dx*.009;angle=limit(angle+dy*.007,.23,Math.PI/2);setMode(mode);request()
}
function shift(dx,dy){
 const u=dx/pose.s,v=dy/pose.s/Math.sin(angle);
 pose.x-=u*Math.cos(yaw)+v*Math.sin(yaw);pose.z-=v*Math.cos(yaw)-u*Math.sin(yaw);request()
}
let fingers=new Map();
canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);fingers.set(e.pointerId,[e.clientX,e.clientY])};
canvas.onpointermove=e=>{
 const old=fingers.get(e.pointerId);if(!old||!track.length)return;
 const cur=[e.clientX,e.clientY],dx=cur[0]-old[0],dy=cur[1]-old[1];fingers.set(e.pointerId,cur);
 if(fingers.size>1){
  const p=[...fingers.values()].find(v=>v!==cur),box=canvas.getBoundingClientRect();
  const length=q=>Math.hypot(p[0]-q[0],p[1]-q[1]);
  zoom(length(cur)/Math.max(1,length(old)),(cur[0]+p[0])/2-box.left,(cur[1]+p[1])/2-box.top);shift(dx/2,dy/2)
 }else if(pan||e.shiftKey||e.buttons===2)shift(dx,dy);
 else rotate(dx,dy)
};
canvas.onpointerup=canvas.onlostpointercapture=canvas.onpointercancel=e=>fingers.delete(e.pointerId);
canvas.oncontextmenu=e=>e.preventDefault();
canvas.addEventListener('wheel',e=>{e.preventDefault();zoom(Math.exp(-limit(e.deltaY,-170,170)*.0019),e.offsetX,e.offsetY)},{passive:false});
canvas.onkeydown=e=>{
 let action={ArrowUp:()=>rotate(0,15),ArrowDown:()=>rotate(0,-15),ArrowRight:()=>rotate(14,0),ArrowLeft:()=>rotate(-14,0),'+':()=>zoom(1.3),'=':()=>zoom(1.3),'-':()=>zoom(1/1.3)}[e.key];if(action){e.preventDefault();action()}
};
$('from').onclick=()=>picker('from');$('to').onclick=()=>picker('to');
$('passages').onclick=()=>$('stairs84').showModal();
for(const el of document.querySelectorAll('#stairs84 [data-path]'))el.onclick=()=>{
 $('stairs84').close();
 [start,goal]=el.dataset.path.split('/').map(Number);
 refresh();whole()
};
$('swap').onclick=()=>{[start,goal]=[goal,start];refresh();whole()};
$('filter').oninput=optionFilter;
$('filter').onkeydown=e=>{if(e.key==='Enter')$('choices').querySelector('button')?.click()};
$('turn').onclick=()=>{
 rotate(Math.PI/.018,0);
 if(outdoor())fitGround(false);else if(mode==='castle')fitCastle();else if(mode==='route')fit(track,34,13);else if(mode==='step'){const t=steps[part];fit(track.slice(t.a,t.b+1),25,18)}
};
$('pan').onclick=()=>{pan=!pan;$('pan').setAttribute('aria-pressed',pan);inform(pan?'Тяни, чтобы сдвинуть карту':'Тяни, чтобы повернуть замок')};
$('north').onclick=()=>{yaw=0;request()};
$('plus').onclick=()=>zoom(1.36);$('minus').onclick=()=>zoom(1/1.36);
$('tags').onclick=()=>{tags=!tags;setMode(mode);request()};
$('above').onclick=()=>{
 angle=angle>1.56?.76:Math.PI/2;yaw=0;setMode(mode);
 if(outdoor())fitGround(false);else if(mode==='route')fit(track,34,13);else if(mode==='step'){const t=steps[part];fit(track.slice(t.a,t.b+1),25,18)}
 else if(mode==='castle')fit([[7985,132,-2770],[8525,132,-2330]],32,4);else request()
};
$('room').onclick=roomView;$('route').onclick=whole;$('castle').onclick=overview;
$('next').onclick=()=>focus(part+1);$('prev').onclick=()=>focus(Math.max(0,part-1));
$('cut').oninput=e=>slice(+e.target.value);
$('down').onclick=()=>slice(height===253?rooms[goal][2]:height-1);$('up').onclick=()=>slice(height+1);
$('help').onclick=()=>$('about').showModal();
for(const el of document.querySelectorAll('[data-close]'))el.onclick=()=>el.closest('dialog').close();
async function copy(t){try{await navigator.clipboard.writeText(t);inform('Скопировано')}catch{window.prompt('Скопируй текст',t)}}
$('coords').onclick=()=>copy(pOf(goal).join(' '));
$('share').onclick=()=>copy(location.protocol==='file:'?'https://taynarybka.github.io/nagorie-atlas/castle.html'+location.hash:location.href);
init().catch(e=>{console.error(e);$('loading').textContent='Не удалось открыть модель. Обнови браузер и страницу.'});

