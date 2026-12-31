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
pages.forEach((card,i)=>{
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
  const text=norm(card.querySelector('.caption').textContent+' '+card.dataset.group);
  return q.every(word=>text.includes(word));
 });
 const n=found.length,max=Math.max(1,Math.ceil(n/size));
 page=Math.min(page,max-1);
 visible=found.slice(page*size,(page+1)*size);
 pages.forEach(card=>card.hidden=!visible.includes(card));
 $('#num').textContent=n;$('#count').textContent=seen.size;
 $('#nothing').hidden=n!==0;
 $('#nothing span').textContent=mode==='seen'&&!seen.size?'Отметь встречу закладкой на портрете зверя.':'Никого не нашлось.';
 $('.paging').hidden=max===1;$('#leaf').textContent='Лист '+(page+1)+' из '+max;
 $('#prev').disabled=!page;$('#next').disabled=page===max-1;
 $$('[data-tag]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.tag===tag));
}
function reset(category='Все'){
 tag=category;page=0;$('#query').value='';$('#progress').value='all';render()
}
function start(){page=0;render()}
$$('[data-tag]').forEach(b=>b.onclick=()=>{tag=b.dataset.tag;start()});
$('#query').oninput=start;$('#progress').onchange=start;
$('#reset').onclick=()=>{reset();$('#query').focus()};
function turn(by){
 page+=by;render();
 visible[0].querySelector('.mark').focus({preventScroll:true});
 $('#catalog').scrollIntoView();
}
$('#prev').onclick=()=>turn(-1);$('#next').onclick=()=>turn(1);
function focusLink(){
 const target=document.getElementById(location.hash.slice(1));if(!target)return;
 if(target.id==='catalog')reset();
 if(pages.includes(target)){
  if(target.hidden){reset();page=Math.floor(pages.indexOf(target)/size);render()}
  target.tabIndex=-1;target.focus({preventScroll:true});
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
