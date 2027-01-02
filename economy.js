'use strict';
function ledgerLink(query){
 const q=norm(query);
 if(q&&!'сколько денег сколько крон сколько осталось где деньги экономика деньги монеты кошелек кроны крона крон магазин цены бюджет торговля банк сейф кошелька баланс зарплата заработок покупки прилавки рынок торговцы валюта wallet'.includes(q)){
  if(q.length<3||!stalls.some(s=>norm(JSON.stringify(s)).includes(q)))return '';
  return '<a href="#economy/market/'+encodeURIComponent(q)+'">'+icon('economy')+'<span>Поиск по прилавкам<small>Товары, цены и координаты</small></span></a>';
 }
 return '<a href="#economy">'+icon('economy')+'<span>Деньги и торговля<small>Кошелёк, торговля и банк</small></span></a>';
}
function krona(n){
 n=Math.abs(n);
 return n%100>=11&&n%100<=14?'крон':n%10===1?'крона':[2,3,4].includes(n%10)?'кроны':'крон';
}
function coins(n){return n+' '+krona(n)}
function commandCopy(cmd){
 return '<button class="copyCoin" data-xyz="'+cmd+'" aria-label="Скопировать '+cmd+'">'+cmd+icon('copy')+'</button>';
}
function openLedger(page){
 const topics=[['','Кошелёк'],['market','Цены и торговцы'],['bank','Заработок и банк']];
 if(!topics.some(a=>a[0]===page))page='';
 document.title='Деньги и торговля · Нагорье';
 stage.innerHTML='<article id="ledger"><div class="ledgerHead"><h1>'+icon('economy')+'Деньги и торговля</h1><div class="ledgerTabs">'+topics.map(([id,n])=>'<a '+(id===page?'aria-current="page"':'')+' href="#economy'+(id?'/'+id:'')+'">'+n+'</a>').join('')+'</div></div><div id="folio"></div></article>';
 stage.scrollTop=0;
 if(page==='market')drawMarket();
 else if(page==='bank')drawBank();
 else drawBudget();
}
function drawBudget(){
 const school=[['Завтрак',2],['Подзорная труба',5],['Мантия',8],['Перо и чернила',3],['Набор зельевара',7],['Учебники',6],['Палочка',12],['Билет на поезд',2]];
 const total=school.reduce((n,r)=>n+r[1],0);
 $('#folio').innerHTML=`<div class="cashGrid">
 <section class="purse"><div class="mint"><div><small>ПЕРВОЕ СЕНТЯБРЯ</small><h2>Карманные деньги</h2></div><img src="mint.svg" width="154" height="124" alt=""></div>
 <p>В Лондоне тебе выдают <b>80 крон</b>. На школьный список и билет уйдёт 45. Остальные можно потратить в любой лавке или оставить на потом.</p>
 <div class="math"><div><small>На старте</small><b>80</b></div><span>−</span><div><small>На школу</small><b>${total}</b></div><span>=</span><div><small>Свободно</small><b>35</b></div></div>
 <details><summary>Что входит в школьный список</summary>${school.map(([n,v])=>'<div class="costRow"><span>'+n+'</span><b>'+coins(v)+'</b></div>').join('')}<a href="#new/arrival">Маршрут по Лондону</a></details>
 <p class="fine">Если потратишь больше, школа покроет нехватку при покупке по списку. Возвращать деньги не придётся.</p>
 <p>Сколько крон осталось, видно только в личном инвентаре. По умолчанию нажми <kbd>E</kbd> (У). Сумма появится над ячейками и исчезнет, когда закроешь инвентарь.</p></section>
 <section class="notebook"><small>ПЛАН ПОКУПОК</small><h2>На что хватит?</h2>
 <p>Отметь, что хочется купить. Калькулятор не меняет баланс в игре.</p>
 <div id="extras">${[['Набор «Попутный ветер»',3],['Три книги',6],['Мандрагора',7],['Рюкзак странника',18],['Улучшение палочки',12]].map(([n,v])=>'<label><input type="checkbox" value="'+v+'"><span>'+n+'</span><strong>'+coins(v)+'</strong></label>').join('')}</div>
 <label class="bonus"><input type="checkbox" id="bonus"><span>После распределения</span><strong>+8 крон</strong></label>
 <div class="resultCash"><output aria-live="polite" id="leftCash"></output><button type="button" id="clearCash">Сбросить</button></div>
 <a href="#economy/market">Цены и адреса прилавков</a></section></div>
 <section class="ledgerTips"><h2>У прилавка</h2><p>Нажми ПКМ по продавцу, затем наведи курсор на товар. <b class="earn">Зелёный плюс</b> показывает, сколько ты получишь за сырьё. <b>Золотой минус</b> показывает цену покупки. ЛКМ по товару сразу проводит сделку за всю партию.</p><p>На всех материках платят кронами. Вдвоём у каждого свой кошелёк и свой сейф.</p></section>`;
 const count=()=>{
  const left=80-total+($('#bonus').checked?8:0)-$$('#extras input:checked').reduce((n,r)=>n+Number(r.value),0);
  $('#leftCash').textContent=(left<0?'Не хватает ':'Останется ')+coins(Math.abs(left));
  $('#leftCash').classList.toggle('over',left<0);
 };
 $$('.notebook input').forEach(el=>el.onchange=count);
 $('#clearCash').onclick=()=>{$$('.notebook input').forEach(el=>el.checked=false);count()};count();
}
const stockText=([k,title,place])=>norm([title,place,stalls[k][0],...stalls[k][1].map(a=>a[0])].join(' '));
function filterSales(q,place=''){
 const words=norm(q).split(/\s+/).filter(Boolean);
 return vendors.filter(v=>(!place||v[2]===place)&&words.every(w=>stockText(v).includes(w)));
}
function drawMarket(){
 const places=[...new Set(vendors.map(v=>v[2]))].sort((a,b)=>a.localeCompare(b,'ru'));
 $('#folio').innerHTML=`<section class="shelfTitle"><h2>Торговые ряды</h2><p>В каталоге собраны постоянные прилавки. Обычные жители с профессиями тоже торгуют за кроны. ПКМ открывает лавку, ЛКМ по товару сразу проводит сделку за всю партию.</p>
 <div class="filters"><input type="search" id="itemName" placeholder="Товар или продавец" aria-label="Найти товар или продавца"><select aria-label="Место торговли" id="town"><option value="">Все рынки</option>${places.map(n=>'<option>'+esc(n)+'</option>').join('')}</select><button id="allSales">Сбросить</button></div>
 <small id="hits" role="status"></small></section><div id="saleList"></div>`;
 const draw=()=>{
  const a=filterSales($('#itemName').value,$('#town').value);
  $('#hits').textContent='Продавцов найдено — '+a.length+' из '+vendors.length;
  const groups=new Map();
  for(const row of a){if(!groups.has(row[0]))groups.set(row[0],[]);groups.get(row[0]).push(row)}
  $('#saleList').innerHTML=[...groups].sort(([i],[j])=>i-j).map(([k,arr])=>{
   const [role,rows]=stalls[k];
   return `<section class="stock"><h3>${esc(role)}${k>=12?' · Медный берег':''}</h3>
   ${rows.map(([item,qty,n])=>'<div class="costRow"><span>'+esc(item)+(qty>1?' × '+qty:'')+'</span><b class="'+(n>0?'earn':'')+'">'+(n>0?'Продать  +':'Купить  −')+Math.abs(n)+'</b></div>').join('')}
   <details><summary>Где найти · ${arr.length}</summary>${arr.map(([,name,m,x,y,z,area,night])=>'<div class="seller"><a href="atlas.html#'+area+'/'+x+'/'+z+'/4">'+icon('pin')+esc(name||role)+' · '+esc(m)+'</a><small>'+(night===null?'Без смены':night?'18:00–04:00':'07:00–17:00')+' · X '+x+'　Y '+y+'　Z '+z+'</small></div>').join('')}</details></section>`;
  }).join('')||'<p>Совпадений нет. Попробуй часть названия или выбери все рынки.</p>';
 };
 try{$('#itemName').value=decodeURIComponent(location.hash.split('/')[2]||'')}catch{}
 $('#town').onchange=draw;$('#itemName').oninput=draw;$('#allSales').onclick=()=>{$('#town').value='';$('#itemName').value='';draw()};draw();
}
function drawBank(){
 $('#folio').innerHTML=`<div class="cashGrid"><section class="purse"><small>КАК ЗАРАБОТАТЬ</small><h2>Первые кроны</h2>
 <p>Самый простой способ — продать сырьё. Например, у писаря 12 листов бумаги принесут 4 кроны. Две партии покроют покупку трёх книг, ещё 2 кроны останутся.</p>
 ${[['Новая реликвия',1],['Пройденная глава курса',3],['18 пшеницы у травника',4],['2 осколка аметиста у чародея',6],['Продажа учебного эликсира',7],['Распределение на факультет',8]].map(([label,n])=>'<div class="costRow"><span>'+label+'</span><b class="earn">+'+coins(n)+'</b></div>').join('')}
 <a class="bankGo" href="#economy/market">Найти покупателя</a></section>
 <section class="notebook"><small>ГРИНГОТТС</small><h2>Сейф и кошелёк</h2>
 <p>Покупки оплачиваются из кошелька. В сейф можно отложить деньги на будущее. Вносить и снимать их можно по 10 крон без комиссии.</p>
 <p>Например, из 35 крон отложи 10. У тебя останется 25 на покупки. Чтобы снова потратить все 35, сначала забери вклад.</p>
 <div class="readCash"><span>Сколько в сейфе</span>${commandCopy('/trigger wallet')}</div><div class="readCash"><span>Меню банка</span>${commandCopy('/trigger fifth set 5')}</div>
 <p>Нажми на команду, затем вставь её в чат игры. Сейфом можно пользоваться и через K → Кошелёк.</p>
 <a href="#story/bank">Путеводитель по банку</a></section></div>
 <section class="ledgerTips"><h2>Что ещё встречается в игре</h2><p>Монеты мастерской и кроны в кошельке — один баланс. Баллы факультета идут в зачёт школы. Изумруды остаются драгоценными камнями. Для покупок у жителей они не нужны.</p></section>`;
 $('#folio a[href="#story/bank"]').href=hash('bank');
}
