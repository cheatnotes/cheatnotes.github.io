(()=>{
 const root=document.getElementById('cli-reference')
 const items=[...root.querySelectorAll('.cli-item')]
 const groups=[...root.querySelectorAll('.cli-group')]
 const bar=document.createElement('div')
 bar.className='cli-bar'
 bar.innerHTML='<input type="search" aria-label="Search commands and explanations" placeholder="Find a command or task…"><select aria-label="Command effect"><option value="">All actions</option><option>Check</option><option>Change</option><option>Remove</option></select><button type="button">Reset</button><span role="status"></span>'
 root.querySelector('.cli-group').before(bar)
 const [q,s,b,n]=bar.children
 function update(){
  const words=q.value.trim().toLowerCase().split(/\s+/)
  let count=0
  for(const item of items){
   const text=item.querySelector('pre').textContent+' '+item.querySelector('p').textContent+' '+item.parentNode.querySelector('h3').textContent
   item.classList.toggle('cli-off',!!((s.value&&s.value!==item.dataset.effect)||words.some(w=>!text.toLowerCase().includes(w))))
   if(!item.classList.contains('cli-off'))count++
  }
  for(const g of groups)g.classList.toggle('cli-off',!g.querySelector('.cli-item:not(.cli-off)'))
  n.textContent=count?count+' of '+items.length:'No matches. Try another term.'
 }
 q.oninput=s.onchange=update
 b.onclick=()=>{s.value=q.value='';update();q.focus()}
 bar.onkeydown=e=>e.stopPropagation()
 root.querySelectorAll('a[href^="#cli-group"]').forEach(a=>a.addEventListener('click',()=>{q.value=s.value='';update()}))
 update()
})()
