'use strict';
const by=id=>document.getElementById(id);
const {people,gifts,weddings,dates}=stories;
const traits={loyal:['Верный','−2 доверия за каждый случай. После третьего пара расстаётся.'],one:['Однолюб','−4 доверия за каждый случай. После второго пара расстаётся. Обычное повторное признание не сработает.'],jealous:['Ревнивый','−2 доверия за каждый случай. После второго пара расстаётся.'],free:['Свободный','Другие встречи, подарки и приглашения не снижают доверие.']};
const safe=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const norm=v=>v.toLocaleLowerCase('ru').replaceAll('ё','е');
const opt=(k,v,t)=>by(k).add(new Option(t,v));
for(const v of new Set(people.map(a=>a.group)))opt('group',v,v);
for(const [v,t] of Object.entries(traits))opt('temper',v,t[0]);
for(const [v,t] of Object.entries(gifts).sort((a,b)=>a[1][0].localeCompare(b[1][0],'ru')))opt('gift',v,t[0]);
const entry=a=>[a.name,a.role,a.group,a.start,...a.options,...a.years,...gifts[a.gift],a.place,a.delivery,a.bio,a.date,traits[a.temper][0]].map(v=>norm(v||'')).join(' ');
const terms=people.map(entry);
const art=(id,mode='pose')=>'<span class="art" role="img" aria-label="'+safe(people[id].name)+'" style="--art:url(portraits/'+mode+Math.floor(id/18)+'.png);--x:'+id%6*20+'%;--y:'+Math.floor(id%18/6)*50+'%"></span>';
const grid=by('grid'),dialog=by('detail');
let visible=[],chosen=0,fromList=false;
function render(){
 let q=norm(by('search').value.trim()).split(/\s+/);
 visible=people.filter(a=>['group','temper','gift'].every(k=>!by(k).value||a[k]===by(k).value)&&q.every(w=>terms[a.id].includes(w)));
 by('count').textContent='Найдено '+visible.length+' из '+people.length;
 grid.innerHTML=visible.map(a=>'<a class="tile" href="#hero-'+(a.id+1)+'">'+art(a.id)+'<span class="source">'+safe(a.group)+'</span><strong>'+safe(a.name)+'</strong><span class="role">'+safe(a.role)+'</span><span class="gift">'+safe(gifts[a.gift][0])+'</span></a>').join('')||'<p>Совпадений нет. Измени запрос или сбрось фильтры.</p>';
}
function reset(){for(const k of ['search','temper','group','gift'])by(k).value='';render()}
by('filter').oninput=render;by('reset').onclick=reset;
const line=t=>'<p>'+safe(t)+'</p>';
const spoiler=(label,inside)=>'<details><summary>'+safe(label)+'</summary>'+inside+'</details>';
function show(a){
 if(!a)return;
 chosen=a.id;
 const school=a.id<24, teacher=a.id>=124, [gift,where]=gifts[a.gift], [nature,loss]=traits[a.temper];
 const hint=(school||teacher)?'Открой «Мои задания» в гримуаре и включи золотой след. Выполни поручение своего курса. Если указаны две точки, в первой нажми «Отметить начало пути». У цели открой задание ещё раз. Для движения нажми «Начать действие на месте», затем выполни его за 30 секунд. Для проверки предмета возьми его в основную руку и нажми «Проверить на месте». Предмет останется у тебя.':'Подойди к герою на расстояние до пяти блоков и ответь на вопрос в карточке. Если ошибёшься, открой карточку снова.';
 const ending=school?line(a.final[0])+line('На память останется предмет «'+a.reward+'».'):line('Только для двоих · '+a.final[0])+line('Открытая история · '+a.final[1]);
 const start=school?'Ориентир для финала':'Место встречи';
 const btn=school?'В гримуаре выбери «Найти сейчас». Ученик меняет место по расписанию. Поговори пустой рукой и выбери ответ. После знакомства в журнале появится поручение.':'В гримуаре нажми «Вести к цели». У очага ищи героя со знаком ✉ и поговори пустой рукой. После ответа появится задание в журнале.';
 by('card').innerHTML='<div class="identity"><button id="portrait" aria-label="Сменить портрет">'+art(a.id)+'</button><div><div class="kicker">'+safe(a.group)+'</div><h2 id="name">'+safe(a.name)+'</h2>'+line(a.role+(a.age?' · '+a.age:''))+'<button id="swap">Другой портрет</button></div></div>'+
 '<div class="facts"><div><small>Любимый подарок</small><strong>'+safe(gift)+'</strong>'+line(where)+'</div><div><small>Характер</small><strong>'+nature+'</strong>'+line(loss)+'</div></div>'+
 line(school?'После годового дела выбери подарок в нижнем ряду и нажми Shift + ПКМ по персонажу.':'После годового дела подойди к герою с подарком в инвентаре и нажми «Подарок» в карточке.')+
 '<h3>Первая встреча</h3>'+line(start+' · '+a.place)+(school?'':'<div class="backlinks"><a href="atlas.html#meet/'+(a.id-24)+'">Показать место встречи на карте →</a></div>')+line(btn)+line(a.start)+(a.proof?line('Для варианта с предметом положи его в рюкзак и освободи руку. Предмет останется у тебя. Годовой подарок вручается отдельно.'):'')+
 spoiler('Ответы и доверие',a.options.map((x,j)=>'<p><b>+'+(j===a.best?3:2)+'</b> '+safe(x)+'</p>'+(school?line(a.replies[j]):'')).join('')+(school?'':line(a.replies[0])))+
 '<h3>'+(a.years.length===7?'Задания по курсам':'Годовое дело')+'</h3>'+line(hint)+
 (a.years.length===7?'<ol class="years">'+a.years.map(x=>'<li>'+safe(x)+'</li>').join('')+'</ol>':line(a.years[0])+spoiler('Решение годового дела',line(a.solution)))+
 '<h3>Развитие отношений</h3>'+line('Можно остаться друзьями. Для признания нужны свободное сердце, годовое дело и любимый подарок в этом году. Подарок даёт 2 доверия.'+(school?' Для дополнительной встречи выбери торт и нажми Shift + ПКМ по герою. Это ещё 2 доверия раз в игровой день.':' В карточке героя можно выбрать встречу раз за игровой день. Она даёт ещё 2 доверия.'))+line(school?'До четвёртого курса — дружба. Для признания нужны доверие 6 и красный тюльпан. Финал доступен с шестого курса у камина встречи.':(teacher?'Пара с четвёртого курса, финал с шестого. ':'')+'Для признания нужно доверие 6. Рядом с героем выбери «Признание · стать парой». Встреча — '+a.date+'.')+
 line('Для финала нужны доверие 5, годовое дело и подарок в текущем году.')+
 (a.bio?spoiler('Биография и встречи',line(a.bio)+a.story.map(line).join('')):'')+
 spoiler('Метки и рейтинг истории',line(a.rating+' · '+a.genre)+line(a.tags.join(' · ')))+
 spoiler('Финал со спойлерами',(a.bad?'<p><b>Горький финал</b></p>':'')+ending)+
 '<div class="backlinks"><a href="#forget">Зелье забытья</a><a href="#family">Семейная книга</a></div>';
 let second=false;by('portrait').onclick=by('swap').onclick=()=>{second=!second;by('portrait').innerHTML=art(a.id,second?'plate':'pose');by('swap').textContent=second?'В действии':'Другой портрет'};
 if(!dialog.open)dialog.showModal();dialog.scrollTop=0;
 by('prev').disabled=by('next').disabled=visible.length<2;
}
function route(){
 const m=location.hash.match(/^#hero-(\d+)$/);
 if(m&&people[+m[1]-1])show(people[+m[1]-1]);
 else{if(dialog.open)dialog.close();fromList=false;if(location.hash)document.getElementById(location.hash.slice(1))?.scrollIntoView()}
}
grid.addEventListener('click',e=>{if(e.target.closest('a'))fromList=true});
function closeCard(){if(fromList){fromList=false;history.back()}else{dialog.close();history.replaceState(null,'','#list')}}
by('close').onclick=closeCard;
dialog.oncancel=e=>{e.preventDefault();closeCard()};
dialog.onclick=e=>{if(e.target===dialog){const b=dialog.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)closeCard()}};
function move(n){if(visible.length<2)return;const a=visible[(visible.findIndex(a=>a.id===chosen)+visible.length+n)%visible.length];history.replaceState(null,'','#hero-'+(a.id+1));show(a)}
by('prev').onclick=()=>move(-1);by('next').onclick=()=>move(1);
dialog.onkeydown=e=>{if(e.key==='ArrowLeft')move(-1);if(e.key==='ArrowRight')move(1)};
by('dates').innerHTML=dates.map(x=>'<li>'+safe(x)+'</li>').join('');
by('venues').innerHTML=weddings.map(([name,x,y,z,t])=>'<h3>'+safe(name)+'</h3>'+line([x,y,z].join(' · '))+line(t)).join('');
window.addEventListener('hashchange',route);render();route();
