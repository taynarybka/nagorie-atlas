(()=>{
 const schools=[...document.querySelectorAll('.school')],nav=document.getElementById('schools');
 function select(scroll){
  const section=location.hash.slice(1);
  let current=schools.find(r=>r.id===section);
  if(!current&&section!=='power'&&section!=='disk')current=schools.find(r=>!r.hidden);
  current=current||schools[section==='power'?2:section==='disk'?5:0];
  schools.forEach((s,i)=>{
   s.hidden=s!==current;
   const a=nav.children[i];
   if(!s.hidden)a.setAttribute('aria-current','true');else a.removeAttribute('aria-current');
  });
  const el=document.getElementById(section);
  if(scroll&&el)(el===current?nav:el).scrollIntoView({block:'start'});
 }
 nav.addEventListener('click',e=>{
  const a=e.target.closest('a');if(!a||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
  e.preventDefault();if(location.hash!==a.hash)history.pushState(null,'',a.hash);select(false);
 });
 window.addEventListener('hashchange',()=>select(true));
 window.addEventListener('popstate',()=>select(true));
 select(!!location.hash);
})();
