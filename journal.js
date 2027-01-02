'use strict';
const modal8=$('#exp'),sheet8=$('#exp section'),world8=expedition.places;
const rivers82=[["Два моста", 7698, -3180, 640, 0, "К западу от школы ручей проходит под подвесными мостами, огибает островок и выходит к лесной заводи."], ["Темза", 8248, 3797, 776, 3, "Справа видны первые городские причалы. Проследи за изгибами русла от западных лугов до набережных."], ["Каменный Брод", 7460, 1255, 640, 11, "На излучине у моста с севера в реку впадает узкий приток."], ["Северный пролив", 9490, -1291, 704, 11, "Узкий проток между лесными берегами соединяет заливы к югу от школы."], ["Карпаты", 9605, 568, 880, 5, "Здесь река выходит из теснины, проходит под дорогой и поворачивает у лесного склона."], ["Лавандовая долина", 7608, 6608, 640, 6, "За виноградником река изгибается вдоль опушки и впадает в залив у южного берега."], ["Северный фьорд", 10736, 6427, 840, 14, "К югу от школы на заснеженном полуострове вода уходит через узкую горловину к морю."]];
const labels8={boats:'Первый курс',tide:'Азкабан',silk:'Гнездо Ткачихи',fires:'Камины',ports:'Острова',rivers:'Реки',track:'Мой путь',animals:'Природа',brew:'Зелья',relief:'Рельеф 3D',pano:'Панорамы'};
let profile8=null,file8=null,timer8=null;
function journalOpen(key='boats',n=key==='silk'?0:10){
 if(key==='brew'){location.assign('./#brew');return}
 if(key==='fires'){modal8.close();network();return}
 if(!modal8.open){hide();modal8.showModal()}
 sheet8.scrollTop=0;
 let html='<button data-dismiss aria-label="Закрыть">×</button><small>НАГОРЬЕ　 /　12</small><h2>Полевой журнал</h2><nav>'+Object.entries(labels8).map(([v,s])=>'<button data-tab="'+v+'" class="'+(v===key?'on':'')+'">'+s+'</button>').join('')+'</nav>';
 if(key==='boats')html+=lakeGuide();
 if(key==='tide')html+=prisonGuide();
 if(key==='silk')html+=silkGuide();
 if(key==='rivers'){
 html+='<div class="eg">'+rivers82.map(([label,x,z,w,k,details],i)=>'<article><img src="relief/'+(12+i)+'.webp?v=pilot6m80" alt="Вид сверху"><h3>'+safe(label)+'</h3><p>'+safe(details)+'</p><button data-river="'+i+'">На карту</button> <button data-terrain="'+(12+i)+'">3D</button></article>').join('')+'</div>';
 }
 if(key==='ports'){
 html+='<p>Выбери «Морской путь» под картой острова. Золотая тропа ведёт к лодкам на материке, голубая линия показывает проход по воде. В гримуаре доступен портключ. Паромы между островами отправляются с южных причалов.</p><div class="eg">'+world8.slice(0,8).map((p,i)=>'<article><img src="relief/'+i+'.webp?v=pilot6m80" alt="Карта острова"><h3>'+safe(p.n)+'</h3><p>'+safe(p.t)+'</p><button data-sea8="'+i+'">Морской путь</button> <button data-point8="'+i+'">На карту</button> <button data-terrain="'+i+'">3D</button> <button data-pan8="'+i+'">Панорама</button></article>').join('')+'</div>';
 }
 if(key==='track'){
 const p=profile8;
 html+='<h3>Медный круг</h3>';
 if(p){
 html+='<p>День '+p.day+' · пройдено '+p.story+' из 38 · '+p.known+' чар · дуэлей выиграно '+p.duels+'</p><div class="progress8"><i style="width:'+100*p.story/38+'%"></i></div>';
 html+='<p>Последняя отметка　'+p.xyz.join('　')+'</p><button id="findMe8">Показать меня</button> <button id="forget8">Убрать данные</button>';
 if(p.story<38){
 let t=p.story,place=t>=32?[8,9,10,11,12,8][t-32]:Math.floor(t/4),desc=t>=32?['Архив великанов','Ледяная галерея','Лагерь экспедиции','Переход по мосту','Память из гнезда','Судьба архива'][t-32]:['Встреча на площади','Светящаяся плита','Запись на рынке','Пристань'][t%4];
 html+='<p>Дальше · '+desc+'</p><button data-point8="'+place+'">'+world8[place].n+'</button>'
 }else html+='<p>Финал · '+['','Открытый архив','Тихая гавань','Распущенная клятва'][p.ending]+'</p>';
 html+='<p>Исследовано '+p.seen.length+' из 15</p><div class="econtrols">'+world8.slice(0,15).map((a,i)=>'<button data-point8="'+i+'">'+(p.seen.includes(i)?'◆ ':'○ ')+a.n+'</button>').join('')+'</div>';
 }
 html+='<p>Нажми K → Помощь и настройки → Экспорт для сайта → Сохранить для атласа. Имя файла появится в чате. Выбери его в папке screenshots внутри папки игры. В одиночной игре это Nagorie8.json. В совместной игре файлы находятся у ведущего. Попроси его передать тебе твой файл Nagorie8-…json с идентификатором игрока. Данные читаются в этой вкладке. Для перехода на другой компьютер перенеси только этот файл.</p><input type="file" id="file8" accept=".json,application/json"><p id="fileMsg8" role="status"></p>';
 }
 if(key==='animals')html+='<p><a class="fateLink" href="animals.html">Все звери и биомы ↗</a>　<a class="fateLink" href="animals.html#hatch">Как вывести дракона ↗</a></p><h3>Спутники</h3><div class="eg">'+expedition.beasts.map(([n,w,f,t],i)=>'<article><a href="animals.html#pet'+i+'"><img style="width:100%;height:144px;object-fit:contain;background:radial-gradient(ellipse,#63333b,transparent 71%)" src="fauna/'+["pet0", "land0", "pet2", "pet3", "pet4", "pet5", "pet6", "pet7", "pet8"][i]+'.webp" alt="'+safe(n)+'"></a><h3>'+safe(n)+'</h3><p>'+safe(w)+' · '+safe(f)+'</p>'+safe(t)+'<p><a class="fateLink" href="animals.html#pet'+i+'">Уход и разведение ↗</a></p></article>').join('')+'</div><h3>Травология</h3>'+expedition.herbs.map(([n,t])=>'<details><summary>'+safe(n)+'</summary><p>'+safe(t)+'</p></details>').join('');
 if(key==='relief'){
 let a=world8.slice(0,8).map(p=>p.n).concat(['Горы великанов','Школа и озеро','Весь мир','Азкабан'],rivers82.map(v=>v[0]),["Путь первокурсников","Северная Америка","Азия","Африка","Скала Штормового огня"]);
 html+='<div class="econtrols"><select id="sel8" aria-label="Регион">'+a.map((k,j)=>'<option value="'+j+'" '+(n===j?'selected':'')+'>'+k+'</option>').join('')+'</select><button id="minus8">−</button><button id="plus8">+</button><button id="reset8">Сбросить</button></div><canvas id="elevation"></canvas><p id="terrainMsg">Мир pilot.6. Потяни карту для поворота и наклона. Колесо меняет масштаб. Высота усилена, чтобы показать рельеф. Подземные этажи скрыты.</p>';
 }
 if(key==='pano'){
 let a=world8.slice(0,8).map(p=>p.n).concat(['Горы великанов','Школа и озеро','Подгорный город','Азкабан','Причал Хогсмида','Аметистовая пещера','Чёрное озеро','Ворота грота','Подземная гавань']);
 html+='<div class="econtrols"><select id="panSel8" aria-label="Вид">'+a.map((k,j)=>'<option value="'+j+'" '+(n===j?'selected':'')+'>'+safe(k)+'</option>').join('')+'</select><button id="pleft8" aria-label="Влево">←</button><button id="pright8" aria-label="Вправо">→</button></div><div id="pan8" role="img" aria-label="'+safe(a[n])+'" style="border-radius:12px;width:100%;height:clamp(240px,47vh,490px);background:#21181a url(relief/p'+n+'.webp?v=120) 50% center / auto 100% repeat-x;touch-action:none;cursor:grab"></div><p>Потяни в сторону для обзора на 360°. Панорамы построены по блокам сохранения. Цвета и освещение условные.</p>';
 }
 sheet8.innerHTML=html;
 if(key==='silk')silkPoint(n);
 else if(location.hash.startsWith('#silk'))history.replaceState(null,'',location.pathname+location.search);
 if(key==='pano'){
 const pan=$('#pan8');let offset=0,base=0;
 function drag8(x){offset=x;pan.style.backgroundPosition='calc(50% + '+x+'px) center'}
 $('#panSel8').onchange=e=>journalOpen('pano',+e.target.value);
 $('#pleft8').onclick=()=>drag8(offset+pan.clientWidth/3);
 $('#pright8').onclick=()=>drag8(offset-pan.clientWidth/3);
 pan.onpointerdown=e=>{pan.setPointerCapture(e.pointerId);base=offset-e.clientX};
 pan.onpointermove=e=>{if(pan.hasPointerCapture(e.pointerId))drag8(base+e.clientX)};
 }
 if(key==='relief') {$('#sel8').onchange=e=>journalOpen('relief',+e.target.value);mesh8(n)}
 if(key==='track'){
  async function import8(f,auto=false){try{
   if(!f)return;if(f.size>100000)throw Error();let p=JSON.parse(await f.text());
   if(p.v!==8||!Array.isArray(p.xyz)||p.xyz.length!==3||!p.xyz.every(Number.isSafeInteger)||!Array.isArray(p.seen)||p.seen.length>15||!p.seen.every(i=>Number.isInteger(i)&&i>=0&&i<15)||![p.day,p.story,p.known,p.duels,p.ending].every(Number.isSafeInteger)||p.story<0||p.story>38||p.ending<0||p.ending>3)throw Error();
   profile8=p;window.userMark=p.xyz;render();if(!auto)journalOpen('track');
  }catch{if($('#fileMsg8'))$('#fileMsg8').textContent='Выбери JSON из раздела «Экспорт для сайта».'}};

  $('#file8').onchange=e=>{clearInterval(timer8);file8=null;import8(e.target.files[0])};
  if(window.showOpenFilePicker){
   const b=document.createElement('button');b.innerText=file8?'Обновлять вручную':'Следить за локальным файлом';$('#fileMsg8').after(b);
   b.onclick=async()=>{if(file8){clearInterval(timer8);file8=null;journalOpen('track');return}
   try{
    const [handle]=await window.showOpenFilePicker({multiple:false,types:[{description:'Данные персонажа',accept:{'application/json':['.json']}}]});
    if(!/^Nagorie8(?:-[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12})?\.json$/i.test(handle.name))throw Error();
    file8=handle;
    await import8(await handle.getFile());
    timer8=setInterval(async()=>{if(!file8)return;try{await import8(await file8.getFile(),true)}catch{clearInterval(timer8);file8=null;notice('Обновление остановлено. Выбери файл заново.')}},5000);
   }catch(e){if(e.name!=='AbortError')notice('Выбери свой файл Nagorie8 вручную.')}}
   $('#fileMsg8').textContent=file8?'Отметка на карте обновляется каждые пять секунд. Для нового отчёта открой эту вкладку заново.':'Для обновления метки включи в разделе «Экспорт для сайта» пункт «Обновлять файл каждые 5 секунд» и разреши чтение выбранного файла. Если ведущий передал тебе копию файла, для обновления получи свежую копию. Данные не отправляются на сервер.';
  }
  if(profile8){$('#findMe8').onclick=()=>{modal8.close();if(mobile())togglebar(false);closeCard();cx=profile8.xyz[0];cz=profile8.xyz[2];zoom=1.3;limit();render()};$('#forget8').onclick=()=>{clearInterval(timer8);file8=null;profile8=null;window.userMark=null;render();journalOpen('track')}}
 }
}
sheet8.onclick=e=>{
 const el=e.target.closest('button');if(!el)return;let a=el.dataset;
 if('lake'in a){modal8.close();sail(+a.lake);return}
 if('tide'in a){modal8.close();fit(13);select(prisonGate,true);return}
 if('stop'in a){silkPoint(+a.stop);return}
 if('rift'in a){modal8.close();revealRift();return}
 if('forest'in a){modal8.close();network(forestFire.no);return}
 if('dismiss'in a)modal8.close();if(a.tab)journalOpen(a.tab);if('pan8' in a)journalOpen('pano',+a.pan8);if('terrain'in a)journalOpen('relief',+a.terrain);
 if('river'in a){let [label,x,z,w,k]=rivers82[+a.river];modal8.close();fit(k);if(mobile())togglebar(false);cx=x;cz=z;zoom=Math.min(W/w,H/w)*1.12;limit();render()}
 if('sea8'in a){modal8.close();openSea(+a.sea8);return}
 if('point8'in a){modal8.close();select(world8[+a.point8],true)}
};
$('#openBook').onclick=$('#journal').onclick=()=>journalOpen();
$('#relief').onclick=()=>journalOpen('relief',region>=25?region-5:region===13?11:region>=16&&region<24?region-16:region===12?8:region===0?9:10);
function chooseRoute(start,end){
 if(start.metro!=null&&end.metro!=null&&start.id!==end.id){showMetro(start);return}
 const ar=areaAt(start),br=areaAt(end),leftPort=islandNumber(start),rightPort=islandNumber(end);
 const a=leftPort!=null&&leftPort<8?leftPort:-1,b=rightPort!=null&&rightPort<8?rightPort:-1;
 const prison=ar===13||br===13;
 const flight=Math.ceil(Math.hypot(end.x-start.x,end.z-start.z));
 const opts=['Полёт · '+schoolWalk.blocks(flight)];if(prison)opts.unshift(ar===br?"По острову":"Камин № 28");else if(a<0&&b<0)opts.unshift('По дорогам пешком','По дорогам верхом');
 if(a>=0&&b>=0&&a!==b)opts.unshift('Паром · 2 кроны');
 if(a>=0&&a===b)opts.unshift('Островная тропа');

 if(onBeacon(start)||onBeacon(end)){
  opts.splice(0,opts.length-1);
  if(onBeacon(start)&&onBeacon(end))opts.unshift('Пройти по скале');
  else if(leftPort==null||rightPort==null)opts.unshift('Морской путь · Белая коса');
 }else if((leftPort==null)!==(rightPort==null))opts.unshift(leftPort!=null?'Морской путь на материк':'Морской путь с материка');
 const byMead=p=>p.n==='Хогсмид'||p.voyage===1||p.k==='fire'&&p.no===9;
 const bySchool=p=>p.n==='Хогвартс'||p.n==='Подземная гавань'||p.voyage===6||p.k==='fire'&&p.no===12;
 if(byMead(start)&&bySchool(end)||byMead(end)&&bySchool(start))opts.unshift('На лодке · 1 520 блоков');
 const exact=schoolWalk.find(start,end);
 const indoor=exact&&[start,end].every(p=>areaAt(p)===0&&p.x<8600);
 const rail=[10,11,12,166,167,168,169,170,172,398,399,400,401,808].map(id=>byId.get(id));
 const station=p=>[20,284,808].includes(p.id)?byId.get(808):rail.reduce((best,v)=>Math.hypot(v.x-p.x,v.z-p.z)<Math.hypot(best.x-p.x,best.z-p.z)?v:best);
 if(exact){
  if(exact.length===1){depart=null;select(end,true);notice('Обе отметки находятся в одном месте.');return}
  if(indoor||ar===13&&br===13)opts.length=0;
  else if(ar===br||[start.id,end.id].includes(808)){
   const i=opts.indexOf('По дорогам пешком');if(i!==-1)opts.splice(i,1)
  }
  opts.unshift('Пешком · '+schoolWalk.blocks(exact.length-1))
 }
 if(!indoor&&!prison&&leftPort==null&&rightPort==null&&station(start)!==station(end))opts.push('Ближайшие станции');
 if((leftPort!=null||rightPort!=null)&&!(a>=0&&b>=0&&a!==b)){
  for(let i=opts.length-1;i>=0;i--)if(opts[i].startsWith('По дорогам')||exact&&['Островная тропа','Пройти по скале'].includes(opts[i]))opts.splice(i,1)
  if(leftPort!=null&&rightPort!=null&&leftPort!==rightPort)opts.unshift('Морские пути с пересадкой')
 }
 if((ar>=25&&ar<=27)||(br>=25&&br<=27)){
  for(let n=opts.length-1;n>=0;n--)if(opts[n].startsWith('По дорогам')||opts[n].startsWith('Ближайшие станции')||opts[n].startsWith('Морской путь'))opts.splice(n,1)
 }
 const special=(id,other)=>[start.id,end.id].includes(id)&&[start.id,end.id].includes(other);
 if(special(711,737))opts.splice(0,opts.length,'Альпийская канатка');
 if(special(191,192)||special(191,72))opts.splice(0,opts.length,'Телефонная будка');
 if(special(14,256)||special(38,256))opts.splice(1);
 const afloat=[start,end].find(p=>p.voyage>=2&&p.voyage<=5);
 if(end.id===826)opts.splice(0,opts.length,'Врата Махоутокоро');
 else if(start.id===826)opts.splice(0,opts.length,'Выйти через врата');
 else if(afloat)opts.splice(0,opts.length,'Путь первокурсников · этап '+afloat.voyage);
 else if([812,813,815,816,817,818,819,820,821,822,823,824,825].includes(end.id))opts.unshift('Программа обмена');
 sheet8.innerHTML='<button data-dismiss aria-label="Закрыть">×</button><small>СПОСОБ ПЕРЕДВИЖЕНИЯ</small><h2>'+safe(start.n)+' → '+safe(end.n)+'</h2><div class="econtrols">'+opts.map((t,i)=>'<button data-mode="'+i+'">'+t+'</button>').join('')+'</div>';
 modal8.showModal();
 sheet8.querySelectorAll('[data-mode]').forEach((el,i)=>el.onclick=()=>{
  modal8.close();let k=opts[i],pair=p=>[p.x,p.z],path=[pair(start),pair(end)],text='Воздушный курс по прямой. Набери высоту перед горами.';
  if(k.startsWith('Путь первокурсников')){depart=null;sail(afloat.voyage);return}
  if(k==='Врата Махоутокоро'){text='Собери девять лун. У знаков Махоутокоро (X 2858, Y 74, Z 8830) с 17 000 до 19 000 тиков открой K → Альтернативная судьба → Печать девяти лун → Открыть врата. После финала «Два мира связаны» вход открыт круглые сутки.';path=[[2858,8830],[2858,8830]]}
  if(k==='Выйти через врата'){text='Чтобы вернуться в Махоутокоро, выбери K → Альтернативная судьба → Покинуть Изнанку.'+(end.id===815?'':' Дальше проложи маршрут от Махоутокоро.');path=[[2858,8830],[2858,8830]]}
  if(k==='Программа обмена'){
    text='Спешься и открой K → Альтернативная судьба → Программа обмена → '+end.n+' → В путь. После переноса пройди три блока на север. В режиме исследования сначала открой место лично или прими закон «Вольные гавани».';
    path=[[end.x,end.z+3],[end.x,end.z]];
  }
  if(k==='Пройти по скале'){path=[pair(start),[start.x,3422],[end.x,3422],pair(end)];text='Маяк и хижину соединяет тропа над южной лестницей.'}
  if(k.startsWith('Морской путь')){openSea(onBeacon(start)||onBeacon(end)?10:leftPort??rightPort,false,onBeacon(start)||!onBeacon(end)&&leftPort!=null);return}
  if(k.startsWith('Морские пути')){openSea(leftPort,false,true,rightPort);return}
  if(k==='Телефонная будка'){const down=start.id===191;
    const floor=down?69:41,stop=down?3716:3697;
    path.splice(1,0,[8804,stop]);text='Встань на медный блок X 8804, Y '+floor+', Z '+stop+'. '+(down?'Вход с севера. Перенос в атриум на Y 41.':'Из атриума иди на север. Выход на улицу на Y 69.')}
  if(k==='Альпийская канатка')text='Встань рядом с подвесом. В гримуаре выбери канатную дорогу и дождись остановки кабины. В пути около 17 секунд.'
  if(k.startsWith('На лодке')){depart=null;sail(byMead(start)?0:6);return}
  if(k==='Камин № 28'){text=br===13?'В каминной сети J выбери Азкабан. Пунктир показывает только направление.':'Из главного корпуса через очаг № 28 отправляйся к ближайшему камину у цели. Пунктир показывает только направление.'}
  if(k==='По острову')text='От причала поднимайся на север через двор и центральный корпус. Солёный форт за каменным мостом. Показано направление.';
  if(k.startsWith('Пешком ·')){schoolWalk.show(start,end,exact);return}
  if(k.startsWith('По дорогам')){planWalk(start,end);if(current?.trip&&k.endsWith('верхом')){current.t+=' Маршрут по той же сети дорог. В седле используй походный шаг.';showCard(current)}return}
  if(k.startsWith('Паром')){
   const u=byId.get(714+3*a),v=byId.get(714+3*b),to=schoolWalk.find(start,u),from=schoolWalk.find(v,end),xz=([x,y,z])=>[x,z];
   path=[...(to?to.map(xz):[pair(start),pair(u)]),...(from?from.map(xz):[pair(v),pair(end)])];
   text='На причале X '+u.x+', Z '+u.z+' открой морские билеты. Выбери «'+world8[b].n+'» и оставайся у воды 8 секунд. Переезд между причалами показан схематично.'}
  if(k.startsWith('Остров')){path.splice(1,0,[world8[a].x,start.z],[world8[a].x,end.z]);text='Ориентир — главная аллея. Каналы переходи по мостам на поперечных улицах. Линия схематичная.'}
  if(k.startsWith('Ближайшие')){let u=station(start),v=station(end);path.splice(1,0,pair(u),pair(v));text='Ориентиры для пересадок · '+u.n+' и '+v.n+'. Проверь ветку на месте. Линия не показывает ход рельсов.'}
  const portal=k==='Врата Махоутокоро'||k==='Выйти через врата',transfer=portal||k==='Программа обмена';
  depart=null;select({n:portal?(start.id===826?'Изнанка озера → Махоутокоро':'Махоутокоро → Изнанка озера'):start.n+' → '+end.n,portal,x:transfer?path[0][0]:start.x,z:transfer?path[0][1]:start.z,k:'road',p:0,i:'road',trip:true,mode:k.split(' · ')[0],path,id:-2,t:text},true);
 })
}

async function mesh8(n){
 const c=$('#elevation'),msg=$('#terrainMsg');
 try{
 const res=await fetch('relief/'+n+'.bin?v=pilot6m80');if(!res.ok)throw Error();const raw=await res.arrayBuffer();if(!c.isConnected)return;
 const [w,h,step]=new Uint16Array(raw,0,3),length=w*h,alt=new Uint16Array(raw,6,length),rgb=new Uint8Array(raw,6+length*2),points=new Float32Array(length*6),faces=new Uint32Array((w-1)*(h-1)*6);
 let k=0;
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){
  const p=j*w+i;points.set([i-w/2,(alt[p]-62)/step*(n===10?6:n===8?1.55:1.13),j-h/2,rgb[3*p]/255,rgb[3*p+1]/255,rgb[3*p+2]/255],p*6);
  if(i<w-1&&j<h-1){faces.set([p,p+w,p+1,p+1,p+w,p+w+1],k);k+=6}
 }
 const gl=c.getContext('webgl2',{antialias:true,alpha:false});if(!gl)throw Error();
 const program=gl.createProgram();
 function shader(type,source){let s=gl.createShader(type);gl.shaderSource(s,source);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));gl.attachShader(program,s)}
 shader(gl.VERTEX_SHADER,'#version 300 es\nlayout(location=0) in vec3 point;layout(location=1) in vec3 rgb;uniform vec4 camera;out vec3 col;void main(){float a=camera.x,b=camera.y;float x=point.x*cos(a)-point.z*sin(a), z=point.x*sin(a)+point.z*cos(a);gl_Position=vec4(x*camera.z,(point.y*cos(b)-z*sin(b))*camera.w,-(z*cos(b)+point.y*sin(b))/760.,1.);col=rgb;}');
 shader(gl.FRAGMENT_SHADER,'#version 300 es\nprecision highp float;in vec3 col;out vec4 color;void main(){color=vec4(col,1.);}');
 gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error();gl.useProgram(program);
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,points,gl.STATIC_DRAW);for(let i=0;i<2;i++){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,3,gl.FLOAT,false,24,i*12)}
 gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,faces,gl.STATIC_DRAW);
 const camera=gl.getUniformLocation(program,'camera');gl.enable(gl.DEPTH_TEST);gl.clearColor(.088,.064,.071,1);
 let yaw,pitch,scale,ptr;
 function draw(){
  let d=Math.min(2,window.devicePixelRatio||1);c.width=Math.round(c.clientWidth*d);c.height=Math.round(c.clientHeight*d);gl.viewport(0,0,c.width,c.height);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  const factor=scale*1.9*Math.min(c.width/(w*Math.abs(Math.cos(yaw))+h*Math.abs(Math.sin(yaw))),c.height/(h*.8));
  gl.uniform4f(camera,yaw,pitch,factor/c.width,factor/c.height);gl.drawElements(gl.TRIANGLES,faces.length,gl.UNSIGNED_INT,0)
 }
 function reset(){yaw=n===10?0:-.34;pitch=n===10?.88:.65;scale=n===10?1:1.05;draw()}
 function resize(k){scale=Math.max(.4,Math.min(5,k*scale));draw()}
 c.onpointerdown=e=>{c.setPointerCapture(e.pointerId);ptr=[e.clientX,e.clientY]};
 c.onpointermove=e=>{if(!ptr)return;yaw+=(e.clientX-ptr[0])*.009;pitch=clamp(pitch+(e.clientY-ptr[1])*.007,.13,1.55);ptr=[e.clientX,e.clientY];draw()};
 c.onlostpointercapture=()=>ptr=null;c.onwheel=e=>{e.preventDefault();resize(e.deltaY<0?1.1:1/1.1)};
 $('#plus8').onclick=()=>resize(1.3);$('#minus8').onclick=()=>resize(1/1.3);$('#reset8').onclick=reset;reset();
 }catch{if(c.isConnected){c.outerHTML='<img style="max-width:100%;max-height:52vh;display:block;margin:auto" alt="Вид сверху" src="relief/'+n+'.webp?v=pilot6m80">';msg.textContent='Рельеф показан сверху. Для вращения нужен WebGL 2.'}}
}

const silkStops=[
 ['Паучий разлом',7503,90,-3333,'Нажми K и выбери «Гнездо Ткачихи». В режиме приключения сначала дойди до разлома. От входа спускайся на восток по каменным ступеням. Возьми щит, молоко и еду.'],
 ['Лагерь экспедиции',7546,71,-3333,'У палаток открой «Гнездо Ткачихи» клавишей K и прочти дневник Руны. Из лагеря можно начать с любой галереи. Запомни это место, сюда нужно вернуться за наградой.'],
 ['Лунный шёлк',7588,58,-3358,'В северной галерее пройди за клетку с пауками. Подойди к кристаллу и возьми пробу через K. По восточному ходу можно пройти прямо во вторую галерею.'],
 ['Ядовитая нить',7588,58,-3308,'В южной галерее обойди клетку с пещерными пауками. Возьми пробу у кристалла через K. Молоко снимает отравление. Когда обе пробы у тебя, иди к восточному спуску.'],
 ['Печать у входа',7645,40,-3331,'От развилки на X 7612, Y 58, Z −3333 спустись на восток. Рядом с печатью открой гримуар и выбери «Пробудить Ткачиху». После гибели обе пробы сохраняются.'],
 ['Материнский зал',7660,40,-3333,'Фиолетовые искры предупреждают о ловушке. Отбеги от кольца на четыре блока и следи за подкреплением. После победы забери добычу за гнездом и через K вернись к журналу в лагере.']
];
const forestFire=hearths.reduce((a,b)=>Math.hypot(a.x-rift.x,a.z-rift.z)<Math.hypot(b.x-rift.x,b.z-rift.z)?a:b);
function silkGuide(){
 return `<div class="silkHeader"><h3>Гнездо Ткачихи</h3><span>Запретный лес · 3 уровня</span></div>
 <div class="silkMap"><img src="relief/silk83.png" alt="От входа на западе спуск ведёт в лагерь. Северная и южная галереи соединяются перед спуском к печати на востоке.">
 ${silkStops.map(([name,x,y,z],i)=>`<button data-stop="${i}" style="left:${(158+10*(x-7503-(i===1?1:0)))/21.6}%;top:${(632+10*(z+3333)-210)/8.26}%" aria-label="${i+1}. ${name}" title="${name}">${i+1}</button>`).join('')}</div>
 <div class="silkStops">${silkStops.map(([name],i)=>`<button data-stop="${i}"><strong>${i+1}</strong>${name}</button>`).join('')}</div>
 <div id="silkDetail" aria-live="polite"></div>
 <div class="econtrols silkLinks"><button data-rift>Вход на карте</button><button data-forest>Камин № ${forestFire.no} · ${forestFire.n}</button><a href="relief/silk83.png" download="Гнездо Ткачихи.png">Скачать план</a></div>
 <details><summary>Награда за экспедицию</summary><p>После победы у журнала в лагере ты получишь 40 крон, два золотых яблока и сапоги «Шаг Ткачихи». Надень их под землёй для ночного зрения. Награду можно получить один раз.</p></details>`
}
function silkPoint(i){
 if(location.hash.startsWith('#silk'))history.replaceState(null,'','#silk'+(i?'/'+(i+1):''));
 const [name,x,y,z,tip]=silkStops[i];
 sheet8.querySelectorAll('[data-stop]').forEach(el=>el.setAttribute('aria-pressed',+el.dataset.stop===i));
 $('#silkDetail').innerHTML=`<div><b>${name}</b><button title="Скопировать координаты" id="silkXYZ">X ${x}　Y ${y}　Z ${z} ${svg('copy')}</button></div><p>${tip}</p>`;
 $('#silkXYZ').onclick=async e=>{const b=e.currentTarget;try{await navigator.clipboard.writeText([x,y,z].join(' '));const v=b.innerHTML;b.textContent='Скопировано';setTimeout(()=>{b.innerHTML=v},1500)}catch{prompt('Координаты', [x,y,z].join(' '))}};
}
function revealRift(){
 fit(2);select(rift,true);zoom=Math.min(1.7,W/330,H/360);cx=rift.x;cz=rift.z+(W<735?H*.18/zoom:0);render();
}
function guideLink(){
 const m=location.hash.match(/^#silk(?:\/([1-6]))?$/);if(!m)return;
 revealRift();journalOpen('silk',+(m[1]||1)-1);
}

modal8.addEventListener('close',()=>{if(location.hash.startsWith('#silk'))history.replaceState(null,'',location.pathname+location.search)});
guideLink();
const journalRequested=new URLSearchParams(location.search).get('journal');
if(journalRequested&&Object.hasOwn(labels8,journalRequested)){journalOpen(journalRequested,journalRequested==="pano"&&location.hash==="#amethyst"?13:undefined);history.replaceState(null,'',location.pathname+location.hash)}
