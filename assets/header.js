(()=>{
const head=document.querySelector('.mast'),menu=head.querySelector('.menu-btn'),nav=head.querySelector('nav');
head.classList.add('ready');
function setOpen(open){nav.classList.toggle('open',open);menu.setAttribute('aria-expanded',open);menu.setAttribute('aria-label',open?'Close navigation':'Open navigation')}
menu.onclick=()=>{const open=!nav.classList.contains('open');setOpen(open);if(open)nav.firstElementChild.focus()};
document.addEventListener('click',e=>{if(!menu.contains(e.target))setOpen(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('open')){setOpen(false);menu.focus()}});
head.addEventListener('focusout',e=>{if(e.relatedTarget&&!head.contains(e.relatedTarget))setOpen(false)});
const query=document.getElementById('q');
if(query){
 const focusSearch=()=>{if(location.hash==='#find-'){query.focus({preventScroll:true});query.scrollIntoView({block:'center'})}};
 head.querySelector('.head-find').addEventListener('click',()=>setTimeout(focusSearch,50));
 window.addEventListener('hashchange',focusSearch);window.addEventListener('load',focusSearch);
}
})();
