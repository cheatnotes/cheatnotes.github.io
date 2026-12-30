(()=>{const langs={"en": {"_name": "English", "_dir": "ltr", "theme_light": "Light", "theme_dark": "Dark", "theme_night": "Night", "documents": "Documents", "filterPh": "Filter…", "noMatches": "No matches.", "onThisPage": "On this page", "viewSource": "View source", "copyLink": "Copy link", "copied": "Copied", "copy": "Copy", "docsBtn": "Docs", "source": "Source", "expand": "Expand", "settings": "Settings", "language": "Language", "textSize": "Text size", "lineSpacing": "Line spacing", "contentWidth": "Content width", "contentFont": "Reading font", "layout": "Layout", "codeWrap": "Wrap long code lines", "showTocOpt": "Show table of contents", "showSideOpt": "Show sidebar", "showTags": "Show file type tags", "resetAll": "Reset to defaults", "small": "Small", "medium": "Medium", "large": "Large", "huge": "Huge", "compact": "Compact", "normal": "Normal", "relaxed": "Relaxed", "narrow": "Narrow", "wide": "Wide", "full": "Full", "sans": "Sans", "serif": "Serif", "mono": "Mono", "shortcuts": "Keyboard shortcuts", "scSearch": "Focus search", "scSidebar": "Toggle sidebar", "scTheme": "Switch theme", "scSettings": "Open settings", "scHome": "Close / back to list", "translateBody": "Translate document text", "translating": "Translating…", "machineTr": "Machine translated", "trFail": "Translation unavailable"}, "fr": {"_name": "Français", "_dir": "ltr", "theme_light": "Clair", "theme_dark": "Sombre", "theme_night": "Nuit", "documents": "Documents", "filterPh": "Filtrer…", "noMatches": "Aucun résultat.", "onThisPage": "Sur cette page", "viewSource": "Voir la source", "copyLink": "Copier le lien", "copied": "Copié", "copy": "Copier", "docsBtn": "Sommaire", "source": "Source", "expand": "Agrandir", "settings": "Réglages", "language": "Langue", "textSize": "Taille du texte", "lineSpacing": "Interligne", "contentWidth": "Largeur du contenu", "contentFont": "Police de lecture", "layout": "Disposition", "codeWrap": "Retour à la ligne du code", "showTocOpt": "Afficher le sommaire", "showSideOpt": "Afficher la barre latérale", "showTags": "Afficher le type de fichier", "resetAll": "Réinitialiser", "small": "Petite", "medium": "Moyenne", "large": "Grande", "huge": "Très grande", "compact": "Compact", "normal": "Normal", "relaxed": "Aéré", "narrow": "Étroite", "wide": "Large", "full": "Pleine", "sans": "Sans serif", "serif": "Serif", "mono": "Monospace", "shortcuts": "Raccourcis clavier", "scSearch": "Rechercher", "scSidebar": "Barre latérale", "scTheme": "Changer de thème", "scSettings": "Réglages", "scHome": "Fermer / retour à la liste", "translateBody": "Traduire le texte du document", "translating": "Traduction…", "machineTr": "Traduction automatique", "trFail": "Traduction indisponible"}, "es": {"_name": "Español (MX)", "_dir": "ltr", "theme_light": "Claro", "theme_dark": "Oscuro", "theme_night": "Noche", "documents": "Documentos", "filterPh": "Filtrar…", "noMatches": "Sin resultados.", "onThisPage": "En esta página", "viewSource": "Ver fuente", "copyLink": "Copiar enlace", "copied": "Copiado", "copy": "Copiar", "docsBtn": "Índice", "source": "Fuente", "expand": "Ampliar", "settings": "Ajustes", "language": "Idioma", "textSize": "Tamaño del texto", "lineSpacing": "Interlineado", "contentWidth": "Ancho del contenido", "contentFont": "Fuente de lectura", "layout": "Diseño", "codeWrap": "Ajustar líneas largas de código", "showTocOpt": "Mostrar índice", "showSideOpt": "Mostrar barra lateral", "showTags": "Mostrar tipo de archivo", "resetAll": "Restablecer", "small": "Pequeño", "medium": "Mediano", "large": "Grande", "huge": "Muy grande", "compact": "Compacto", "normal": "Normal", "relaxed": "Amplio", "narrow": "Angosto", "wide": "Ancho", "full": "Completo", "sans": "Sans serif", "serif": "Serif", "mono": "Monoespaciada", "shortcuts": "Atajos de teclado", "scSearch": "Buscar", "scSidebar": "Barra lateral", "scTheme": "Cambiar tema", "scSettings": "Ajustes", "scHome": "Cerrar / volver a la lista", "translateBody": "Traducir el texto del documento", "translating": "Traduciendo…", "machineTr": "Traducción automática", "trFail": "Traducción no disponible"}, "ur": {"_name": "اردو", "_dir": "rtl", "theme_light": "روشن", "theme_dark": "گہرا", "theme_night": "رات", "documents": "دستاویزات", "filterPh": "چھانٹیں…", "noMatches": "کچھ نہیں ملا۔", "onThisPage": "اس صفحے پر", "viewSource": "سورس دیکھیں", "copyLink": "لنک کاپی کریں", "copied": "کاپی ہو گیا", "copy": "کاپی", "docsBtn": "فہرست", "source": "سورس", "expand": "بڑا کریں", "settings": "ترتیبات", "language": "زبان", "textSize": "متن کا سائز", "lineSpacing": "سطروں کا فاصلہ", "contentWidth": "مواد کی چوڑائی", "contentFont": "پڑھنے کا فونٹ", "layout": "خاکہ", "codeWrap": "لمبی کوڈ لائنیں لپیٹیں", "showTocOpt": "فہرست دکھائیں", "showSideOpt": "سائیڈ بار دکھائیں", "showTags": "فائل کی قسم دکھائیں", "resetAll": "دوبارہ ترتیب دیں", "small": "چھوٹا", "medium": "درمیانہ", "large": "بڑا", "huge": "بہت بڑا", "compact": "کم", "normal": "عام", "relaxed": "کشادہ", "narrow": "تنگ", "wide": "چوڑا", "full": "پورا", "sans": "سینز سیرف", "serif": "سیرف", "mono": "مونو اسپیس", "shortcuts": "کی بورڈ شارٹ کٹس", "scSearch": "تلاش", "scSidebar": "سائیڈ بار", "scTheme": "تھیم بدلیں", "scSettings": "ترتیبات", "scHome": "بند کریں / فہرست پر واپس", "translateBody": "دستاویز کا متن ترجمہ کریں", "translating": "ترجمہ ہو رہا ہے…", "machineTr": "مشینی ترجمہ", "trFail": "ترجمہ دستیاب نہیں"}, "zh": {"_name": "中文", "_dir": "ltr", "theme_light": "浅色", "theme_dark": "深色", "theme_night": "夜间", "documents": "文档", "filterPh": "筛选…", "noMatches": "没有匹配项。", "onThisPage": "本页目录", "viewSource": "查看源文件", "copyLink": "复制链接", "copied": "已复制", "copy": "复制", "docsBtn": "目录", "source": "源码", "expand": "放大", "settings": "设置", "language": "语言", "textSize": "字号", "lineSpacing": "行距", "contentWidth": "内容宽度", "contentFont": "阅读字体", "layout": "布局", "codeWrap": "长代码自动换行", "showTocOpt": "显示目录", "showSideOpt": "显示侧边栏", "showTags": "显示文件类型标签", "resetAll": "恢复默认", "small": "小", "medium": "中", "large": "大", "huge": "特大", "compact": "紧凑", "normal": "标准", "relaxed": "宽松", "narrow": "窄", "wide": "宽", "full": "全宽", "sans": "无衬线", "serif": "衬线", "mono": "等宽", "shortcuts": "键盘快捷键", "scSearch": "搜索", "scSidebar": "侧边栏", "scTheme": "切换主题", "scSettings": "设置", "scHome": "关闭 / 返回列表", "translateBody": "翻译正文内容", "translating": "翻译中…", "machineTr": "机器翻译", "trFail": "翻译不可用"}, "ja": {"_name": "日本語", "_dir": "ltr", "theme_light": "ライト", "theme_dark": "ダーク", "theme_night": "ナイト", "documents": "ドキュメント", "filterPh": "絞り込み…", "noMatches": "該当なし。", "onThisPage": "目次", "viewSource": "ソースを見る", "copyLink": "リンクをコピー", "copied": "コピーしました", "copy": "コピー", "docsBtn": "目次", "source": "ソース", "expand": "拡大", "settings": "設定", "language": "言語", "textSize": "文字サイズ", "lineSpacing": "行間", "contentWidth": "本文の幅", "contentFont": "本文フォント", "layout": "レイアウト", "codeWrap": "長いコードを折り返す", "showTocOpt": "目次を表示", "showSideOpt": "サイドバーを表示", "showTags": "ファイル種別を表示", "resetAll": "初期設定に戻す", "small": "小", "medium": "中", "large": "大", "huge": "特大", "compact": "狭い", "normal": "標準", "relaxed": "広い", "narrow": "狭い", "wide": "広い", "full": "全幅", "sans": "ゴシック体", "serif": "明朝体", "mono": "等幅", "shortcuts": "キーボードショートカット", "scSearch": "検索", "scSidebar": "サイドバー", "scTheme": "テーマ切替", "scSettings": "設定", "scHome": "閉じる / 一覧に戻る", "translateBody": "本文を翻訳する", "translating": "翻訳中…", "machineTr": "機械翻訳", "trFail": "翻訳を利用できません"}};
const $=id=>document.getElementById(id),all=q=>[...document.querySelectorAll(q)],R=$('reader'),panel=$('prefs'),mobile=matchMedia('(max-width:980px)');
const defaults={lang:'en',theme:'light',textSize:'medium',lineSpacing:'normal',contentWidth:'normal',contentFont:'sans',showSideOpt:true,showTocOpt:true,codeWrap:false,showTags:true,translateBody:false};
let opt={...defaults},drawer='',token=0;
try{Object.assign(opt,JSON.parse(localStorage.getItem('cn-reader')))}catch{}
const groups={lang:Object.keys(langs),theme:['light','dark','night'],textSize:['small','medium','large','huge'],lineSpacing:['compact','normal','relaxed'],contentWidth:['narrow','normal','wide','full'],contentFont:['sans','serif','mono']};
const d=()=>langs[opt.lang]||langs.en,t=k=>d()[k]||langs.en[k]||k;
function draw(){
 const tr={theme:['Theme','Thème','Tema','تھیم','主题','テーマ'][groups.lang.indexOf(opt.lang)],lang:t('language')};
 $('options').innerHTML=Object.keys(defaults).map(k=>'<label>'+(tr[k]||t(k))+(groups[k]?'<select data-key="'+k+'">'+groups[k].map(v=>'<option value="'+v+'" '+(v===opt[k]?'selected':'')+'>'+(k==='lang'?langs[v]._name:t(k==='theme'?'theme_'+v:v))+'</option>').join('')+'</select>':'<input type="checkbox" data-key="'+k+'" '+(opt[k]?'checked':'')+'>')+'</label>').join('')+'<small>Optional translation uses Google Translate online. Code blocks stay unchanged.</small><h3>'+t('shortcuts')+'</h3>'+['scSearch','scSidebar','scTheme','scSettings','scHome'].map((k,i)=>'<label>'+t(k)+'<kbd>'+['/','S','T',',','Esc'][i]+'</kbd></label>').join('')+'<button id="reset">'+t('resetAll')+'</button>';
 panel.dir=d()._dir; $('reset').onclick=()=>{opt={...defaults};drawer='';apply();translate()};
}
function layout(){
 for(const [key,id,col] of [['showSideOpt','libraryside','--left'],['showTocOpt','outline','--right']]){
  $(id).hidden=mobile.matches?drawer!==key:!opt[key];
  R.style.setProperty(col,opt[key]?'':'0px');
 }
}
function apply(){
 document.body.dataset.theme=opt.theme;
 const css={'--size':{small:15,medium:17,large:19,huge:22}[opt.textSize]+'px','--font':{sans:'Inter, sans-serif',serif:'Georgia, serif',mono:'monospace'}[opt.contentFont],'--space':{compact:1.4,normal:1.68,relaxed:2}[opt.lineSpacing],'--wide':{narrow:'1050px',normal:'1380px',wide:'1650px',full:'none'}[opt.contentWidth],'--wrap':opt.codeWrap?'pre-wrap':'pre'};
 Object.entries(css).forEach(([k,v])=>R.style.setProperty(k,v));
 all('[data-i]').forEach(e=>{if(!e.closest('.markdown-body')||e.hasAttribute('data-expand'))e.textContent=t(e.dataset.i)});all('.code-copy-btn').forEach(btn=>{btn.dataset.done=t('copied');btn.textContent=btn.dataset.label=t('copy')});$('theme').textContent='◐ '+t('theme_'+opt.theme);$('filtertopic').placeholder=opt.lang==='en'?($('directory').hidden?'Filter topics…':'Search sheets…'):t('filterPh');
 document.querySelector('.filetag').hidden=!opt.showTags;
 draw();layout();try{localStorage.setItem('cn-reader',JSON.stringify(opt))}catch{}
}
$('options').onchange=e=>{const x=e.target,k=x.dataset.key;opt[k]=x.type==='checkbox'?x.checked:x.value;apply();if(['lang','translateBody'].includes(k))translate();panel.querySelector('[data-key="'+k+'"]').focus({preventScroll:true})};
all('.settings').forEach(b=>b.onclick=()=>panel.showModal());
all('[data-close]').forEach(b=>b.onclick=()=>b.closest('dialog').close());
all('#reader dialog').forEach(el=>el.onclick=e=>{if(e.target===el)el.close()});
$('theme').onclick=()=>{opt.theme=groups.theme[(groups.theme.indexOf(opt.theme)+1)%3];apply()};
function flip(k){if(mobile.matches){drawer=drawer===k?'':k;layout()}else{opt[k]=!opt[k];apply()}}
$('sides').onclick=()=>flip('showSideOpt');$('tocToggle').onclick=()=>flip('showTocOpt');
mobile.onchange=()=>{drawer='';layout()};
document.addEventListener('click',e=>{if(drawer&&!e.target.closest('#sides,#tocToggle')&&(!e.target.closest('aside')||e.target.closest('a'))){drawer='';layout()}});
const field=$('filtertopic'),sectionsNav=all('#directory details');
let previousOpen=null;
function switchTab(topics){
 $('directory').hidden=topics;$('topiclinks').hidden=!topics;
 $('libtab').setAttribute('aria-pressed',!topics);$('topictab').setAttribute('aria-pressed',topics);
 field.placeholder=opt.lang==='en'?(topics?'Filter topics…':'Search sheets…'):t('filterPh');
 field.setAttribute('aria-label',topics?'Filter topics':'Search cheat sheets');
 field.value='';filterLibrary();if(topics)filterCurrent({target:field});$('libraryside').scrollTop=0;
}
$('libtab').onclick=()=>switchTab(false);$('topictab').onclick=()=>switchTab(true);
function filterLibrary(){
 const q=field.value.toLowerCase().trim(),terms=q.split(/\s+/);
 let total=0;
 if(q&&!previousOpen)previousOpen=sectionsNav.map(g=>g.open);
 sectionsNav.forEach((g,i)=>{
  let count=0;
  for(const a of g.querySelectorAll('a')){
   const text=(g.dataset.category+' '+a.textContent+' '+a.getAttribute('href')).toLowerCase();
   a.hidden=!terms.every(word=>text.includes(word));if(!a.hidden)count++;
  }
  g.querySelector('summary span').textContent=count;
  g.hidden=count===0;total+=count;
  if(q)g.open=!!count;else if(previousOpen)g.open=previousOpen[i];
 });
 if(!q)previousOpen=null;
 $('none').hidden=total>0;
}
field.onkeydown=e=>{if(e.key==='Enter'&&field.value.trim()){
 const link=document.querySelector($('directory').hidden?'#topiclinks a:not([hidden])':'#directory a:not([hidden])');if(link)link.click()
}};
field.oninput=e=>{if(!$('directory').hidden){filterLibrary();$('libraryside').scrollTop=0;return}filterCurrent(e)};
const filterCurrent=e=>{let n=0;all('#topiclinks a').forEach(a=>{a.hidden=!a.textContent.toLowerCase().includes(e.target.value.toLowerCase());if(!a.hidden)n++});$('none').hidden=n>0};
document.addEventListener('keydown',e=>{
 if(document.querySelector('dialog[open]')||e.altKey||e.ctrlKey||e.metaKey)return;
 if(e.key==='Escape'){if(e.target===field&&field.value){field.value='';field.dispatchEvent(new Event('input'));return}if(drawer){drawer='';layout()}else if(e.target.matches('input'))e.target.blur();else location.href='../../';return}
 if(e.target.matches('input,select,textarea'))return;
 if(e.key==='/'){e.preventDefault();if($('libraryside').hidden)$('sides').click();$('libraryside').scrollTop=0;$('filtertopic').focus()}
 if(e.key==='s')$('sides').click();if(e.key==='t')$('theme').click();if(e.key===',')panel.showModal()
});
async function copy(el,str){try{await navigator.clipboard.writeText(str);el.textContent=t('copied');setTimeout(()=>el.textContent=t(el.dataset.i),1400)}catch{prompt(t('copy'),str)}}
$('share').onclick=e=>copy(e.currentTarget,location.protocol==='file:'?document.querySelector('link[rel=canonical]').href+location.hash:location.href);
function saved(){try{return new Set(JSON.parse(localStorage.getItem('cheatnotes-v1')||'[]'))}catch{return new Set()}}
const sheetKey=R.dataset.slug||'sql';function mark(){const list=saved();$('mark').textContent=list.has(sheetKey)?'✓ Saved':'Bookmark';$('count').textContent=list.size||''}
$('mark').onclick=()=>{const l=saved();l.has(sheetKey)?l.delete(sheetKey):l.add(sheetKey);try{localStorage.setItem('cheatnotes-v1',JSON.stringify([...l]));mark()}catch{$('mark').textContent='Storage unavailable'}};
addEventListener('pageshow',mark);mark();
const inner=$('docbody');
const navs=['#outline a','#topiclinks a'].map(q=>all(q).map(a=>[a,$(decodeURIComponent(a.hash.slice(1)))]));
function spy(){
 $('progressline').style.width=Math.min(100,100*scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight))+'%';
 navs.forEach(list=>{const hit=list.filter(([a,h])=>h&&h.getBoundingClientRect().top<=80).pop()||list[0];list.forEach(pair=>pair[0].classList.toggle('current',pair===hit))});
}
addEventListener('scroll',spy,{passive:true});apply();spy();
const nodes=[],walker=document.createTreeWalker($('docbody'),NodeFilter.SHOW_TEXT);
while(walker.nextNode()){const n=walker.currentNode;if(!n.parentElement.closest('pre,code,figure,.cap,button,.code-block,.math,svg,mjx-container,.mermaid,.heading-link')&&/[a-z]{2}/.test(n.data))nodes.push([n,n.data])}
const note=document.createElement('small');document.querySelector('.banner').append(note);
async function translate(){
 const generation=++token;nodes.forEach(([n,v])=>n.data=v);note.textContent='';
 const lang=opt.lang;$('docbody').dir='ltr';if(!opt.translateBody||lang==='en')return;
 note.textContent=t('translating');
 try{
 const parts=[];let batch=[];
 for(const pair of nodes){if(batch.length>=16||batch.reduce((n,p)=>n+p[1].length,0)+pair[1].length>1000){parts.push(batch);batch=[]}batch.push(pair)}parts.push(batch);
 for(const chunk of parts){
 const q=chunk.map(p=>p[1].trim().replace(/\s+/g,' ')).join('\n');
 const r=await fetch('https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl='+(lang==='zh'?'zh-CN':lang)+'&dt=t&q='+encodeURIComponent(q),{signal:AbortSignal.timeout(12000)});
 const lines=(await r.json())[0].map(a=>a[0]).join('').trim().split('\n');
 if(generation!==token)return;if(lines.length!==chunk.length)throw Error();
 chunk.forEach(([n,v],i)=>n.data=' '+lines[i]+' ');
 }
 $('docbody').dir=d()._dir;note.textContent=t('machineTr')
 }catch{if(generation===token){nodes.forEach(([n,v])=>n.data=v);note.textContent=t('trFail')}}
}
translate();

})();
// Keep long outlines aligned with the section in view without moving the page.
(()=>{
 const outline=document.getElementById('outline')
 if(!outline)return
 let previous
 new MutationObserver(()=>{
  const link=outline.querySelector('a.current')
  if(!link||link===previous||outline.matches(':hover,:focus-within')||!outline.clientHeight)return
  previous=link
  const box=outline.getBoundingClientRect(),pos=link.getBoundingClientRect()
  if(pos.top<box.top||pos.bottom>box.bottom)outline.scrollTop+=pos.top-box.top-box.height*.32
 }).observe(outline,{subtree:true,attributes:true,attributeFilter:['class']})
})()

window.addEventListener('load',()=>{
 for(const id of ['bmc-wbtn','bmc-close-btn']){
 const el=document.getElementById(id);if(!el)continue;
 el.setAttribute('role','button');el.setAttribute('aria-label',id==='bmc-wbtn'?'Buy me a coffee':'Close support panel');
 el.tabIndex=id==='bmc-wbtn'?0:-1;
 el.addEventListener('keydown',ev=>{if(['Enter',' '].includes(ev.key)){ev.preventDefault();el.click()}});
 }
 const panel=document.querySelector('iframe#bmc-iframe');
 if(panel)panel.title='Support awjunaid on Buy Me a Coffee';
});
