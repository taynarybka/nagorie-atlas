'use strict';
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)],stage=$('#stage'),bar=$('#bar'),dialog=$('#finder');
const esc=s=>String(s??'').replace(/[<>"'&]/g,a=>({'<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;','&':'&amp;'}[a])), norm=s=>s.toLowerCase().replaceAll('ё','е').trim();
const icons={
economy:'M6 15a14 6 0 1 0 28 0a14 6 0 1 0-28 0M6 15v16c0 3 6 6 13 6M6 23c0 3 6 6 13 6m15-14v6m-2 0a11 11 0 1 0 .1 0m0 5 4 6-4 6-4-6Z',
commands:'M15 5h24a5 5 0 0 1 5 5v4H34m0-4a5 5 0 0 1 5-5m-5 5v26a6 6 0 0 1-6 6H9a5 5 0 0 1-5-5v-4h18v3a6 6 0 0 0 6 6M10 33V10a5 5 0 0 1 5-5m2 10h10m-10 6h10m-10 6h6',
map:'M5 10 18 5 30 10 43 5V38L30 43 18 38 5 43Z M18 5V38 M30 10V43',
brew:'M17 5h14m-11 0v12L8 36q-3 7 6 7h20q9 0 6-7L28 17V5M15 25q7-3 11 0t8 0M19 11h10M18 33h.2M26 37h.2M37 9v8m-4-4h8',
path:'M6 39l7-21L5 9l14 3 12-7 12 4v30l-12-5-14 8-11-3Zm13-27-2 30m14-37v29M8 25q6 0 13 4c8 5 12-7 17-11m-4-3 7 6m-7 0 7-6',
story:'M11 8h26q5 0 5 6v3h-7m0-4v23q0 5-6 5H9q-5 0-5-7h20q0 7 6 7M10 34V14q0-6 6-6m0 9h12m-12 6h9m-9 5h13',
life:'M5 42h38M9 42V24l-3-3v-6h4v3h4v-3h4v6l-3 3v18m18 0V24l-3-3v-6h4v3h4v-3h4v6l-3 3v18M18 18v-6l6-9 6 9v6m-15 9h18M21 42v-6q3-6 6 0v6m-3-23v3',
new:'M24 43 12 27l4-16 8-8 9 10 3 15-12 15Zm0 0-4-20 4-20 5 21-5 19M12 27l8-4 9 1 7 4M17 36 7 32 3 19l10 5m19 11 10-7 3-11-10 5',
check:'M26 9H8v33h29V26M15 18l3 3 6-7m-9 16 3 3 5-6m1 6 5-10L40 6q7-4 4 5L31 28l-7 5Zm5-10 4 3',
search:'M33 20a14 14 0 1 1-28 0 14 14 0 0 1 28 0ZM29 30l13 13',
world:'M44 24a20 20 0 1 1-40 0 20 20 0 0 1 40 0ZM4 24h40M24 4c-15 10-15 30 0 40 15-10 15-30 0-40ZM8 12q16 8 32 0M8 36q16-8 32 0',
book:'M24 12Q15 6 4 8v29q12-2 20 4 8-6 20-4V8q-12-2-20 4v29M10 15l8 2m-8 5 8 2m12-7 8-2m-8 9 8-2',
fire:'M23 4c0 12-16 14-16 25a17 17 0 0 0 34 0c0-6-4-12-8-15v10C26 19 30 11 23 4ZM24 44q-12-4 0-17 12 13 0 17Z',
star:'M24 2 28 19 45 24 28 29 24 46 20 29 3 24 20 19Z',
timer:'M40 27a16 16 0 1 1-32 0 16 16 0 1 1 32 0ZM24 11V4m-6 0h12m-6 14v10l6 3M35 14l4-4',
pin:'M24 44S9 27 9 19a15 15 0 0 1 30 0c0 8-15 25-15 25ZM30 19a6 6 0 1 1-12 0 6 6 0 1 1 12 0Z',
copy:'M15 14h25v28H15zM8 32H5V5h25v4',
heart:'M24 40 6 22C-3 7 15 0 24 14 33 0 51 7 42 22Z',
drop:'M24 5C20 13 10 22 10 29a14 14 0 0 0 28 0c0-7-10-16-14-24Zm-7 23q0 6 6 7',
mark:'M9 24l10 11L40 12'
};
function icon(k){return '<svg aria-hidden="true" viewBox="0 0 48 48" class="i i-'+k+'" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="'+(icons[k]||icons.world)+'"/></svg>'}
const hash=id=>{let e=byId.get(id);return e?'#'+e.group+'/'+id:'#home'};

const pairs=autoMix.flatMap((a,i)=>autoMix.slice(i+1).map(b=>({id:a.id+'-'+b.id,label:a.label+' + '+b.label,effect:a.effect+', '+b.effect,ing:[...a.ing,...b.ing,'осколок аметиста'],heat:Math.max(a.heat,b.heat),time:Math.floor(Math.min(a.time,b.time)*.75),color:a.color,second:b.color})));
const recipes=[...manual,...autoMix,...pairs].map(r=>({...r,group:'brew',region:r.pot?r.pot+' котёл':r.second?'Двойная формула':'Автокотёл'})),all=[...entries,...recipes],byId=new Map(all.map(e=>[e.id,e]));
const key='nagorie-guide-v12',states=['Не проверено','Проверено','Есть проблема'];
let saved={},storageOK=true;try{saved=JSON.parse(localStorage.getItem(key)||'{}')||{}}catch{storageOK=false}
const info=id=>saved[id]||{},status=id=>info(id).status||0,ok=()=>all.filter(e=>status(e.id)===1).length,issues=()=>all.filter(e=>status(e.id)===2).length;
let hideToast;
function say(t){$('#toast').textContent=t;$('#toast').classList.add('up');clearTimeout(hideToast);hideToast=setTimeout(()=>$('#toast').classList.remove('up'),2600)}
function store(id,obj){if(id)saved[id]={...info(id),...obj};try{localStorage.setItem(key,JSON.stringify(saved));storageOK=true}catch{storageOK=false;say('Сохранение недоступно. Скачай отметки из «Моей проверки».')}}
function bottle(c,d='',small=false){
 let h=d||c;return `<svg viewBox="0 0 94 102" class="bottle" aria-hidden="true"><path fill="#84512b" stroke="#f3c379" stroke-width="2" d="M37 3h20l-2 15H39Z"/><path fill="#578192" fill-opacity=".29" stroke="#fadca3" stroke-width="2" d="M36 17h22v18C98 51 87 97 47 97S-4 51 36 35Z"/><path fill="${c}" d="M17 59Q31 49 47 57T77 57C91 100 5 106 17 59Z"/><path fill="${h}" d="M17 59Q32 51 47 57T77 57Q59 68 42 61T17 59"/><path fill="#071126" opacity=".27" d="M18 74Q57 99 76 60C78 100 25 99 18 74"/><path d="M21 62Q20 78 36 84M30 46l6-4" fill="none" stroke="white" opacity=".77" stroke-width="3" stroke-linecap="round"/><g fill="#fff4cc"><circle cx="40" cy="68" r="2"/><circle cx="58" cy="62" r="3"/><circle cx="51" cy="46" r="1.8"/></g><path fill="#bc8240" stroke="#fbd999" stroke-width="1.5" d="M32 14h30v6H32zm3 13h24v4H35zM47 25l5 4-5 5-5-5Z"/></svg>`
}
const emblem=k=>'<span class="emblem"><i>'+icon(k)+'</i></span>';
const searchBtn=()=>'<button class="searchbtn" data-act="search" aria-label="Найти в справочнике">'+icon('search')+'<span>Поиск</span><kbd>/</kbd></button>';
const menu=[
['Учебный календарь','Сроки и задания семи курсов','calendar.html'],
['Личные истории','Знакомства, свидания и подарки','love.html'],
['Задания','С чего начать и к кому идти','#story'],
['Жизнь в мире','Учёба, заклинания и быт','#life'],
['Зельеварение','Рецепты и ингредиенты','#brew'],
['Путешествия','Поезда, лодки и камины','#path'],
['Звери и биомы','Где искать и как приручать','animals.html'],
['Деньги и торговля','Товары и цены','#economy'],
['Спорт','Площадки и правила игр','sports.html']];
const around=[['Хогвартс в 3D','Комнаты, этажи и маршруты','castle.html'],['Замок на карте','','atlas.html#0/8250/-2500/1.3/0'],['Камины','','atlas.html#fire'],['Зал распределения','','atlas.html#slice/hall'],['Материки','','fate.html'],['Башня фамильяров','','animals.html#tower']];
const extra=[['Команды','','#commands'],['Как работает мана','Расход и восстановление','#new/mana'],['Личная хроника','','fate.html#diary'],['Живой мир','Что изменилось','#new/paths'],['Мои отметки','','#check']];
const atlas=['Атлас мира','Открыть карту','atlas.html'];
const sections=[["Как установить Нагорье","Установка и подключение","#new/setup"],atlas,["История мира · Ежедневный пророк","От битвы за Хогвартс до первого сентября 2027 года","#world"],...menu,...around,...extra];

function openContents(){
 dialog.classList.add('toc');
 dialog.querySelector('h2').textContent='Содержание';
 const matches=dialog.querySelector('#matches');
 matches.replaceChildren(...sections.map(([title,sub,url])=>{
   const a=document.createElement('a');a.className='chapterLink';a.href=url;a.textContent=title;return a
 }));
 dialog.showModal();matches.scrollTop=0
}
function openTrailer(){
 const player=stage.firstElementChild.shadowRoot.querySelector('.cinema');
 const video=player.querySelector('video');
 const close=()=>player.close();
 player.querySelector('button').onclick=close;
 player.onclick=e=>{if(e.target===player)close()};
 player.onclose=()=>{
  video.pause();
  video.removeAttribute('src');
  video.load();
  document.documentElement.style.overflow=overflow;
  window.removeEventListener('pagehide',close);
  window.removeEventListener('hashchange',close);
 };
 const overflow=document.documentElement.style.overflow;
 player.showModal();
 document.documentElement.style.overflow='hidden';
 window.addEventListener('pagehide',close);
 window.addEventListener('hashchange',close);
 video.src=video.dataset.src;
 video.play().catch(()=>{if(player.open)video.focus()});
}
function newspaper(shadow){
 const toggle=shadow.querySelector('.press-toggle');
 const photos=[...shadow.querySelectorAll('video[data-film]')];
 if(!toggle||!photos.length)return ()=>{};
 const motion=matchMedia('(prefers-reduced-motion: reduce)');
 const light=!!navigator.connection?.saveData;
 let paused=motion.matches||light;
 const visible=new Set();
 const update=()=>{
  const playing=!paused&&!document.hidden&&!shadow.querySelector('.cinema').open;
  for(const video of photos){
   if(!playing||!visible.has(video)){video.pause();continue}
   if(!video.hasAttribute('src'))video.src='media/prophet/'+video.dataset.film+'.mp4';
   video.muted=true;
   video.play().catch(e=>{if(e.name==='NotAllowedError'&&!paused){paused=true;update()}});
  }
  toggle.querySelector('span').textContent=paused?'Оживить фото':'Остановить фото';
  toggle.querySelector('path').setAttribute('d',paused?'M3 1L15 8L3 15Z':'M3 2h3v12H3zm7 0h3v12h-3z');
 };
 const watcher=new IntersectionObserver(entries=>{
  for(const e of entries)if(e.isIntersecting)visible.add(e.target);else visible.delete(e.target);
  update();
 });
 for(const v of photos)watcher.observe(v);
 const cinema=new MutationObserver(update);
 cinema.observe(shadow.querySelector('.cinema'),{attributes:true,attributeFilter:['open']});
 const preference=()=>{paused=motion.matches||light;update()};
 motion.addEventListener('change',preference);
 document.addEventListener('visibilitychange',update);
 toggle.onclick=()=>{paused=!paused;update()};
 toggle.hidden=false;
 update();
 return ()=>{
  watcher.disconnect();cinema.disconnect();
  document.removeEventListener('visibilitychange',update);
  motion.removeEventListener('change',preference);
  visible.clear();update();
 };
}
let stopPaper;
// Keep the initial HTML readable before JS, and reuse it in the interactive edition.
{
 const frontPage=document.getElementById('frontPage');
 const coverTemplate=document.getElementById('cover').content;
 if(frontPage){
  coverTemplate.querySelector('[data-press-slot]').replaceWith(frontPage.querySelector('#world').cloneNode(true));
  coverTemplate.querySelector('[data-about-slot]').replaceWith(frontPage.querySelector('.firstLetter').cloneNode(true));
 }
}
function home(){
 document.title='Нагорье — карта и мод Хогвартса для Minecraft | Ежедневный пророк';
 bar.replaceChildren();delete bar.parentElement.dataset.chapter;
 const cover=document.createElement('div');
 stage.replaceChildren(cover);
 const shadow=cover.attachShadow({mode:'open'});
 shadow.append(document.getElementById('cover').content.cloneNode(true));
 const $=q=>shadow.querySelector(q);
 const compass='<svg viewBox="0 0 42 42" width="32" height="32"><circle cx="21" cy="21" r="15"/><circle cx="21" cy="21" r="13.4"/><path d="M21 0L24 18L41 21 24 24 21 42 18 24 1 21 18 18Z M11 11L31 31M11 31L31 11"/><path fill="currentColor" d="M21 0V21L24 18ZM21 42V21L18 24ZM0 21H21L18 18ZM42 21H21L24 24Z"/></svg>';
const arrow='<svg class="arrow" width="24" height="14" viewBox="0 0 24 14"><path d="M0 7H23M16 1L23 7 16 13"/></svg>';
function link(row,cls='',brief=false){
 const a=document.createElement('a');a.className=cls;a.href=row[2];
 const label=document.createElement('span');label.textContent=row[0];a.append(label);
 if(!brief&&row[1]){let sub=document.createElement('small');sub.textContent=row[1];a.append(sub)}
 return a;
}

 const open=link(['Открыть атлас','','atlas.html'],'ingot argent');
 open.insertAdjacentHTML('afterbegin',compass);
 $('.actions').prepend(open);
 const ranks=['I','II','III','IV','V','VI','VII','VIII','IX'];
 menu.forEach((row,n)=>{
  let a=link(row,'chapter');a.insertAdjacentHTML('afterbegin','<i>'+ranks[n]+'</i>');a.insertAdjacentHTML('beforeend',arrow);
  $('#chapters').append(a);
 });
 for(const row of around)$('#around').append(link(row));
 for(const row of extra){
  const a=link(row);
  if(row[2]==='#check')a.append(' · '+ok()+' / '+all.length);
  $('#extra').append(a);
 }
 $('.brand').onclick=()=>window.scrollTo({top:0,behavior:'smooth'});
 shadow.querySelectorAll('[data-go="search"]').forEach(el=>el.onclick=openSearch);
 $('.menu').onclick=openContents;
 $('.trailer').onclick=openTrailer;
 stopPaper=newspaper(shadow);
 window.scrollTo(0,0);
}
function nav(group){
 bar.parentElement.dataset.chapter=group;
 const current=sections.find(row=>row[2]==='#'+group);
 const links=[atlas, menu[0],menu[1],menu[2],menu[4],menu[5],extra[0]];
 if(current&&!links.includes(current))links.splice(3,0,current);
 bar.innerHTML='<a class="brand" aria-label="На главную" href="#home"><span>Нагорье</span></a><button type="button" class="directory" aria-haspopup="dialog">Меню</button><nav>'+
 links.map(([name,sub,url])=>'<a href="'+url+'" '+(url==='#'+group?'aria-current="page"':'')+'>'+name+'</a>').join('')+
 '</nav>'+searchBtn();
 bar.querySelector('.directory').onclick=openContents
}
let sectionFilter='',tab='',cur=null,filter='',kind='all',mode='hand',pot='',favOnly=false,last='',timeEnd=0,timerId=null;
const chapter=k=>chapters.find(i=>i[0]===k)?.[1]||'Атлас мира';
const hints76={dormitory:'спальня кровать как заселиться где я живу общежитие сундук первый день распределение факультеты',brooms:'как летать летать на метле взлететь полеты полёт полёты',arrival:'где купить палочку где я первое задание первый квест первый вход начало игры с чего начать биг бен',firstmark:'первый урок первое занятие первый почерк после распределения очаг камин 15 читальный зал скрипторий',setup:'внешность переодеться скины скин для игрока скачать скин скачать карту скачать мир скачать мод установка',mana:'не хватает маны почему не работает магия как восстановить ману мана',duo:'друзья вдвоём подключиться мультиплеер кооператив как играть с друзьями'};
const searchText=e=>norm([e.label,hints76[e.id]||'',(routes61[e.id]||[]).flat().join(' '),e.id==='mana'?'мана маны ману энергия магия нет маны кончилась восстановление восполнить пополнить запас как колдовать почему не работает палочка':e.id==='duo'?'как играть вдвоём компания напарник дуэль':e.id==='paths'?'новая версия обновление дороги и встречи что нового':'',e.id==='setup'?'инструкция по установке как установить мод как установить игру установка мода как скачать как играть вдвоём как начать играть майнкрафт запуск windows macos linux папка сборки фабрик tlauncher тлаунчер как обновить мод где скачать мир нет мира в списке сохранить прогресс как играть с друзьями скины':'',e.effect,e.region,e.where,e.ing?.join(' '),e.xyz?.join(' '),e.steps?.join(' '),e.expect,e.no].join(' '));
function filterSet(){
 let a=tab==='check'?all:tab==='brew'?recipes.filter(e=>mode==='hand'?e.pot:mode==='auto'?!e.pot&&!e.second:e.second):entries.filter(e=>e.group===tab);
 return a.filter(e=>(!sectionFilter||(sectionFilter==='world'?!e.color:!!e.color))&&(!filter||searchText(e).includes(norm(filter)))&&(!favOnly||info(e.id).fav)&&(!pot||e.pot===pot)&&(kind==='all'||(kind==='notes'?info(e.id).note:status(e.id)===+kind)))
}
function checks(){return `<div class="stats"><span><strong>${ok()}</strong> проверено</span><span><strong>${issues()}</strong> с проблемой</span><span><strong>${all.length-ok()-issues()}</strong> осталось</span></div>
<progress max="${all.length}" value="${ok()}"></progress>`}
function row(e){
 return `<a class="row${e.id===cur?.id?' active':''}" href="#${tab==='check'?'check':e.group}/${e.id}" data-key="${e.id}">${e.color?bottle(e.color,e.second):icon(e.group)}<span>${esc(e.label)}<small>${esc(e.effect||e.region)}</small></span>${info(e.id).fav?'<i>★</i>':''}<em class="state s${status(e.id)}" aria-label="${states[status(e.id)]}" title="${states[status(e.id)]}">${['','✓','!'][status(e.id)]}</em></a>`
}
function list(reset=false){
 const a=filterSet();
 if(reset||!a.includes(cur))cur=a[0];
 $('#list').innerHTML=a.map(row).join('')||'<p class="empty">Ничего не найдено. Измени запрос или сбрось фильтры.</p><button data-act="reset">Сбросить фильтры</button>';
 $('#count').textContent=a.length;
 if($('#summary'))$('#summary').innerHTML=checks();
 if(cur&&reset)history.replaceState(null,'','#'+tab+'/'+cur.id);
 detail()
}
function mount(){
 stage.innerHTML=`<div class="workspace"><aside id="shelf"><div class="chapterHead"><div class="engraving" aria-hidden="true"></div><span class="signature">${({story:"Глава III",life:"Глава IV",brew:"Глава V",path:"Глава VI",check:"Дневник",new:"Обновления"})[tab]||"Нагорье"}</span><h1>${chapter(tab)} <sup id="count"></sup></h1></div>
 ${tab==='check'?'<div id="summary"></div>':''}
 ${tab==='brew'?`<div class="switch">${[['hand','Вручную'],['auto','Автокотёл'],['mix','Пары']].map(([k,n])=>`<button data-mode="${k}" aria-pressed="${mode===k}">${n}</button>`).join('')}</div>`:''}
 <div class="field">${icon('search')}<input type="search" id="filter" value="${esc(filter)}" placeholder="${tab==='brew'?'Название, состав…':'Найти в разделе'}" aria-label="Поиск по разделу"><button data-act="favOnly" aria-label="Только избранное" title="Только избранное" aria-pressed="${favOnly}">★</button></div>
 ${tab==='brew'&&mode==='hand'?`<select id="pot" aria-label="Специализация котла"><option value="">Все котлы</option>${['Медный','Лунный','Вулканический'].map(k=>'<option '+(pot===k?'selected':'')+'>'+k+'</option>').join('')}</select>`:''}
 ${tab==='check'?`<div class="scope"><select aria-label="Тип проверки" id="scope"><option value="">Всё вместе</option><option value="world" ${sectionFilter==='world'?'selected':''}>Мир (${entries.length})</option><option value="brews" ${sectionFilter==='brews'?'selected':''}>Зелья (${recipes.length})</option></select><select aria-label="Фильтр проверки" id="kind">${[['all','Все записи'],['0','Не проверено'],['2','Есть проблема'],['1','Проверено'],['notes','С заметкой']].map(([k,s])=>`<option value="${k}" ${kind===k?'selected':''}>${s}</option>`).join('')}</select></div>`:''}
 <div id="list"></div>
 ${tab==='check'?'<div class="transfer"><button data-act="report">Скопировать замечания</button><button data-act="export">Скачать отметки</button><button data-act="import">Загрузить</button><input id="upload" hidden type="file" accept=".json"><small>Хранятся в этом браузере. Для другого компьютера перенеси файл с отметками.</small></div>':''}
 </aside><article id="paper"></article></div>`;
 $('#filter').oninput=e=>{filter=e.target.value;list(true)};
 if($('#pot'))$('#pot').onchange=e=>{pot=e.target.value;list(true)};
 if($('#scope'))$('#scope').onchange=e=>{sectionFilter=e.target.value;list(true)};
 if($('#kind'))$('#kind').onchange=e=>{kind=e.target.value;list(true)};
 if($('#upload'))$('#upload').onchange=importFile;
 list();$('#list .active')?.scrollIntoView({block:'nearest'})
}
function coords(xyz){return xyz?`<button class="coords" data-xyz="${xyz.join(' ')}" title="Скопировать координаты">${icon('copy')} ${xyz.map((v,i)=>'XYZ'[i]+' '+v).join('　')}</button>`:''}
function playerSkins(){
 const styles=[
  ['elara','Эльфийка','Светлое каре, заострённые ушки с золотыми серьгами и изумрудная туника'],
  ['rowan','Дуэлянтка','Рыжая коса через плечо, зелёные глаза и бордовый камзол с золотой отделкой'],
  ['vesper','Оракул','Тёмные волосы со звёздной заколкой, сиреневые глаза и мантия цвета индиго'],
  ['hazel','Алхимик','Каштановые волосы, голубые глаза, медные очки и кожаный фартук'],
  ['astra','Астрономка','Серебряная коса, синяя мантия и звезда на рукаве'],
  ['pilot','Пилот','Медные очки, красный шарф и кожаная куртка с крыльями на спине'],
  ['melissa','Травница','Ромашка в волосах, зелёный сарафан и поясная сумка'],
  ['raven','Чародей','Тёмная чёлка, винный сюртук и серебряная вышивка на спине']
 ];
 return `<section class="wardrobe" aria-labelledby="outfits">
 <h3 id="outfits" tabindex="-1">Скины для игрока</h3>
 <p>Выбери один из восьми скинов или оставь свой. Нажми на фигурку, чтобы увидеть её со спины.</p>
 <div class="outfit-row">${styles.map(([id,name,desc])=>`
  <figure class="outfit-${id}">
   <button type="button" class="outfit-turn" aria-label="${name}. Показать со спины" aria-pressed="false" title="Повернуть">
    <img src="skins/${id}-front.png" width="240" height="368" alt="${desc}">
    <img src="skins/${id}-back.png" width="240" height="368" alt="${name} со спины">
    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5a8 8 0 1 1-3.8 9M3 3v6h6M3.3 8a9 9 0 0 1 6-4"/></svg>
   </button>
   <figcaption>${name}</figcaption>
   <a class="outfit-dl" download="Nagorie-${id}.png" href="skins/${id}.png" aria-label="${name}. Скачать скин PNG"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 2v10m-4-4 4 4 4-4M3 13v4h14v-4"/></svg>Скачать</a>
  </figure>`).join('')}</div>
 <p class="outfit-spec">PNG · 64 × 64 · Классическая модель с широкими руками</p>
 <details><summary>Как надеть скин</summary>
 <p>Скачай PNG под выбранной фигуркой. Файл выглядит как развёртка персонажа. Так и должно быть.</p>
 <p>В Minecraft Launcher открой Java Edition → «Скины» → «Новый скин». Выбери скачанный PNG и модель Classic (широкие руки). Нажми «Сохранить и использовать».</p>
 <p>Если используешь другой лаунчер, загрузи PNG в разделе скинов своего профиля.</p>
 <p>В настройках скина включи второй слой головы («Головной убор»), куртку, рукава и штанины. Так будут видны объёмные пряди, кончики эльфийских ушей и отделка одежды.</p></details>
 </section>`;
}
function installation(e){
 const step=i=>'<p>'+esc(e.steps[i])
  .replace(/Nagorie-Pilot(?:-26\.4\.1\.zip|\.jar)|level\.dat|\bmods\b|\bsaves\b/g,'<code>$&</code>')
  .replace('Скачай установщик Fabric','<a href="'+esc(e.link)+'" target="_blank" rel="noopener">Скачай установщик Fabric ↗</a>')+'</p>';
 return `<div class="setup install89">
 <p class="requirements">${esc(e.where)}</p>
 <p>Убедись, что на компьютере установлена Java Edition. На телефоне и в Bedrock Edition «Нагорье» не запустится.</p>
 <p>Чтобы начать с первого задания, скачай <strong>оба файла</strong>. Мод добавляет магию, персонажей и задания. Мир — готовая карта с началом истории в Лондоне.</p>
 <div class="game-files" role="group" aria-label="Скачать Нагорье">
  <a href="https://github.com/taynarybka/nagorie-atlas/releases/download/pilot8-6-stairs-26.4.1/Nagorie-Pilot.jar" download="Nagorie-Pilot.jar"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4"/></svg><span>Скачать мод</span><span>JAR · 29,6 МБ</span></a>
  <a href="https://github.com/taynarybka/nagorie-atlas/releases/download/pilot8-6-stairs-26.4.1/Nagorie-Pilot-26.4.1.zip" download="Nagorie-Pilot-26.4.1.zip"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4"/></svg><span>Скачать мир</span><span>ZIP · 594 МБ</span></a>
 </div>
 <p><strong>Уже играешь в «Живой мир» pilot.8–pilot.8.5?</strong> Закрой игру и замени старый файл «Нагорья» в папке <code>mods</code> на <code>Nagorie-Pilot.jar</code> версии pilot.8.6. Открой свой мир как обычно. Старую карту оставь, переносить сохранение не нужно. Когда ты подойдёшь к лестницам в Хогвартсе, мод исправит их автоматически. Если на месте ступеней или перекрытий уже стоят другие блоки, мод пропустит этот участок. Если играете вместе, обновите мод и на сервере, и у каждого игрока.</p>
 <p><strong>У тебя более ранняя версия?</strong> <a class="btn" href="update.html">Обновить мир и сохранить дом →</a></p>
 <details><summary>Как перенести дом, вещи и задания из ранних версий</summary>
 <p><strong>1. Найди старый мир.</strong> В меню «Одиночная игра» выдели его и открой папку мира через настройки. В ней должен быть файл <code>level.dat</code>. Запомни путь и полностью закрой игру.</p>
 <p><strong>2. Перенеси сохранение.</strong> Скачай только мод. Открой <a href="update.html">обновление мира</a> на компьютере в Chrome или Edge. Выбери папку мира, затем её родительскую папку <code>saves</code>. Для большой базы можно дополнительно защитить квадрат по координатам X и Z.</p>
 <p><strong>3. Создай копии.</strong> Нажми «Создать резервную копию и обновить мир». Оставь вкладку открытой. Программа сначала проверит резервную копию, затем обновит карту в новой папке и покажет отчёт. При конфликте останется твоя постройка. Файлы мира не отправляются на сайт.</p>
 <p><strong>4. Замени мод.</strong> Сохрани предыдущий файл отдельно от <code>mods</code>. Положи новый <code>Nagorie-Pilot.jar</code> в <code>mods</code>. Оставь там только одну версию «Нагорья».</p>
 <p><strong>5. Открой копию.</strong> В одиночной игре найди под названием мира папку <code>Nagorie-Live-…</code> из отчёта. Проверь дом, сундуки, инвентарь и задания. Чтобы вернуться, закрой игру, верни старый мод и выбери исходный мир. Резерв хранится в <code>Nagorie-Backup-…/World</code>.</p>
 <p>Подходят выпуски от «Дорог и уроков» (pilot.3) до «Трёх проходов» (pilot.7). Если сохранение не распознано, оставь его со старым модом. <strong>Не распаковывай новый архив поверх своего мира.</strong></p>
 <p>Для игры на сервере перенос выполняет владелец, когда сервер остановлен. Участники обновляют только мод.</p>
 <p><a href="#new/paths">Что изменилось в выпуске «Живой мир» →</a></p></details>
 <details><summary>Хочу играть с друзьями</summary>
 <p><strong>Если тебя пригласили, скачай только мод.</strong> Выполни шаги 1–3, запусти профиль Fabric и выбери «Сетевая игра» → «Прямое подключение». Введи адрес, который дал ведущий, и подключись.</p>
 <p>У каждого игрока должна быть своя учётная запись. Версии Minecraft, Fabric и мода у всех должны совпадать. Мир устанавливает только ведущий или администратор сервера.</p>
 <p><strong>Если вы в одной сети,</strong> ведущий выполняет все пять шагов, открывает мир и нажимает Esc → «Открыть для сети». После запуска локальной игры в чате появится порт. Пока ведущий в игре, гости могут выбрать мир в списке сетевых игр или ввести локальный адрес ведущего и порт через двоеточие.</p>
 <p><strong>Если вы в разных сетях,</strong> можно подключиться к частному серверу Fabric. Администратор ставит тот же мод, добавляет игроков в белый список и оставляет проверку учётных записей включённой. Для новой игры он помещает папку мира рядом с <code>server.properties</code> и указывает в этом файле <code>level-name=Nagorie-Pilot-26.4.1</code>.</p>
 <p><a href="#new/duo">Как собрать компанию до восьми человек →</a></p></details>
 <button type="button" class="outfit-link" data-act="outfits">Выбрать скин для игрока ↓</button>
 <h3>1. Установи Fabric</h3>
 <p>Fabric нужен, чтобы Minecraft загрузил мод. Если у тебя уже есть профиль Fabric с версиями, указанными выше, переходи к шагу 2.</p>
 <details><summary>У меня TLauncher или другой лаунчер</summary>
 <p>Проверь список версий. Если в нём есть Fabric для Minecraft 26.4.1 с загрузчиком 0.20.1, выбери эту сборку. Запусти её до главного меню и выйди из игры. В шаге 2 открой папку именно этой сборки. Установщик по ссылке выше предназначен для Minecraft Launcher.</p></details>
 ${step(0)}${step(1)}${step(2)}
 <h3>2. Открой папку игры</h3>
 ${step(3)}
 <details><summary>Где найти папку вручную?</summary>
 <p>Стандартные пути для каждой системы указаны ниже. Если у сборки своя папка, посмотри её адрес в настройках профиля Fabric.</p>
 <p><strong>Windows.</strong> Нажми Win + R, вставь <code>%appdata%&#92;.minecraft</code> и нажми Enter.</p>
 <p><strong>macOS.</strong> В Finder нажми ⌘ + Shift + G и вставь <code>~/Library/Application Support/minecraft</code>.</p>
 <p><strong>Linux.</strong> В файловом менеджере открой <code>~/.minecraft</code>.</p></details>
 <h3>3. Добавь мод</h3>
 ${step(4)}
 <p class="disk89"><code>mods/Nagorie-Pilot.jar</code></p>
 <h3>4. Добавь мир</h3>
 ${step(5)}${step(6)}
 <p class="disk89"><code>saves/Nagorie-Pilot-26.4.1/level.dat</code></p>
 <h3>5. Начни игру</h3>
 ${step(7)}
 <p>Это обновление «Живой мир». В самой игре мир по-прежнему называется «Лётная практика». Не нажимай «Создать новый мир», иначе начнёшь игру на случайной карте.</p>
 <div class="result"><p>${esc(e.expect)}</p><a href="#new/arrival">Первое задание в Лондоне →</a></div>
 <h3>Если что-то пошло не так</h3>
 <details><summary>Мира нет в списке «Одиночная игра»</summary>
 <p>Закрой игру и проверь папку профиля Fabric из шага 2. Внутри <code>saves</code> открой папку мира. В ней должен лежать файл <code>level.dat</code>. Если видишь ещё одну папку с таким же названием, перенеси в <code>saves</code> внутреннюю папку с файлом. Дай ей свободное имя. Если видишь только ZIP, вернись к шагу 4.</p></details>
 <details><summary>Мир открылся, но нет персонажей или не работает гримуар</summary>
 <p>Выйди из игры. Проверь, что выбран профиль Fabric для Minecraft 26.4.1 и в его папке <code>mods</code> лежит один файл «Нагорья» с расширением <code>.jar</code>. Запусти этот профиль и снова открой сохранённый мир. По умолчанию гримуар открывается клавишей K.</p></details>
 <details><summary>Игра не запускается или просит другую версию Java</summary>
 <p>Проверь версии в профиле. Выбери Minecraft 26.4.1 и Fabric Loader 0.20.1. Если лаунчер предлагает выбрать Java вручную, укажи Java 25. <a href="https://docs.fabricmc.net/players/installing-java/" target="_blank" rel="noopener">Как установить Java ↗</a></p></details>
 <details><summary>Не получается пройти задание</summary><p>Нажми K → «Мои задания» и выбери «Вести к цели». После распределения <a href="#story/dormitory">выбери кровать</a>. Если нужна помощь, открой <a href="#commands">свиток команд</a> и нажми на нужную команду. В игре нажми T, вставь команду и нажми Enter.</p></details>
 <p><button class="issue-link69" type="button" data-report69>Сообщить об ошибке</button></p>
 ${playerSkins()}
 </div>`;
}


function related61(e){
 const links={
 paths:[['#story/firstmark','Первый почерк'],['love.html','Места встреч'],['#story/deductions','20 расследований'],['#story/keepers','13 хранителей'],['#new/duo','Компания и напарник']],
 firstmark:[['#story/dormitory','Выбрать кровать'],['atlas.html#fire/57','Скрипторий · № 57'],['atlas.html#fire/15','Большой зал · шаги 5–6'],['calendar.html','Учебный календарь'],['#story/years','Школьная история']],
 arrival:[['#story/dormitory','Выбрать кровать'],['#story/firstmark','Первый почерк']],
 dormitory:[['castle.html#1001/1290/route','Гриффиндор · 3D'],['castle.html#1001/1291/route','Когтевран · 3D'],['castle.html#1001/1292/route','Пуффендуй · 3D'],['castle.html#1001/1293/route','Слизерин · 3D'],['#story/firstmark','Первый почерк']],
 sorting:[['#story/dormitory','Моя спальня'],['#story/firstmark','Первый почерк']],
 shared:[['#story/deductions','Все расследования'],['#new/duo','Как собрать компанию']],
 years:[['#story/firstmark','Первый почерк'],['calendar.html','Учебный календарь']],
 cup:[['#new/duo','Как выбрать напарника']]
 };
 return links[e.id]?'<div class="line links">'+links[e.id].map(([href,title])=>'<a class="btn" href="'+href+'">'+title+'</a>').join('')+'</div>':'';
}
function directory61(e){
 const list=routes61[e.id];if(!list)return '';
 return '<div class="setup routes61"><h3>'+(e.id==='keepers'?'Что взять с собой':'Где искать бочку')+'</h3>'+list.map(([name,href,tip])=>'<details><summary>'+esc(name)+'</summary><p>'+esc(tip)+'</p><p><a href="'+href+'">Открыть этапы на карте →</a></p></details>').join('')+'</div>';
}
function manaArticle(e){
 const p=i=>'<p>'+e.steps[i].replace('«+4/с»','<span style="white-space:nowrap">«+4/с»</span>')+'</p>';
 return `<section class="mp71">
 <p class="mp-intro">${e.where}</p>
 <h3>Где посмотреть запас</h3>${p(0)}${p(1)}
 <figure class="mp-example">
 <figcaption>Пример · одно заклинание за 16 маны</figcaption>
 <div class="mp-places" role="group" aria-label="Где ты колдуешь"><button type="button" data-place="school" aria-pressed="true">У Хогвартса</button><button type="button" data-place="london" aria-pressed="false">В Лондоне</button></div>
 <div class="mp-read"><strong data-mp>84/100</strong><span data-rate>+4/с</span></div>
 <meter min="0" max="100" value="84" aria-label="Остаток маны в примере"></meter>
 <label for="elapsed71">После заклинания прошло <b data-time>0 с</b></label>
 <input id="elapsed71" type="range" min="0" max="4" step="1" value="0">
 <output for="elapsed71" aria-live="polite"></output>
 </figure>
 <h3>Сколько стоят чары</h3>${p(2)}${p(3)}${p(4)}
 <h3>Как пополнить запас</h3>${p(5)}${p(6)}${p(7)}
 <a class="btn" href="atlas.html#1/8670/-3610/2.4/234">«Три окна» на карте</a>
 <h3>Как увеличить запас или тратить меньше</h3>${p(8)}${p(9)}${p(10)}
 <a class="btn" href="${e.link}">Лавка палочек на карте</a>
 <h3>Почему не получается колдовать</h3><p>${e.expect}</p>
 <div class="line links"><a class="btn" href="calendar.html#practice">Где выучить чары</a><a class="btn" href="#new/houses">Дары факультетов</a></div>
 </section>`;
}
function manaExample(root){
 const area=root.querySelector('.mp-example'),slider=area.querySelector('input'),options=area.querySelectorAll('[data-place]');
 let school=true;
 function update(){
  const time=Number(slider.value),left=84+(school?4*time:0);
  area.querySelector('[data-mp]').textContent=left+'/100';
  area.querySelector('[data-rate]').textContent=school?'+4/с':'без притока';
  area.querySelector('meter').value=left;
  area.querySelector('[data-time]').textContent=time+' с';
  slider.setAttribute('aria-valuetext',time+' с');
  area.querySelector('output').textContent=school
   ? (time===4?'Запас снова полный. В Лондоне за то же время осталось бы 84 единицы.':time===0?'Было 100, на чары ушло 16. Передвинь ползунок и посмотри, как возвращается мана за четыре секунды.':'Вернулось '+time*4+' из 16. До полного запаса ещё '+(4-time)+' с.')
   : 'В Лондоне мана сама не возвращается. Даже через четыре секунды останется 84/100.';
 }
 options.forEach(b=>b.onclick=()=>{school=b.dataset.place==='school';options.forEach(o=>o.setAttribute('aria-pressed',String(o===b)));update()});
 slider.oninput=update;update();
}
function rescue79(id){
 const help={
  arrival:'Потерялась в Лондоне? <a href="#commands/list%201">Посмотри текущую цель</a>. Если застряла во вступлении, <a href="#commands/list%202">вернись к началу отрезка</a>.',
  firstmark:'Если не удаётся найти камин, <a href="#commands/floo%201">открой каминную сеть</a> с изумрудной плиты. Если после распределения пропала палочка, <a href="#commands/term%2015">получи замену</a>.',
  years:'Чтобы найти продолжение основной истории после распределения, <a href="#commands/year%202">открой текущую главу</a>.',
  sorting:'Если после распределения потерялась палочка, освободи ячейку в инвентаре и <a href="#commands/term%2015">верни палочку</a>.'
 }[id];
 return help?'<div class="result rescue79"><small>Помощь в игре</small><p>'+help+'</p><p>Выбери действие в <a href="#commands">свитке команд</a>. Скопируй команду, нажми T в игре, вставь её и нажми Enter.</p></div>':'';
}
function guide(e){if(e.id==='mana')return manaArticle(e);if(e.id==='setup')return installation(e);return `<div class="lead">${e.pic?'<img src="'+e.pic+'" alt="'+(e.id==='arrival'?'Билет из Лондона в Хогвартс. Платформа 9¾':'Вид локации')+'" class="scene" style="object-fit:contain;max-height:340px">':''}<div class="where"><small>${e.id==='paths'?'Версия игры':'Где начать'}</small><p>${e.where}</p><div class="line links">${coords(e.xyz)}<a class="btn" href="${e.link}">${icon(['paths','deductions','keepers','cup','careers'].includes(e.id)?'book':e.link[0]==='#'?'brew':'pin')}${e.id==='careers'?'Учебный календарь':e.id==='paths'?'Скачать мир и мод':e.id==='keepers'?'Расследования':e.id==='deductions'?'Общие улики':e.id==='cup'?'Правила матча':e.link[0]==='#'?'Формулы':e.link.includes('diary')?'Хроника':e.link.includes('?journal')?'Полевой журнал':'На карте'}</a>${['sorting','mana'].includes(e.id)?'<a class="btn" href="#new/houses">Дары факультетов</a>':''}${['arrival','sorting','houses','firstmark','brooms','paths'].includes(e.id)?'<a class="btn" href="#new/mana">Как работает мана</a>':''}${e.id==='arrival'||e.id==='sorting'?'<a class="btn" href="#new/brooms">Урок полётов</a>':''}${e.id==='arrival'?'<a class="btn" href="#new/sorting">Как выбирают факультет</a><a class="btn" href="atlas.html#walk/181/172">Путь за покупками</a><a class="btn" href="#commands/list">'+icon('commands')+' Команды вступления</a><a class="btn" href="atlas.html#slice/start">'+icon('map')+' Двор без крыши</a>':''}${e.id==='geo'?'<a class="btn" href="atlas.html?journal=pano#amethyst">Панорама 360°</a>':''}</div></div></div>
 ${e.id==='paths'?'<div class="line links"><a class="btn" href="calendar.html#practice">21 учебное задание</a><a class="btn" href="#new/duo">Игра с друзьями</a><a class="btn" href="#life/careers">Работа и призвание</a></div>':''}${related61(e)}${rescue79(e.id)}${e.id==='duo'?'<div class="line links"><a class="btn" href="#new/setup">Установка</a><a class="btn" href="#new/shared">Общие улики</a><a class="btn" href="#new/cup">Квиддич</a></div>':''}${e.pic?.startsWith('view13-')?'<small>Вид по блокам сохранения · материалы и свет упрощены</small>':''}<h3>${e.id==='paths'?'Что изменилось':'Что сделать'}</h3><ol>${e.steps.map(s=>'<li>'+s+'</li>').join('')}</ol><div class="result"><small>${e.id==='paths'?'Где искать подсказки':e.id==='keepers'?'Семь осколков':'Ожидаемый результат'}</small><p>${e.expect}</p></div>${directory61(e)}`}
function review(e){
 return `<section id="review"><div class="line"><h3>Мои отметки</h3><button data-act="next" class="plain">Дальше по списку</button></div>
 <div class="ratings">${states.map((s,i)=>`<button aria-pressed="${status(e.id)===i}" data-status="${i}">${s}</button>`).join('')}</div>
 <label for="note">Заметка${storageOK?' · сохраняется в этом браузере':' · скачай файл перед выходом'}</label><textarea rows="2" maxlength="4000" id="note" placeholder="Что произошло и где это повторить?">${esc(info(e.id).note)}</textarea></section>`
}
function detail(){
 const p=$('#paper'),e=cur;clearInterval(timerId);timeEnd=0;
 if(!e){p.innerHTML='<div class="none">'+emblem(tab)+'<h2>Нет записей по фильтру</h2><button data-act="reset">Показать все</button></div>';return}
 document.title=e.label+' · Нагорье';
 p.innerHTML=`<div class="mobile"><button data-act="browse">К списку · ${chapter(tab)}</button></div>
 <div class="detailTitle">${e.color?bottle(e.color,e.second):''}<div><small>${e.no?'Рецепт '+e.no+' / 24　·　':''}${e.region}</small><h2>${e.label}</h2>${e.effect?'<p>'+e.effect+'</p>':''}</div>
 <button class="fav" data-act="fav" aria-label="Добавить в избранное" aria-pressed="${!!info(e.id).fav}" title="Избранное">★</button></div>
 ${e.pot?brew(e):e.color?automatic(e):guide(e)}${review(e)}`;
 p.scrollTop=0;$('#note').oninput=ev=>store(e.id,{note:ev.target.value});
 if(e.id==='mana')manaExample(p);if(e.second)setupPair(e);if(e.pot)timerDraw()
}

const material=ingredientArt;
function heat(i){return '<span class="heat h'+i+'">'+(i?icon('fire').repeat(i):icon('drop'))+['Холодная вода','Слабый · 1','Средний · 2','Сильный · 3'][i]+'</span>'}
function brewingTime(s){return s===0?'сразу':s<60?s+' с':Math.floor(s/60)+' мин'+(s%60?' '+s%60+' с':'')}
function brew(e){
 const x=8128+10*Math.floor((e.no-1)/8);
 return `<div class="brewRoute"><a href="atlas.html#0/8138/-2438/3">${icon('pin')} Мастерская трёх котлов</a><span>K · Магия и зелья · Зельеварение · В зал</span></div>
 ${e.no>20?'<p class="notice">Для доступа свари восемь разных зелий или открой эту формулу вольной варкой.</p>':''}
 <div class="line"><h3>Добавляй по порядку</h3><span class="hint">По 1 шт. · <kbd>B</kbd> управление</span></div>
 <div class="ingredients">${e.ing.map((v,i)=>`<label class="ingredient"><input type="checkbox" aria-label="Добавлено — ${v}"><span class="seq">${i+1}</span>${material(v)}<b>${v}</b>${heat(e.heat[i])}</label>`).join('')}</div>
 <div class="tech"><div><h3>Помешивание</h3><div class="turns">${e.turns.map((v,i)=>`<label title="${i+1}. ${v==='↻'?'По часовой стрелке':'Против часовой стрелки'}"><input type="checkbox" aria-label="Шаг ${i+1}, ${v==='↻'?'по часовой':'против часовой'}"><span>${v}</span>${v==='↻'?'Палка':'Бамбук'}</label>`).join('')}</div><p>↻ по часовой　 ↺ против часовой</p></div>
 <div class="timer"><h3>Выдержка</h3>${heat(e.heat[2])}<div class="timerBox"><b id="secs"></b><button data-act="clock">Старт</button><button class="plain" data-act="stop">Сброс</button></div><div id="phase" role="status"></div></div></div>
 <p class="notice">После звонка нажми ПКМ по котлу с пустым пузырьком. На идеальный розлив есть <b>12 секунд</b>.</p>
 <details ${e.no===1?'open':''}><summary>У котла · управление и награда</summary><p>Встань рядом с котлом. В гримуаре выбери «Магия и зелья», затем «Зельеварение», «Книга рецептов» и «Начать у котла». Вода поступит сама. Добавляй предметы правой кнопкой мыши или через B и «Добавить из руки».</p>
 <p>Поставь нужный огонь до добавления следующего ингредиента. Жар меняется на ступень в секунду. При помешивании и выдержке сохрани последний жар. Таймер на сайте запускай после последнего оборота. Если игра на паузе, ориентируйся на звонок в игре.</p>
 <p>Специализация «${e.pot}» даёт 2 дополнительные кроны за мастерскую порцию. Остальные котлы тоже подходят.</p>${coords([x,23,-2429])}</details>
 <details><summary>Эффекты, усилители и ошибки</summary><p>Обычная порция · ${e.effect.split(', ').map((s,i)=>s+' — '+brewingTime(e.durs[i])).join(' · ')}</p><p>До розлива можно применить один усилитель. Редстоун продлевает эффекты, светокаменная пыль усиливает основной эффект или его длительность, а порох даёт взрывное зелье.</p><p>Если смесь испорчена, один раз её можно спасти обычным блоком льда с потерей качества.</p></details>`
}
function automatic(e){
 const amounts={};for(const i of e.ing)amounts[i]=(amounts[i]||0)+1;
 const opts=autoMix.map(r=>'<option value="'+r.id+'">'+r.label+'</option>').join('');
 return `<div class="brewRoute">K · Магия и зелья · Мастерская · Алхимия<span>Действие · ${brewingTime(e.time)}</span></div>
 ${e.second?`<h3>Составить двойной рецепт</h3><div class="line pair"><select id="left" aria-label="Первое зелье">${opts}</select> + <select id="right" aria-label="Второе зелье">${opts}</select></div><p>Оба эффекта длятся ¾ времени более короткого зелья с округлением вниз. Нужен более сильный из двух источников жара.</p>`:'<a href="#brew/'+pairs.find(t=>t.id.split('-').includes(e.id)).id+'" class="btn">Сочетать с другим зельем</a>'}
 <h3>Во входную бочку</h3><div class="supplies">${Object.entries(amounts).map(([v,n])=>`<span>${material(v)}${v} × ${n}</span>`).join('')}<span>${icon('brew')} Пустой пузырёк × 1</span></div>
 <h3>Схема сверху</h3><div class="scheme"><span>Север · вода</span><span>Запад · вход</span><b>${icon('brew')} Котёл</b><span>Восток · выход</span><span>Юг · медь</span></div>
 <p class="notice">Под котлом — <b>${e.heat===2?'лава':'горящий костёр'}</b>. Вплотную к северной стенке поставь источник воды.</p>
 <ol><li>Поставь пустой котёл между двумя бочками и привяжи его через книгу сердцем механизма.</li><li>Рядом с котлом запиши формулу на пустой свиток. Возьми его, наведи прицел на котёл и нажми G.</li><li>Положи материалы и пузырёк в западную бочку. Проверь восточную бочку. Для применения готового зелья нажми G.</li></ol><p>Магические растения берутся из урожая мастерской. Для порошка высуши траву над огнём и измельчи на точиле.</p>`
}
function setupPair(e){
 const a=$('#left'),b=$('#right');[a.value,b.value]=e.id.split('-');
 for(const [x,y] of [[a,b],[b,a]]){for(const op of x.options)op.disabled=op.value===y.value;
 x.onchange=()=>{const id=[a.value,b.value].sort((a,b)=>+a.slice(1)- +b.slice(1)).join('-');filter='';kind='all';favOnly=false;location.hash='#brew/'+id}}
}
function timerDraw(){
 let t=timeEnd?Math.ceil((timeEnd-Date.now())/1000):cur.time;
 let s=t>0?t:Math.max(0,12+t);
 $('#secs').textContent='0:'+('0'+s).slice(-2);
 const caption=!timeEnd?'После помешивания':t>0?'Идёт выдержка':t>-12?'Пора разливать!':'Сверься со статусом в игре';
 if($('#phase').textContent!==caption)$('#phase').textContent=caption;
 $('[data-act=clock]').disabled=!!timeEnd&&t>-12;
 if(t<=-12)clearInterval(timerId)
}
function download(){
 const data={version:1,game:'nagorie',notes:Object.fromEntries(all.filter(e=>saved[e.id]).map(e=>[e.id,{name:e.label,...saved[e.id]}]))};
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));a.download='Нагорье — моя проверка.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)
}
async function importFile(ev){
 try{let f=ev.target.files[0];if(!f)return;if(f.size>4000000)throw 1;const raw=JSON.parse(await f.text());if(raw.game!=='nagorie'||raw.version!==1||!raw.notes)throw 1;
 const pending={};for(let [id,r] of Object.entries(raw.notes)){if(!byId.has(id))continue;
 if(!r||![0,1,2].includes(r.status??0)||typeof (r.note??'')!=='string')throw 1;
 pending[id]={status:r.status??0,note:(r.note||'').slice(0,4000),fav:r.fav===true}}
 let ids=Object.keys(pending);if(!ids.length)return say('В файле нет отметок');
 if(ids.some(id=>saved[id]&&JSON.stringify(saved[id])!==JSON.stringify(pending[id]))&&!confirm('Заменить совпадающие отметки и заметки данными из файла?'))return;
 Object.assign(saved,pending);store();list();say('Загружено записей · '+ids.length)
 }catch{say('Выбери JSON, скачанный в «Моей проверке».')}finally{ev.target.value=''}
}
const castIndex=[["Кассиус Нотт", "Слизерин · Библиотечный спор", 1], ["Лоренцо Забини", "Слизерин · Пара для приёма", 2], ["Адриан Розье", "Слизерин · Через пролив", 3], ["Селеста Гринграсс", "Слизерин · Два кандидата", 4], ["Эвелин Паркинсон", "Слизерин · Слух в гостиной", 5], ["Леонард Эшфорд", "Слизерин · Один котёл на двоих", 6], ["Оливер Рид", "Гриффиндор · После матча", 7], ["Феликс Маклагген", "Гриффиндор · Один шаг назад", 8], ["Артур Фенн", "Гриффиндор · Бумажный дракон", 9], ["Эмилия Джонсон", "Гриффиндор · Ночной дозор", 10], ["Руби Томас", "Гриффиндор · Портрет на двоих", 11], ["Натан Криви", "Гриффиндор · Невозможный снимок", 12], ["Элиас Блэквуд", "Когтевран · Хранитель пятой печати", 13], ["Теодор Флитвуд", "Когтевран · Часы на цепочке", 14], ["Алистер Кросс", "Когтевран · Карта ночного неба", 15], ["Виолетта Бут", "Когтевран · Парные браслеты", 16], ["Элиза Патил", "Когтевран · Карта снов", 17], ["Клара Монтгомери", "Когтевран · Анонимные заметки", 18], ["Себастьян Эббот", "Пуффендуй · Сад под лестницей", 19], ["Генри Макмиллан", "Пуффендуй · Сосед по купе", 20], ["Николас Диггори", "Пуффендуй · Карта школьных мест", 21], ["Флора Долин", "Пуффендуй · Хрупкий росток", 22], ["Амелия Бонс", "Пуффендуй · Дело о пропавшей сове", 23], ["Мэй Голдстейн", "Пуффендуй · Ночной вызов", 24], ["Инес Вейл", "За пределами школы · Репортёр", 25], ["Роуэн Прайс", "За пределами школы · Ночной повар", 26], ["Мира Шах", "За пределами школы · Защитница жильцов", 27], ["Дориан Белл", "За пределами школы · Инспектор каминов", 28], ["Сафия Менса", "За пределами школы · Хранительница аудиоархива", 29], ["Джаспер Финч", "За пределами школы · Актёр дубляжа портретов", 30], ["Нелл Харпер", "За пределами школы · Частная сыщица", 31], ["Освин Керр", "За пределами школы · Мастер проклятых вещей", 32], ["Бриони Кент", "За пределами школы · Садовница ночной смены", 33], ["Тарик Бенсаид", "За пределами школы · Парфюмер", 34], ["Эдна Фрост", "За пределами школы · Распорядительница вечеров", 35], ["Кит Олдер", "За пределами школы · Уличный скрипач", 36], ["Хетти Брук", "За пределами школы · Оценщица старых книг", 37], ["Кормак Роу", "За пределами школы · Проводник по холмам", 38], ["Зоя Хейл", "За пределами школы · Организатор праздников", 39], ["Эллис Пайк", "За пределами школы · Пекарь", 40], ["Тесс Морган", "За пределами школы · Экс-игрок сборной", 41], ["Льюис Грант", "За пределами школы · Спортивный комментатор", 42], ["Орла Маккей", "За пределами школы · Смотрительница гавани", 43], ["Наиль Хаддад", "За пределами школы · Переводчик с языка водяных", 44], ["Джун Уитби", "За пределами школы · Диспетчер поездов", 45], ["Фарис Малик", "За пределами школы · Начальник поезда", 46], ["Лив Саттон", "За пределами школы · Механик вагонеток", 47], ["Бастиан Фокс", "За пределами школы · Путевой обходчик", 48], ["Адела Рейес", "За пределами школы · Смотрительница маяка", 49], ["Иво Слейд", "За пределами школы · Шлифовщик линз", 50], ["Кора Дойл", "За пределами школы · Реставратор лодок", 51], ["Мартин Дойл", "За пределами школы · Посредник Озёрного города", 52], ["Агата Рук", "За пределами школы · Историк железных дорог", 53], ["Реми Шоу", "За пределами школы · Коллекционер билетов", 54], ["Калла Вуд", "За пределами школы · Следопытка", 55], ["Рис Вон", "За пределами школы · Лесной спасатель", 56], ["Мейв Бирн", "За пределами школы · Исследовательница грибов", 57], ["Сайлас Грей", "За пределами школы · Сельский колдомедик", 58], ["Вера Ковач", "За пределами школы · Лётчица-испытательница", 59], ["Доминик Асанте", "За пределами школы · Аналитик полётов", 60], ["Альба Морено", "За пределами школы · Исследовательница акустики", 61], ["Финбар Гласс", "За пределами школы · Подводный археолог", 62], ["Далия Нур", "За пределами школы · Преподавательница зельеварения", 63], ["Эван Лейк", "За пределами школы · Автор учебных пособий", 64], ["Одри Бишоп", "За пределами школы · Аукционистка", 65], ["Саймон Дрейк", "За пределами школы · Оценщик родовых чар", 66], ["Валентина Конти", "За пределами школы · Постановщица танцев", 67], ["Амар Сингх", "За пределами школы · Дипломат", 68], ["Айрис Нэш", "За пределами школы · Селекционер плодовых деревьев", 69], ["Тоби Винтер", "За пределами школы · Иллюстратор бестиариев", 70], ["Сильвия Марш", "За пределами школы · Специалистка по проклятиям", 71], ["Драко Малфой", "За пределами школы · Хозяин поместья Малфоев", 72], ["Фэй Лин", "За пределами школы · Специалистка по маскировке чар", 73], ["Бен Харт", "За пределами школы · Экскурсовод", 74], ["Люсьенна Арно", "За пределами школы · Часовщица", 75], ["Этьен Марсо", "За пределами школы · Архитектор башен", 76], ["Лея Дюваль", "За пределами школы · Художница по костюмам", 77], ["Матео Серра", "За пределами школы · Резчик театральных масок", 78], ["Анаис Лоран", "За пределами школы · Хозяйка семейной пекарни", 79], ["Юсуф Саиди", "За пределами школы · Переводчик старинных рецептов", 80], ["Сигне Даль", "За пределами школы · Капитан ледового судна", 81], ["Лукаш Вронский", "За пределами школы · Горный картограф", 82], ["Эстер Брандт", "За пределами школы · Хранительница улик", 83], ["Михаил Зорин", "За пределами школы · Адвокат по магическим договорам", 84], ["Родика Петреску", "За пределами школы · Ветеринар заповедника", 85], ["Дан Урсу", "За пределами школы · Кузнец защитных доспехов", 86], ["Илона Надь", "За пределами школы · Распорядительница приёмов", 87], ["Марек Новак", "За пределами школы · Столяр волшебной мебели", 88], ["Анка Поп", "За пределами школы · Инспектор по охране драконов", 89], ["Виктор Радов", "За пределами школы · Мастер защитных перчаток", 90], ["Марта Ионеску", "За пределами школы · Исследовательница погоды", 91], ["Леон Вайс", "За пределами школы · Инженер теплиц", 92], ["Ясмина Марин", "За пределами школы · Ударница странствующего ансамбля", 93], ["Эмиль Станку", "За пределами школы · Наладчик порталов", 94], ["Рут Бэнкс", "За пределами школы · Мастер художественного литья", 95], ["Калеб Портер", "За пределами школы · Представитель литейщиков", 96], ["Морган Чен", "За пределами школы · Океанограф", 97], ["Диего Риверас", "За пределами школы · Капитан прогулочной лодки", 98], ["Эйприл Коллинз", "За пределами школы · Координатор выпускников", 99], ["Ной Беннетт", "За пределами школы · Мастер волшебных палочек", 100], ["Роса Вега", "За пределами школы · Хозяйка фруктового сада", 101], ["Джуд Уокер", "За пределами школы · Мастер лимонадов", 102], ["Лора Ким", "За пределами школы · Начальница горной почты", 103], ["Оуэн Ридж", "За пределами школы · Автор детективов", 104], ["Аки Мори", "За пределами школы · Художница световых вывесок", 105], ["Рэн Фудзита", "За пределами школы · Наблюдатель лунных затмений", 106], ["Наоми Уэда", "За пределами школы · Чайный мастер", 107], ["Сота Накано", "За пределами школы · Мастер рисовой керамики", 108], ["Хина Араи", "За пределами школы · Мастерица волшебной бумаги", 109], ["Такуми Оно", "За пределами школы · Высотный курьер", 110], ["Каэдэ Сато", "За пределами школы · Гидролог", 111], ["Дайти Исикава", "За пределами школы · Реставратор зеркал", 112], ["Мидори Като", "За пределами школы · Судья воздушных состязаний", 113], ["Хару Танака", "За пределами школы · Конструктор мётел", 114], ["Амина Намусоке", "За пределами школы · Художница по тканям", 115], ["Като Мусоке", "За пределами школы · Астроном", 116], ["Зури Одхиамбо", "За пределами школы · Капитан парома", 117], ["Самуэль Окелло", "За пределами школы · Инженер мостов", 118], ["Нанди Дламини", "За пределами школы · Хранительница семенного фонда", 119], ["Муса Камара", "За пределами школы · Исследователь исчезающих языков", 120], ["Эси Боатенг", "За пределами школы · Постановщица уличных спектаклей", 121], ["Джабари Мванги", "За пределами школы · Мастер акустических чар", 122], ["Иман Аден", "За пределами школы · Куратор обмена мастерами", 123], ["Кофи Адейеми", "За пределами школы · Исследователь беспалочковой магии", 124], ["Невилл Лонгботтом", "Преподаватели · Директор Хогвартса · преподаватель травологии", 125], ["Линь Юэ", "Преподаватели · Стажёрка-преподавательница нумерологии", 126]];
function find(){
 let q=$('#seek').value;
 let matches=(q?all.filter(e=>searchText(e).includes(norm(q))):[entries[0],manual[0],...entries.filter(e=>e.group==='path')]);
 if(q.trim()&&!matches.length){const words=norm(q).trim().split(/\s+/).filter(w=>w.length>=3);if(words.length>1)matches=all.filter(e=>words.every(w=>searchText(e).includes(w)))}
 const placeQuery=norm(q).replace(/−/g,'-').replace(/[,;№]/g,' ').replace(/\s+/g,' ').trim();
 const address=placeQuery.match(/^камин *(\d+)$/);
 const onMap=placeQuery?mapLocations.filter(([n,k,url,x,z])=>address?url==='atlas.html#fire/'+Number(address[1]):norm(n+' '+k+' '+x+' '+z).replace(/ № /g,' ').includes(placeQuery)):[];
 const setup=byId.get('setup');
 if(!q.trim()||matches.includes(setup))matches=[setup,...matches.filter(e=>e!==setup)];
 const priority=Object.keys(hints76).find(id=>placeQuery.length>=4&&hints76[id].includes(placeQuery));
 if(priority&&byId.has(priority))matches=[byId.get(priority),...matches.filter(e=>e.id!==priority)];
 const inBook=matches.map(e=>`<a href="${hash(e.id)}">${icon(e.group)}<span>${e.label}<small>${e.region} · ${e.effect||chapter(e.group)}</small></span></a>`).join('');
 const links=onMap.map(([n,k,url,x,z])=>`<a href="${esc(url)}">${icon('pin')}<span>${esc(n)}<small>${esc(k)} · X ${x}　Z ${z}</small></span></a>`).join('');
 const castleLink=!q.trim()||['хогвартс в 3d','хогвартс 3д','объемная карта','карта замка','этажи','срезы','комнаты','лестницы'].some(v=>v.includes(norm(q.trim())))?'<a href="castle.html">'+icon('map')+'<span>Хогвартс в 3D<small>Комнаты, этажи и пути по замку</small></span></a>':'';
 const mapLink=!q.trim()||['атлас мира','карта мира','интерактивная карта','этажи','срезы'].some(v=>v.includes(norm(q.trim())))?'<a href="atlas.html">'+icon('map')+'<span>Атлас мира<small>Четыре материка · Маршруты и срезы</small></span></a>':'';
 const query=norm(q.trim());
 const actors=query?castIndex.filter(([name,group])=>norm(name+' '+group).includes(query)).map(([name,group,id])=>'<a href="love.html#hero-'+id+'">'+icon('book')+'<span>'+esc(name)+'<small>'+esc(group)+'</small></span></a>').join(''):'';
 const linksOut=[['История мира · Ежедневный пророк','#world','газета теплица ириска первое сентября 2027 год 1998 битва за хогвартс невилл лонгботтом пролог'],['Календарь','calendar.html','курсы лето осень весна зима'],['Личные истории','love.html','свидания подарки отношения'],['Материки','fate.html','летопись хроника']].filter(([n,h,k])=>!query||norm(n+' '+k).includes(query)).map(([n,h])=>'<a href="'+h+'">'+icon('book')+'<span>'+n+'</span></a>').join('');
 $('#matches').innerHTML=(actors+linksOut+(!q.trim()||'бестиарий звери биомы животные болота клювокрыл дракон инкубатор яйцо разведение змея василиск метла полёт доверие питомцы рыбы природа'.includes(norm(q.trim()))?'<a href="animals.html">'+icon('book')+'<span>Звери и биомы<small>Портреты, разведение и полёты</small></span></a>':'')+((!q.trim()||'спорт игры правила квиддич кольца метла тренировка кубок балет лилий диск ледяное кольцо силовой круг след зверя танец тайфуна трасса молний гонки школы'.includes(norm(q.trim()))?'<a href="sports.html">'+icon('star')+'<span>Спорт шести школ<small>Площадки, правила и управление</small></span></a>':'')+ledgerLink(q)+commandShortcut(q)+castleLink+mapLink+inBook+(links?'<h3>На картах · '+onMap.length+'</h3>'+links:'')))||'<p>Совпадений нет. Попробуй другое слово.</p><a href="#new/setup">Установка и скины</a><a href="#new/arrival">Первые шаги в Лондоне</a><a href="#new/mana">Мана и заклинания</a><a href="atlas.html">Карта мира</a>';
 $('#matches').scrollTop=0;
}
function openSearch(){dialog.classList.remove('toc');dialog.querySelector('h2').textContent='Поиск в справочнике';dialog.showModal();$('#seek').value='';find();$('#seek').focus()}
$('#seek').oninput=find;
$('#matches').onclick=ev=>{const target=ev.target.closest('a');if(target){
 if(target.getAttribute('href')==='#new/setup'&&location.hash==='#new/setup'){ev.preventDefault();dialog.close();document.body.classList.remove('browsing');$('#paper').scrollTop=0;return}
 if(target.getAttribute('href')==='#world'&&location.hash==='#world'){ev.preventDefault();dialog.close();showHistory();return}
 filter='';pot='';kind='all';favOnly=false;dialog.close();document.body.classList.remove('browsing')}};
function reset(){sectionFilter='';filter='';kind='all';pot='';favOnly=false}
function showHistory(){
 const section=stage.firstElementChild?.shadowRoot?.getElementById('world');
 if(section){section.focus({preventScroll:true});section.scrollIntoView({block:'start'})}
}
function route(){
 stopPaper?.();stopPaper=null;
 clearInterval(timerId);if(dialog.open)dialog.close();
 let [k,id]=location.hash.slice(1).split('/');if(k==='map'||k==='atlas'){location.replace('atlas.html');return}
 if(k==='economy'){tab=k;cur=null;reset();document.body.className='inner usingLedger';nav(k);openLedger(id);return}
 if(k==='commands'){
   tab=k;cur=null;reset();document.body.className='inner usingRoll';nav(k);
   openCommandRoll(id);return
 }
 if(!chapters.some(v=>v[0]===k))k='home';
 let e=byId.get(id);
 if(k!==tab||!e)reset();
 const use=e?.group==='brew'?e.pot?'hand':e.second?'mix':'auto':'hand';
 const modeChanged=k==='brew'&&mode!==use;if(modeChanged){mode=use;reset()}
 const same=!modeChanged&&tab===k&&$('#list')&&e&&filterSet().includes(e);
 tab=k;cur=e;document.body.className=k==='home'?'home':'inner';
 if(k==='home'){home();if(location.hash==='#world')showHistory();return}
 if(!same){nav(k);mount()}else{
 $$('.row.active').forEach(n=>n.classList.remove('active'));
 let el=$('[data-key="'+id+'"]');el?.classList.add('active');el?.scrollIntoView({block:'nearest'});detail()}
 if(id&&cur?.id===id){
   const start=()=>{if(cur?.id!==id||tab!==k)return;window.scrollTo({top:0,behavior:'instant'});$('#paper').scrollTop=0;};
   start();requestAnimationFrame(start);
 }
 if(!id&&matchMedia('(max-width:760px)').matches&&k!=='brew')document.body.classList.add('browsing')
}
function resetList(){reset();cur=null;mount();history.replaceState(null,'','#'+tab+'/'+cur.id)}
function changeMark(v){
 const old=cur.id;store(old,{status:v});
 if($('#summary'))$('#summary').innerHTML=checks();
 const node=$('[data-key="'+old+'"]');if(node)node.outerHTML=row(cur);
 $$('[data-status]').forEach(n=>n.setAttribute('aria-pressed',String(+n.dataset.status===v)));
 if(!filterSet().includes(cur)){if(node)node.remove();$('#count').textContent=filterSet().length}
 else if(!node){$('#list').innerHTML=filterSet().map(row).join('');$('#count').textContent=filterSet().length}
 say(states[v]+' · '+cur.label)
}
document.addEventListener('click',async ev=>{
 const b=ev.target.closest('button,a');if(!b)return;const d=b.dataset;
 if(d.key){document.body.classList.remove('browsing');if(location.hash===b.hash){ev.preventDefault();if(!cur||cur.id!==d.key)route()}return}
 if(d.mode){reset();mode=d.mode;cur=null;mount();history.replaceState(null,'','#brew/'+cur.id);return}
 if(d.xyz){try{await navigator.clipboard.writeText(d.xyz);say(d.xyz.startsWith('/')?'Команда скопирована':'Координаты скопированы')}catch{say(d.xyz)}return}
 if(d.status!==undefined){changeMark(+d.status);return}
 if(b.classList.contains('outfit-turn')){
  b.setAttribute('aria-pressed',String(b.getAttribute('aria-pressed')!=='true'));return
 }
 switch(d.act){
 case 'outfits':{
  const header=document.getElementById('outfits');
  if(header){header.focus({preventScroll:true});header.closest('.wardrobe').scrollIntoView({block:'start'})}
  break;
 }
 case 'search':openSearch();break;
 case 'browse':document.body.classList.add('browsing');break;
 case 'clock':timeEnd=Date.now()+cur.time*1000;clearInterval(timerId);timerId=setInterval(timerDraw,200);timerDraw();break;
 case 'stop':timeEnd=0;clearInterval(timerId);timerDraw();break;
 case 'reset':resetList();break;
 case 'next':{let a=filterSet(),idx=a.indexOf(cur);if(!a.length){document.body.classList.add('browsing');list(true);break}
 let href='#'+tab+'/'+a[(idx+1)%a.length].id;if(location.hash===href)route();else location.hash=href;break}
 case 'favOnly':favOnly=!favOnly;b.setAttribute('aria-pressed',''+favOnly);list(true);break;
 case 'fav':{store(cur.id,{fav:!info(cur.id).fav});b.setAttribute('aria-pressed',''+info(cur.id).fav);let n=$('[data-key="'+cur.id+'"]');if(n)n.outerHTML=row(cur);if(favOnly)list();break}
 case 'report':{
 const problems=all.filter(e=>status(e.id)===2||info(e.id).note?.trim());
 if(!problems.length){say('Отметь проблему или добавь заметку к записи');break}
 const report='Нагорье · Проверка мира\n'+problems.map((e,i)=>(i+1)+'. '+e.label+' · '+e.region+(e.xyz?' · '+e.xyz.join(' '):'')+' · '+states[status(e.id)]+'\n'+(info(e.id).note?.trim()||'')+'\n'+location.origin+location.pathname+hash(e.id)).join('\n\n');
 try{await navigator.clipboard.writeText(report);say('Замечания скопированы · '+problems.length)}catch{const a=document.createElement('a');a.download='Замечания.txt';a.href=URL.createObjectURL(new Blob([report],{type:'text/plain'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}break}
 case 'export':download();break;
 case 'import':$('#upload').click();break;
 }
});
document.addEventListener('keydown',e=>{if(dialog.open||stage.firstElementChild?.shadowRoot?.querySelector('.cinema[open]'))return;
 if(tab==='commands'&&e.key==='/'&&!e.target.matches('input,textarea,select')){e.preventDefault();$('#commandQuery').focus();return}
 if(tab==='commands'&&e.key==='Escape'&&e.target.id==='commandQuery'&&e.target.value){e.preventDefault();e.target.value='';e.target.dispatchEvent(new Event('input'));return}
 if(e.key==='Escape'){if(tab!=='home')location.hash='#home';return}if(e.key==='/'&&!e.target.matches('input,textarea,select')){e.preventDefault();openSearch()}});
window.addEventListener('hashchange',route);route();
