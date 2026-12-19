const pairedTicketFiles={
 matan:['02 — Теоремы — кратко.md','03 — Теоремы — полно.md'],
 algebra:['02 — Билеты (ориентир, кратко).md','01 — Билеты (ориентир).md']
};
const pairedTicketFolder='Экзамены и коллоквиумы/Экзамен — подготовка/';
function studyCardId(title){
 let h=2166136261;
 for(let i=0;i<title.length;i++)h=Math.imul(h^title.charCodeAt(i),16777619);
 return (h>>>0).toString(36);
}
function studyCardHash(path,key){
 return '#doc/'+encodeURIComponent(path)+(key?'/card/'+key:'');
}
function studyPairedTitleList(doc){
 return Array.from(doc.content.matchAll(/^>\s*\[![^\]]+\][-+]\s+([^\n]+)$/gm),m=>m[1].trim());
}
function mountPairedTicketNavigation(d,article,prose){
 const files=pairedTicketFiles[subject.id]; if(!files)return;
 const paths=files.map(f=>pairedTicketFolder+f),index=paths.indexOf(d.path);
 if(index<0||d.hidden)return;
 const other=map.get(paths[1-index]);if(!other||other.hidden)return;
 const theirs=new Set(studyPairedTitleList(other)),ours=studyPairedTitleList(d);
 const unique=new Set(ours.map(studyCardId));
 if(unique.size!==ours.length)return;
 const tabs=document.createElement('nav');tabs.className='reading-version-tabs';tabs.setAttribute('aria-label','Версия билетов');
 for(const [i,label] of ['Краткая','Полная'].entries()){
  const a=document.createElement('a');a.textContent=label;a.href=studyCardHash(paths[i]);if(i===index)a.setAttribute('aria-current','page');tabs.append(a);
 }
 const header=article.querySelector('.article-head');header.append(tabs);
 const accepted=new Set(ours.filter(t=>theirs.has(t)));
 for(const card of prose.querySelectorAll(':scope > details.callout')){
  const summary=card.querySelector(':scope > summary'), body=card.querySelector(':scope > .callout-body');
  const title=summary?.textContent.trim();if(!body||!accepted.has(title))continue;
  const key=studyCardId(title);card.dataset.studyCard=key;
  const partner=document.createElement('a');partner.className='reading-card-version';partner.textContent=index===0?'Полная версия этого билета →':'Краткая версия этого билета →';partner.href=studyCardHash(other.path,key);
  partner.onclick=e=>{if(!e.metaKey&&!e.ctrlKey&&!e.shiftKey&&!e.altKey&&e.button===0)history.replaceState(null,'',studyCardHash(d.path,key))};
  body.prepend(partner);
 }
}
function restoreStudyCard(card,scroll){
 if(!card)return false;
 const node=Array.from(content.querySelectorAll('[data-study-card]')).find(el=>el.dataset.studyCard===card);
 if(!node)return false;
 node.open=true;
 if(scroll)node.scrollIntoView({block:'start'});
 return true;
}
function mountStudyReading(d){
 if(!/(?:билет|экзамен|коллоквиум)/i.test(d.category+' '+d.path))return;
 const article=content.querySelector('.article'), prose=article?.querySelector('.prose');
 if(!prose)return;
 article.classList.add('study-reading');
 mountPairedTicketNavigation(d,article,prose);
 if(subject.id==='cpp' && content.classList.contains('ticket-preview')){
  if(prose.firstElementChild?.matches('h1'))prose.firstElementChild.classList.add('reading-repeated-title');
  const nav=article.querySelector('.ticket-outline');
  if(nav && nav.querySelectorAll('button').length){
   const outline=document.createElement('details'), label=document.createElement('summary');
   outline.className='reading-outline'; label.textContent='Разделы · '+nav.querySelectorAll('button').length;
   outline.open=matchMedia('(min-width: 661px)').matches;nav.before(outline);outline.append(label,nav);
  }
  return;
 }
 const headings=Array.from(prose.querySelectorAll(':scope > h2, :scope > h3, :scope > details.callout > summary, :scope > details.embed-card > summary')).filter(h=>h.textContent.trim());
 if(headings.length>1){
  const outline=document.createElement('details'), summary=document.createElement('summary'), list=document.createElement('div');
  outline.className='reading-outline';list.className='reading-outline-list';summary.textContent='Разделы · '+headings.length;
  outline.open=matchMedia('(min-width: 661px)').matches; outline.append(summary,list);
  for(const heading of headings){
   const b=document.createElement('button');b.type='button';b.textContent=heading.textContent.trim();list.append(b);
   b.onclick=()=>{if(heading.tagName==='SUMMARY')heading.parentElement.open=true; heading.tabIndex=-1;heading.focus({preventScroll:true});heading.scrollIntoView({block:'start'});};
  }
  prose.before(outline);
 }
 for(const p of prose.querySelectorAll('p')){
  const label=p.firstElementChild;
  if(label?.matches('strong') && p.firstChild===label && /^[\s]*[—–-]/.test(label.nextSibling?.textContent||'') && label.textContent.length<65)label.classList.add('reading-term');
 }
 for(const h of prose.querySelectorAll('h2,h3,.callout-block-title,summary')){
  const s=h.textContent.trim().replace(/^\d+[.)]\s*/, '');
  if(/^(?:пример|примеры)(?:[\s:—.]|$)/i.test(s))h.classList.add('reading-example');
  else if(/^(?:важно|нюанс|особенности|замечание)(?:[\s:—.]|$)/i.test(s))h.classList.add('reading-important');
 }
 for(const pre of prose.querySelectorAll('pre')){
  const code=pre.querySelector('code');if(!code)continue;
  const bar=document.createElement('div'), label=document.createElement('span'), b=document.createElement('button');
  bar.className='reading-code-bar'; const lang=Array.from(code.classList).find(s=>s.startsWith('language-'))?.slice(9);
  label.textContent=lang==='cpp'?'C++':lang||'Код';
  b.type='button';b.textContent='Копировать';b.onclick=async()=>{try{await navigator.clipboard.writeText(code.textContent);b.textContent='Скопировано'}catch{b.textContent='Не удалось скопировать'}setTimeout(()=>{b.textContent='Копировать'},1800)};
  bar.append(label,b);pre.before(bar);pre.classList.add('reading-code-body');
  if(lang && window.hljs){try{window.hljs.highlightElement(code)}catch{}}
 }
}
