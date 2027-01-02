(()=>{
 const d=document.createElement('dialog');
 d.id='issue69';
 d.setAttribute('aria-labelledby','issue-title');
 d.innerHTML=`<form>
 <div><small>НАГОРЬЕ · 13.8.0+pilot.8.6</small><button type="button" aria-label="Закрыть" data-close>×</button></div>
 <h2 id="issue-title">Сообщить об ошибке</h2>
 <label>Место или координаты <input name="where" maxlength="160" placeholder="Например, Большой зал, у камина"></label>
 <label>Что произошло? <textarea required name="what" maxlength="2600" rows="4" placeholder="Что ты делала, чего ожидала и что увидела в игре?"></textarea></label>
 <label>Снимок экрана до 10 МБ · по желанию<input type="file" name="picture" accept="image/png,image/jpeg,image/webp"></label>
 <p>Проверь, что на снимке нет личных данных. Сайт ничего не отправляет. Перешли сохранённый файл автору «Нагорья» в Telegram.</p>
 <div class="operations"><button type="submit">Сохранить отчёт</button><button type="button" data-copy>Скопировать текст</button></div>
 <output aria-live="polite"></output></form>`;
 const css=document.createElement('style');
 css.textContent=`#issue69{background:#16191d;color:#e3e5e8;border:1px solid #939ba3;max-height:90dvh;width:min(92vw,535px);box-sizing:border-box;overflow:auto;padding:clamp(16px,4vw,32px);margin:auto;font:15px/1.5 Onest,Arial,sans-serif;text-align:left;color-scheme:dark}
 #issue69::backdrop{background:#05070ad9}
 #issue69 form{display:grid;gap:14px}#issue69 form>div{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap}
 #issue69 small{letter-spacing:.13em;color:#adb6c2}#issue69 h2{font:400 clamp(22px,5vw,32px)/1.24 Prata,Georgia,serif;text-transform:none;letter-spacing:normal;color:inherit;margin:0}
 #issue69 label{display:grid;gap:5px;min-width:0}#issue69 form>*{min-width:0}#issue69 input,#issue69 textarea{display:block;box-sizing:border-box;padding:10px;width:100%;min-width:0;font:inherit;color:#fff;background:#101215;border:1px solid #555e68;resize:vertical}
 #issue69 p,#issue69 output{font:14px/1.5 Onest,Arial,sans-serif;color:#c0c6ce;margin:0}
 #issue69 button,.issue-link69{background:none;color:inherit;font:inherit;border:0;cursor:pointer;padding:7px 0}
 .issue-link69,#issue69 [data-copy]{text-decoration:underline;text-underline-offset:5px}#issue69 button[data-close]{font-size:26px;line-height:1;padding:4px 8px}
 #issue69 button[type=submit]{padding:12px 17px;color:#121419;background:linear-gradient(120deg,#aeb4bc,#f3f5f8 44%,#b4bbc4);box-shadow:inset 0 0 0 1px #e1e3e6;font-weight:600}
 #issue69 :focus-visible{outline:2px solid #dae7f8;outline-offset:2px}`;
 document.head.append(css);document.body.append(d);
 const form=d.querySelector('form'),out=form.querySelector('output'),picture=form.elements.picture;
 document.addEventListener('click',ev=>{if(ev.composedPath().some(x=>x.dataset?.report69!==undefined)){ev.preventDefault();out.textContent='';d.showModal();}});
 d.querySelector('[data-close]').onclick=()=>d.close();
 const summary=()=>['Нагорье · 13.8.0+pilot.8.6','Minecraft Java 26.4.1',form.elements.where.value.trim(),form.elements.what.value.trim()].filter(Boolean).join('\n\n');
 form.elements.what.oninput=()=>form.elements.what.setCustomValidity('');
 function valid(){
  if(!form.elements.what.value.trim())form.elements.what.setCustomValidity('Опиши, что произошло.');
  return form.reportValidity();
 }
 form.querySelector('[data-copy]').onclick=async()=>{
  if(!valid())return;
  try{await navigator.clipboard.writeText(summary());out.textContent='Текст скопирован. Снимок можно приложить отдельно.'}
  catch{out.textContent='Не удалось скопировать. Сохрани файл отчёта.'}
 };
 form.onsubmit=async ev=>{
  ev.preventDefault();if(!valid())return;
  const pic=picture.files[0];
  if(pic&&(pic.size>10000000||!['image/png','image/jpeg','image/webp'].includes(pic.type))){out.textContent='Выбери PNG, JPG или WebP до 10 МБ.';return}
  try{
   const body=summary();let data=body;
   if(pic){
    const src=await new Promise((ok,no)=>{const reader=new FileReader();reader.onload=()=>ok(reader.result);reader.onerror=no;reader.readAsDataURL(pic)});
    const im=new Image();im.src=src;await im.decode();
    const pre=document.createElement('pre');pre.textContent=body;
    data='<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width"><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; img-src data:; style-src \'unsafe-inline\'"><title>Нагорье</title><style>body{margin:4vw}pre{white-space:pre-wrap;overflow-wrap:anywhere;font:18px/1.5 sans-serif}img{max-width:100%}</style>'+pre.outerHTML+im.outerHTML;
   }
   const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([data],{type:pic?'text/html;charset=utf-8':'text/plain;charset=utf-8'}));a.download='Nagorie-'+Date.now()+(pic?'.html':'.txt');a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000);
   out.textContent='Перешли скачанный файл в Telegram.';
  }catch{out.textContent='Не удалось прочитать снимок. Попробуй другой файл.'}
 };
})();
