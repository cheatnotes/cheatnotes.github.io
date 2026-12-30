(()=>{
const $=id=>document.getElementById(id),all=s=>Array.from(document.querySelectorAll(s));
const query=$('q'),sort=$('order'),groups=all('.collection'),filters=all('[data-filter]'),cards=all('article'),saved=$('saved'),browse=$('browse');
const known=new Set(cards.map(el=>el.dataset.id));
let marked=new Set(),category='0',onlySaved=false,temporary=false;
function load(){
 if(temporary)return;
 try{marked=new Set(JSON.parse(localStorage.getItem('cheatnotes-v1')||'[]').filter(id=>known.has(id)))}catch{temporary=true}
}
const names=new Map(cards.map(el=>[el,[el.dataset.id,el.dataset.key,el.querySelector('h3').innerText,el.querySelector('p').textContent].join(' ').toLowerCase()]));
function show(){
 const terms=query.value.trim().toLowerCase().split(/\s+/);
 let count=0;
 for(const el of cards){
  const chosen=marked.has(el.dataset.id);
  el.querySelector('button').setAttribute('aria-pressed',chosen);
  el.hidden=(onlySaved&&!chosen)||(category!=='0'&&category!==el.dataset.cat)||!terms.every(t=>names.get(el).includes(t));
  if(!el.hidden)count++;
 }
 for(const group of groups){
  const n=group.querySelectorAll('article:not([hidden])').length;
  group.hidden=!n;group.querySelector('.total').textContent=n;
 }
 filters.forEach(b=>b.setAttribute('aria-pressed',b.dataset.filter===category));
 saved.setAttribute('aria-current',onlySaved);browse.setAttribute('aria-current',!onlySaved);
 $('count').textContent=marked.size||'';
 const active=onlySaved||category!=='0'||query.value.trim()!=='';
 $('summary').hidden=!active&&!temporary;
 $('clear').hidden=!active;
 $('status').textContent=count+(onlySaved?' bookmarked':'')+(count===1?' guide':' guides')+(temporary?' · Bookmarks are temporary in this browser.':'');
 $('empty').hidden=count>0;
 $('empty').querySelector('h2').textContent=onlySaved&&!marked.size?'No bookmarks yet':'No matching guides';
 $('empty').querySelector('p').textContent=onlySaved&&!marked.size?'Use the bookmark button on a guide to save it.':'Choose another category or search term.';
}
function remember(){
 const h=onlySaved?'bookmarks':category==='0'?'library':'cat-'+category;
 history.replaceState(null,'','#'+h)
}
function reset(bookmarks=false){
 category='0';query.value='';onlySaved=bookmarks;remember();show();
}
for(const btn of filters)btn.onclick=()=>{category=btn.dataset.filter;remember();show()};
$('collections').onclick=e=>{
 const button=e.target.closest('article button');if(!button)return;
 const id=button.closest('article').dataset.id;
 if(marked.has(id))marked.delete(id);else marked.add(id);
 try{localStorage.setItem('cheatnotes-v1',JSON.stringify([...marked]))}catch{temporary=true}
 show();
};
sort.onchange=()=>{
 for(const group of groups){
  const grid=group.querySelector('.grid'),els=cards.filter(c=>c.parentNode===grid);
  if(sort.value!=='featured')els.sort((a,b)=>a.querySelector('h3').textContent.localeCompare(b.querySelector('h3').textContent)*(sort.value==='az'?1:-1));
  grid.append(...els);
 }
};
query.oninput=show;
document.addEventListener('keydown',e=>{if(e.key==='/'&&!e.altKey&&!e.ctrlKey&&!e.metaKey&&e.target!==query){e.preventDefault();query.focus()}});
saved.onclick=()=>{reset(!onlySaved);$('library').scrollIntoView()};
browse.onclick=()=>reset();
$('clear').onclick=()=>reset();
$('empty').querySelector('button').onclick=()=>reset();
function route(){
 const key=location.hash.slice(1);
 if(key==='top'||key==='')return;
 onlySaved=key==='bookmarks';category=/^cat-(?:[1-9]|10)$/.test(key)?key.slice(4):'0';
 query.value=key.startsWith('find-')?key.slice(5):'';
 show();$('library').scrollIntoView();
}
all('.up').forEach(link=>link.onclick=e=>{e.preventDefault();$('library').scrollIntoView()});
all('footer a[href$="#bookmarks"],footer a[href$="#library"]').forEach(link=>link.onclick=e=>{e.preventDefault();reset(link.hash==='#bookmarks');$('library').scrollIntoView()});
load();show();route();
addEventListener('hashchange',route);
for(const evt of ['pageshow','storage'])addEventListener(evt,()=>{load();show()});
})();

// Keep the directory usable without JavaScript. Enhance it when loaded.
(()=>{
 const $=s=>document.querySelector(s),lib=$('#library'),bar=$('.toolbar'),filters=$('.filters'),sort=$('.sort'),q=$('#q')
 const title=document.createElement('div')
 title.className='shelf'
 title.innerHTML='<button class="choose" aria-expanded="false" aria-controls="categories">Categories</button><strong>Browse guides</strong><div class="modes"><button aria-label="Grid view" title="Grid view"><svg viewBox="0 0 24 24"><path d="M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z"/></svg></button><button aria-label="List view" title="List view"><svg viewBox="0 0 24 24"><path d="M4 5h1m4 0h11M4 12h1m4 0h11M4 19h1m4 0h11"/></svg></button></div>'
 bar.before(title)
 title.insertBefore(sort,$('.modes'))
 const choose=$('.choose'),buttons=[...filters.children]
 bar.id='categories'
 bar.insertAdjacentHTML('afterbegin','<b>Categories</b>')
 for(const btn of buttons){
  const c=btn.dataset.filter
  btn.dataset.label=c==='0'?'Categories':btn.textContent.trim()
  const n=document.querySelectorAll(c==='0'?'article':'article[data-cat="'+c+'"]').length
  btn.insertAdjacentHTML('beforeend','<small>'+n+'</small>')
 }
 function expand(v){choose.setAttribute('aria-expanded',v);bar.classList.toggle('expanded',v)}
 choose.onclick=()=>{expand(!bar.classList.contains('expanded'));if(bar.classList.contains('expanded'))filters.querySelector('[aria-pressed=true]').focus({preventScroll:true})}
 filters.addEventListener('click',()=>{if(bar.classList.contains('expanded')){expand(false);choose.focus({preventScroll:true})}lib.scrollIntoView()})
 function label(){choose.textContent=filters.querySelector('[aria-pressed=true]').dataset.label}
 new MutationObserver(label).observe(filters,{attributes:true,attributeFilter:['aria-pressed'],subtree:true});label()
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&bar.classList.contains('expanded')){expand(false);choose.focus()}})
 const modes=[...$('.modes').children]
 function mode(v){lib.classList.toggle('as-list',v==='list');modes.forEach((b,i)=>b.setAttribute('aria-pressed',i===Number(v==='list')))}
 modes.forEach((b,i)=>b.onclick=()=>{let v=i?'list':'grid';mode(v);try{localStorage.setItem('cn-layout',v)}catch{}})
 mode('grid');try{mode(localStorage.getItem('cn-layout'))}catch{}
 lib.classList.add('catalog')
 q.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();q.blur();lib.scrollIntoView()}})
})()
