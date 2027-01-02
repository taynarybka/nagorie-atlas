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
// The paper and the travelling rod share a single reveal distance.
function scrollBinding(){
 const end='<i><b></b></i>';
 const cylinder=end+'<span class="papyrus"></span>'+end;
 const charm='<svg viewBox="0 0 32 32" width="32" height="32" fill="none" stroke="currentColor" aria-hidden="true"><circle cx="16" cy="16" r="13"/><path d="M7 16h18M16 7v18M9 10l7-6 7 6M10 19l6 5 6-5" stroke-width="1.5"/><path d="M16 10l3 6-3 5-3-5Z" fill="currentColor"/></svg>';
 const seal='<svg aria-hidden="true" viewBox="0 0 80 80" fill="none" stroke="currentColor"><circle cx="40" cy="40" r="31"/><circle cx="40" cy="40" r="28" stroke-dasharray="1 3.4" stroke-width="2"/><path d="M51 18a23 23 0 1 0 9 33A21 21 0 0 1 51 18Z" fill="currentColor" fill-opacity=".29"/><path fill="currentColor" d="M43 20q1 14 15 16-14 1-15 17-2-15-16-17 14-1 16-16Z"/><path d="M57 21v9m-4-4h8M23 45v9m-4-4h8M39 54v8m-4-4h8"/></svg>';
 const top='<div class="rollBar fixedRod" aria-hidden="true">'+cylinder+'</div>';
 const tail='<div class="traveller"><button type="button" class="rollBar looseRod" data-roll="fold" aria-expanded="true" aria-controls="vellum" title="Свернуть свиток" aria-label="Свернуть свиток">'+cylinder+'<span class="clasp">'+charm+'</span><span class="foldLabel">Развернуть свиток</span></button><span class="gleam" aria-hidden="true"></span></div>';
 return {top,tail,seal};
}
function scrollMagic(paper){
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const face=paper.querySelector('.rollPage'),motion=paper.querySelector('.traveller'),handle=motion.querySelector('button');
 const spark=(box,x,y,dx,dy,delay,size)=>{
  const mote=document.createElement('span');
  mote.className='spellDust';mote.setAttribute('aria-hidden','true');
  Object.assign(mote.style,{left:x+'px',top:y+'px',width:size+'px',height:size+'px'});
  box.append(mote);
  const a=mote.animate([{opacity:0,transform:'scale(.1)'},{opacity:1,transform:'translate('+(dx*.25)+'px,'+(dy*.25)+'px) rotate(25deg) scale(1)',offset:.24},{opacity:0,transform:'translate('+dx+'px,'+dy+'px) rotate(85deg) scale(.3)'}],{duration:480+Math.random()*340,delay,easing:'ease-out',fill:'both'});
  a.onfinish=a.oncancel=()=>mote.remove();
 };
 function flash(el){
  if(reduced.matches||!paper.isConnected||!el.animate)return;
  const r=el.getBoundingClientRect(),p=paper.getBoundingClientRect();
  const x=r.right-p.left-r.height*.55,y=r.top-p.top+r.height*.5;
  for(let i=0;i<10;i++){
   const angle=i*Math.PI/5;
   spark(paper,x,y,Math.cos(angle)*(22+Math.random()*34),Math.sin(angle)*39-8,i*13,5+Math.random()*7);
  }
  el.animate([{boxShadow:'inset 0 0 0 1px #b58b51,0 0 16px #fbc355bf'},{boxShadow:'inset 0 0 0 1px transparent,0 0 0 transparent'}],{duration:700});
 }
 let opening,rolling;
 function unfold(open,initial=false){
  const label=open?'Свернуть свиток':'Развернуть свиток';
  handle.setAttribute('aria-expanded',String(open));handle.setAttribute('aria-label',label);handle.title=label;
  face.inert=!open;
  const now=initial?'translateY(-100%)':getComputedStyle(motion).transform;
  const mask=initial?'inset(0 0 100%)':getComputedStyle(face).clipPath;
  opening?.cancel();rolling?.cancel();
  paper.classList.toggle('folded',!open);
  motion.querySelectorAll('.spellDust').forEach(t=>t.remove());
  if(reduced.matches||!motion.animate)return;
  const opts={duration:open?940:640,easing:open?'cubic-bezier(.28,.03,.18,1)':'cubic-bezier(.52,0,.7,.7)'};
  const travel=open?'translateY(0%)':'translateY(-100%)';
  rolling=motion.animate([{transform:now==='none'?'translateY(0%)':now},{transform:travel}],opts);
  opening=face.animate([{clipPath:mask==='none'?'inset(0 0 0%)':mask},{clipPath:open?'inset(0 0 0%)':'inset(0 0 100%)'}],opts);
  if(open){
   const shine=motion.querySelector('.gleam');
   const sigil=face.querySelector('.rollCrest');
   if(sigil.offsetWidth)sigil.animate([{filter:'brightness(1)'},{filter:'brightness(1.32) drop-shadow(0 0 8px #d39144)',offset:.45},{filter:'brightness(1)'}],{duration:880,delay:260});
   shine.animate([{opacity:0},{opacity:1,offset:.25},{opacity:.75,offset:.62},{opacity:0}],opts);
   for(let i=0;i<30;i++)spark(motion,Math.random()*motion.clientWidth,motion.clientHeight-handle.offsetHeight-3,Math.random()*32-16,-14-Math.random()*80,Math.random()*710,6+Math.random()*10);
  }
 }
 handle.onclick=ev=>{ev.stopPropagation();unfold(paper.classList.contains('folded'))};
 face.addEventListener('focusin',()=>{opening?.finish();rolling?.finish()});
 unfold(true,true);
 return flash;
}


function openCommandRoll(raw=''){
 let q='';try{q=decodeURIComponent(raw)}catch{}
 let group='',only=false,plot=false,faves=new Set(),shown=40;
 const favKey='nagorie.favouriteCommands';
 try{faves=new Set(JSON.parse(localStorage.getItem(favKey)||'[]'))}catch{}
 document.title='Свиток команд · Нагорье';
 const {top,tail,seal}=scrollBinding();
 const choices=Object.entries(commandGroups).map(([v,n])=>'<option value="'+v+'">'+n+'</option>').join('');
 stage.innerHTML='<section id="parchment" aria-labelledby="scrollName">'+top+
 '<div id="vellum" class="rollPage"><header class="rollHead"><div class="rollCrest" aria-hidden="true">'+seal+'</div><div><h1 id="scrollName">Свиток команд</h1><p>Нажми на команду, чтобы скопировать. Открой чат клавишей <kbd>T</kbd>. Вставь команду и нажми <kbd>Enter</kbd>.</p></div></header>'+
 '<div class="rollControls"><div class="rollField">'+icon('search')+'<input autocomplete="off" spellcheck="false" type="search" aria-label="Поиск по командам" id="commandQuery" placeholder="Камин, поезд или /sky12"><button aria-label="Очистить поиск" data-roll="clear">×</button></div>'+
 '<select aria-label="Раздел команд" id="rollGroup"><option value="">Все разделы</option>'+choices+'</select></div>'+
 '<div class="rollTools"><button aria-pressed="false" data-roll="fav">'+icon('heart')+' Избранное</button><label><input id="plot" type="checkbox"> Сюжетные варианты</label><span aria-live="polite" id="rollCount"></span></div>'+
 '<div id="rollResults" tabindex="0" role="region" aria-label="Список команд"></div></div>'+tail+'</section>';
 const field=$('#commandQuery'),list=$('#rollResults'),sel=$('#rollGroup'),check=$('#plot');
 const flash=scrollMagic($('#parchment'));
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
   try{await navigator.clipboard.writeText(code);flash(b);say('Скопировано · '+code)}
   catch{const range=document.createRange();range.selectNodeContents(b.querySelector('code'));const a=getSelection();a.removeAllRanges();a.addRange(range);say('Команда выделена. Нажми Ctrl+C или ⌘C.')}
   return;
  }
  if(d.star!=null){
   const item=lookupRoll.get(+d.star);
   if(faves.has(item.code))faves.delete(item.code);else faves.add(item.code);
   try{localStorage.setItem(favKey,JSON.stringify([...faves]))}catch{say('Избранное доступно до закрытия свитка.')}
   b.setAttribute('aria-pressed',String(faves.has(item.code)));
   if(faves.has(item.code))flash(b);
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
