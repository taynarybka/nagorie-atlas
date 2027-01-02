const $=q=>document.querySelector(q),$$=q=>[...document.querySelectorAll(q)];
let coat=0,air=false;
function pose(){
 const n=$$('[data-c]')[coat].textContent;
 $('#coat').src='fauna/'+(air?'air':'land')+coat+'.webp';$('#coat').alt='Клювокрыл '+n+(air?' в полёте':' на земле');
 $('#pose').textContent=air?'На земле ↓':'В полёте ↗';$('#pose').setAttribute('aria-pressed',air);
 $$('[data-c]').forEach((b,i)=>b.setAttribute('aria-pressed',i===coat));
 $('#lawn').textContent=['Лужайка у школы','Круг следопытов','Ясли заповедника'][coat]+' ↗';
 $('#lawn').href='atlas.html#11/'+['8277/-2522','7898/-3220','8966/754'][coat]+'/4';
}
$('#pose').onclick=()=>{air=!air;pose()};$$('[data-c]').forEach(b=>b.onclick=()=>{coat=+b.dataset.c;pose()});
$('#compare').onclick=()=>{
 const model=$('#model'),show=model.hidden;
 model.hidden=!show;$('#sketch').hidden=show;
 $('#compare').textContent=show?'Гравюра':'Вид в игре';
 $('#compare').setAttribute('aria-pressed',String(show));
};
const norm=s=>s.toLowerCase().replaceAll('ё','е').trim();
const pages=$$('#items article'), size=6, key='nagorie.encounters.v1';
let tag='Все',page=0,seen=new Set();
function temporary(){
 $('#storage').textContent='Отметки доступны до закрытия страницы';
}
try{
 const ids=JSON.parse(localStorage.getItem(key)||'[]');
 seen=new Set(pages.filter(a=>ids.includes(a.id)).map(a=>a.id));
}catch{temporary()}
function bookmark(card){
 const btn=card.querySelector('.mark'),checked=seen.has(card.id),name=card.querySelector('h3').textContent;
 btn.setAttribute('aria-pressed',String(checked));
 btn.title=(checked?'Убрать отметку о встрече':'Отметить встречу')+' · '+name;
 btn.setAttribute('aria-label',btn.title);
 btn.querySelector('span').textContent=checked?'Встречено':'Отметить';
}
const book=$('#items'),leaves=[],notes=new Map();
const ornament='<svg aria-hidden="true" viewBox="0 0 94 18"><path d="M1 9h30q8 0 10-2l6-6 6 6q2 2 10 2h30M27 9q12-9 20 8 8-17 20-8M40 9l7-4 7 4-7 4z"/></svg>';
for(let side=0;side<2;side++){
 const sheet=document.createElement('div');
 sheet.className='vellum '+(side?'recto':'verso');
 sheet.innerHTML='<div class="running"><span></span>'+ornament+'</div><div class="entries"></div><div class="folioNo"></div>';
 book.append(sheet);leaves.push(sheet)
}
const letter=$('#letter').content.firstElementChild;
const engraving=document.createElement('div');
engraving.className='endplate';
engraving.innerHTML='<img loading="lazy" src="fauna/hippogriff-plate.webp" alt=""><b>Клювокрыл</b>'+ornament;
const detail=$('#fieldNote');
function openNote(card){
 const clone=notes.get(card).cloneNode(true),img=card.querySelector('img').cloneNode();
 img.loading='eager';clone.querySelector('h3').id='animalTitle';
 $('#noteBody').replaceChildren(img,clone);
 detail.showModal();detail.scrollTop=0;
}
$('#closeNote').onclick=()=>detail.close();
detail.addEventListener('click',e=>{
 if(e.target.closest('a'))detail.close();
 if(e.target===detail){
  const r=detail.getBoundingClientRect();
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)detail.close();
 }
});
const shortNotes={
 pet1:'Присядь и нажми ПКМ пустой рукой. При доверии 2 можно летать.',
 pet2:'Впервые появляется с 20:00 до 01:00. Даёт ночное зрение и умеет летать.',
 pet8:'Защищает от огня. Яйцо стоит 12 крон.',
 dragon10:'Если вылечить и отпустить, поможет при тяжёлом ранении.',
};
function entry(card){
 const copy=card.querySelector('.caption'),title=copy.querySelector('h3');
 notes.set(card,copy.cloneNode(true));
 const button=document.createElement('button');
 button.type='button';button.className='openEntry';button.setAttribute('aria-haspopup','dialog');
 button.textContent=title.textContent;button.onclick=()=>openNote(card);
 title.replaceChildren(button);
 const intro=copy.querySelector('p'),brief=document.createElement('div');
 brief.className='precis';
 let text=shortNotes[card.id]||intro.textContent;
 if(card.dataset.group==='Фамильяры')text=text.split('. ').at(-1);
 if(text.length>100)text=text.split(/(?<=\.) /)[0];
 if(card.id==='snake')text='Прямой взгляд замедляет. Подойди, глядя вниз.';
 brief.textContent=text;
 copy.append(brief);
 if(copy.querySelector('.pos'))copy.append(copy.querySelector('.pos'));
}
function layout(max){
 book.hidden=!visible.length;
 const last=matches===pages.length&&page===max-1;
 leaves.forEach((s,i)=>{
  const animals=visible.slice(3*i,3*i+3),entries=s.querySelector('.entries');
  s.querySelector('.running span').textContent=animals.length?[...new Set(animals.map(a=>a.dataset.group))].join(' · '):last?'Письмо читателю':'Нагорье';
  s.querySelector('.folioNo').textContent=String(page*2+i+1).padStart(2,'0');
  if(animals.length){
   if(entries.children.length!==animals.length||animals.some((a,n)=>entries.children[n]!==a))entries.replaceChildren(...animals);
  }else if(i)entries.replaceChildren(last?letter:engraving);
 });
 const pick=$('#spreads');
 if(pick.options.length!==max){
  pick.replaceChildren(...Array.from({length:max},(_,i)=>new Option('Разворот '+(i+1)+' из '+max,i)))
 }
 pick.value=String(page);pick.disabled=max===1;
 $('#backLeaf').disabled=page===0;$('#forwardLeaf').disabled=page>=max-1;
 $('#browse').hidden=max===1;
}


let matches=0;
pages.forEach((card,i)=>{
 entry(card);
 const art=card.querySelector('.portrait');
 art.insertAdjacentHTML('beforeend','<div class="line"><span>№ '+String(i+1).padStart(2,'0')+'</span><button type="button" class="mark"><span></span><svg aria-hidden="true" viewBox="0 0 20 24"><path d="M3 2h14v19l-7-5-7 5z"/></svg></button></div>');
 bookmark(card);
 art.querySelector('button').onclick=()=>{
  const idx=visible.indexOf(card);
  if(seen.has(card.id))seen.delete(card.id);else seen.add(card.id);
  try{localStorage.setItem(key,JSON.stringify([...seen]))}catch{temporary()}
  bookmark(card);render();
  if(card.hidden)(visible[Math.min(idx,visible.length-1)]?.querySelector('.mark')||$('#reset')).focus();
 };
});
let visible=[];
function render(){
 const q=norm($('#query').value).split(/\s+/),mode=$('#progress').value;
 const found=pages.filter(card=>{
  if(tag!=='Все'&&card.dataset.group!==tag)return false;
  if(mode!=='all'&&(mode==='seen')!==seen.has(card.id))return false;
  const text=norm(notes.get(card).textContent+' '+card.dataset.group);
  return q.every(word=>text.includes(word));
 });
 const n=found.length,max=Math.max(1,Math.ceil(n/size));
 page=Math.min(page,max-1);
 visible=found.slice(page*size,(page+1)*size);
 matches=n;
 pages.forEach(card=>{
  card.hidden=!visible.includes(card);
  if(card.hidden&&card.parentElement!==book)book.append(card);
 });
 layout(max);
 $('#num').textContent=n;$('#count').textContent=seen.size;
 $('#nothing').hidden=n!==0;
 $('#nothing span').textContent=mode==='seen'&&!seen.size?'Отметь встречу закладкой на портрете зверя.':'Никого не нашлось.';
 $('.paging').hidden=max===1;$('#leaf').textContent='Разворот '+(page+1)+' из '+max;
 $('#prev').disabled=!page;$('#next').disabled=page===max-1;
 $$('[data-tag]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.tag===tag));
}
function reset(category='Все'){
 tag=category;page=0;$('#query').value='';$('#progress').value='all';render()
}
function start(){page=0;render();if(/^#spread/.test(location.hash))history.replaceState(null,'','#catalog')}
$$('[data-tag]').forEach(b=>b.onclick=()=>{tag=b.dataset.tag;start()});
$('#query').oninput=start;$('#progress').onchange=start;
$('#reset').onclick=()=>{reset();$('#query').focus()};
function turn(by){
 const next=page+by;
 if(next<0||next>=Math.ceil(matches/size)||!by)return;
 page=next;render();
 if(tag==='Все'&&!$('#query').value.trim()&&$('#progress').value==='all'){
  history.replaceState(null,'','#spread'+(page+1));
 }
 const top=$('.summary');
 if(top.getBoundingClientRect().top<0||book.getBoundingClientRect().bottom>innerHeight)top.scrollIntoView({block:'start'});
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
  const sheet=leaves[by>0?1:0];
  sheet.animate([{transform:'perspective(1400px) rotateY('+(by>0?-17:17)+'deg)',filter:'brightness(.85)'},{transform:'none',filter:'brightness(1)'}],{duration:270,easing:'ease-out'});
 }
}
$('#prev').onclick=$('#backLeaf').onclick=()=>turn(-1);
$('#next').onclick=$('#forwardLeaf').onclick=()=>turn(1);
$('#spreads').onchange=e=>turn(+e.target.value-page);
document.addEventListener('keydown',e=>{
 if(e.altKey||e.ctrlKey||e.metaKey||detail.open||e.target.closest('input,select,textarea,[contenteditable]'))return;
 const box=book.getBoundingClientRect();
 if(book.hidden||box.top>innerHeight*.65||box.bottom<innerHeight*.35)return;
 if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();turn(e.key==='ArrowRight'?1:-1)}
});
let touch;
book.addEventListener('touchstart',e=>{touch=e.touches.length===1?e.touches[0]:null},{passive:true});
book.addEventListener('touchend',e=>{
 if(!touch)return;
 const t=e.changedTouches[0],x=t.clientX-touch.clientX,y=t.clientY-touch.clientY;touch=null;
 if(Math.abs(x)>64&&Math.abs(y)<Math.abs(x)*.45){if(e.cancelable)e.preventDefault();turn(x<0?1:-1)}
},{passive:false});

function focusLink(){
 const link=location.hash.match(/^#spread(\d+)$/);
 if(link){
  reset();page=Math.max(0,+link[1]-1);render();$('.summary').scrollIntoView();return;
 }
 const target=document.getElementById(location.hash.slice(1));if(!target)return;
 if(target.id==='catalog')reset();
 if(pages.includes(target)){
  if(target.hidden){reset();page=Math.floor(pages.indexOf(target)/size);render()}
  target.querySelector('.openEntry').focus({preventScroll:true});
 }
 target.scrollIntoView({block:'start'});
}
window.addEventListener('hashchange',focusLink);
document.addEventListener('click',e=>{
 const a=e.target.closest('a[href^="#"]');
 if(a&&!e.defaultPrevented&&a.hash&&a.hash===location.hash){e.preventDefault();focusLink()}
});
$('#friends').onclick=e=>{e.preventDefault();reset('Фамильяры');$('#catalog').scrollIntoView()};
render();
const movie=$('#flights video');
$$('[data-f]').forEach(btn=>btn.onclick=()=>{
 const i=+btn.dataset.f;
 $$('[data-f]').forEach(b=>b.setAttribute('aria-pressed',String(b===btn)));
 $('#viewname').textContent=['У западных башен','Со стороны озера','Над восточным склоном'][i];
 movie.pause();movie.setAttribute('aria-label',btn.textContent);movie.poster='fauna/flight'+i+'.webp';movie.src='fauna/flight'+i+'.mp4';
 $('#movielink').href=movie.src;movie.play().catch(()=>{});
});
function hatch(){
 const i=+$('#species').value,h=[5, 1, 4, 3, 4, 2, 3, 2, 1, 5, 2, 3][i];$('#eggimg').src='fauna/dragon'+i+'.webp';$('#eggimg').alt=$('#species').selectedOptions[0].textContent;
 $('#heat').textContent='◆'.repeat(h)+'◇'.repeat(5-h)+'　Нагрев '+h+' из 5';$('#go').href='#dragon'+i
}
$('#species').onchange=hatch;hatch();pose();focusLink();
