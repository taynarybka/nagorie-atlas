'use strict';
function stopLink(id){return id==='garden'?'atlas.html#0/8241/-2357/3.5':id==='owl'?'atlas.html#0/8111/-2506/3.5':'atlas.html#fire/'+id}
function lessonRoute(id){
 const route=id==='garden'?'1154/1004':id==='owl'?'0/1002':null;
 return route?'<a href="castle.html#'+route+'/route">Путь в 3D ↗</a>':'';
}
const months=['Сентябрь','Октябрь','Ноябрь','Декабрь','Январь','Февраль','Март','Апрель','Май','Июнь','Июль','Август'];
const dates='сентября октября ноября декабря января февраля марта апреля мая июня июля августа'.split(' ');
const terms=['Осень','Зима','Весна','Лето'];
const $=id=>document.getElementById(id);
const safe=n=>Number.isSafeInteger(n)&&n>=0&&n<=335;
function readDate(o){
 if(!o||o.v!==8||typeof o.live10?.date!=='string')throw Error('Нужен экспорт Nagorie8.json после распределения.');
 const m=/^(01|08|15|22)\.(0[1-9]|1[012])\.(\d{4})$/.exec(o.live10.date);
 if(!m)throw Error('Проверь дату в файле игры.');
 const n=((+m[3]-2027)*12+(+m[2]-9))*4+(+m[1]-1)/7;
 const s=o.school;
 if(n<0||s?.course===0)throw Error('Первый курс начнётся после распределения.');
 const end=n>=336||s?.course===8;
 const day=end?335:n;
 let k=0,mode='';
 if(!end&&s?.program===2&&Number.isInteger(s.course)&&s.course>=1&&s.course<=7&&s.day===n%48+1){
  if(s.state===3)mode='Задание выполнено. Можно просмотреть пройденные шаги.';
  if(s.state===2)mode='Отложено. В гримуаре выбери «Мои задания» → «Повторить».';
  if(s.state===1&&Number.isInteger(s.step)&&s.step>=1&&s.step<=6)k=s.step-1;
  return {day:(s.course-1)*48+s.day-1,k,mode,end,full:true};
 }
 return {day,k,mode,end,full:false};
}
function info(n){
 const y=Math.floor(n/48),m=Math.floor(n%48/4),s=Math.floor(m/3);
 return {y,m,s,idx:s===3?-1:3*y+s,day:n%12+1,date:(1+7*(n%4))+' '+dates[m]+' '+(2027+y+(m>=4?1:0)),left:12-n%12,year:48-n%48};
}
function decl(n){return n+' '+(n%10===1&&n!==11?'день':n%10>=2&&n%10<=4&&!(n>=12&&n<=14)?'дня':'дней')}
let current=0,step=0,imported=null,handle=null,watching=false,serial=0;
function render(n,part,remember=false){
 if(!safe(n))return;
 current=n;
 const {y,m,s,idx,day,date,left,year}=info(n);
 const mine=imported?.day===n;
 step=Number.isInteger(part)&&part>=0&&part<=5?part:mine?imported.k:0;
 if(remember)try{localStorage.setItem('nagorie.school.date',n)}catch{}
 $('course').value=String(y);
 $('myday').hidden=!imported||mine;
 $('sourceDay').hidden=!imported;
 $('schoolyear').textContent=(2027+y)+' / '+(2028+y);
 $('date').textContent=date;
 $('prev').disabled=n===0;$('next').disabled=n===335;
 $('left').textContent=terms[s]+' · день '+day+' из 12. До конца сезона '+decl(left)+', до '+(y===6?'выпуска':'нового курса')+' '+decl(year)+' с учётом сегодняшнего дня.';
 $('grid').innerHTML=terms.map((name,t)=>{
  const first=y*48+12*t;
  const title=t===3?'Каникулы':lessons[3*y+t].title;
  return '<section class="term'+(s===t?' selected':'')+'"><button class="season" data-day="'+first+'">'+name+'<em>'+title+'</em></button>'+
   months.slice(t*3,t*3+3).map((month,j)=>'<div class="month"><span>'+month+'</span>'+[0,1,2,3].map(h=>{
    const d=first+4*j+h,label=info(d);
    return '<button data-day="'+d+'" title="'+label.date+'" aria-label="'+label.date+', день сезона '+label.day+'" '+(n===d?'aria-pressed="true"':'aria-pressed="false"')+(imported?.day===d?' class="mine"':'')+'>'+label.day+'</button>';
   }).join('')+'</div>').join('')+'</section>';
 }).join('');
 const q=lessons[idx];
 const start=Math.floor(n/12)*12+12,nextDay=s===2?start+12:start;
 const next=nextDay<336?lessons[info(nextDay).idx]:null;
 const after=next?'<div class="later">С '+info(nextDay).date+' · <button data-day="'+nextDay+'">'+next.title+'</button><br>Начало — '+fires[next.stops[0]][0]+'</div>':'<div class="later">1 сентября 2034 года · выпуск</div>';
 if(!q){
  $('lesson').innerHTML='<h2>'+(s===3&&y===6?'Последние каникулы':'Летние каникулы')+'</h2><p>Обязательных занятий нет. Можешь путешествовать или открыть отложенные задания в гримуаре.</p>'+after;
 }else{
  const loc=Math.floor(step/2),place=fires[q.stops[loc]];
  $('lesson').innerHTML='<h2>'+q.title+'</h2><p class="subject">'+q.skill+' · Чары «'+q.spell+'»</p>'+
  (mine&&imported.mode?'<p class="complete">'+imported.mode+'</p>':'')+
  '<div class="steps">Шаг '+[0,1,2,3,4,5].map(k=>'<button data-step="'+k+'" aria-label="Шаг '+(k+1)+'" aria-pressed="'+(step===k)+'">'+(k+1)+'</button>').join('')+'</div>'+
  '<p class="action">'+(step===1&&idx!==0?'Примени «'+q.spell+'». ':'')+q.tasks[step]+'</p>'+(idx===2&&loc===1?'<p><a href="atlas.html#fire/54">Начало пути · читальный зал № 54 ↗</a></p>':'')+(idx===0?'<p><a href="index.html#story/firstmark">Проходы между залами и очаг № 15 →</a></p>':'')+(idx===1&&step<2?'<p>Если камин № 12 закрыт, начни у № 54 в Читальном зале. Иди на восток к лестнице на X 8326, Z −2429. Спустись по пролётам на Y 65. Мимо лодочной станции иди на восток к гавани. По пути откроется камин № 16.</p>':'')+(idx===1&&step===3?'<p>Выбери заряд ветра и отойди от колокола на четыре блока. Наведи прицел на колокол и нажми ПКМ. В случае промаха подожди, пока колокол перестанет качаться.</p>':'')+(idx===2&&step===3?'<p>Удобряй пшеницу правой кнопкой мыши, пока колосья не станут золотистыми. Убери костную муку из руки и нажми ПКМ по растению.</p>':'')+(idx<3&&step===4?'<p>Дойди до третьей точки и открой задание заново. Выбери ответ на первой странице.</p>':'')+(step===2?'<p>Если место занято, отойди хотя бы на 12 блоков от начала чужой площадки. Оставайся рядом с целью задания. После выхода из мира повтори подготовку в журнале.</p>':'')+'<ol>'+q.stops.map((id,j)=>{
    const dest=fires[id];
    return '<li class="'+(loc===j?'here':'')+'"><button data-step="'+(j*2)+'">'+(2*j+1)+'–'+(2*j+2)+'　'+dest[0]+'</button><a href="'+stopLink(id)+'">'+(id==='garden'?'Грядки':id==='owl'?'Стойка':'Камин № '+id)+' ↗</a></li>';
  }).join('')+'</ol><div class="target"><a href="'+stopLink(q.stops[loc])+'">Показать на карте ↗</a>'+lessonRoute(q.stops[loc])+'<small>X '+place[1]+'　Y '+place[2]+'　Z '+place[3]+'</small></div><p class="note">В игре открой «Мои задания» и включи золотой след. Все шесть шагов можно пройти за один день.</p>'+after;
 }
 for(const button of $('all').querySelectorAll('button'))button.setAttribute('aria-current',+button.dataset.day===Math.floor(n/12)*12?'true':'false');
}
function jump(n,k){
 render(n,k,true);
 if(watching&&n!==imported?.day)stop('Просмотр другой даты. Сверка приостановлена.');
}
function stop(text){
 serial++;watching=false;$('watch').textContent='Следить за датой';
 if(text)$('status').textContent=text;
}
async function applyFile(file,id,loop=false){
 if(!file||file.size>12*1024*1024)throw Error('Выбери файл экспорта из папки screenshots.');
 const data=readDate(JSON.parse(await file.text()));
 if(id!==serial)return;
 const same=loop&&imported&&JSON.stringify(data)===JSON.stringify(imported);
 imported=data;
 if(!same)render(data.day,data.k,true);
 $('status').textContent=data.end?'Школа окончена. Открыт последний день каникул.':(watching?'Сверка включена · ':'Из игры · ')+info(data.day).date+(data.full?' · курс '+(info(data.day).y+1):' · укажи шаг вручную.');
}
function message(e){return e instanceof SyntaxError?'Не удалось прочитать JSON. Проверь файл экспорта.':e.message}
async function select(file,h=null){
 stop();handle=null;$('watch').hidden=true;
 const id=serial;try{await applyFile(file,id);if(id!==serial)return;handle=h;$('watch').hidden=!h||imported.end;}
 catch(e){if(id===serial)$('status').textContent=message(e)}
}
function init(){
 $('course').innerHTML=Array.from({length:7},(_,i)=>'<option value="'+i+'">'+(i+1)+' из 7</option>').join('');
 $('all').innerHTML=Array.from({length:7},(_,y)=>'<div><strong>'+(y+1)+' курс</strong>'+terms.slice(0,3).map((name,t)=>{
 const q=lessons[3*y+t];return '<button data-day="'+(y*48+12*t)+'"><small>'+name+'</small>'+q.title+'<em>'+q.stops.map(id=>fires[id][0]).join(' → ')+'</em></button>';
 }).join('')+'</div>').join('');
 $('syllabus').innerHTML=lessons.map((q,i)=>'<article><small>'+(Math.floor(i/3)+1)+' курс · '+terms[i%3]+' · '+q.skill+'</small><h3>'+q.title+'</h3><ol>'+q.tasks.map((title,k)=>{
  const id=q.stops[Math.floor(k/2)];
  return '<li>'+(k%2?'':'<a href="'+stopLink(id)+'">'+fires[id][0]+'</a> · ')+(k===1&&i!==0?'Примени «'+q.spell+'». ':k===4&&i!==0?'Ответь по уликам. ':'')+title+'</li>';
 }).join('')+'</ol></article>').join('');
 if(location.hash==='#practice')$('practice').open=true;
 $('course').onchange=e=>jump(+e.target.value*48+current%48);
 $('prev').onclick=()=>jump(current-1);
 $('next').onclick=()=>jump(current+1);
 $('myday').onclick=e=>{e.preventDefault();jump(imported.day,imported.k)};
 document.addEventListener('click',e=>{
  const b=e.target.closest('button[data-day],button[data-step]');if(!b)return;
  const all=$('all').contains(b),grid=$('grid').contains(b),isStep=b.hasAttribute('data-step');
  const sel=isStep?'[data-step="'+b.dataset.step+'"]':'.month [data-day="'+b.dataset.day+'"]';
  jump(isStep?current:+b.dataset.day,isStep?+b.dataset.step:undefined);
  if(all||grid&&matchMedia('(max-width:760px)').matches)document.querySelector('.lesson').scrollIntoView({block:'start'});
  if(!all)document.querySelector(sel)?.focus({preventScroll:true});
 });
 $('file').onchange=async e=>{if(e.target.files.length)await select(e.target.files[0]);e.target.value=''};
 $('load').onclick=async()=>{
  if(!window.showOpenFilePicker){$('file').click();return;}
  try{
   const [h]=await window.showOpenFilePicker({multiple:false,types:[{description:'Экспорт Нагорья',accept:{'application/json':['.json']}}]});
   await select(await h.getFile(),h);
  }catch(e){if(e.name!=='AbortError')$('file').click()}
 };
 $('watch').onclick=async()=>{
  if(watching){stop('Сверка остановлена.');return;}
  const id=++serial;watching=true;$('watch').textContent='Остановить сверку';
  async function check(){
   if(id!==serial)return;
   try{await applyFile(await handle.getFile(),id,true);}
   catch(e){if(id===serial)stop('Сверка остановлена. Выбери свежий файл.');return;}
   if(id===serial)setTimeout(check,5000);
  }
  await check();
 };
 let n=0;
 try{n=Number(localStorage.getItem('nagorie.school.date'))}catch{}
 render(safe(n)?n:0);
}
if(typeof document!=='undefined')init();
