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
function home(){
 document.title='Нагорье · Полевой справочник';
 bar.innerHTML=`<a class="imprint" href="#home"><img src="ridge.svg" alt=""><span>Нагорье</span></a><a href="#commands">Команды</a>${searchBtn()}`;
 const contents = [
 ['calendar.html','Календарь','Куда идти на каждом курсе'],
 ['love.html','Личные истории','Знакомства, задания и подарки'],
 ['#story','Задания','С чего начать и к кому идти'],
 ['#path','Путешествия','Поезда, лодки и камины'],
 ['#life','Жизнь в школе','Учёба, заклинания и быт'],
 ['#brew','Зельеварение','Ингредиенты и рецепты'],
 ['animals.html','Звери и биомы','Где искать и как приручать'],
 ['sports.html','Спорт','Площадки и правила игр'],
 ['#economy','Торговля','Товары и цены']
 ];
 stage.innerHTML=`<div class="folio">
 <h1>Полевой справочник</h1>
 <div class="spread">
 <article class="plateMap"><a href="atlas.html#0/8250/-2500/1.3/0" class="window" aria-label="Хогвартс в атласе"><div class="quadrants">${['15_-6','16_-6','15_-5','16_-5'].map(x=>'<img alt="" src="tiles/'+x+'.webp">').join('')}<span>Хогвартс</span></div></a>
 <div class="caption"><a href="atlas.html">Открыть атлас ↗</a><small>X 8250　Z −2500</small></div>
 <div class="nearby"><a href="castle.html">Хогвартс в 3D</a> <a href="atlas.html#fire">Камины</a><a href="atlas.html#slice/hall">Зал распределения</a><a href="fate.html">Материки</a></div>
 </article>
 <nav class="contents" aria-label="Разделы справочника">${contents.map(([href,t,d])=>'<a href="'+href+'"><span>'+t+'</span><small>'+d+'</small></a>').join('')}</nav>
 </div>
 <nav class="marginNotes"><a href="animals.html#tower">Башня фамильяров</a><a href="fate.html#diary">Хроника</a><a href="#new">Обновления</a><a href="#check">Мои отметки <b id="totals">${ok()} / ${all.length}</b><progress max="${all.length}" value="${ok()}"></progress></a></nav>
 <details class="notes"><summary>Что изменилось в сборке 13.9.0-night</summary>
 <p>Большая железная дорога замкнулась в кольцо. На станции сядь в вагонетку и нажми кнопку отправления. До Северного разъезда по-прежнему можно доехать из Хогсмида.</p>
 <p>Уагаду, Двор ткачей, Курган эха и Египет теперь ищи на западе. Зимой в мире идёт снег. В школьных спальнях появились кровати и личные сундуки.</p>
 <p>После распределения ты получишь форму своего факультета. Нажми N, чтобы включить золотой след. Если свернёшь с пути, маршрут перестроится.</p>
 <p>После гибели у тебя останутся надетая броня, палочка, инструменты, мешочки, книги и именные вещи. Остальные предметы могут выпасть с вероятностью 30 %. Найти их поможет метка на карте. Новую палочку и школьные принадлежности можно купить в Косом переулке.</p>
 </details></div>`;
}
function nav(group){
 bar.innerHTML=`<a class="brand" aria-label="Главное меню Нагорья" href="#home">${icon('book')}<span>Нагорье</span></a><nav>${[['map','Атлас мира'],['calendar','Календарь'],['love','Личные истории'],['commands','Команды'],['sports','Спорт'],['animals','Звери'],['economy','Экономика'],...chapters].map(([k,n])=>`<a href="${k==='map'?'atlas.html':k==='calendar'?'calendar.html':k==='love'?'love.html':k==='animals'?'animals.html':k==='sports'?'sports.html':'#'+k}" ${k===group?'aria-current="page"':''}>${({new:'Обновления',path:'Пути',life:'Мир',check:'Проверка',brew:'Зелья'})[k]||n}</a>`).join('')}</nav>${searchBtn()}`;
 bar.querySelector('[aria-current]')?.scrollIntoView({block:'nearest',inline:'center'})
}
let sectionFilter='',tab='',cur=null,filter='',kind='all',mode='hand',pot='',favOnly=false,last='',timeEnd=0,timerId=null;
const chapter=k=>chapters.find(i=>i[0]===k)?.[1]||'Атлас мира';
const searchText=e=>norm([e.label,e.effect,e.region,e.where,e.ing?.join(' '),e.xyz?.join(' '),e.steps?.join(' '),e.expect,e.no].join(' '));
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
 stage.innerHTML=`<div class="workspace"><aside id="shelf"><h1>${chapter(tab)} <sup id="count"></sup></h1>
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
function guide(e){return `<div class="lead">${e.pic?'<img src="'+e.pic+'" alt="'+(e.id==='arrival'?'Билет из Лондона в Хогвартс. Платформа 9¾':'Вид локации')+'" class="scene" style="object-fit:contain;max-height:340px">':''}<div class="where"><small>Где начать</small><p>${e.where}</p><div class="line links">${coords(e.xyz)}<a class="btn" href="${e.link}">${icon(e.link[0]==='#'?'brew':'pin')}${e.link[0]==='#'?'Формулы':e.link.includes('diary')?'Хроника':e.link.includes('?journal')?'Полевой журнал':'На карте'}</a>${['sorting','mana'].includes(e.id)?'<a class="btn" href="#new/houses">Дары факультетов</a>':''}${['sorting','houses'].includes(e.id)?'<a class="btn" href="#new/mana">Как работает мана</a>':''}${e.id==='arrival'||e.id==='sorting'?'<a class="btn" href="#new/brooms">Урок полётов</a>':''}${e.id==='arrival'?'<a class="btn" href="#new/sorting">Как выбирают факультет</a><a class="btn" href="atlas.html#walk/181/172">Путь за покупками</a><a class="btn" href="#commands/list">'+icon('commands')+' Команды вступления</a><a class="btn" href="atlas.html#slice/start">'+icon('map')+' Двор без крыши</a>':''}${e.id==='geo'?'<a class="btn" href="atlas.html?journal=pano#amethyst">Панорама 360°</a>':''}</div></div></div>
 ${e.id==='duo'?'<div class="line links"><a class="btn" href="#new/setup">Установка</a><a class="btn" href="#new/shared">Общие улики</a><a class="btn" href="#new/cup">Квиддич</a></div>':''}${e.pic?.startsWith('view13-')?'<small>Вид по блокам сохранения · материалы и свет упрощены</small>':''}<h3>Что сделать</h3><ol>${e.steps.map(s=>'<li>'+s+'</li>').join('')}</ol><div class="result"><small>Ожидаемый результат</small><p>${e.expect}</p></div>`}
function review(e){
 return `<section id="review"><div class="line"><h3>Моя проверка</h3><button data-act="next" class="plain">Дальше по списку</button></div>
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
 if(e.second)setupPair(e);if(e.pot)timerDraw()
}

const material=ingredientArt;
function heat(i){return '<span class="heat h'+i+'">'+(i?icon('fire').repeat(i):icon('drop'))+['Холодная вода','Слабый · 1','Средний · 2','Сильный · 3'][i]+'</span>'}
function brewingTime(s){return s===0?'сразу':s<60?s+' с':Math.floor(s/60)+' мин'+(s%60?' '+s%60+' с':'')}
function brew(e){
 const x=8128+10*Math.floor((e.no-1)/8);
 return `<div class="brewRoute"><a href="atlas.html#0/8138/-2438/3">${icon('pin')} Мастерская трёх котлов</a><span>K · Зельеварение · В зал</span></div>
 ${e.no>20?'<p class="notice">Для доступа свари восемь разных зелий или открой эту формулу вольной варкой.</p>':''}
 <div class="line"><h3>Добавляй по порядку</h3><span class="hint">По 1 шт. · <kbd>B</kbd> управление</span></div>
 <div class="ingredients">${e.ing.map((v,i)=>`<label class="ingredient"><input type="checkbox" aria-label="Добавлено — ${v}"><span class="seq">${i+1}</span>${material(v)}<b>${v}</b>${heat(e.heat[i])}</label>`).join('')}</div>
 <div class="tech"><div><h3>Помешивание</h3><div class="turns">${e.turns.map((v,i)=>`<label title="${i+1}. ${v==='↻'?'По часовой стрелке':'Против часовой стрелки'}"><input type="checkbox" aria-label="Шаг ${i+1}, ${v==='↻'?'по часовой':'против часовой'}"><span>${v}</span>${v==='↻'?'Палка':'Бамбук'}</label>`).join('')}</div><p>↻ по часовой　 ↺ против часовой</p></div>
 <div class="timer"><h3>Выдержка</h3>${heat(e.heat[2])}<div class="timerBox"><b id="secs"></b><button data-act="clock">Старт</button><button class="plain" data-act="stop">Сброс</button></div><div id="phase" role="status"></div></div></div>
 <p class="notice">После звонка нажми ПКМ по котлу с пустым пузырьком. На идеальный розлив есть <b>12 секунд</b>.</p>
 <details ${e.no===1?'open':''}><summary>У котла · управление и награда</summary><p>Встань рядом с котлом. В гримуаре открой «Зельеварение», «Книга рецептов» и «Начать у котла». Вода поступит сама. Добавляй предметы правой кнопкой мыши или через B и «Добавить из руки».</p>
 <p>Поставь нужный огонь до добавления следующего ингредиента. Жар меняется на ступень в секунду. При помешивании и выдержке сохрани последний жар. Таймер на сайте запускай после последнего оборота. Если игра на паузе, ориентируйся на звонок в игре.</p>
 <p>Специализация «${e.pot}» даёт 2 дополнительные кроны за мастерскую порцию. Остальные котлы тоже подходят.</p>${coords([x,23,-2429])}</details>
 <details><summary>Эффекты, усилители и ошибки</summary><p>Обычная порция · ${e.effect.split(', ').map((s,i)=>s+' — '+brewingTime(e.durs[i])).join(' · ')}</p><p>До розлива можно применить один усилитель. Редстоун продлевает эффекты, светокаменная пыль усиливает основной эффект или его длительность, а порох даёт взрывное зелье.</p><p>Если смесь испорчена, один раз её можно спасти обычным блоком льда с потерей качества.</p></details>`
}
function automatic(e){
 const amounts={};for(const i of e.ing)amounts[i]=(amounts[i]||0)+1;
 const opts=autoMix.map(r=>'<option value="'+r.id+'">'+r.label+'</option>').join('');
 return `<div class="brewRoute">K · Мастерская · Алхимия<span>Действие · ${brewingTime(e.time)}</span></div>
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
function find(){
 let q=$('#seek').value;
 let matches=(q?all.filter(e=>searchText(e).includes(norm(q))):[entries[0],manual[0],...entries.filter(e=>e.group==='path')]);
 const onMap=q.trim()?mapLocations.filter(([n,k,url,x,z])=>norm(n+' '+k+' '+x+' '+z).includes(norm(q))):[];
 const inBook=matches.map(e=>`<a href="${hash(e.id)}">${icon(e.group)}<span>${e.label}<small>${e.region} · ${e.effect||chapter(e.group)}</small></span></a>`).join('');
 const links=onMap.map(([n,k,url,x,z])=>`<a href="${esc(url)}">${icon('pin')}<span>${esc(n)}<small>${esc(k)} · X ${x}　Z ${z}</small></span></a>`).join('');
 const castleLink=!q.trim()||['хогвартс в 3d','хогвартс 3д','объемная карта','карта замка','этажи','срезы','комнаты','лестницы'].some(v=>v.includes(norm(q.trim())))?'<a href="castle.html">'+icon('map')+'<span>Хогвартс в 3D<small>Комнаты, этажи и пути по замку</small></span></a>':'';
 const mapLink=!q.trim()||['атлас мира','карта мира','интерактивная карта','этажи','срезы'].some(v=>v.includes(norm(q.trim())))?'<a href="atlas.html">'+icon('map')+'<span>Атлас мира<small>Четыре материка · Маршруты и срезы</small></span></a>':'';
 $('#matches').innerHTML=(!q.trim()||'бестиарий звери биомы животные болота клювокрыл дракон инкубатор яйцо разведение змея василиск метла полёт доверие питомцы рыбы природа'.includes(norm(q.trim()))?'<a href="animals.html">'+icon('book')+'<span>Звери и биомы<small>Портреты, разведение и полёты</small></span></a>':'')+((!q.trim()||'спорт игры правила квиддич кольца метла тренировка кубок балет лилий диск ледяное кольцо силовой круг след зверя танец тайфуна трасса молний гонки школы'.includes(norm(q.trim()))?'<a href="sports.html">'+icon('star')+'<span>Спорт шести школ<small>Площадки, правила и управление</small></span></a>':'')+ledgerLink(q)+commandShortcut(q)+castleLink+mapLink+inBook+(links?'<h3>На картах · '+onMap.length+'</h3>'+links:''))||'<p>Совпадений нет. Попробуй другое слово.</p>';
 $('#matches').scrollTop=0;
}
function openSearch(){dialog.showModal();$('#seek').value='';find();$('#seek').focus()}
$('#seek').oninput=find;
$('#matches').onclick=ev=>{if(ev.target.closest('a')){filter='';pot='';kind='all';favOnly=false;dialog.close();document.body.classList.remove('browsing')}};
function reset(){sectionFilter='';filter='';kind='all';pot='';favOnly=false}
function route(){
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
 if(k==='home'){home();return}
 if(!same){nav(k);mount()}else{
 $$('.row.active').forEach(n=>n.classList.remove('active'));
 let el=$('[data-key="'+id+'"]');el?.classList.add('active');el?.scrollIntoView({block:'nearest'});detail()}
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
 switch(d.act){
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
 const report='Нагорье 13.6.1 · Проверка мира\n'+problems.map((e,i)=>(i+1)+'. '+e.label+' · '+e.region+(e.xyz?' · '+e.xyz.join(' '):'')+' · '+states[status(e.id)]+'\n'+(info(e.id).note?.trim()||'')+'\n'+location.origin+location.pathname+hash(e.id)).join('\n\n');
 try{await navigator.clipboard.writeText(report);say('Замечания скопированы · '+problems.length)}catch{const a=document.createElement('a');a.download='Замечания.txt';a.href=URL.createObjectURL(new Blob([report],{type:'text/plain'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}break}
 case 'export':download();break;
 case 'import':$('#upload').click();break;
 }
});
document.addEventListener('keydown',e=>{if(dialog.open)return;
 if(tab==='commands'&&e.key==='/'&&!e.target.matches('input,textarea,select')){e.preventDefault();$('#commandQuery').focus();return}
 if(tab==='commands'&&e.key==='Escape'&&e.target.id==='commandQuery'&&e.target.value){e.preventDefault();e.target.value='';e.target.dispatchEvent(new Event('input'));return}
 if(e.key==='Escape'){if(tab!=='home')location.hash='#home';return}if(e.key==='/'&&!e.target.matches('input,textarea,select')){e.preventDefault();openSearch()}});
window.addEventListener('hashchange',route);route();
