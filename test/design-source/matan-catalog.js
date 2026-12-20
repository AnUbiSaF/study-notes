// Keep MathJax's display equations scrollable and discoverable on narrow screens.
function markMatanMathOverflow(root) {
 if(!root || !root.isConnected) return;
 root.querySelectorAll('.mc-math-hint').forEach(n=>n.remove());
 root.querySelectorAll('mjx-container[display="true"]').forEach(math=>{
  if(math.closest('mjx-assistive-mml')) return;
  math.removeAttribute('data-mc-scroll'); math.removeAttribute('tabindex');
  math.removeAttribute('role'); math.removeAttribute('aria-label');
  const formula=math.querySelector('mjx-math');
  if(!formula || formula.getBoundingClientRect().width <= math.clientWidth+2) return;
  math.dataset.mcScroll='true'; math.tabIndex=0; math.setAttribute('role','region');
  math.setAttribute('aria-label','Формула с горизонтальной прокруткой');
  const hint=document.createElement('span'); hint.className='mc-math-hint';
  hint.textContent='Формула прокручивается →'; math.before(hint);
 });
}
function clearMatanMath(root) {
 if(window.MathJax?.typesetClear) window.MathJax.typesetClear([root]);
}
let mcResizeFrame;
window.addEventListener('resize',()=>{
 cancelAnimationFrame(mcResizeFrame);
 mcResizeFrame=requestAnimationFrame(()=>document.querySelectorAll('.mc-body').forEach(markMatanMathOverflow));
});
// Compact exam catalog. Content is read from the existing exam and colloquium notes.
function matanCatalogRows() {
 const mapDoc = docs.find(d => d.path.endsWith('Экзамен — подготовка/00 — Карта экзамена.md'));
 if (!mapDoc) return [];
 const clean = s => s.replace(/^\*\*Обязательный\*\*\s*·\s*/i, '').trim();
 const key = s => headingKey(clean(s)).replace(/эпсилон(?:дельта|n)определение/i, 'эпсилонnопределение');
 const sources = {definition: [], short: [], full: []};
 for (const d of docs) {
  const p = d.path;
  const repeat = p.includes('/Повторение коллоквиума/');
  const exam = p.includes('/Экзамен — подготовка/0');
  if (!repeat && !exam) continue;
  let kind = d.title.includes('Определения') ? 'definition' :
   d.title.includes('Теоремы — кратко') ? 'short' :
   d.title.includes('Теоремы — полно') ? 'full' : '';
  if (!kind) continue;
  const lines = d.content.split('\n');
  for (let i=0;i<lines.length;i++) {
   const m=lines[i].match(/^>\s*\[!(?:definition|theorem)\][+-]?\s*(.+)$/i);
   if (!m) continue;
   const body=[];
   while (i+1<lines.length && /^>/.test(lines[i+1]) && !/^>\s*\[!/.test(lines[i+1]))
    body.push(lines[++i].replace(/^>\s?/, ''));
   sources[kind].push({key:key(m[1]), body:body.join('\n'), doc:d, repeat});
  }
 }
 const aliases = new Map([
  [key('Предел последовательности (эпсилон-дельта определение)'),key('Предел последовательности (эпсилон-$N$ определение)')],
  [key('Супремум, инфимум. Техническое описание супремума'),key('Cупремум, инфимум. Техническое описание супремума')]
 ]);
 function lookup(kind,title,status) {
  let k=key(title); k=aliases.get(k)||k;
  const candidates=sources[kind].filter(s=>s.key===k);
  return candidates.find(s=>s.repeat===status.includes('коллоквиум')) || candidates[0] || null;
 }
 function state(s) {
  if(s.includes('коллоквиум') || s.includes('проверено')) return 'ready';
  if(s.includes('неполно') || s.includes('сверки')) return 'partial';
  return 'empty';
 }
 const rows=[];
 for(const line of mapDoc.content.split('\n')) {
  if(!line.startsWith('|')) continue;
  const cells=line.trim().slice(1,-1).split('|').map(s=>s.trim());
  if(cells.length!==5 || !/📚|✓|📝|⏳|⚠|❓|—/.test(cells[1])) continue;
  for(const [type,idx,versions] of [['theorem',0,[['full',1],['short',2]]],['definition',3,[['definition',4]]]]) {
   if(cells[idx]==='—') continue;
   const title=clean(cells[idx]), variants={};
   for(const [kind,col] of versions) {
    const status=cells[col];
    variants[kind]={status, state:state(status), source:lookup(kind,title,status)};
   }
   rows.push({id:'m'+(rows.length+1),type,title,mandatory:cells[idx]!==title,
    colloquium:versions.some(([,col])=>cells[col].includes('коллоквиум')),variants});
  }
 }
 const counts={theorem:0,definition:0};
 for(const row of rows) row.number=++counts[row.type];
 return rows;
}
function matanCatalogPage(route) {
 currentDoc=null; clearTimeout(saveScrollTimer); clearNextNavigation();
 if(route!==false) history.pushState(null,'','#section/'+encodeURIComponent('Экзамен'));
 setNav('Экзамен'); setCrumb([subject.title,'Экзамен']); content.className='content';
 const rows=matanCatalogRows();
 const mapDoc=docs.find(d=>d.path.endsWith('Экзамен — подготовка/00 — Карта экзамена.md'));
 const ready=rows.filter(r=>Object.values(r.variants).every(v=>v.state==='ready')).length;
 content.innerHTML='<div class="mc-catalog"><header class="mc-hero"><div><div class="mc-eyebrow">Математический анализ <span> / </span> Экзамен</div>'+
  '<h2>Билеты экзамена</h2><p>Определения и теоремы с раскрытием на месте.</p></div>'+
  '<div class="mc-overview"><b>'+ready+' <span>/ '+rows.length+'</span></b><small>готово</small></div></header>'+
  '<div class="mc-toolbar"><div class="mc-search-wrap"><span aria-hidden="true">⌕</span><input class="mc-search" type="search" placeholder="Поиск по билетам" aria-label="Найти билет"></div>'+
  '<div class="mc-tabs" role="group" aria-label="Тип билета">'+
  '<button data-type="all" aria-pressed="true">Все</button><button data-type="definition" aria-pressed="false">Определения</button><button data-type="theorem" aria-pressed="false">Теоремы</button></div>'+
  '<div class="mc-filters"><label><input class="mc-mandatory" type="checkbox"> Обязательные</label>'+
  '<label><input class="mc-colloquium" type="checkbox"> С коллоквиума</label></div></div>'+
  '<div class="mc-count" aria-live="polite"></div><div class="mc-list"></div>'+
  '<div class="mc-footer"><button class="back mc-map">← Исходная карта экзамена</button></div></div>'+footer(subject.title);
 const list=content.querySelector('.mc-list'), search=content.querySelector('.mc-search');
 const mandatory=content.querySelector('.mc-mandatory'), colloquium=content.querySelector('.mc-colloquium');
 let type='all', searchTimer;
 function statusText(v) {return v.state==='ready'?'✓':v.state==='partial'?'~':'—'}
 function summary(row) {
  const v=row.variants;
  if(row.type==='definition') return 'Определение '+statusText(v.definition);
  return 'Кратко '+statusText(v.short)+' · Полно '+statusText(v.full);
 }
 function color(row) {
  const a=Object.values(row.variants);
  return a.every(v=>v.state==='ready')?'ready':a.some(v=>v.state!=='empty')?'partial':'empty';
 }
 function fill() {
  clearTimeout(searchTimer); clearMatanMath(list);
  const q=search.value.trim().toLocaleLowerCase('ru');
  const filtered=rows.filter(r=>(type==='all'||r.type===type)&&(!mandatory.checked||r.mandatory)&&
   (!colloquium.checked||r.colloquium)&&(!q||r.title.toLocaleLowerCase('ru').includes(q)));
  content.querySelector('.mc-count').textContent='Показано '+filtered.length+' из '+rows.length;
  list.replaceChildren();
  let group=null;
  const ordered=[...filtered].sort((a,b)=>a.type===b.type?a.number-b.number:a.type==='theorem'?-1:1);
  for(const row of ordered) {
   if(!group || group.dataset.type!==row.type) {
    group=document.createElement('section'); group.className='mc-group'; group.dataset.type=row.type;
    const label=document.createElement('h3'); label.className='mc-group-title';
    label.innerHTML=(row.type==='theorem'?'Теоремы':'Определения')+' <span>'+filtered.filter(r=>r.type===row.type).length+'</span>';
    group.append(label);
    const groupRows=document.createElement('div'); groupRows.className='mc-group-rows'; group.append(groupRows);
    list.append(group);
   }
   const details=document.createElement('details'); details.className='mc-row mc-'+color(row); details.id='mc-'+row.id;
   const head=document.createElement('summary');
   const v=row.variants;
   const version=(label,item)=>'<span class="mc-version mc-v-'+item.state+'" aria-label="'+
    esc(label+': '+item.status)+'" title="'+esc(item.status)+'"><i aria-hidden="true">'+statusText(item)+'</i>'+label+'</span>';
   const versions=row.type==='definition'?version('Текст',v.definition):version('Кратко',v.short)+version('Полно',v.full);
   head.innerHTML='<span class="mc-number">'+String(row.number).padStart(2,'0')+'</span>'+
    '<span class="mc-heading"><span class="mc-name">'+render(row.title,0,[],null).replace(/^<p>|<\/p>\s*$/g,'')+'</span>'+
    (row.mandatory?'<span class="mc-tags"><span>Обязательный</span></span>':'')+
    '</span><span class="mc-versions">'+versions+'</span><span class="mc-chevron" aria-hidden="true"></span>';
   const panel=document.createElement('div'); panel.className='mc-panel';
   details.append(head,panel); group.querySelector('.mc-group-rows').append(details);
   let active=row.type==='definition'?'definition':row.variants.short.state==='ready'?'short':'full';
   function show() {
    clearMatanMath(panel); panel.replaceChildren();
    if(row.type==='theorem') {
     const tabs=document.createElement('div'); tabs.className='mc-version-tabs';
     for(const [k,label] of [['short','Кратко'],['full','Полно']]) {
      const b=document.createElement('button'); b.type='button'; b.textContent=label;
      b.dataset.version=k; b.setAttribute('aria-pressed',String(k===active));
      b.onclick=()=>{active=k;show();panel.querySelector('[data-version="'+k+'"]')?.focus({preventScroll:true})}; tabs.append(b);
     }
     panel.append(tabs);
    }
    const variant=row.variants[active], body=document.createElement('div');
    body.className='prose exam-ticket-prose mc-body';
    body.dataset.catalogKind=row.type;
    if(variant.state!=='empty' && variant.source && variant.source.body.trim()) {
     body.innerHTML=render(variant.source.body,0,[],variant.source.doc);
     // Embedded source notes belong in the expanded row without another disclosure.
     body.querySelectorAll('details.embed-card').forEach(d=>{
      const inner=d.querySelector(':scope > .embed-body');
      if(inner) {
       const first=inner.firstElementChild;
       if(first && first.matches('h1,h2,h3,h4') && headingKey(first.textContent)===headingKey(row.title)) first.remove();
       d.replaceWith(inner);
      }
     });
     body.querySelectorAll('a[href^="#doc/"]').forEach(a=>a.onclick=e=>{
      e.preventDefault(); openDoc(decodeURIComponent(a.getAttribute('href').slice(5)));
     });
     styleExamTicketStages(body);
     if(variant.state!=='ready') {
      const note=document.createElement('p'); note.className='mc-note'; note.textContent=variant.status; panel.append(note);
     }
    } else {
     const empty=document.createElement('div'); empty.className='mc-unavailable';
     const label=active==='short'?'Краткая версия':active==='full'?'Полная версия':'Определение';
     empty.textContent=label+' пока не готова.';
     body.append(empty);
    }
    panel.append(body); typesetMath(body,()=>markMatanMathOverflow(body));
   }
   details.addEventListener('toggle',()=>{
    if(details.open) {show(); typesetMath(head)}
    else {clearMatanMath(panel); panel.replaceChildren();}
   });
  }
  if(!filtered.length) {
   const empty=document.createElement('p'); empty.className='mc-empty'; empty.textContent='Билеты не найдены. Измените запрос или фильтры.'; list.append(empty);
  }
  typesetMath(list);
 }
 content.querySelectorAll('.mc-tabs button').forEach(b=>b.onclick=()=>{
  type=b.dataset.type; content.querySelectorAll('.mc-tabs button').forEach(x=>x.setAttribute('aria-pressed',String(x===b))); fill();
 });
 search.oninput=()=>{clearTimeout(searchTimer);searchTimer=setTimeout(fill,140)}; mandatory.onchange=fill; colloquium.onchange=fill;
 content.querySelector('.mc-map').onclick=()=>{if(mapDoc)openDoc(mapDoc.path)};
 fill();
}
