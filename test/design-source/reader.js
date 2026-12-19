function mountStudyReading(d){
 if(!/(?:билет|экзамен|коллоквиум)/i.test(d.category+' '+d.path))return;
 const article=content.querySelector('.article'), prose=article?.querySelector('.prose');
 if(!prose)return;
 article.classList.add('study-reading');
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
