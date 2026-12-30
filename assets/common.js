(()=>{
 const by=id=>document.getElementById(id);
 by('year').textContent=new Date().getFullYear();
 let timer;
 function notify(text){by('toast').textContent=text;clearTimeout(timer);timer=setTimeout(()=>by('toast').textContent='',3000)}
 async function copy(value){
  try{await navigator.clipboard.writeText(value);notify('Copied to clipboard')}
  catch{window.prompt('Copy this text',value)}
 }
 for(const id of ['sharelink','copylink'])by(id)?.addEventListener('click',()=>copy(location.href));
 by('print')?.addEventListener('click',()=>window.print());
 document.querySelectorAll('[data-copy]').forEach(el=>el.onclick=()=>copy(el.dataset.copy));
 document.querySelectorAll('[data-snippet]').forEach(el=>el.onclick=()=>copy(el.closest('.snippet').querySelector('pre').textContent));
 const anchors=[...document.querySelectorAll('.layout aside a')];
 if(anchors.length){
  const mark=()=>{
   const active=anchors.filter(a=>by(a.hash.slice(1)).getBoundingClientRect().top<=100).pop()||anchors[0];
   anchors.forEach(a=>a.classList.toggle('current',a===active));
  };mark();addEventListener('scroll',mark,{passive:true});
 }
 const form=by('compose');
 if(form){
  form.hidden=false;
  const field=by('message'),subject=by('subject'),topic=by('topic'),status=by('result');
  const heading=()=>'[CheatNotes] '+topic.value+' — '+subject.value.trim();
  function update(){by('length').textContent=field.value.length+' / 900';field.setCustomValidity(field.value.trim()?'':'Enter a message.');status.textContent='Review and send the draft in your email app.'}
  form.oninput=update; form.onreset=()=>setTimeout(update,0);update();
  by('copydraft').onclick=()=>{if(form.reportValidity())copy('To: awjunaid@proton.me\nSubject: '+heading()+'\n\n'+field.value.trim())};
  form.onsubmit=e=>{
   e.preventDefault();
   const link='mailto:awjunaid@proton.me?subject='+encodeURIComponent(heading())+'&body='+encodeURIComponent(field.value.trim());
   if(link.length>1950){status.textContent='This draft is too long for some email apps. Use Copy draft and paste it into your email.';return}
   status.textContent='If no email app opens, use Copy draft and paste into your webmail.';
   location.href=link;
  };
 }
 const checks=[...document.querySelectorAll('.review input')];
 if(checks.length){
  const tally=()=>{const n=checks.filter(b=>b.checked).length;by('progress').textContent=n+' of '+checks.length+' checked';document.querySelector('progress').value=n};
  checks.forEach(b=>b.onchange=tally);by('restart').onclick=()=>{checks.forEach(b=>b.checked=false);tally()};tally();
 }
 if(!by('q')){
  const refresh=()=>{
   try{
    const list=JSON.parse(localStorage.getItem('cheatnotes-v1')||'[]');
    by('count').textContent=list.length||'';
    if(by('storage')){by('storage').hidden=false;by('stored').textContent=list.length+' saved '+(list.length===1?'sheet':'sheets')+' in this browser';by('clear').disabled=!list.length}
   }catch{if(by('storage')){by('storage').hidden=false;by('stored').textContent='Bookmark storage unavailable';by('clear').disabled=true}}
  };
  refresh();addEventListener('storage',refresh);addEventListener('pageshow',refresh);
  if(by('clear'))by('clear').onclick=()=>{if(confirm('Delete all CheatNotes bookmarks from this browser?')){try{localStorage.removeItem('cheatnotes-v1');refresh();notify('Bookmarks cleared')}catch{notify('Bookmarks could not be cleared')}}};
 }
})();
