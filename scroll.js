'use strict';
const rollNormal=s=>s.toLowerCase().replaceAll('ё','е').replace(/[^a-zа-я0-9]+/g,' ').trim();
const rollAliases={wallet:'деньги монеты баланс зарплата сбережения сейф заработок торговля покупки',
 'list 1':'потерялся подсказки где я куда идти старт начало письмо квест', 'list 2':'застрял потерялась вернуть назад помощь спасение старт начало',
 'term 2':'распределение шляпа факультет','term 15':'потерял потеряла палочка волшебная восстановление',
 'floo 1':'телепорт перемещение летучий порох камин путешествие','floo 2':'назад обратно','floo 3':'дом домой телепорт',
 'fifth 5':'гринготтс деньги кошелек кроны банк','london 2':'вокзал поезд железная дорога жд платформа экспресс',
 'year 11':'взаимодействие','year 2':'сюжет дальше продолжить','brew 5':'книга зелья рецепты варить котел',
 'sky12 join':'играть вдвоем заявка матч команда старт начать квиддич','sky12 leave':'выход закончить квиддич'
};
const rollTop=['list 1','wallet','list 2','floo 1','london 2','year 2','term 2','term 5','brew 5','sky12 join','sky12 leave','term 15','year 11','fifth 5','tales 1','atlas 25','floo 3'];
const rollItems=commandRows.map(([group,code,title,hint,story],id)=>{
 const short=code.replace(/^\/(trigger )?/,'').replace(' set ',' ');
 const syn=group==='floo'?'телепорт камин летучий порох':group==='brew'?'котел зелья':group==='list'?'старт лондон квест покупки вступление':group==='sky12'?'стадион вдвоем матч':'';
 const common=group==='london'?'лондон':rollNormal(commandGroups[group]);
 const specific=rollNormal([title,code,hint,syn,rollAliases[short],group==='london'&&(/поезд|экспресс|платформ|рейсы|вокзал/i.test(title+' '+hint))?'поезд вокзал жд железная дорога':'',group==='london'&&title.includes('Тисовую')?'пригород автобус':'',group==='term'&&title.includes('факультет')?'шляпа распределение':'',group==='fifth'&&title.includes('крон')?'деньги банк кошелек гринготтс':''].join(' '));
 const words=specific+' '+common;
 return {id,group,title,hint,short,code,story,words,specific,order:rollTop.includes(short)?rollTop.indexOf(short):100+id};
}).sort((a,b)=>a.order-b.order);
const lookupRoll=new Map(rollItems.map(v=>[v.id,v]));
function searchRoll(q,group='',include=false,saved=null){
 const s=rollNormal(q),tokens=s.split(' ').filter(Boolean);
 const exact=s.match(/^(?:trigger )?(list|floo|term|year|atlas|fifth|tales|brew|london) (?:set )?(\d+)$/);
 const hits=rollItems.filter(v=>{
  if((group&&group!==v.group)||(saved&&!saved.has(v.code))||v.story&&!include)return false;
  if(exact)return v.short===exact[1]+' '+Number(exact[2]);
  if(s==='sky12'&&q.trim().startsWith('/'))return v.short==='sky12';
  return tokens.every(t=>v.words.includes(t));
 });
 if(s){
  const rank=v=>v.short===s||v.code===q.trim().toLowerCase()?0:
   v.short===s.replace(/^trigger /,'')+' 1'?1:
   tokens.every(t=>rollNormal(v.title).includes(t))?2:tokens.every(t=>v.specific.includes(t))?3:4;
  hits.sort((a,b)=>rank(a)-rank(b)||a.order-b.order);
 }
 return hits;
}
function commandShortcut(q){
 const s=rollNormal(q),heading=!s||['команды','список команд','свиток команд'].some(a=>a.includes(s));
 const hits=heading?[]:searchRoll(q);
 if(!heading&&!hits.length&&!searchRoll(q,'',true).length)return '';
 const sub=heading?'Поиск и копирование игровых команд':hits.length?esc(hits[0].title)+' · '+esc(hits[0].code):'Есть совпадения среди сюжетных вариантов';
 return '<a href="#commands'+(heading?'':'/'+encodeURIComponent(q.trim()))+'">'+icon('commands')+'<span>Свиток команд<small>'+sub+'</small></span></a>';
}
function openCommandRoll(raw=''){
 let q='';try{q=decodeURIComponent(raw)}catch{}
 let group='',only=false,plot=false,faves=new Set(),shown=40;
 const favKey='nagorie.favouriteCommands';
 try{faves=new Set(JSON.parse(localStorage.getItem(favKey)||'[]'))}catch{}
 document.title='Свиток команд · Нагорье';
 const staff='<div class="rollBar" aria-hidden="true"><i></i><i></i></div>';
 const choices=Object.entries(commandGroups).map(([v,n])=>'<option value="'+v+'">'+n+'</option>').join('');
 stage.innerHTML='<section id="parchment" aria-labelledby="scrollName">'+staff+
 '<div class="rollPage"><header class="rollHead"><div class="rollCrest">'+icon('commands')+'</div><div><h1 id="scrollName">Свиток команд</h1><p>Скопируй команду, открой чат клавишей <kbd>T</kbd>, вставь её и нажми <kbd>Enter</kbd>.</p></div></header>'+
 '<div class="rollControls"><div class="rollField">'+icon('search')+'<input autocomplete="off" spellcheck="false" type="search" aria-label="Поиск по командам" id="commandQuery" placeholder="Например, камин, поезд или /sky12"><button aria-label="Очистить поиск" data-roll="clear">×</button></div>'+
 '<select aria-label="Раздел команд" id="rollGroup"><option value="">Все разделы</option>'+choices+'</select></div>'+
 '<div class="rollTools"><button aria-pressed="false" data-roll="fav">'+icon('heart')+' Избранное</button><label><input id="plot" type="checkbox"> Сюжетные варианты</label><span aria-live="polite" id="rollCount"></span></div>'+
 '<div id="rollResults" tabindex="0" role="region" aria-label="Список команд"></div></div>'+staff+'</section>';
 const field=$('#commandQuery'),list=$('#rollResults'),sel=$('#rollGroup'),check=$('#plot');
 field.value=q;
 function entry(v){
  const star=faves.has(v.code),caption=esc(v.title);
  return '<div class="cmdEntry"><div class="cmdText"><small>'+commandGroups[v.group]+(v.story?' · Реплика':'')+'</small><h2>'+caption+'</h2>'+(v.hint?'<p>'+esc(v.hint)+'</p>':'')+'</div>'+
    '<button class="cmdCopy" data-copy="'+v.id+'" aria-label="Скопировать '+v.code+'" title="Скопировать команду"><code>'+v.code+'</code>'+icon('copy')+'</button>'+
    '<button class="cmdMark" aria-label="Избранное · '+caption+'" title="Избранное" aria-pressed="'+star+'" data-star="'+v.id+'">'+icon('heart')+'</button></div>';
 }
 function refresh(reset=true){
  if(reset)shown=40;
  const pos=reset?0:list.scrollTop;
  const a=searchRoll(q,group,plot,only?faves:null);
  const hidden=plot?0:searchRoll(q,group,true,only?faves:null).length-a.length;
  const fav=stage.querySelector('[data-roll=fav]');
  fav.setAttribute('aria-pressed',String(only));
  $('#rollCount').textContent=a.length.toLocaleString('ru')+' из '+rollItems.length.toLocaleString('ru');
  stage.querySelector('[data-roll=clear]').hidden=!q;
  let html=a.slice(0,shown).map(entry).join('');
  if(!a.length&&hidden)html='<div class="missing">'+icon('book')+'<h2>Сюжетные варианты скрыты</h2><p>В результатах могут быть подсказки к заданиям.</p></div>';
  else if(!a.length)html='<div class="missing">'+icon(only?'heart':'search')+'<h2>'+(only&&!faves.size?'Избранное пока пусто':'Ничего не найдено')+'</h2><p>'+(only&&!faves.size?'Нажми на сердечко рядом с командой.':'Измени запрос или выбери другой раздел.')+'</p><button data-roll="reset">Показать все команды</button></div>';
  if(a.length>shown)html+='<button class="moreRoll" data-roll="more">Показать ещё '+Math.min(40,a.length-shown)+'</button>';
  if(hidden&&(q||!a.length))html+='<button class="moreRoll sideRoll" data-roll="plot">Показать сюжетные варианты ('+hidden+')</button>';
  list.innerHTML=html;list.scrollTop=pos;
  const link='#commands'+(q?'/'+encodeURIComponent(q):'');
  if(location.hash!==link)history.replaceState(null,'',link);
 }
 field.oninput=()=>{q=field.value;refresh()};
 sel.onchange=()=>{group=sel.value;refresh()};
 check.onchange=()=>{plot=check.checked;refresh()};
 $('#parchment').onclick=async ev=>{
  const b=ev.target.closest('button');if(!b)return;
  const d=b.dataset;
  if(d.copy!=null){
   const code=lookupRoll.get(+d.copy).code;
   try{await navigator.clipboard.writeText(code);say('Скопировано · '+code)}
   catch{const range=document.createRange();range.selectNodeContents(b.querySelector('code'));const a=getSelection();a.removeAllRanges();a.addRange(range);say('Команда выделена. Нажми Ctrl+C или ⌘C.')}
   return;
  }
  if(d.star!=null){
   const item=lookupRoll.get(+d.star);
   if(faves.has(item.code))faves.delete(item.code);else faves.add(item.code);
   try{localStorage.setItem(favKey,JSON.stringify([...faves]))}catch{say('Избранное доступно до закрытия свитка.')}
   b.setAttribute('aria-pressed',String(faves.has(item.code)));
   if(only)refresh(false);
   return;
  }
  if(d.roll==='more'){shown+=40;refresh(false);return}
  if(d.roll==='reset'){only=false;sel.value=group='';plot=check.checked=false}
  if(d.roll==='clear'||d.roll==='reset'){q=field.value='';field.focus()}
  if(d.roll==='fav')only=!only;
  if(d.roll==='plot')plot=check.checked=true;
  refresh();
 };
 refresh();
}
