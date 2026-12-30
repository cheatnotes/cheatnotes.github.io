(() => {
'use strict';
const vendor=new URL('vendor/',document.currentScript.src), libraries=new Map();
function load(name){
  if(!libraries.has(name))libraries.set(name,new Promise((resolve,reject)=>{
    const s=document.createElement('script');
    s.onload=resolve;s.onerror=reject;s.src=new URL(name+'.js',vendor);document.head.append(s);
  }));
  return libraries.get(name);
}
const el=(tag,cls='',text='')=>Object.assign(document.createElement(tag),{className:cls,textContent:text});
const find=(root,q)=>Array.from(root.querySelectorAll(q));
const decode=s=>{try{return decodeURIComponent(s)}catch{return s}};
const slug=s=>s.trim().toLowerCase().replace(/[^\p{L}\p{N}\p{M}\s_-]/gu,'').replace(/\s/g,'-');
const math=/^(\$\$[\s\S]+?\$\$|\\\[[\s\S]+?\\\]|\\\(.+?\\\)|\$(?![\s$])[^$\n]*?[^\s$]\$(?!\d))/;
const parser=new marked.Marked({gfm:true,extensions:[{
  name:'formula',level:'inline',start:s=>s.search(/\$|\\[([]/),
  tokenizer(s){const m=s.match(math);if(m)return {type:'formula',raw:m[0]}},
  renderer(token){return el('span','math',token.raw).outerHTML}
}]});
function convert(source,format='markdown'){
  // Some exported READMEs have a single extra fence around the whole file.
  const outer=source.trim().match(/^(\x60{3,})(?:markdown|md)?[ \t]*\r?\n(#[ \t][\s\S]*?)\r?\n\1$/i);
  if(outer&&format==='markdown')source=outer[2];
  const raw=format==='html'?source:parser.parse(source);
  const fragment=DOMPurify.sanitize(raw,{RETURN_DOM_FRAGMENT:true,USE_PROFILES:{html:true,mathMl:true},
    FORBID_TAGS:['style','form','iframe','object','embed','template','textarea','select','dialog'],
    FORBID_ATTR:['style','name','autofocus','form','formaction','popover','popovertarget','is'],
    ALLOW_DATA_ATTR:false,ADD_ATTR:['data-lucide','data-tex']});
  const box=el('div');box.append(fragment);
  find(box,'input').forEach(i=>{if(i.type==='checkbox')i.disabled=true;else i.remove()});
  find(box,'button').forEach(b=>b.type='button');
  find(box,'h1').forEach(h=>{const title=el('h2');if(h.id)title.id=h.id;title.append(...h.childNodes);h.replaceWith(title)});
  return box.innerHTML;
}
function headings(root){
  const heads=find(root,'h1,h2,h3,h4,h5,h6'), aliases=new Map();
  const used=new Set(find(document,'[id]').filter(x=>!root.contains(x)||!x.matches('h1,h2,h3,h4,h5,h6')).map(x=>x.id));
  for(const h of heads){
    const key=slug(h.textContent), base=h.id||key||'section';
    let id=base,n=0;
    while(used.has(id))id=base+'-'+(++n);
    h.id=id;used.add(id);
    if(!aliases.has(key))aliases.set(key,id);
  }
  find(root,'a[href^="#"]').forEach(a=>{
    const key=decode(a.hash.slice(1));
    if(!used.has(key)){
      const target=aliases.get(key)||aliases.get(slug(a.textContent));
      if(target)a.href='#'+encodeURIComponent(target);
    }
  });
  if(root.id!=='docbody')return;
  const major=heads.filter(h=>h.matches('h1,h2')),minor=heads.filter(h=>h.matches('h3,h4'));
  for(const [id,list] of [['outline',major.length?major:heads],['topiclinks',minor.length?minor:heads]]){
    const nav=document.getElementById(id);if(!nav)continue;
    const title=nav.querySelector('b[data-i]');nav.replaceChildren();if(title)nav.append(title);
    for(const h of list){const link=el('a','',h.textContent);link.href='#'+encodeURIComponent(h.id);nav.append(link)}
  }
}
async function copy(text,btn){
  let ok=false;
  try{await navigator.clipboard.writeText(text);ok=true}catch{
    const field=el('textarea');field.value=text;field.style='position:fixed;top:0;opacity:0';document.body.append(field);field.select();
    try{ok=document.execCommand('copy')}catch{}field.remove();btn.focus({preventScroll:true});
  }
  btn.textContent=ok?(btn.dataset.done||'Copied!'):'Select text';
  setTimeout(()=>btn.textContent=btn.dataset.label||'Copy',1400);
}
let serial=0,engine,mathReady;
async function draw(box,pre,bar){
  if(!engine)engine=load('mermaid').then(()=>mermaid.initialize({startOnLoad:false,securityLevel:'strict',theme:'neutral',suppressErrorRendering:true,flowchart:{htmlLabels:false}}));
  await engine;
  if(!box.isConnected)return;
  const result=await mermaid.render('graph'+(++serial),pre.textContent.trim());
  const wrap=el('div','diagram');wrap.innerHTML=result.svg;
  const toggle=el('button','','Source');toggle.type='button';
  toggle.onclick=()=>{wrap.hidden=!wrap.hidden;pre.hidden=!wrap.hidden;toggle.textContent=wrap.hidden?'Diagram':'Source'};
  bar.lastElementChild.before(toggle);pre.before(wrap);pre.hidden=true;
}
async function typeset(root){
  if(!mathReady){
    window.MathJax={startup:{typeset:false},tex:{inlineMath:[['$','$'],['\\(','\\)']],displayMath:[['$$','$$'],['\\[','\\]']],packages:{'[-]':['html','require','autoload','configmacros']}},svg:{fontCache:'local'},options:{ignoreHtmlClass:'code-block|diagram'}};
    mathReady=load('tex-svg-full').then(()=>MathJax.startup.promise);
  }
  await mathReady;await MathJax.typesetPromise([root]);
  // Prefer native, selectable MathML. Preserve the SVG fallback in older engines.
  if(window.MathMLElement && CSS.supports('display','math')){
    const replacements=[];
    for(const container of find(root,'mjx-container')){
      const math=container.querySelector('mjx-assistive-mml math');
      if(!math || math.querySelector('merror'))continue;
      const span=el('span','math');
      span.append(math.cloneNode(true));
      replacements.push([container,span]);
    }
    for(const [container,span] of replacements)container.replaceWith(span);
  }
}
// Static figures require no script execution. Run custom examples only in isolated frames.
const sources=Object.create(null);
window.CheatCharts={sources};
const chartNames={d3:'d3','d3js':'d3','d3.js':'d3',chart:'chart','chart.js':'chart',chartjs:'chart',echarts:'echarts'};
function chartBlock(box,pre,bar,kind,editor){
  const existing=box.querySelector('.plot');
  const view=existing||el('div','plot');
  if(!existing)pre.before(view);
  const action=(label,handler)=>{
    const b=el('button','',label);b.type='button';b.onclick=handler;bar.lastElementChild.before(b);return b;
  };
  function show(on){
    pre.hidden=on;view.hidden=!on;toggle.textContent=on?'Source':existing?'Diagram':'Preview';
    expand.hidden=!on;
  }
  const toggle=action('Source',()=>{if(!existing&&!view.children.length){run();return}show(!pre.hidden)});
  const expand=action('Expand',()=>{
    const dialog=el('dialog','chart-dialog'),close=el('button','','Close');
    close.type='button';close.onclick=()=>dialog.close();dialog.append(close);document.body.append(dialog);
    dialog.onclose=()=>{if(view.matches(':fullscreen'))document.exitFullscreen();dialog.remove()};
    dialog.showModal();
    if(existing)dialog.append(view.querySelector('img').cloneNode(true));
    else runFrame(dialog).catch(()=>dialog.append(el('p','','Unable to render this example.')));
  });
  async function runFrame(target){
    await load(kind);
    if(!target.isConnected)return;
    const frame=el('iframe');frame.title=kind+' preview';frame.setAttribute('sandbox','allow-scripts');frame.referrerPolicy='no-referrer';
    const code=pre.textContent, tagEnd='</'+'script>';
    const config=kind==='d3'?'':kind==='chart'?
      'const canvas=document.createElement("canvas");container.append(canvas);const chart=new Chart(canvas,JSON.parse(source));':
      'container.style.height="390px";const chart=echarts.init(container,null,{renderer:"svg"});chart.setOption(JSON.parse(source));window.addEventListener("resize",()=>chart.resize());';
    const script=kind==='d3'?'(function(container,d3){\n'+code+'\n})(container,d3);':config;
    const id=crypto.getRandomValues(new Uint32Array(2)).join('-');
    const escapeScript=s=>s.replace(/<\/script/gi,'<\\/script');
    frame.srcdoc='<!doctype html><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'unsafe-inline\'; style-src \'unsafe-inline\'; img-src data: blob:; base-uri \'none\'; form-action \'none\'"><style>body{margin:0;font:14px system-ui;color:#17261e}svg,canvas{max-width:100%;display:block;margin:auto}#plot>svg{height:auto}#plot{overflow:auto}</style><div id="plot"></div><script>'+
      'window.onerror=function(){document.getElementById("plot").textContent="Chart error. Check the source and input format."};'+tagEnd+
      '<script>'+escapeScript(sources[kind])+tagEnd+'<script>const container=document.getElementById("plot"),source='+escapeScript(JSON.stringify(code))+';'+escapeScript(script)+tagEnd+
      '<script>new ResizeObserver(()=>parent.postMessage({id:"'+id+'",height:document.body.offsetHeight},"*")).observe(document.body)'+tagEnd;
    const resize=e=>{
      if(e.source===frame.contentWindow&&e.data?.id===id&&Number.isFinite(e.data.height))frame.style.height=Math.min(2400,Math.max(65,e.data.height+4))+'px';
    };
    window.addEventListener('message',resize);
    const observer=new MutationObserver(()=>{if(!frame.isConnected){window.removeEventListener('message',resize);observer.disconnect()}});
    observer.observe(document.body,{subtree:true,childList:true});target.append(frame);
  }
  async function run(){
    show(true);
    try{await runFrame(view)}catch{show(false);toggle.textContent='Retry'}
  }
  if(existing){show(true);return}
  show(false);
  if(editor&&kind==='d3'){toggle.textContent='Run D3';toggle.title='Run only trusted chart code';return}
  return run();
}

function render(root){
  const all=q=>find(root,q), jobs=[], codes=[];
  for(const src of all('script[type="text/markdown"]')){
    const t=document.createElement('template');t.innerHTML=convert(src.textContent);src.replaceWith(t.content);
  }
  headings(root);
  const alerts={NOTE:'#388bfd',TIP:'#299754',IMPORTANT:'#9966df',WARNING:'#b48018',CAUTION:'#df4949'};
  for(const q of all('blockquote')){
    const first=(q.querySelector('p')||q).firstChild;
    const m=first?.nodeValue?.match(/^\s*\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION)\]\s*/i);
    if(!m)continue;
    const kind=m[1].toUpperCase();q.classList.add('markdown-alert');q.style.setProperty('--alert',alerts[kind]);
    first.nodeValue=first.nodeValue.slice(m[0].length);first.before(el('strong','',kind[0]+kind.slice(1).toLowerCase()),el('br'));
  }
  for(const block of all('.mermaid:not(code)')){
    const pre=el('pre');pre.append(el('code','language-mermaid',block.textContent));block.replaceWith(pre);
  }
  for(const pre of all('pre')){
    let code=pre.querySelector('code');
    if(!code){code=el('code','',pre.textContent);pre.replaceChildren(code)}
    const lang=((code.className+' '+pre.className).match(/(?:lang(?:uage)?-)([\w#+.-]+)/i)?.[1]||'text').toLowerCase();
    if(lang==='math'||lang==='tex-math'){pre.replaceWith(el('div','math','\\['+code.textContent+'\\]'));continue}
    let box=pre.closest('.code-block');
    if(!box){box=el('div','code-block');pre.before(box);box.append(pre)}
    let bar=box.querySelector('.code-block-header');
    if(!bar){bar=el('div','code-block-header');box.prepend(bar)}
    if(!bar.querySelector('.code-lang-badge'))bar.prepend(el('span','code-lang-badge',lang==='plaintext'?'text':lang));
    const button=bar.querySelector('.code-copy-btn')||el('button','code-copy-btn','Copy');
    button.type='button';bar.append(button);button.onclick=()=>copy(pre.textContent,button);
    if(Object.hasOwn(chartNames,lang))jobs.push(chartBlock(box,pre,bar,chartNames[lang],root.id!=='docbody'));
    else if(lang==='mermaid')jobs.push(draw(box,pre,bar).catch(()=>bar.firstElementChild.textContent='Mermaid · source'));
    else if(!code.children.length&&!['text','plaintext'].includes(lang))codes.push([code,({assembly:'x86asm',asm:'x86asm',conf:'ini',toml:'ini'})[lang]||lang]);
  }
  for(const b of all('[data-expand]'))b.onclick=()=>{
    const img=b.closest('figure').querySelector('img'),dialog=document.getElementById('zoom');
    dialog.querySelector('img').src=img.src;dialog.showModal();
  };
  if(codes.length)jobs.push(load('highlight').then(()=>{
    const color=c=>{if(c.textContent.length<100000)c.innerHTML=hljs.highlight(c.textContent,{language:c.dataset.syntax,ignoreIllegals:true}).value};
    const observer=codes.length>35&&'IntersectionObserver'in window?new IntersectionObserver(items=>items.forEach(i=>{if(i.isIntersecting){observer.unobserve(i.target);color(i.target)}}),{rootMargin:'700px'}):null;
    for(const [c,lang] of codes)if(hljs.getLanguage(lang)){c.dataset.syntax=lang;c.classList.add('hljs');if(observer)observer.observe(c);else color(c)}
  }));
  if(root.querySelector('[data-lucide]'))jobs.push(load('lucide').then(()=>lucide.createIcons()));
  const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);
  while(walker.nextNode()){
    const node=walker.currentNode;
    if(!node.parentElement.closest('pre,code,script,style,math')&&/\\[([]|\$\$|\$[^\s$][^$\n]*?\$/.test(node.data)){jobs.push(typeset(root));break}
  }
  return Promise.allSettled(jobs);
}
window.CheatMarkdown={convert,render,copy};
const post=document.getElementById('docbody');if(post)render(post);
})();
