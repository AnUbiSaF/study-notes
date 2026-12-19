const semesterPriority=['matan','cpp','algebra','informatics','topology','discrete','c-programming','tp-intro'];
const semesterPrimary=['Экзамен','Билеты','Лекции','Практики','Справочник'];
function semesterCategoryUrl(s,category){
 return base+encodeURIComponent(s.id)+'/'+(category==='Архив'?'#archive/':'#section/'+encodeURIComponent(category));
}
function semesterCategories(s,allowed){
 const entries=(s.categories||[]).filter(cat=>!['Темы','Контрольные','Обзор'].includes(cat)&&(!allowed||allowed.includes(cat)));
 return [...semesterPrimary.filter(cat=>entries.includes(cat)),...entries.filter(cat=>!semesterPrimary.includes(cat))];
}
function semesterLink(s,category,n){
 const accent=['Экзамен','Билеты'].includes(category);
 return '<a class="semester-link'+(accent?' semester-link-exam':'')+'" href="'+semesterCategoryUrl(s,category)+'">'+esc(category)+(n?'<span class="semester-section-count" aria-hidden="true">'+n+'</span>':'')+'</a>';
}
function semesterResume(s){
 const item=studyState.lastRead;
 if(!item||!studyDocExists(item)||(s&&item.subjectId!==s.id))return '';
 return '<a class="semester-resume" href="'+studyDocUrl(item)+'"><span class="semester-resume-label">Продолжить</span><strong>'+esc(item.title)+'</strong><span aria-hidden="true">›</span></a>';
}
function semesterCatalogEntry(s){
 const entries=semesterCategories(s);
 const n=(s.documentsIndex||[]).filter(d=>!d.hidden&&!isExcludedStudyPath(d.path)).length;
 const order=String(semesterPriority.indexOf(s.id)+1).padStart(2,'0');
 return '<li class="semester-course"><span class="semester-course-number" aria-hidden="true">'+order+'</span><div class="semester-course-main"><div class="semester-course-heading"><h3><a href="'+base+encodeURIComponent(s.id)+'/">'+esc(s.title)+'</a></h3><span>'+n+' мат.</span></div><div class="semester-course-links">'+entries.map(cat=>semesterLink(s,cat)).join('')+'</div></div></li>';
}
function semesterCourseList(list){
 return list.slice().sort((a,b)=>{const ia=semesterPriority.indexOf(a.id),ib=semesterPriority.indexOf(b.id);return (ia<0?Infinity:ia)-(ib<0?Infinity:ib)||a.title.localeCompare(b.title,'ru')}).map(semesterCatalogEntry).join('');
}
function renderSemesterPortal(active,completed,feed){
 const favorites=studyFavorites();
 const saved=favorites.length?'<section class="semester-secondary" aria-labelledby="semester-saved"><div class="section-title"><h2 id="semester-saved">Избранное</h2><a href="#favorites">Все сохранённые</a></div><div class="saved-list">'+favorites.slice(0,4).map(savedItemMarkup).join('')+'</div></section>':'';
 return '<div class="semester-index"><header class="semester-masthead"><div class="semester-kicker"><span>ТП26</span><span>Учебный архив</span></div><h1>Оглавление семестра</h1><p>К разделу предмета можно перейти сразу из списка.</p></header>'+semesterResume(null)+'<section class="semester-catalog" aria-labelledby="semester-catalog-title"><div class="semester-index-heading"><h2 id="semester-catalog-title">Предметы</h2><span>'+active.length+' активных</span></div><ol class="semester-course-list">'+semesterCourseList(active)+'</ol></section><details class="semester-secondary semester-details"><summary>Завершённые курсы <span>'+completed.length+'</span></summary><ol class="semester-course-list">'+semesterCourseList(completed)+'</ol></details><details class="semester-secondary semester-details"><summary>Подготовка к экзаменам и зачётам</summary>'+renderExamCards()+'</details>'+saved+'<section class="updates" aria-labelledby="updates-title"><div class="section-title"><h2 id="updates-title">Лента обновлений</h2><small>ТП26 · '+updates.length+'</small></div>'+feed+'</section></div>'+footer('Учебные материалы');
}
function renderSemesterSubject(s,visibleDocs){
 const counts=new Map();
 for(const d of visibleDocs)counts.set(d.category,(counts.get(d.category)||0)+1);
 const entries=semesterCategories(s,Array.from(counts.keys()));
 return '<div class="semester-index"><header class="semester-masthead"><div class="semester-kicker"><a href="'+base+'">← Предметы</a><span>ТП26</span></div><h1>'+esc(s.title)+'</h1></header><nav class="semester-topic-index" aria-label="Разделы предмета"><div class="semester-index-heading"><h2>Разделы</h2><span>'+visibleDocs.length+' мат.</span></div><div class="semester-topic-links">'+entries.map(cat=>semesterLink(s,cat,counts.get(cat))).join('')+'</div></nav>'+semesterResume(s)+'</div>'+footer(s.title);
}

const outlineQueryByDoc=new Map();
function studyListTokens(text){
 return (text.toLocaleLowerCase('ru').replace(/ё/g,'е').match(/[\p{L}\p{N}]+/gu)||[])
 .map(token=>/^\d+$/.test(token)?token.replace(/^0+(?=\d)/,''):token);
}
function connectStudyList(d,outline,list,rows){
 const form=document.createElement('form'),label=document.createElement('label'), field=document.createElement('input'), clear=document.createElement('button'), status=document.createElement('p');
 form.className='reading-list-filter';field.type='search';field.id='reading-list-query';field.placeholder='Название или номер';field.autocomplete='off';field.enterKeyHint='search';
 label.htmlFor=field.id;label.textContent='Найти в этом списке';clear.type='button';clear.textContent='Очистить';status.className='reading-list-status';status.setAttribute('role','status');
 form.append(label,field,clear,status);list.before(form);
 let matches=[];
 const prepared=rows.map(({button,heading})=>{
  const reference=button.textContent.match(/^Билет\s*(?:№\s*)?(\d+)(?:\s|[.—–-]|$)/i);
  return {button,heading,tokens:studyListTokens(button.textContent),number:reference?studyListTokens(reference[1])[0]:null};
 });
 function update(){
  const tokens=studyListTokens(field.value);
  const hasText=Boolean(field.value.trim());
  const byNumber=tokens.length===1&&/^\d+$/.test(tokens[0])&&prepared.some(e=>e.number);
  matches=[];
  for(const entry of prepared){
   const match=!hasText||tokens.length>0&&(byNumber?entry.number===tokens[0]:tokens.every(q=>entry.tokens.some(t=>/^\d+$/.test(q)?t===q:t.startsWith(q))));
   entry.button.hidden=!match;if(match)matches.push(entry.button);
  }
  clear.disabled=!hasText;
  status.textContent=hasText?(matches.length?'Найдено: '+matches.length:'Ничего не найдено. Попробуйте другое название или номер.'):'';
  if(hasText)outlineQueryByDoc.set(d.path,field.value);else outlineQueryByDoc.delete(d.path);
 }
 function reset(){field.value='';update();field.focus()}
 clear.onclick=reset;
 field.addEventListener('input',update);
 field.addEventListener('keydown',e=>{if(e.key==='Escape'&&field.value){e.preventDefault();e.stopPropagation();reset()} else if(e.key==='ArrowDown'&&matches.length){e.preventDefault();matches[0].focus()}});
 form.onsubmit=e=>{e.preventDefault();if(matches.length===1)matches[0].click();else if(matches.length)matches[0].focus()};
 field.value=outlineQueryByDoc.get(d.path)||'';update();
 for(const entry of prepared){
  if(entry.heading.tagName!=='SUMMARY')continue;
  const body=entry.heading.parentElement.querySelector(':scope > .callout-body');if(!body)continue;
  const back=document.createElement('button');back.type='button';back.className='reading-list-return';back.textContent='↑ К списку билетов';
  back.onclick=()=>{outline.open=true;field.focus({preventScroll:true});outline.scrollIntoView({block:'start'});};
  body.prepend(back);
 }
}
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
  const rows=[];
  for(const heading of headings){
   const b=document.createElement('button');b.type='button';b.textContent=heading.textContent.trim();list.append(b);rows.push({button:b,heading});
   b.onclick=()=>{if(heading.tagName==='SUMMARY')heading.parentElement.open=true;if(!matchMedia('(min-width: 661px)').matches)outline.open=false; heading.tabIndex=-1;heading.focus({preventScroll:true});heading.scrollIntoView({block:'start'});};
  }
  prose.before(outline);
  if(rows.length>=12)connectStudyList(d,outline,list,rows);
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
