'use strict';
function onBeacon(p){return Math.hypot(p.x-6190,p.z-3415)<65}
function islandNumber(p){
 if(onBeacon(p))return 10;
 if(p.harbor!=null)return p.isLanding?p.harbor:null;
 if(p.x==null||p.z==null)return null;
 let n=expedition.places.slice(0,8).findIndex(a=>Math.hypot(p.x-a.x,p.z-a.z)<224);
 if(n>=0)return n;
 if(Math.hypot(p.x-5878,p.z+1030)<175)return 8;
 if(p.x>5540&&p.x<6630&&p.z>=510&&p.z<1550)return 9;
 return null;
}
function registerPorts(){
 passages.slice(0,10).forEach((s,i)=>{
  const origin=s.originalPier||s;
  const flat=p=>({x:p[0],y:p[1],z:p[2]});
  places.push({...flat(origin.departure),n:'Пристань «'+origin.dock+'»',k:'place',i:'boat',p:12,harbor:s.originalPier?null:i,t:s.originalPier?'Старая восточная пристань. В Египет отплывай от Белой косы на западе Лондона.':'Материк · '+s.fromRoad+'. Направление — '+s.name+'. У настила две лодки, в бочке под навесом ещё шесть.'});
  const old=places.find(p=>p.n==='Причал Азкабана'&&i===8);
  if(old){Object.assign(old,{harbor:i,isLanding:true});}
  else places.push({...flat(s.arrival),n:s.name+' · причал',k:'place',p:7,i:'boat',harbor:i,isLanding:true,t:'Обратный путь к пристани «'+s.dock+'». У настила есть лодка и бочка с запасными.'});
  for(const path of [origin.path,s.returnPath].filter(Boolean)){
   let dirs='';
   path.slice(1).forEach(([x,z],k)=>{let [a,b]=path[k];dirs+=x>a?'E':x<a?'W':z>b?'S':'N'});
   traces.push([...path[0],dirs]);
   places.push({x:path[0][0],z:path[0][1],k:'road',p:2,i:'road',grade:1,path,harbor:s.originalPier?null:i,isLanding:path===s.returnPath,n:'К причалу · '+(s.originalPier?origin.dock:path===s.path?s.name:'Верфь Дозора'),t:'Освещённая дорожка от развилки к лодкам. '+(path===origin.path?origin.fromRoad:'Скала надзирателей')+'.'});
  }
 });
}
function seaLength(path){
 return Math.round(path.slice(1).reduce((sum,[x,z],i)=>sum+Math.hypot(x-path[i][0],z-path[i][1]),0)).toLocaleString('ru');
}
const seaLetter=i=>'АБВГ'[i];
function pierLine(s){
 return [[s.departure[0],s.departure[2]],...s.water,[s.arrival[0],s.arrival[2]]];
}
function openSea(n,direct=false,back=false,next=null){
 if(!back||next===n||!Number.isInteger(next)||!passages[next])next=null;
 const second=next==null?null:passages[next];
 if($('#exp')?.open)$('#exp').close();
 if(current)closeCard();
 if(mobile())togglebar(false);
 hide();depart=null;chosen='';query.value='';tab='all';catalog();
 const base=passages[n],s=direct&&base.via?{...base,via:null,water:base.direct,buoys:base.directLights}:base,labels=['Развилка','Отплытие','Прибытие'],spots=[s.roadStart,s.departure,s.arrival];
 if(s.via){labels.splice(2,0,back?'Третья арка':'Первая арка');spots.splice(2,0,s.via)}
 const titles=spots.map((q,i)=>i===0?s.fromRoad:i===1?'Пристань «'+s.dock+'»':s.via&&i===2?'Янтарная арка':s.name+' · причал');
 if(back){spots.reverse();titles.reverse();labels.reverse();labels[0]='Отплытие';labels[labels.length-2]='Прибытие'}
 current={back,sail:true,sea:true,n,focus:-1,spots,labels,seaRoute:s};region=11;
 history.replaceState(null,'','#sea/'+(n+1)+(direct?'/direct':'')+ (back?'/back':'')+(second?'/then/'+(next+1):''));$('#areas span').textContent='Морские пути';
 document.body.classList.add('sailing');card.hidden=false;card.removeAttribute('style');card.classList.add('voyage','seaCard');
 card.innerHTML=`<div class="cardtop"><span>${svg('boat')} Морские пути</span><button data-close aria-label="Закрыть маршрут">${svg('close')}</button></div>
 <div class="seaChoose"><select aria-label="Остров назначения">${passages.map((s,k)=>'<option value="'+k+'" '+(n===k?'selected':'')+'>'+s.name+'</option>').join('')}</select>${svg('down')}</div>
 <div class="extras91"><button data-reverse>${back?'С острова на материк':'С материка на остров'} · Развернуть</button></div>
 ${second?'<p>Рейс 1 из 2. Высадись у пристани «'+s.dock+'». На материке доберись до пристани «'+second.dock+'» (X '+second.departure[0]+', Z '+second.departure[2]+').</p><div class="extras91"><button data-next>Рейс 2 · '+second.name+'</button></div>':''}
 <div class="legend91"><span>${back?'От лодок':'До лодок'} · ${seaLength(s.path)} м</span><span>В лодке · ${seaLength(pierLine(s))} м</span></div>
 <div class="seaStops">${spots.map((q,i)=>`<div><button data-spot="${i}" data-letter="${seaLetter(i)}"><strong>${titles[i]}</strong><small>${q.join('   ')}</small></button><button data-coord="${i}" title="Копировать координаты · ${labels[i]}" aria-label="Копировать координаты · ${labels[i]}">${svg('copy')}</button></div>`).join('')}</div>
 ${base.via?'<div class="extras91"><button data-switch>'+(direct?'Через три арки':'Показать прямой фарватер')+'</button></div>':''}
 ${n===3?'<p>Маршрут по воде между Белой косой и Египтом. Обогни пустынный материк с юга. Сверяйся с голубой линией на карте, на воде нет цепочки огней.</p>':n===10?(back?'<p>От южного пирса обогни скалу с юга и плыви на восток к полосатому навесу. Держись линии огней.</p>':'<p>У полосатого навеса две лодки и бочка с шестью запасными. Плыви на запад по огням и причаль с юга. Наверху слева дом с камином № 73, справа маяк.</p>'):back?'<p>Старт у островного причала. '+(s.via?'По огням пройди под аметистовой, голубой и янтарной арками. ':'Следуй по голубой линии. ')+'Высадись у пристани «'+s.dock+'» и пройди по тропе к развилке.</p>':s.via?'<p>От Караульной держись золотых огней на северо-запад. Пройди под янтарной, голубой и аметистовой арками, затем поверни на юг к Азкабану.</p>':`<p>У настила две лодки. Под полосатым навесом бочка с шестью запасными. ${s.buoys.length?'Держись линии огней на воде.':'За узким проливом виден причал прямо по курсу.'}</p>`}
 <div class="extras91"><button data-overview>Весь маршрут</button><button data-copy>${svg('link')} Ссылка</button></div>`;
 card.querySelector('[data-reverse]').onclick=()=>openSea(n,direct,!back);
 if(second)card.querySelector('[data-next]').onclick=()=>openSea(next);
 const dockId=[748,751,754,757,760,763,766,769,739,774,858][n],landing=byId.get(dockId);
 const goal=n===10?byId.get(778):n<8?byId.get(698+n):n===8?byId.get(19):byId.get(776);
 const pathButton=document.createElement('button');pathButton.textContent=back?'Пешком к островному причалу':'После высадки · '+goal.n;
 pathButton.onclick=()=>back?schoolWalk.show(goal,landing):schoolWalk.show(landing,goal);
 card.querySelector('[data-reverse]').parentElement.after(pathButton);
 if(base.via)card.querySelector('[data-switch]').onclick=()=>openSea(n,!direct,back,next);
 card.scrollTop=0;card.querySelector('[data-close]').onclick=closeCard;
 card.querySelector('select').onchange=e=>openSea(+e.target.value,false,back);
 card.querySelector('[data-copy]').onclick=share;
 card.querySelector('[data-overview]').onclick=()=>focusSea(-1);
 card.querySelectorAll('[data-spot]').forEach((b,i)=>b.onclick=()=>focusSea(i));
 card.querySelectorAll('[data-coord]').forEach((b,i)=>b.onclick=()=>copy(spots[i].join(' '),'Координаты скопированы'));
 const dots=document.createElement('div');dots.id='riverPins';map.append(dots);
 dots.innerHTML=labels.map((label,i)=>`<button aria-label="${label}"><b>${seaLetter(i)}</b><span>${label}</span></button>`).join('');
 [...dots.children].forEach((b,i)=>b.onclick=()=>focusSea(i));frameSea();
}
function focusSea(i){
 current.focus=i;
 card.querySelectorAll('[data-spot]').forEach((b,j)=>b.classList.toggle('picked',i===j));frameSea();
}
function frameSea(){
 const s=current.seaRoute,narrow=innerWidth<=1070,sw=W-(narrow?0:card.offsetWidth+34),sh=H-(narrow?card.offsetHeight+12:0);
 let pts=[...s.path,...s.water,...(s.returnPath||[])],xs=pts.map(p=>p[0]),zs=pts.map(p=>p[1]),x0=Math.min(...xs),x1=Math.max(...xs),z0=Math.min(...zs),z1=Math.max(...zs);
 let q=current.spots[current.focus];
 zoom=q?Math.min(4.5,sw/95,sh/94):clamp(Math.min((sw-92)/(x1-x0),(sh-140)/(z1-z0)),.026,3.8);
 cx=(q?q[0]:(x0+x1)/2)+(W-sw)/2/zoom;cz=(q?q[2]:(z0+z1)/2)+(H-sh-26)/2/zoom;render()
}
function drawSea(){
 let s=current.seaRoute;ctx.fillStyle='#06152141';ctx.fillRect(0,0,W,H);
 if(current.n===10)stroke([[6190,3422],[6199,3422],[6199,3417]],'#ffce87',2.6,[5,4]);
 const boatPath=pierLine(s);
 for(let path of [s.path,s.returnPath,boatPath].filter(Boolean)){
  stroke(path,'#102733',6);stroke(path,path===boatPath?'#69e7ff':'#ffce87',3.3,path===boatPath?[]:[5,4]);
 }
 if(zoom>.32)for(let q of s.buoys){let [x,y]=project(...q);ctx.beginPath();ctx.arc(x,y,3,0,Math.PI*2);ctx.fillStyle='#fff2af';ctx.fill()}
 const dots=$('#riverPins'),used=[];
 for(let i of (s.via?[1,2,3,0]:[1,2,0])){
  let q=current.spots[i],[x,y]=project(q[0]+.5,q[2]+.5),b=dots.children[i],flip=x>W/2;
  let compact=used.some(([a,c])=>Math.abs(x-a)<230&&Math.abs(y-c)<40)||x<116&&flip||x+128>W&&!flip;
  b.className=(flip?'flip ':'')+(compact?'compact ':'')+(current.focus===i?'here':'');
  if(used.some(([u,v])=>Math.hypot(x-u,y-v)<31)){x+=x>W/2?-33:33}
  b.style.left=x+'px';b.style.top=y+'px';used.push([x,y]);
 }
}
