(function initSidebarToggle(){
 var key='study-notes-sidebar-hidden',button=document.createElement('button');
 button.type='button';button.className='sidebar-toggle';
 button.setAttribute('aria-controls','site-sidebar');
 var sidebar=document.querySelector('.sidebar'),bar=document.querySelector('.topbar');
 if(!sidebar||!bar)return;
 sidebar.id='site-sidebar';
 button.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="3"/><path d="M9 4v16"/></svg>';
 function apply(hidden){
  document.documentElement.classList.toggle('sidebar-hidden',hidden);
  button.setAttribute('aria-expanded',String(!hidden));
  button.setAttribute('aria-label',hidden?'Показать боковую панель':'Скрыть боковую панель');
  button.title=hidden?'Показать боковую панель':'Скрыть боковую панель';
 }
 var hidden=false;try{hidden=localStorage.getItem(key)==='true'}catch(e){}
 apply(hidden);
 button.onclick=function(){hidden=!hidden;apply(hidden);try{localStorage.setItem(key,String(hidden))}catch(e){}};
 bar.prepend(button);
})();
(async function(){
var appScript=document.currentScript||Array.prototype.slice.call(document.scripts).find(function(s){return (s.src||s.getAttribute('src')||'').indexOf('unified-assets/app.js')>=0});function siteBase(){var style=document.querySelector('link[href*="unified-assets/style.css"]');try{if(style&&style.href)return new URL('../',style.href).href}catch(e){}var src=appScript&&(appScript.getAttribute('src')||appScript.src);try{var appUrl=new URL(src,document.baseURI);if(/^https?:$/.test(appUrl.protocol)||appUrl.protocol==='file:')return new URL('../',appUrl).href}catch(e){}try{var outer=new URL(window.parent.location.href),sourceUrl=new URL(outer.search.slice(1)),previewApp=new URL(src,sourceUrl);return new URL('../',previewApp).href}catch(e){}try{return new URL('../',window.location.href).href}catch(e){return './'}}var base=siteBase();
var releaseVersion='20270102routeBoundary';var manifestData=await fetch(base+'subjects.json?v='+releaseVersion,{cache:'no-store'}).then(function(r){if(!r.ok)throw Error('subjects.json: '+r.status);return r.json()});var manifest=Array.isArray(manifestData)?manifestData:(manifestData.subjects||[]),updates=Array.isArray(manifestData)?await fetch(base+'updates.json?v='+releaseVersion,{cache:'no-store'}).then(function(r){return r.ok?r.json():[]}).catch(function(){return[]}):(manifestData.updates||[]);
function esc(s){return String(s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function findDoc(t,source){var target=t.split('#')[0].replace(/\\/g,'/').replace(/\.md$/i,'').normalize('NFC'),parts=target.split('/'),matches;if(parts.length>1){for(var i=0;i<parts.length-1;i++){var suffix=parts.slice(i).join('/');matches=docs.filter(function(d){var p=d.path.replace(/\.md$/i,'').normalize('NFC');return p===suffix||p.endsWith('/'+suffix)});if(matches.length===1)return matches[0];if(matches.length>1)return chooseDoc(matches,source)}return null}matches=docs.filter(function(d){return d.title.normalize('NFC')===target||((d.aliases||[]).some(function(a){return a.normalize('NFC')===target}))});return chooseDoc(matches,source)}
function chooseDoc(matches,source){if(matches.length<=1)return matches[0]||null;if(source){function score(d){var a=source.path.split('/'),b=d.path.split('/'),n=0;for(var i=0;i<Math.min(a.length,b.length);i++){if(a[i]!==b[i])break;n++}var archived=source.path.toLowerCase().indexOf('- архив')>=0=== (d.path.toLowerCase().indexOf('- архив')>=0);return n*2+(archived?1:0)}var sorted=matches.slice().sort(function(a,b){return score(b)-score(a)});return score(sorted[0])!==score(sorted[1])?sorted[0]:null}return null}
function headingKey(x){return x.normalize('NFKC').toLowerCase().replace(/\\[a-zA-Z]+/g,'').replace(/[^\p{L}\p{N}]/gu,'')}
function section(d,a){if(!d)return'';if(!a)return d.content;var lines=d.content.split('\n');if(a.charAt(0)==='^'){var id=a.slice(1),bi=lines.findIndex(function(l){return l.trim()==='^'+id});if(bi<0)return null;var end=bi;while(end>0&&!lines[end-1].trim())end--;if(end===0)return null;var start=end-1;if(lines[start].trim().startsWith('>')){while(start>0){var prev=lines[start-1];if(prev.trim().startsWith('>'))start--;else if(!prev.trim()&&start>1&&lines[start-2].trim().startsWith('>'))start--;else break}}else{while(start>0&&lines[start-1].trim()&&!/^#{1,6}\s+/.test(lines[start-1]))start--}return lines.slice(start,end).join('\n')}var wanted=headingKey(a),i=lines.findIndex(function(l){return /^#{1,6}\s+/.test(l)&&headingKey(l.replace(/^#{1,6}\s+/,''))===wanted});if(i<0)return null;var lv=lines[i].match(/^#+/)[0].length,j=i+1;for(;j<lines.length;j++){var h=lines[j].match(/^(#{1,6})\s+/);if(h&&h[1].length<=lv)break}return lines.slice(i+1,j).join('\n')}
function imagePath(target,sourceDoc){target=target.split('|')[0].replace(/\\/g,'/').normalize('NFC');try{if(/^https?:\/\//i.test(target))target=decodeURIComponent(new URL(target).pathname);else target=decodeURIComponent(target)}catch(e){}target=target.split(/[?#]/)[0];var subjectPrefix=subject.directory+'/';if(target.indexOf(subjectPrefix)===0)target=target.slice(subjectPrefix.length);var parent=sourceDoc?sourceDoc.path.split('/').slice(0,-1).join('/'):'',candidates=[];function clean(p){var out=[];p.split('/').forEach(function(part){if(!part||part==='.')return;if(part==='..')out.pop();else out.push(part)});return out.join('/')}candidates.push(clean(parent+'/'+target),clean(target));var p=candidates.find(function(x){return payload.assets.indexOf(x)>=0});if(!p){var matches=payload.assets.filter(function(x){return x.split('/').pop()===target.split('/').pop()});if(matches.length===1)p=matches[0]}if(!p){var key=function(x){return x.normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]/gu,'')},alias=key(target.split('/').pop().replace(/\.[^.]+$/,'').replace(/^lecture-\d+-/i,'')),matches=payload.assets.filter(function(x){return key(x.split('/').pop().replace(/\.[^.]+$/,''))===alias});if(matches.length===1)p=matches[0]}return p?base+'unified-assets/'+encodeURIComponent(subject.id)+'/'+p.split('/').map(encodeURIComponent).join('/'):null}
function render(raw,depth,wikiSlots,sourceDoc){
depth=depth||0;wikiSlots=wikiSlots||[];sourceDoc=sourceDoc||currentDoc;
if(depth>5)return esc(raw);raw=raw.replace(/^---[\s\S]*?---\s*/,'');if(depth===0&&sourceDoc){var first=raw.match(/^# ([^\n]+)\n/);if(first&&headingKey(first[1].replace(/№/g,''))===headingKey(sourceDoc.title.replace(/№/g,'')))raw=raw.slice(first[0].length).replace(/^\s+/,'')}raw=raw.replace(/\n*---\s*\n+→ \[\[[^\]]+\|Следующий материал\]\]\s*$/,'');
raw=raw.replace(/^>\s*\[!todo\][^\n]*\n(?:>.*(?:\n|$))*/gim,'');
var texSlots=[];function saveTex(m){var token='SITETEX'+texSlots.length+'END';texSlots.push(m);return token}raw=raw.replace(/!?\[\[([\s\S]*?)\]\]/g,function(m){var token='SITEWIKI'+wikiSlots.length+'END';wikiSlots.push(m);return token});
var slots=[];function put(h){var k='@@SITEBLOCK'+slots.length+'@@';slots.push(h);return'\n\n'+k+'\n\n'}
var siteCallouts={definition:['info','Определение','Определение.'],theorem:['theorem','Утверждение','Утверждение.'],example:['example','Пример','Пример.']};raw=raw.replace(/^<!-- site-callout:(definition|theorem|example) -->\n([\s\S]*?)^<!-- \/site-callout -->$/gm,function(_,kind,body){var spec=siteCallouts[kind],lines=body.split('\n');if(kind==='definition'&&lines[0])lines[0]=lines[0].replace(/^\*\*Определение\.\*\*\s*/, '');if(lines[0]&&(lines[0].trim()==='**'+spec[2]+'**'||(kind==='theorem'&&lines[0].trim()==='**Теорема.**')))lines.shift();while(lines.length&&!lines[0].trim())lines.shift();while(lines.length&&!lines[lines.length-1].trim())lines.pop();var rendered=render(lines.join('\n'),depth+1,wikiSlots,sourceDoc);return put('<div class="callout-block '+esc(spec[0])+'"><b class="callout-block-title">'+esc(spec[1])+'</b><div class="callout-block-body">'+rendered+'</div></div>')});
var lines=raw.split('\n'),out=[];for(var i=0;i<lines.length;i++){var m=lines[i].match(/^>\s*\[!([^\]]+)\]([-+])?\s*(.*)$/);if(!m){out.push(lines[i]);continue}var j=i+1,b=[];while(j<lines.length&&/^>/.test(lines[j])&&!/^>\s*\[!/.test(lines[j]))b.push(lines[j++].replace(/^>\s?/,''));var type=m[1].toLowerCase(),title=m[3]||({'definition':'Определение','theorem':'Теорема','example':'Пример','summary':'Кратко','note':'Заметка','warning':'Важно','info':'Информация'}[type]||type),body=render(b.join('\n'),depth+1,wikiSlots,sourceDoc),h;if(depth>0||!m[2])h='<div class="callout-block '+esc(type)+'"><b class="callout-block-title">'+esc(title)+'</b><div class="callout-block-body">'+body+'</div></div>';else h='<details class="callout '+esc(type)+'" '+(m[2]==='-'?'':'open')+'><summary>'+esc(title)+'</summary><div class="callout-body">'+body+'</div></details>';out.push(put(h));i=j-1}raw=out.join('\n');var quoteLines=raw.split('\n'),quoteOut=[];for(var qi=0;qi<quoteLines.length;qi++){var qo=quoteLines[qi].match(/^([ \t]*>(?:[ \t]*>[ \t]*)*)\$\$[ \t]*$/);if(!qo){quoteOut.push(quoteLines[qi]);continue}var qn=(qo[1].match(/>/g)||[]).length,qj=qi+1,qbody=[],qc=false;for(;qj<quoteLines.length;qj++){var qline=quoteLines[qj],qclose=/^[ \t]*(?:>[ \t]*)+\$\$[ \t]*$/.test(qline)&&(qline.match(/>/g)||[]).length===qn;if(qclose){qc=true;break}var stripped=qline;for(var qk=0;qk<qn;qk++)stripped=stripped.replace(/^[ \t]*>[ \t]?/,'');qbody.push(stripped)}if(!qc){quoteOut.push(quoteLines[qi]);continue}quoteOut.push('$$\n'+qbody.join('\n')+'\n$$');qi=qj}raw=quoteOut.join('\n');raw=raw.replace(/(\$\$[\s\S]*?\$\$|\\\[[\s\S]*?\\\]|\\\([\s\S]*?\\\)|(?<!\\)\$(?!\$)(?:\\.|[^$\\\n])*?(?<!\\)\$)/g,saveTex);
raw=raw.replace(/SITEWIKI(\d+)END/g,function(_,i){return wikiSlots[Number(i)]||'SITEWIKI'+i+'END'});raw=raw.replace(/!\[\[([\s\S]*?)\]\]/g,function(_,spec){var a=spec.split('#'),target=a[0],asset=imagePath(target,sourceDoc);if(asset){if(/\.pdf$/i.test(target))return put('<p class="attachment"><a href="'+asset+'" target="_blank" rel="noopener">Открыть PDF: '+esc(target.split('/').pop())+'</a></p>');return put('<figure><img src="'+asset+'" alt="'+esc(target.split('/').pop())+'"></figure>')}var d=findDoc(target,sourceDoc);if(!d)return put('<span class="embed-missing">Материал не опубликован или отсутствует</span>');var selected=section(d,a[1]);if(selected===null)return put('<span class="embed-missing">Не найден раздел «'+esc(a[1])+'» в '+esc(d.title)+'</span>');var embedded=render(selected,depth+1,wikiSlots,d);return put(depth>0?'<div class="embed-body embedded-inline">'+embedded+'</div>':'<details class="embed-card"><summary>'+esc(a[1]||d.title)+'</summary><div class="embed-body">'+embedded+'</div></details>')});
raw=raw.replace(/\[\[([\s\S]*?)\]\]/g,function(_,spec){var a=spec.split('|'),d=findDoc(a[0],sourceDoc);if(d)return d.hidden&&(a[1]||'').trim().charAt(0)==='←'?'':'['+(a[1]||d.title)+'](#doc/'+encodeURIComponent(d.path)+')';var ext=findGlobalDoc(a[0]);return ext?(ext.hidden&&(a[1]||'').trim().charAt(0)==='←'?'':'['+(a[1]||ext.title)+']('+base+encodeURIComponent(ext.subject.id)+'/#doc/'+encodeURIComponent(ext.path)+')'):esc(a[1]||a[0].split('#')[0].split('/').pop())});raw=raw.replace(/!\[([^\]]*)\]\(([^)\s]+)(?:\s+[^)]*)?\)/g,function(m,alt,target){var local=imagePath(target,sourceDoc);return local?'!['+alt+']('+local+')':m});raw=raw.replace(/^\s*·\s*/gm,'');
raw=window.marked?marked.parse(raw):'<pre>'+esc(raw)+'</pre>';slots.forEach(function(h,i){var k='@@SITEBLOCK'+i+'@@';raw=raw.replace('<p>'+k+'</p>',function(){return h}).replace(k,function(){return h})});texSlots.forEach(function(m,i){raw=raw.replace('SITETEX'+i+'END',function(){return esc(m)})});return raw
}

var studyStorageKey='tp26-study-state-test-v1';
function isExcludedStudyPath(path){return /(?:^|\/)(?:Темы|Контрольные)(?:\/|$)/i.test(path||'')}
function readStudyState(){try{var value=JSON.parse(localStorage.getItem(studyStorageKey)||'{}');return{favorites:Array.isArray(value.favorites)?value.favorites:[],lastRead:value.lastRead||null}}catch(e){return{favorites:[],lastRead:null}}}
var studyState=readStudyState();
function saveStudyState(){try{localStorage.setItem(studyStorageKey,JSON.stringify(studyState))}catch(e){}}
function studyDocExists(item){var s=manifest.find(function(x){return x.id===item.subjectId});return !!(!isExcludedStudyPath(item.path)&&s&&(s.documentsIndex||[]).some(function(d){return d.path===item.path}))}
function studySectionExists(item){var s=manifest.find(function(x){return x.id===item.subjectId});return !!(!['Темы','Контрольные'].includes(item.category)&&s&&(s.categories||[]).indexOf(item.category)>=0)}
function studyDocUrl(item){return base+encodeURIComponent(item.subjectId)+'/#doc/'+encodeURIComponent(item.path)}
function studySectionUrl(item){return base+encodeURIComponent(item.subjectId)+'/#section/'+encodeURIComponent(item.category)}
function studyFavorites(subjectFilter){return studyState.favorites.filter(function(item){return(!subjectFilter||item.subjectId===subjectFilter)&&(item.type==='section'?studySectionExists(item):studyDocExists(item))})}
function studyFavoriteIndex(subjectFilter){return studyFavorites(subjectFilter).filter(function(item){return item.type!=='section'}).map(function(item,index){return{item:item,index:index}})}
function isStudyFavorite(subjectFilter,path){return studyState.favorites.some(function(item){return item.type!=='section'&&item.subjectId===subjectFilter&&item.path===path})}
function isSectionFavorite(subjectFilter,category){return studyState.favorites.some(function(item){return item.type==='section'&&item.subjectId===subjectFilter&&item.category===category})}
function updateStudyFavorite(item){var index=studyState.favorites.findIndex(function(saved){return saved.type!=='section'&&saved.subjectId===item.subjectId&&saved.path===item.path});if(index>=0)studyState.favorites.splice(index,1);else studyState.favorites.unshift({type:'document',subjectId:item.subjectId,subjectTitle:item.subjectTitle,path:item.path,title:item.title,savedAt:Date.now()});saveStudyState();return index<0}
function toggleSectionFavorite(item){var index=studyState.favorites.findIndex(function(saved){return saved.type==='section'&&saved.subjectId===item.subjectId&&saved.category===item.category});if(index>=0)studyState.favorites.splice(index,1);else studyState.favorites.unshift({type:'section',subjectId:item.subjectId,subjectTitle:item.subjectTitle,category:item.category,title:item.category,savedAt:Date.now()});saveStudyState();return index<0}
function removeStudyFavorite(subjectFilter,path,type,category){studyState.favorites=studyState.favorites.filter(function(item){return !(item.subjectId===subjectFilter&&(type==='section'?item.type==='section'&&item.category===category:item.type!=='section'&&item.path===path))});saveStudyState()}
function savedItemMarkup(item){if(item.type==='section')return'<div class="saved-item"><a class="saved-open" data-section-category="'+esc(item.category)+'" href="'+studySectionUrl(item)+'"><span><b>'+esc(item.title)+'</b><small>'+esc(item.subjectTitle||'ТП26')+' · раздел</small></span><i>Открыть</i></a><button type="button" class="saved-remove" aria-label="Убрать из избранного" data-remove-favorite="'+esc(item.subjectId)+'" data-remove-type="section" data-remove-category="'+esc(item.category)+'">×</button></div>';return'<div class="saved-item"><a class="saved-open" href="'+studyDocUrl(item)+'"><span><b>'+esc(item.title)+'</b><small>'+esc(item.subjectTitle||'ТП26')+' · '+esc(item.path.replace(/\.md$/,''))+'</small></span><i>Открыть</i></a><button type="button" class="saved-remove" aria-label="Убрать из избранного" data-remove-favorite="'+esc(item.subjectId)+'" data-remove-type="document" data-saved-path="'+esc(item.path)+'">×</button></div>'}
function renderStudyPanel(){var last=studyState.lastRead&&studyDocExists(studyState.lastRead)?studyState.lastRead:null,favorites=studyFavorites();var resume=last?'<a class="resume-card" href="'+studyDocUrl(last)+'"><span class="resume-mark">↗</span><span><small>ПРОДОЛЖИТЬ ЧТЕНИЕ</small><b>'+esc(last.title)+'</b><em>'+esc(last.subjectTitle||'ТП26')+' · сохранена позиция</em></span></a>':'<div class="personal-empty">Открой любой материал — здесь появится быстрый переход к последнему месту чтения.</div>';var saved=favorites.length?'<div class="saved-list">'+favorites.map(savedItemMarkup).join('')+'</div>':'<div class="personal-empty">Пока ничего не сохранено. Добавь страницу или раздел в избранное.</div>';return'<section class="personal-area"><div class="personal-heading"><div><div class="eyebrow">ТВОЁ МЕСТО</div><h2>Продолжить чтение</h2></div><small>Хранится только в этом браузере</small></div><div class="personal-grid"><div class="personal-panel"><h3>Последний материал</h3>'+resume+'</div><div class="personal-panel"><h3>Избранное</h3>'+saved+'</div></div></section>'}
function wireSavedRemovals(root,afterRemove){root.querySelectorAll('[data-remove-favorite]').forEach(function(button){button.onclick=function(){removeStudyFavorite(button.dataset.removeFavorite,button.dataset.savedPath,button.dataset.removeType,button.dataset.removeCategory);if(afterRemove)afterRemove()}})}
var subjectId=document.body.dataset.subject||'';
var subject=manifest.find(function(s){return s.id===subjectId});
var nav=document.getElementById('nav'),content=document.getElementById('content'),crumb=document.getElementById('crumb');
var portalLink=document.getElementById('portal-link');portalLink.href=base;
var nextMaterialButton=document.getElementById('next-material'),topbar=document.querySelector('.topbar');
function clearNextNavigation(){if(!nextMaterialButton)return;nextMaterialButton.hidden=true;nextMaterialButton.onclick=null;nextMaterialButton.removeAttribute('aria-label');nextMaterialButton.title=''}
function setCrumb(items){crumb.innerHTML=items.map(function(x,i){return i===items.length-1?'<b>'+esc(x)+'</b>':'<span>'+esc(x)+'</span><span>/</span>'}).join('');clearNextNavigation()}
function footer(label){return'<div class="footer"><span>ТП26 · '+esc(label).toUpperCase()+'</span><span>Учебный архив</span></div>'}
function portalFavoritesPage(){setCrumb(['ТП26','Избранное']);content.className='content';var rows=studyFavorites(),html=rows.map(savedItemMarkup).join('');content.innerHTML='<div class="section-title"><h2>Избранное</h2><small>'+rows.length+' элементов · все предметы</small></div>'+(html?'<div class="saved-list saved-list-page">'+html+'</div>':'<div class="personal-empty">Пока ничего не сохранено. Добавь материал или раздел в избранное из любого предмета.</div>')+footer('Избранное');wireSavedRemovals(content,renderPortal)}
function renderExamCards(){
 var algebraIndex=(manifest.find(s=>s.id==='algebra')||{}).documentsIndex||[];
 var algebraFull=new Set(),algebraShort=new Set();
 algebraIndex.forEach(function(d){
  var m=d.path.match(/^Экзамены и коллоквиумы\/Экзамен — подготовка\/(Краткие\/)?Билет (\d+) —/);
  if(m)(m[1]?algebraShort:algebraFull).add(m[2]);
 });
 var algebraReady=Array.from(algebraFull).filter(n=>algebraShort.has(n)).length;
 var exams=[
  {id:'algebra',category:'Экзамен',kind:'Экзамен',title:'Алгебра и теория чисел',ready:algebraReady,total:48,note:'Программа 2026 года · полные и краткие билеты'},
  {id:'matan',category:'Экзамен',kind:'Экзамен',title:'Математический анализ',ready:106,total:106,note:'46 определений и 60 полных теорем · кратких версий готово 60 из 60'},
  {id:'topology',category:'Экзамен',kind:'Экзамен',title:'Топология и геометрия',ready:0,total:36,note:'Предварительная программа I семестра · 36 вопросов · шаблоны билетов'},
  {id:'informatics',category:'Билеты',kind:'Зачёт-экзамен',title:'Информатика и основы программирования',ready:33,total:33,note:'Готово по ориентиру прошлого года · Ждём официальные билеты 2026 года для редактирования'},
 ];
 var cards=exams.map(function(exam){var href=base+encodeURIComponent(exam.id)+'/'+(exam.category?'#section/'+encodeURIComponent(exam.category):''),empty=exam.ready===null,progress=empty?'':'<div class="exam-progress" role="progressbar" aria-label="Готово '+exam.ready+' из '+exam.total+' билетов" aria-valuemin="0" aria-valuemax="'+exam.total+'" aria-valuenow="'+exam.ready+'"><span style="width:'+Math.round(exam.ready/exam.total*100)+'%"></span></div>';return'<a class="exam-card exam-'+exam.id+(empty?' is-empty':'')+'" href="'+href+'"><span class="exam-aura" aria-hidden="true"></span><div class="exam-card-top"><span class="exam-kind">'+esc(exam.kind)+'</span>'+(empty?'<span class="exam-status">НЕТ БИЛЕТОВ</span>':'<span class="exam-percent">'+Math.round(exam.ready/exam.total*100)+'%</span>')+'</div><h3>'+esc(exam.title)+'</h3>'+(empty?'<div class="exam-empty-state"><span aria-hidden="true">◌</span><p>'+esc(exam.note)+'</p></div>':'<p class="exam-card-note">'+esc(exam.note)+'</p><div class="exam-card-bottom"><div class="exam-count"><strong>'+exam.ready+'<i> / '+exam.total+'</i></strong><small>билетов подготовлено</small></div><span class="exam-open" aria-hidden="true">↗</span></div>'+progress)+(empty?'<div class="exam-card-bottom exam-card-bottom-empty"><span>Открыть предмет</span><span class="exam-open" aria-hidden="true">↗</span></div>':'')+'</a>'}).join('');
 return'<section class="exam-section" aria-labelledby="exam-section-title"><div class="section-title"><div><div class="eyebrow exam-eyebrow">ПОДГОТОВКА</div><h2 id="exam-section-title">Экзамены и зачёты</h2></div><small>3 экзамена · 1 зачёт-экзамен</small></div><div class="exam-grid">'+cards+'</div></section>'
}
function renderPortal(){
 document.title='Учебные материалы · ТП26';document.getElementById('brand-sub').textContent='Все предметы';document.getElementById('side-title').textContent='УЧЕБНЫЙ АРХИВ';
 document.getElementById('search').disabled=true;document.querySelector('.search').hidden=true;var onFavorites=location.hash==='#favorites';nav.innerHTML='<div class="nav-label">ТП26</div><button class="nav-item '+(onFavorites?'':'active')+'" data-home>Все предметы</button><button class="nav-item '+(onFavorites?'active':'')+'" data-global-favorites>Избранное<span class="nav-count">'+studyFavorites().length+'</span></button>';nav.querySelector('[data-home]').onclick=function(){location.hash='';window.scrollTo({top:0,behavior:'smooth'})};nav.querySelector('[data-global-favorites]').onclick=function(){location.hash='favorites';renderPortal()};
 if(onFavorites){portalFavoritesPage();return}
 setCrumb(['ТП26','Все предметы']);content.className='content';
 var active=manifest.filter(function(s){return s.status!=='completed'}),completed=manifest.filter(function(s){return s.status==='completed'}),total=manifest.reduce(function(n,s){return n+(s.documentsIndex||[]).filter(function(d){return !d.hidden&&!isExcludedStudyPath(d.path)}).length},0);
 function countLabel(n,one,few,many){var m=n%100;if(m>=11&&m<=14)return many;var d=n%10;return d===1?one:d>=2&&d<=4?few:many}
 function cardsFor(list,status){return list.map(function(s){var visible=(s.documentsIndex||[]).filter(function(d){return !d.hidden&&!isExcludedStudyPath(d.path)}),categories=(s.categories||[]).filter(function(c){return c!=='Обзор'&&!['Темы','Контрольные'].includes(c)}),count=visible.length+' материалов';return'<a class="subject-card" href="'+base+encodeURIComponent(s.id)+'/" data-subject="'+esc(s.id)+'"><small>'+status+'</small><h2>'+esc(s.title)+'</h2><p>'+count+' · '+categories.length+' раздела</p><em>Открыть предмет</em></a>'}).join('')}
 var stats='<section class="portal-stats" aria-label="Сводка по предметам"><div><strong>'+active.length+'</strong><span>'+countLabel(active.length,'предмет','предмета','предметов')+'<br>в процессе</span></div><div><strong>'+completed.length+'</strong><span>'+countLabel(completed.length,'завершённый курс','завершённых курса','завершённых курсов')+'</span></div><div><strong>'+total+'</strong><span>'+countLabel(total,'материал','материала','материалов')+'<br>во всех курсах</span></div></section>';
 var feed=updates.length?'<ol class="updates-list">'+updates.map(function(u,i){return'<li class="update-item'+(i===0?' is-latest':'')+'"><time>'+esc(u.date)+'</time><div class="update-card">'+(i===0?'<span class="update-new">Свежее</span>':'')+'<p>'+esc(u.text)+'</p></div></li>'}).join('')+'</ol>':'<div class="updates-panel">Лента обновлений пока пуста.</div>';
 content.innerHTML='<section class="hero portal-hero"><div class="eyebrow">ТП26 · УЧЕБНЫЙ АРХИВ</div><h1>Все материалы<br>в одном месте</h1><p>Выбери предмет, чтобы открыть лекции, практики, справочники и другие материалы курса.</p></section>'+renderStudyPanel()+stats+renderExamCards()+'<section class="course-group"><div class="section-title"><h2>В процессе</h2><small>'+active.length+' предметов</small></div><div class="subject-grid">'+cardsFor(active,'В ПРОЦЕССЕ')+'</div></section><section class="course-group completed-group"><div class="section-title"><h2>Завершённые</h2><small>Архив · '+completed.length+'</small></div><div class="subject-grid">'+cardsFor(completed,'ЗАВЕРШЁННЫЙ КУРС')+'</div></section><section class="updates" aria-labelledby="updates-title"><div class="section-title"><h2 id="updates-title">Лента обновлений</h2><small>ТП26 · '+updates.length+'</small></div>'+feed+'</section>'+footer('Учебные материалы');
 wireSavedRemovals(content,renderPortal);
}
if(!subject){renderPortal();window.addEventListener('hashchange',renderPortal);return}
document.title=subject.title+' · ТП26';document.getElementById('brand-sub').textContent=subject.title;document.getElementById('side-title').textContent=subject.title.toUpperCase();
var payload=await fetch(base+'unified-data/'+encodeURIComponent(subject.id)+'.json?v='+releaseVersion,{cache:'no-store'}).then(function(r){if(!r.ok)throw Error('data bundle: '+r.status);return r.json()});
var docs=payload.docs.filter(function(d){return !isExcludedStudyPath(d.path)}),visible=docs.filter(function(d){return !d.hidden}),map=new Map(docs.map(function(d){return[d.path,d]})),titles=new Map();
docs.forEach(function(d){if(!titles.has(d.title))titles.set(d.title,d)});
var categories=(subject.categories||[]).filter(function(c){return !['Темы','Контрольные'].includes(c)}),currentDoc=null;
function findGlobalDoc(target){target=target.split('#')[0].replace(/\\/g,'/').replace(/\.md$/i,'').normalize('NFC');var matches=[];manifest.forEach(function(s){(s.documentsIndex||[]).forEach(function(d){if(isExcludedStudyPath(d.path))return;var p=d.path.replace(/\.md$/i,'').normalize('NFC');if(d.title.normalize('NFC')===target||p===target||p.endsWith('/'+target))matches.push({subject:s,path:d.path,title:d.title,hidden:d.hidden})})});return matches.length===1?matches[0]:null}
function sequenceMeta(d){var parent=d.path.slice(0,d.path.lastIndexOf('/')),m=d.title.match(/^(Билет|Лекция|Практика|ДЗ|Задача|Тема|Вопрос|Карточка|Занятие|Упражнение|Задание)\s*(?:№\s*)?0*(\d+(?:[–-]\d+)?)/i);if(!m){var numbered=d.title.match(/^(?:№\s*)?0*(\d{1,3})\s*[—–-]/);if(numbered&&!/^00\s*[—–-]\s*(?:Карта|Список)/i.test(d.title))m=['','номер',numbered[1]]}if(!m)return null;var kind=m[1].toLocaleLowerCase('ru'),number=parseInt(m[2].split(/[–-]/)[0],10);if(!Number.isFinite(number))return null;var family=kind==='билет'?'Билеты':(d.category||'Материалы');return{key:family+'|'+parent+'|'+kind,kind:kind,number:number,title:d.title}}
function explicitNextDoc(d){var m=d.content.match(/→\s*\[\[([^\]|#]+)\|Следующий материал\]\]\s*$/m);if(!m)return null;var target=findDoc(m[1],d);return target&&!target.hidden?target:null}
function inferredNextDoc(d){var meta=sequenceMeta(d);if(!meta)return null;var candidates=visible.map(function(item){return{doc:item,meta:sequenceMeta(item)}}).filter(function(x){return x.meta&&x.meta.key===meta.key&&(x.meta.number>meta.number||(x.meta.number===meta.number&&x.meta.title>d.title))}).sort(function(a,b){return a.meta.number-b.meta.number||a.meta.title.localeCompare(b.meta.title,'ru')});return candidates.length?candidates[0].doc:null}
function nextDocument(d){return explicitNextDoc(d)||inferredNextDoc(d)}
function isMatanExamTicketPage(doc) {
 return subject.id === 'matan' &&
  /^Экзамены и коллоквиумы\/Экзамен — подготовка\/(?:0[123] — |Повторение коллоквиума\/)/.test(doc.path);
}
function examStageKind(title) {
 const label = title.trim().replace(/^\d+\.\s*/, '');
 const namedPart = label.match(/\s[—–]\s(дано|тогда|(?:короткое|краткое|полное) доказательство)$/i);
 if (namedPart) return examStageKind(namedPart[1]);
 if (/^(Тогда|Утверждение|Требуется доказать|Формулировка|Определение(?:\s+\d+)?|Равносильно|Равносильная запись через отношение|Вывод|Следствие)(?=\s*[:.]|$)/i.test(label)) return 'statement';
 if (/^(?:(?:Полное|Короткое|Краткое)\s+)?Доказательство(?=\s|[:.]|$)/i.test(label)) return 'proof';
 if (/^(Дано|Контекст|Маршрут(?: доказательства)?|Общая схема|(?:Мини[-‑–]?)?Пример(?: из лекции)?|Примеры|Контрпример|Смысл|Важно|Замечание|Дополнение|Справка)(?=\s*[:.]|$)/i.test(label)) return 'support';
 return '';
}
function styleUnlabeledDefinition(body) {
 const formulation = [];
 for (const node of body.children) {
  if (!formulation.length && node.matches('h1,h2,h3,h4,h5,h6,.callout-block.warning')) continue;
  if (node.matches('.exam-stage,.callout-block,.embedded-inline,h1,h2,h3,h4,h5,h6,hr,details') ||
      /^Источники?\s*:/i.test(node.textContent.trim())) break;
  formulation.push(node);
 }
 if (!formulation.some((node) => node.textContent.trim())) return;
 const panel = document.createElement('div');
 panel.className = 'exam-stage exam-stage-statement';
 formulation[0].before(panel);
 panel.append(...formulation);
}
function hideRepeatedExamTitle(root) {
 const headingKey = (text) => text.normalize('NFC').toLowerCase().trim()
  .replace(/^\d+(?:\.\d+)*[.)]?\s+/u, '')
  .replace(/\s+[-–—]\s+(?:определение|определения|формулировка|формулировки)[.!]?$/u, '')
  .replace(/, е[ёе] координатные функции$/u, ' и координатные функции')
  .replace(/,|\s+и\s+/gu, ' ')
  .replace(/[.!]+$/u, '')
  .replace(/\s+/gu, ' ').trim();
 for (const ticket of root.querySelectorAll('details.callout')) {
  const title = ticket.querySelector(':scope > summary');
  const body = ticket.querySelector(':scope > .callout-body');
  if (!title || !body) continue;
  const key = headingKey(title.textContent);
  for (const part of [body, ...body.querySelectorAll('.embedded-inline')]) {
   const first = part.firstElementChild;
   if (first?.matches('h1,h2,h3,h4,h5,h6') && headingKey(first.textContent) === key) first.remove();
  }
 }
}
function styleExamTicketStages(root) {
 hideRepeatedExamTitle(root);
 for (const block of root.querySelectorAll('.callout-block')) {
  const title = block.querySelector(':scope > .callout-block-title');
  const kind = title && examStageKind(title.textContent);
  if (kind) block.classList.add('exam-stage-' + kind);
 }
 const stageRoots=Array.from(root.querySelectorAll('.callout-body, details.definition .embedded-inline'));
 if(root.classList.contains('mc-body')) stageRoots.unshift(root);
 for (const body of stageRoots) {
  const definition = Boolean(body.closest('details.definition') || body.matches('.mc-body[data-catalog-kind="definition"]'));
  let stage;
  for (const node of Array.from(body.children)) {
   const label = node.matches('p') && node.firstElementChild;
   const bold = label && label.matches('strong');
   const standalone = bold && node.textContent.trim() === label.textContent.trim();
   const embeddedHeading = definition && body.classList.contains('embedded-inline') && node.matches('h2,h3,h4,h5,h6');
   const definitionHeading = definition && standalone &&
    /^(?:\d+\.\s+|Точка разрыва$|Классификация разрывов$|Коэффициенты$|Нюанс терминологии$)/i.test(label.textContent.trim());
   const inlineDefinition = definition && bold && !standalone &&
    /^(?:Определение|Точка разрыва)[.:]$/i.test(label.textContent.trim());
   const headingKind = standalone ? examStageKind(label.textContent) :
    embeddedHeading ? examStageKind(node.textContent) : '';
   const kind = headingKind ||
    (embeddedHeading || definitionHeading || (inlineDefinition && !stage) ? 'statement' : '');
   if (kind) {
    stage = document.createElement('div');
    stage.className = 'exam-stage exam-stage-' + kind;
    if (!inlineDefinition) node.classList.add('exam-stage-title');
    node.before(stage);
   } else if (node.matches('h1,h2,h3,h4,h5,h6,hr,.callout-block,details') ||
       (bold && /^Источники?\s*:/i.test(label.textContent.trim()))) {
    stage = null;
   }
   // Bold sublabels belong to the current stage until a section boundary.
   if (stage?.classList.contains('exam-stage-proof') && standalone &&
       /^\d+\.\s+/.test(label.textContent.trim())) node.classList.add('exam-proof-step-title');
   if (stage) stage.append(node);
  }
  for (const section of body.querySelectorAll(':scope > .exam-stage')) {
   const title = section.firstElementChild;
   if (section.childElementCount === 1 && title.classList.contains('exam-stage-title')) {
    title.classList.remove('exam-stage-title');
    section.replaceWith(title);
   }
  }
  if (definition) styleUnlabeledDefinition(body);
 }
}
function mountColloquiumTickets(doc) {
 if (!isMatanExamTicketPage(doc)) return;
 const prose = content.querySelector('.prose');
 prose.classList.add('exam-ticket-prose');
 styleExamTicketStages(prose);
 const link = Array.from(prose.querySelectorAll('a[href^="#doc/"]')).find(
  (candidate) => candidate.textContent.trim() === 'Повторить билеты с коллоквиума'
 );
 if (!link) return;
 const repeat = map.get(decodeURIComponent(link.getAttribute('href').slice(5)));
 if (!repeat) return;
 const firstCard = repeat.content.indexOf('\n> [!');
 if (firstCard < 0) return;
 const button = document.createElement('button');
 button.type = 'button';
 button.className = 'exam-repeat-toggle';
 button.setAttribute('aria-expanded', 'false');
 const list = document.createElement('div');
 list.id = 'exam-colloquium-repeat';
 list.className = 'exam-repeat-list';
 list.hidden = true;
 button.setAttribute('aria-controls', list.id);
 button.textContent = 'Показать билеты с коллоквиума';
 list.innerHTML = render(repeat.content.slice(firstCard + 1), 0, [], repeat);
 addTicketDownloads(list, repeat);
 styleExamTicketStages(list);
 button.onclick = () => {
  list.hidden = !list.hidden;
  button.setAttribute('aria-expanded', String(!list.hidden));
  button.textContent = (list.hidden ? 'Показать' : 'Скрыть') + ' билеты с коллоквиума';
  if (!list.hidden) typesetMath(list);
  updateNextNavigation(doc);
 };
 link.parentElement.replaceWith(button, list);
}
function ticketCards(d){var standaloneTicket=/^Билет\s*(?:№\s*)?\d+/i.test(d.title);if(standaloneTicket||!/(?:экзамен|коллоквиум|билеты)/i.test(d.path+' '+d.title))return[];return Array.prototype.slice.call(content.querySelectorAll('.prose > details.callout, .prose > .callout-block, .prose > details.embed-card, .exam-repeat-list:not([hidden]) > details.callout'))}
function updateNextNavigation(d){var next=nextDocument(d),cards=ticketCards(d),hasCards=cards.length>1;if(!next&&!hasCards){clearNextNavigation();return}nextMaterialButton.hidden=false;nextMaterialButton.disabled=false;var meta=sequenceMeta(d),label=hasCards?'Следующая карточка':(meta&&meta.kind==='билет'?'Следующий билет':'Следующий материал');nextMaterialButton.innerHTML='<span class=\"next-label\">'+label+'</span><span aria-hidden=\"true\">→</span>';nextMaterialButton.setAttribute('aria-label',hasCards?'Перейти к следующей карточке билета':(meta&&meta.kind==='билет'?'Открыть следующий билет: ':'Открыть следующий материал: ')+(next?next.title:''));nextMaterialButton.title=hasCards?'Следующая карточка билета':(next?(meta&&meta.kind==='билет'?'Следующий билет: ':'Следующий материал: ')+next.title:'');nextMaterialButton.onclick=function(){if(currentDoc!==d)return;var items=ticketCards(d),threshold=topbar.getBoundingClientRect().height+12,target=items.find(function(item){return item.getBoundingClientRect().top>threshold+10});if(target){if(target.tagName==='DETAILS')target.open=true;window.scrollTo({top:window.scrollY+target.getBoundingClientRect().top-topbar.getBoundingClientRect().height-14,behavior:'smooth'});return}if(next){openDoc(next.path);return}clearNextNavigation()}}

function setNav(active){var html='<div class="nav-label">МАТЕРИАЛЫ</div><button class="nav-item '+(active==='Главная'?'active':'')+'" data-home>Обзор</button>';categories.forEach(function(c){var list=visible.filter(function(d){return d.category===c}),n=c==='Архив'?new Set(list.map(function(d){return d.path.split('/').slice(0,-1).join('/')})).size:list.length;if(n)html+='<button class="nav-item '+(active===c?'active':'')+'" data-cat="'+esc(c)+'">'+esc(c)+'<span class="nav-count">'+n+'</span></button>'});nav.innerHTML=html;nav.querySelector('[data-home]').onclick=home;nav.querySelectorAll('[data-cat]').forEach(function(b){b.onclick=function(){categoryPage(b.dataset.cat)}})}
function home(){
 currentDoc=null;clearTimeout(saveScrollTimer);if(location.hash)history.pushState(null,'',location.pathname+location.search);
 setNav('Главная');setCrumb([subject.title,'Обзор']);content.className='content';
 var lectureCount=visible.filter(function(d){return d.category==='Лекции'}).length,practiceCount=visible.filter(function(d){return d.category==='Практики'}).length;
 var metrics='';if(lectureCount||practiceCount)metrics='<div class="metrics">'+(lectureCount?'<div class="metric"><strong>'+lectureCount+'</strong><span>лекций<br>по курсу</span></div>':'')+(practiceCount?'<div class="metric"><strong>'+practiceCount+'</strong><span>практик<br>и задач</span></div>':'')+'</div>';
 content.innerHTML='<div class="hero"><div><div class="eyebrow">ТП26</div><h1>'+esc(subject.title)+'</h1><p>Материалы курса собраны в одном месте. Исходные заметки и их содержание сохранены.</p></div></div>'+metrics+footer(subject.title);
}
function favoritesPage(){setNav('Избранное');setCrumb([subject.title,'Избранное']);content.className='content';var rows=studyFavorites(subject.id),html=rows.map(savedItemMarkup).join('');content.innerHTML='<div class="section-title"><h2>Избранное</h2><small>'+rows.length+' элементов</small></div>'+(html?'<div class="saved-list saved-list-page">'+html+'</div>':'<div class="personal-empty">Пока нет сохранённых материалов или разделов.</div>')+footer(subject.title);content.querySelectorAll('.saved-open').forEach(function(link){link.onclick=function(e){e.preventDefault();if(link.dataset.sectionCategory)categoryPage(link.dataset.sectionCategory);else openDoc(decodeURIComponent(link.getAttribute('href').split('#doc/')[1]))}});wireSavedRemovals(content,favoritesPage)}
function archivePage(prefix,route){currentDoc=null;clearTimeout(saveScrollTimer);var list=visible.filter(function(d){return d.category==='Архив'&&d.path.indexOf(prefix)===0});if(route!==false)location.hash='archive/'+encodeURIComponent(prefix);setNav('Архив');var parts=prefix.split('/').filter(Boolean),title=parts.length?parts[parts.length-1].replace(/\s*-\s*архив/i,''):'Архив',folders=new Map(),files=[];list.forEach(function(d){var rel=d.path.slice(prefix.length),at=rel.indexOf('/');if(at>=0){var child=rel.slice(0,at),childPath=prefix+child+'/';if(!folders.has(childPath))folders.set(childPath,{title:child.replace(/\s*-\s*архив/i,''),count:0});folders.get(childPath).count++}else files.push(d)});var html='';folders.forEach(function(v,path){html+='<button class="tile" data-archive="'+encodeURIComponent(path)+'"><small>АРХИВ · ПАПКА</small><h3>'+esc(v.title)+'</h3><p>Материалы архива</p><em>'+v.count+' материалов</em></button>'});files.forEach(function(d,i){html+='<button class="tile" data-doc="'+encodeURIComponent(d.path)+'"><small>'+String(i+1).padStart(2,'0')+' · АРХИВ</small><h3>'+esc(d.title)+'</h3><em>Открыть</em></button>'});content.className='content';var archiveSaved=!prefix&&isSectionFavorite(subject.id,'Архив');content.innerHTML='<div class="section-title"><h2>'+esc(title)+'</h2>'+(prefix?'':'<div class="section-title-actions"><button type="button" class="section-favorite'+(archiveSaved?' is-saved':'')+'" aria-pressed="'+archiveSaved+'">'+(archiveSaved?'★ В избранном':'☆ В избранное')+'</button><small>'+list.length+' материалов</small></div>')+'</div><div class="tiles">'+html+'</div>'+footer(subject.title);if(prefix==='Билеты C++/')mountExamArchive();if(!prefix){var archiveFavoriteButton=content.querySelector('.section-favorite');archiveFavoriteButton.onclick=function(){var active=toggleSectionFavorite({subjectId:subject.id,subjectTitle:subject.title,category:'Архив'});archiveFavoriteButton.classList.toggle('is-saved',active);archiveFavoriteButton.setAttribute('aria-pressed',String(active));archiveFavoriteButton.textContent=active?'★ В избранном':'☆ В избранное';setNav('Архив')}}content.querySelectorAll('[data-archive]').forEach(function(b){b.onclick=function(){archivePage(decodeURIComponent(b.dataset.archive))}});content.querySelectorAll('[data-doc]').forEach(function(b){b.onclick=function(){openDoc(decodeURIComponent(b.dataset.doc))}})}
function lectureNumber(d){var m=d.title.match(/^(?:Лекция|Презентация)\s*(?:№\s*)?(\d+)/i);return m?Number(m[1]):-1}
function cppTicketsPage(route,version){
 version=version==='short'?'short':'full';
 currentDoc=null;clearTimeout(saveScrollTimer);
 if(route!==false)location.hash=version==='short'?'tickets/short':'section/'+encodeURIComponent('Билеты');
 setNav('Билеты');setCrumb([subject.title,'Билеты']);content.className='content';
 const full=visible.filter(d=>d.path.startsWith('Билеты C++/Полные/'));
 const short=visible.filter(d=>d.path.startsWith('Билеты C++/Краткие/'));
 const list=(version==='short'?short:full).slice().sort((a,b)=>a.title.localeCompare(b.title,'ru',{numeric:true}));
 const cards=list.map(d=>{
  const n=d.title.match(/^\d+/)?.[0]||'',title=d.title.replace(/^\d+\s*[—–-]\s*/,'');
  return '<button class="cpp-ticket-card" data-ticket="'+encodeURIComponent(d.path)+'"><div class="cpp-ticket-meta"><span>Билет '+esc(n)+'</span><span class="cpp-ready">● Готов</span></div><h3>'+esc(title)+'</h3><span class="cpp-ticket-open">Открыть ↗</span></button>';
 }).join('');
 const tabs='<div class="cpp-version-tabs" aria-label="Версия билетов"><button data-version="full" aria-pressed="'+(version==='full')+'">Полные <small>'+full.length+'</small></button><button data-version="short" aria-pressed="'+(version==='short')+'">Краткие <small>'+short.length+'</small></button></div>';
 content.innerHTML='<div class="section-title"><h2>Билеты</h2><small>'+list.length+' из 13 готово</small></div>'+tabs+'<div class="cpp-ticket-grid">'+cards+'</div>'+footer(subject.title);
 content.querySelectorAll('[data-ticket]').forEach(b=>b.onclick=()=>openDoc(decodeURIComponent(b.dataset.ticket)));
 mountExamArchive();
 content.querySelectorAll('[data-version]').forEach(b=>b.onclick=()=>cppTicketsPage(true,b.dataset.version));
}
function decorateTicketPreview(d){
 if(!(subject.id==='cpp'&&d.path.startsWith('Билеты C++/'))&&!(subject.id==='informatics'&&/^Билеты \(ориентир\)\/(?:Краткие\/)?Билет \d+/.test(d.path))&&!algebraTicketNumber(d))return;
 const prose=content.querySelector('.prose');if(!prose)return;
 content.classList.add('ticket-preview');
 if(algebraTicketNumber(d)){decorateAlgebraTicket(prose,d);return;}

 // Highlight existing definitions and examples in the reading view.
 Array.from(prose.querySelectorAll(':scope > p')).forEach(p=>{
  const text=p.textContent.trim();
  const first=p.firstElementChild;
  if(first?.tagName==='STRONG'&&p.firstChild===first&&/^\s*—\s/.test(first.nextSibling?.textContent||'')){
   p.classList.add('ticket-definition-line');
  }else if(/^Пример:?$/i.test(text)){
   const box=document.createElement('aside');box.className='ticket-note ticket-example';
   const label=document.createElement('b');label.textContent='Пример';p.before(box);p.remove();box.append(label);
   const next=box.nextElementSibling;if(next&&next.matches('pre'))box.append(next);
  }else if(/^Особенности:?$/i.test(text)){
   const box=document.createElement('aside');box.className='ticket-note ticket-important';
   const label=document.createElement('b');label.textContent='Особенности';p.before(box);p.remove();box.append(label);
   const next=box.nextElementSibling;if(next&&next.matches('ul,ol'))box.append(next);
  }
 });
 const headings=Array.from(prose.querySelectorAll('h2'));
 if(headings.length){
  const nav=document.createElement('nav');nav.className='ticket-outline';nav.setAttribute('aria-label','Разделы билета');
  const label=document.createElement('span');label.textContent='В билете';nav.append(label);
  headings.forEach((h,i)=>{h.id='ticket-section-'+i;const b=document.createElement('button');b.textContent=h.textContent;b.onclick=()=>h.scrollIntoView({behavior:'smooth',block:'start'});nav.append(b)});
  prose.before(nav);
 }
 const blocks=Array.from(prose.querySelectorAll('pre > code'));
 blocks.forEach(code=>{
  const pre=code.parentElement,wrap=document.createElement('div');wrap.className='ticket-code';
  const bar=document.createElement('div');bar.className='ticket-code-bar';
  const lang=(code.className.match(/language-([\w+-]+)/)||[])[1]||'Код';
  const title=document.createElement('span');title.textContent=lang==='cpp'?'C++':lang;
  const copy=document.createElement('button');copy.textContent='Копировать';copy.onclick=async()=>{try{await navigator.clipboard.writeText(code.textContent);copy.textContent='Скопировано'}catch(e){copy.textContent='Не удалось'}setTimeout(()=>copy.textContent='Копировать',1800)};
  pre.before(wrap);wrap.append(bar,pre);bar.append(title,copy);
 });
 if(!blocks.length)return;
 const highlight=()=>{if(window.hljs)blocks.forEach(code=>window.hljs.highlightElement(code))};
 if(window.hljs){highlight();return}
 let script=document.getElementById('ticket-highlight-library');
 if(!script){script=document.createElement('script');script.id='ticket-highlight-library';script.src=base+'unified-assets/highlight.min.js';document.head.append(script)}
 script.addEventListener('load',highlight,{once:true});
}
function informaticsTicketNumber(d){return d.path.match(/^Билеты \(ориентир\)\/(?:Краткие\/)?Билет (\d+) —/)?.[1]}
function mountInformaticsVersions(d){
 const n=informaticsTicketNumber(d);if(!n)return;
 const versions=docs.filter(x=>informaticsTicketNumber(x)===n);
 const tools=content.querySelector('.article-tools');if(!tools)return;
 const bar=document.createElement('div');bar.className='cpp-version-switch';
 versions.sort((a,b)=>Number(a.path.includes('/Краткие/'))-Number(b.path.includes('/Краткие/'))).forEach(x=>{
  const b=document.createElement('button');b.textContent=x.path.includes('/Краткие/')?'Краткая':'Полная';
  b.setAttribute('aria-pressed',String(x.path===d.path));b.onclick=()=>{if(x.path!==d.path)openDoc(x.path)};bar.append(b);
 });
 tools.after(bar);
}
function informaticsTicketsPage(route){
 if(route!==false)location.hash='section/'+encodeURIComponent('Билеты');
 setNav('Билеты');setCrumb([subject.title,'Билеты']);content.className='content';
 const list=payload.ticketCatalog||[];
 const rows=list.map(d=>{
  const inner='<span class="info-ticket-number">'+esc(d.number)+'</span><strong>'+esc(d.title)+'</strong><span class="info-ticket-state">'+(d.ready?'● Готов':'Не готов')+'</span><span aria-hidden="true">'+(d.ready?'→':'')+'</span>';
  return d.ready&&d.path?'<button class="info-ticket-row" data-info-ticket="'+encodeURIComponent(d.path)+'">'+inner+'</button>':'<div class="info-ticket-row is-pending">'+inner+'</div>';
 }).join('');
 const ready=list.filter(d=>d.ready).length;
 content.innerHTML='<div class="section-title"><h2>Билеты</h2><small>'+ready+' из '+list.length+' готово</small></div><div class="info-ticket-list">'+rows+'</div>'+footer(subject.title);
 mountExamArchive();
 content.querySelectorAll('[data-info-ticket]').forEach(b=>b.onclick=()=>openDoc(decodeURIComponent(b.dataset.infoTicket)));
}
// Preserve the document's section order and move existing nodes into reading groups.
function decorateAlgebraTicket(prose,d){
 content.classList.add('algebra-ticket-preview');
 // Detach references before grouping sections so they cannot become part
 // of a proof or a statement.
 const sourceParagraph=Array.from(prose.querySelectorAll('p')).find(n=>/^Источники\s*:/.test(n.textContent.trim()));
 if(sourceParagraph){
  const footer=document.createElement('aside');footer.className='algebra-references';
  footer.setAttribute('aria-label','Источники');
  const label=document.createElement('div');label.className='algebra-references-label';label.textContent='Источники';
  const strong=sourceParagraph.querySelector('strong');
  if(strong&&/^Источники\s*:/.test(strong.textContent.trim()))strong.remove();
  footer.append(label,sourceParagraph);prose.after(footer);
 }
 // Obsidian navigation may render as plain text when a wiki link cannot resolve.
 // The website already provides version switching in the reader header.
 Array.from(prose.children).filter(n=>n.matches('p')).forEach(n=>{
  const text=n.textContent.trim();
  if(/^(?:←\s*К карте|Краткая версия|Полная версия)(?:\s*[·|]\s*(?:←\s*К карте|Краткая версия|Полная версия))*\s*$/.test(text))n.remove();
 });
 const formulation=Array.from(prose.children).find(n=>n.matches('p')&&/^Формулировка экзамена(?:\s*\(\d{4}\))?$/.test(n.textContent.trim()));
 const formulationBody=formulation?.nextElementSibling?.matches('p')?formulation.nextElementSibling:null;
 // The section headings already describe the exam topics. Keep the wording in
 // the source Markdown without repeating it in the reading view.
 if(formulation&&formulationBody){formulation.remove();formulationBody.remove();}
 const nodes=Array.from(prose.children);
 // Keep each numbered section together, including its tables and display equations.
 let section=null;
 nodes.forEach(n=>{
  if(n.tagName==='H2'){
   section=document.createElement('section');section.className='algebra-section';n.before(section);section.append(n);
  }else if(section)section.append(n);
 });
 const sections=Array.from(prose.querySelectorAll(':scope > .algebra-section'));
 sections.forEach(section=>decorateAlgebraSection(section,algebraTicketNumber(d)));
 if(sections.length){
  const nav=document.createElement('nav');nav.className='algebra-route';nav.setAttribute('aria-label','Разделы билета');
  const label=document.createElement('span');label.textContent='Разделы/формулировка';nav.append(label);
  const buttons=document.createElement('div');buttons.className='algebra-route-buttons';
  sections.forEach(section=>{
   const h=section.querySelector('h2');const b=document.createElement('button');
   b.textContent=h.textContent;b.onclick=()=>h.scrollIntoView({behavior:'smooth',block:'start'});buttons.append(b);
  });nav.append(buttons);prose.before(nav);
 }
}
// Use the same visual components for all algebra tickets. The numbered
// properties in tickets 03 and 04 have explicit boundaries in the source.
function decorateAlgebraSection(section,number){
 let group=null;
 const propertyTitle=/^[1-4]\. (?:Делимость|Ассоциативность|Общий множитель|Произведение|Критерий|Сокращение)/;
 const isProperties=number==='03'||number==='04'&&section.querySelector('h2').textContent.startsWith('2.');
 const start=(node,kind)=>{
  group=document.createElement('div');group.className='algebra-part algebra-part-'+kind;
  if(kind==='proof'){group.setAttribute('role','group');group.setAttribute('aria-label','Доказательство');}
  node.before(group);group.append(node);
 };
 // QED belongs to the proof, while the following explanation belongs to
 // the surrounding section. Inspect TeX before MathJax typesets it.
 const finishProof=node=>{
  if(!group?.classList.contains('algebra-part-proof'))return;
  const text=node.textContent.trim();
  if(/(?:\\(?:square|qed|Box|blacksquare)\b|[□∎])[\s$.,;:!]*$/.test(text)){
   group.classList.add('algebra-proof-complete');
   group=null;
  }
 };
 Array.from(section.children).forEach(n=>{
  if(n.matches('h2'))return;
  const lead=n.matches('p')&&n.firstChild===n.firstElementChild&&n.firstElementChild?.tagName==='STRONG'?n.firstElementChild.textContent.trim():'';
  if(n.matches('h3,h4')){
   group=null;n.classList.add('algebra-step');
   if(/^Доказательство(?:\s|$)/.test(n.textContent.trim())){if(!/^Доказательство\.?$/.test(n.nextElementSibling?.textContent.trim().split(' ').slice(0,1).join(' ')||''))start(n,'proof');}
   else if(/^(?:Теорема|Лемма|Предложение) \d+\.\d+/.test(n.textContent.trim()))start(n,'statement');
   else if(isProperties||number==='02'&&n.textContent.startsWith('Лемма о сохранении НОД'))start(n,'statement');
   if(n.textContent.startsWith('Обратный ход:'))n.classList.add('algebra-back-substitution');
   return;
  }
  if(number==='03'&&propertyTitle.test(lead)){start(n,'statement');return;}
  if(lead.startsWith('Обратный ход:')){group=null;n.classList.add('algebra-back-substitution');return;}
  // Ticket 07 names its properties explicitly in both versions.
  if(number==='07'&&/^(Совместимость со сложением и умножением|Сложение и умножение|Единственный остаток|Сокращение(?: взаимно простого множителя)?|(?:Существование обратного|Обратный) по модулю)\.$/.test(lead)){start(n,'statement');return;}
  if(number==='07'&&/^(Доказательство корректности|Корректность)\.$/.test(lead)){start(n,'proof');finishProof(n);return;}
  if(number==='07'&&/^(Пример|Почему корректность нужно проверять)\.$/.test(lead))group=null;
  const kind=/^(Дано|Тогда|Критерий\.|Критерий ассоциированности\.|Свойства производной\.|Теорема Вильсона\.|Значение на степени простого числа\.|(?:Теорема|Лемма|Предложение|Следствие)(?:\.| \d+\.\d+(?: \([^)]*\))?\.))/.test(lead)?'statement':
   /^(Маршрут доказательства|Маршрут метода|Маршрут|Идея доказательства|Как найти решение|Как решать)(?:[.:]|$)/.test(lead)?'route':
   /^(?:(?:Полное|Короткое|Краткое) )?Доказательство\.?$/i.test(lead)?'proof':null;
  if(kind){start(n,kind);if(kind==='proof')finishProof(n);return;}
  // Explicitly named commentary is outside a proof even when no QED is given.
  if(lead&&group?.classList.contains('algebra-part-proof')&&/^(?:Пример|Замечание|Оговорка|Геометрический смысл|Почему|Определение)(?:[.:]|$)/.test(lead))group=null;
  if(lead&&group?.classList.contains('algebra-part-statement'))group=null;
  if(lead&&group?.classList.contains('algebra-part-route')){
   // Numbered steps begin the actual method after its overview. They must
   // remain in the section, together with the calculations that follow.
   if(/^(?:\d+|[IVXLCDM]+)[.)](?:\s|$)/.test(lead)||
      /^(Пример|Замечание|Следствие|Обратный ход|Дополнение|Метод)(?:[.:]|\s|$)/.test(lead))group=null;
   else if(n.textContent.trim()===lead)n.classList.add('algebra-route-step');
  }
  if(group){group.append(n);finishProof(n);}
 });
 section.querySelectorAll('table').forEach(table=>{
  const wrap=document.createElement('div');wrap.className='algebra-table-wrap';table.before(wrap);wrap.append(table);
 });
}
function algebraTicketNumber(d){
 if(subject.id!=='algebra')return null;
 return d.path.match(/^Экзамены и коллоквиумы\/Экзамен — подготовка\/(?:Краткие\/)?Билет (\d+) —/)?.[1]||null;
}
function algebraTicketsPage(route){
 if(route!==false)location.hash='section/'+encodeURIComponent('Экзамен');
 setNav('Экзамен');setCrumb([subject.title,'Экзамен']);content.className='content';
 const mapDoc=docs.find(d=>d.title==='Карта билетов');
 const rows=Array.from((mapDoc?.content||'').matchAll(/^\|\s*(\d+)\s*\|\s*([^|]+)\|/gm));
 const cards=rows.map((m,i)=>{
  const n=m[1],d=docs.find(x=>algebraTicketNumber(x)===n&&!x.path.includes('/Краткие/'));
  const inner='<span class="info-ticket-number">'+esc(n)+'</span><strong>'+esc(m[2].trim())+'</strong><span class="info-ticket-state">'+(d?'● Готов':'Не готов')+'</span><span aria-hidden="true">'+(d?'→':'')+'</span>';
  return d?'<button class="info-ticket-row" data-algebra-ticket="'+encodeURIComponent(d.path)+'">'+inner+'</button>':'<div class="info-ticket-row is-pending">'+inner+'</div>';
 }).join('');
 const ready=docs.filter(d=>algebraTicketNumber(d)&&!d.path.includes('/Краткие/')).length;
 content.innerHTML='<div class="section-title"><h2>Билеты</h2><small>'+ready+' из '+rows.length+' готово</small></div><div class="info-ticket-list">'+cards+'</div>'+footer(subject.title);
 mountExamArchive();
 content.querySelectorAll('[data-algebra-ticket]').forEach(b=>b.onclick=()=>openDoc(decodeURIComponent(b.dataset.algebraTicket)));
}
function mountCppTicketVersions(d){
 const algebraNumber=algebraTicketNumber(d);
 if(algebraNumber){
  const tools=content.querySelector('.article-tools');if(!tools)return;
  const bar=document.createElement('div');bar.className='cpp-version-switch';
  docs.filter(x=>algebraTicketNumber(x)===algebraNumber).sort((a,b)=>Number(a.path.includes('/Краткие/'))-Number(b.path.includes('/Краткие/'))).forEach(x=>{
   const b=document.createElement('button');b.textContent=x.path.includes('/Краткие/')?'Краткая':'Полная';b.setAttribute('aria-pressed',String(x.path===d.path));b.onclick=()=>{if(x.path!==d.path)openDoc(x.path)};bar.append(b);
  });tools.after(bar);return;
 }

 if(subject.id==='informatics'){mountInformaticsVersions(d);return;}
 if(subject.id!=='cpp'||!d.path.startsWith('Билеты C++/'))return;
 const n=d.title.match(/^\d+/)?.[0];if(!n)return;
 const versions=visible.filter(x=>x.path.startsWith('Билеты C++/')&&x.title.match(/^\d+/)?.[0]===n);
 const tools=content.querySelector('.article-tools');if(!tools)return;
 const bar=document.createElement('div');bar.className='cpp-version-switch';
 versions.forEach(x=>{const b=document.createElement('button');b.textContent=x.path.includes('/Краткие/')?'Краткая':'Полная';b.setAttribute('aria-pressed',String(x.path===d.path));b.onclick=()=>{if(x.path!==d.path)openDoc(x.path)};bar.append(b)});
 tools.after(bar);
}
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
 mountExamArchive();
 content.querySelector('.mc-map').onclick=()=>{if(mapDoc)openDoc(mapDoc.path)};
 fill();
}

function categoryPage(category,route){if(subject.id==='algebra'&&category==='Экзамен'){algebraTicketsPage(route);return}if(subject.id==='informatics'&&category==='Билеты'){informaticsTicketsPage(route);return}if(subject.id==='matan'&&category==='Экзамен'){matanCatalogPage(route);return}if(subject.id==='cpp'&&category==='Билеты'){archivePage('Билеты C++/',route!==false);return}currentDoc=null;clearTimeout(saveScrollTimer);if(category==='Архив'){archivePage('',route!==false);return}if(route!==false)location.hash='section/'+encodeURIComponent(category);setNav(category);setCrumb([subject.title,category]);content.className='content';var list=visible.filter(function(d){return d.category===category}),html='',notice=(subject.categoryNotices||{})[category]||'',saved=isSectionFavorite(subject.id,category);if(category==='Лекции')list.sort(function(a,b){return lectureNumber(b)-lectureNumber(a)||b.title.localeCompare(a.title,'ru',{numeric:true})});var latest=subject.id==='algebra'&&category==='Лекции'?Math.max(-1,...list.map(lectureNumber)):-1;list.forEach(function(d,i){var isLatest=latest>=0&&lectureNumber(d)===latest;html+='<button class="tile'+(isLatest?' tile-latest':'')+'" data-doc="'+encodeURIComponent(d.path)+'"><div class="tile-meta"><small>'+String(category==='Лекции'&&lectureNumber(d)>=0?lectureNumber(d):i+1).padStart(2,'0')+' · '+esc(category.toUpperCase())+'</small>'+(isLatest?'<span class="latest-lecture-badge">● Последняя лекция 1 семестра</span>':'')+'</div><h3>'+esc(d.title)+'</h3><em>Открыть</em></button>'});content.innerHTML='<div class="section-title"><h2>'+esc(category)+'</h2><div class="section-title-actions"><button type="button" class="section-favorite'+(saved?' is-saved':'')+'" aria-pressed="'+saved+'">'+(saved?'★ В избранном':'☆ В избранное')+'</button><small>'+list.length+' материалов</small></div></div>'+(notice?'<div class="category-notice">'+esc(notice)+'</div>':'')+'<div class="tiles">'+html+'</div>'+footer(subject.title);if(category==='Экзамен')mountExamArchive();var favoriteButton=content.querySelector('.section-favorite');favoriteButton.onclick=function(){var active=toggleSectionFavorite({subjectId:subject.id,subjectTitle:subject.title,category:category});favoriteButton.classList.toggle('is-saved',active);favoriteButton.setAttribute('aria-pressed',String(active));favoriteButton.textContent=active?'★ В избранном':'☆ В избранное';setNav(category)};content.querySelectorAll('[data-doc]').forEach(function(b){b.onclick=function(){openDoc(decodeURIComponent(b.dataset.doc))}})}
function typesetMath(node,done){if(!node){if(done)done();return}var tries=0;function run(){if(window.MathJax&&window.MathJax.typesetPromise){window.MathJax.typesetPromise([node]).then(function(){if(done)done()}).catch(function(){if(done)done()});return}if(tries++<50)setTimeout(run,100);else if(done)done()}run()}
document.addEventListener('toggle',function(e){if(e.target&&e.target.matches('details[open]'))setTimeout(function(){typesetMath(e.target)},80)},true);

// Build a ZIP from the published Markdown in the current subject bundle.
function ticketArchiveEntries() {
 const entries = [];
 const safeName = name => {
  const cleaned = name.replace(/[\\/:*?"<>|\u0000-\u001f]/g, '_').replace(/[. ]+$/g, '').trim();
  const encoder = new TextEncoder();
  if (encoder.encode(cleaned).length <= 220) return cleaned;
  const suffix = cleaned.endsWith('.md') ? '.md' : '';
  let result = '';
  for (const char of cleaned.slice(0, suffix ? -3 : undefined)) {
   if (encoder.encode(result + char + suffix).length > 220) break;
   result += char;
  }
  return result + suffix;
 };
 const addDocument = (doc, folder) => entries.push({name: folder + '/' + safeName(doc.path.split('/').pop()), text: doc.content});
 const addCallouts = (doc, folder, start = 0) => {
  const lines = doc.content.split('\n');
  let number = start;
  for (let i = 0; i < lines.length; i++) {
   const match = lines[i].match(/^>\s*\[!([^\]]+)\][+-]?\s*(.+)$/);
   if (!match) continue;
   const title = match[2].trim();
   if (!['definition', 'theorem'].includes(match[1].toLowerCase()) && !/^Билет\s*\d+/i.test(title)) continue;
   const body = [];
   let j = i + 1;
   while (j < lines.length && /^>/.test(lines[j]) && !/^>\s*\[!/.test(lines[j])) {
    body.push(lines[j].replace(/^>\s?/, ''));
    j++;
   }
   number++;
   const label = title.match(/^Билет\s*(?:№\s*)?\d+\s*[—–-]/i) ? title : String(number).padStart(2, '0') + ' — ' + title;
   const text = expandTicketEmbeds(body.join('\n').trim(), doc);
   entries.push({name: folder + '/' + safeName(label) + '.md', text: '# ' + title + '\n\n' + text + '\n'});
   i = j - 1;
  }
  return number;
 };
 if (subject.id === 'algebra' || subject.id === 'informatics' || subject.id === 'cpp') {
  const pattern = subject.id === 'algebra' ? /^Экзамены и коллоквиумы\/Экзамен — подготовка\/(Краткие\/)?Билет \d+ —/ :
   subject.id === 'informatics' ? /^Билеты \(ориентир\)\/(Краткие\/)?Билет \d+ —/ : /^Билеты C\+\+\/(Полные|Краткие)\/\d+ —/;
  for (const doc of docs) {
   if (!pattern.test(doc.path)) continue;
   addDocument(doc, doc.path.includes('/Краткие/') ? 'Краткие' : 'Полные');
  }
 } else if (subject.id === 'matan') {
  const groups = [['01 — Определения.md', 'Определения'], ['02 — Теоремы — кратко.md', 'Теоремы — кратко'], ['03 — Теоремы — полно.md', 'Теоремы — полно']];
  for (const [file, folder] of groups) {
   const doc = docs.find(d => d.path === 'Экзамены и коллоквиумы/Экзамен — подготовка/' + file);
   if (!doc) continue;
   const count = addCallouts(doc, folder);
   const repeatFile = file.replace(/^0[123] — /, 'Коллоквиум — ');
   const repeat = docs.find(d => d.path === 'Экзамены и коллоквиумы/Экзамен — подготовка/Повторение коллоквиума/' + repeatFile);
   if (repeat) addCallouts(repeat, folder, count);
  }
 } else if (subject.id === 'topology') {
  for (const doc of docs.filter(d => /^Экзамены и коллоквиумы\/Экзамен — подготовка\/0[12] — Билеты/.test(d.path))) {
   addCallouts(doc, doc.path.includes('02 —') ? 'Краткие' : 'Полные');
  }
 } else if (subject.id === 'discrete') {
  for (const doc of docs.filter(d => d.category === 'Экзамен' && /\/Билеты.*\.md$/.test(d.path))) {
   addCallouts(doc, 'Билеты');
  }
 }
 return entries;
}
function createTicketZip(entries) {
 const encoder = new TextEncoder(), chunks = [], directory = [];
 const crcTable = Uint32Array.from({length: 256}, (_, n) => {
  let value = n;
  for (let i = 0; i < 8; i++) value = (value & 1) ? 0xedb88320 ^ (value >>> 1) : value >>> 1;
  return value >>> 0;
 });
 const crc32 = data => {
  let crc = 0xffffffff;
  for (const byte of data) crc = crcTable[(crc ^ byte) & 255] ^ (crc >>> 8);
  return (crc ^ 0xffffffff) >>> 0;
 };
 const header = (size, fields) => {
  const bytes = new Uint8Array(size), view = new DataView(bytes.buffer);
  for (const [offset, value, width] of fields) {
   if (width === 2) view.setUint16(offset, value, true);
   else view.setUint32(offset, value, true);
  }
  return bytes;
 };
 let offset = 0, directorySize = 0;
 if (entries.length > 65535) throw new Error('Слишком много файлов для ZIP');
 for (const entry of entries) {
  const name = encoder.encode(entry.name), data = encoder.encode(entry.text), crc = crc32(data);
  if (name.length > 65535 || offset + data.length + name.length + 30 > 0xffffffff) throw new Error('Архив слишком большой');
  const local = header(30, [[0,0x04034b50,4],[4,20,2],[6,0x800,2],[12,33,2],[14,crc,4],[18,data.length,4],[22,data.length,4],[26,name.length,2]]);
  const central = header(46, [[0,0x02014b50,4],[4,20,2],[6,20,2],[8,0x800,2],[14,33,2],[16,crc,4],[20,data.length,4],[24,data.length,4],[28,name.length,2],[42,offset,4]]);
  chunks.push(local, name, data); directory.push(central, name);
  offset += local.length + name.length + data.length;
  directorySize += central.length + name.length;
 }
 if (offset + directorySize + 22 > 0xffffffff) throw new Error('Архив слишком большой');
 const end = header(22, [[0,0x06054b50,4],[8,entries.length,2],[10,entries.length,2],[12,directorySize,4],[16,offset,4]]);
 return new Blob([...chunks, ...directory, end], {type:'application/zip'});
}
function mountExamArchive() {
 if (content.querySelector('.exam-archive-download')) return;
 const entries = ticketArchiveEntries();
 if (!entries.length) return;
 const button = document.createElement('button');
 button.type = 'button'; button.className = 'exam-archive-download';
 button.textContent = '↓ Скачать архив .md файлов';
 button.onclick = () => {
  try {
   const url = URL.createObjectURL(createTicketZip(entries));
   const link = document.createElement('a'); link.href = url;
   link.download = subject.title.replace(/[\\/:*?"<>|\u0000-\u001f]/g, '_') + ' — билеты.zip';
   document.body.append(link); link.click(); link.remove();
   setTimeout(() => URL.revokeObjectURL(url), 30000);
  } catch (error) {
   button.textContent = 'Не удалось создать архив';
   setTimeout(() => { button.textContent = '↓ Скачать архив .md файлов'; }, 3000);
  }
 };
 const heading = content.querySelector('.section-title, .mc-hero');
 if (heading) heading.append(button);
}

function downloadMarkdown(text, filename) {
 const blob = new Blob([text], {type:'text/markdown;charset=utf-8'});
 const url = URL.createObjectURL(blob);
 const link = document.createElement('a');
 link.href = url;
 link.download = filename.replace(/[\\/:*?"<>|\u0000-\u001f]/g, '_').replace(/\.md$/i, '') + '.md';
 document.body.append(link);
 link.click();
 link.remove();
 setTimeout(() => URL.revokeObjectURL(url), 30000);
}
function markdownDownloadButton(text, filename) {
 const button = document.createElement('button');
 button.type = 'button';
 button.className = 'markdown-download';
 button.textContent = '↓ Скачать .md';
 button.setAttribute('aria-label', 'Скачать ' + filename);
 button.onclick = () => downloadMarkdown(text, filename);
 return button;
}
function expandTicketEmbeds(text, doc, seen = new Set(), depth = 0) {
 if (depth >= 5) return text;
 return text.replace(/^([ \t]*)!\[\[([^\]\n]+)\]\][ \t]*$/gm, (original, indent, spec) => {
  const target = spec.split('|')[0];
  const parts = target.split('#');
  const linked = findDoc(parts[0], doc);
  if (!linked) return original;
  const key = linked.path + '#' + (parts[1] || '');
  if (seen.has(key)) return original;
  const fragment = section(linked, parts[1]);
  if (fragment === null) return original;
  const next = new Set(seen);
  next.add(key);
  return expandTicketEmbeds(fragment.replace(/^---[\s\S]*?---\s*/, '').trim(), linked, next, depth + 1)
   .split('\n').map(line => indent + line).join('\n');
 });
}
function addTicketDownloads(root, doc) {
 // Match top-level callouts to their source blocks in the same order as the renderer.
 const lines = doc.content.split('\n');
 const cards = [];
 for (let i = 0; i < lines.length; i++) {
  const match = lines[i].match(/^>\s*\[!([^\]]+)\]([+-])?\s*(.*)$/);
  if (!match) continue;
  const type = match[1].toLowerCase();
  const title = match[3] || ({definition:'Определение',theorem:'Теорема',info:'Информация'}[type] || type);
  const body = [];
  let j = i + 1;
  while (j < lines.length && /^>/.test(lines[j]) && !/^>\s*\[!/.test(lines[j])) {
   body.push(lines[j].replace(/^>\s?/, ''));
   j++;
  }
  if (/^Билет\s*(?:№\s*)?\d+/i.test(title) ||
      (isMatanExamTicketPage(doc) && ['definition','theorem'].includes(type))) {
   cards.push({title, text:'# ' + title + '\n\n' + expandTicketEmbeds(body.join('\n').trim(), doc) + '\n'});
  }
  i = j - 1;
 }
 const nodes = Array.from(root.children).filter(node => node.matches('details.callout, .callout-block'));
 let start = 0;
 for (const node of nodes) {
  const label = node.querySelector(':scope > summary, :scope > .callout-block-title');
  const body = node.querySelector(':scope > .callout-body, :scope > .callout-block-body');
  if (!label || !body) continue;
  const index = cards.findIndex((card, i) => i >= start && card.title.trim() === label.textContent.trim());
  if (index < 0) continue;
  const card = cards[index];
  start = index + 1;
  const tools = document.createElement('div');
  tools.className = 'markdown-card-tools';
  tools.append(markdownDownloadButton(card.text, card.title));
  body.prepend(tools);
 }
}
function mountMarkdownDownloads(doc) {
 if (!['Лекции','Практики','Билеты','Экзамен'].includes(doc.category)) return;
 const tools = content.querySelector('.article-tools');
 if (tools) tools.append(markdownDownloadButton(doc.content, doc.path.split('/').pop()));
 const prose = content.querySelector('.prose');
 if (prose && doc.category === 'Экзамен') addTicketDownloads(prose, doc);
}

function openDoc(path,route){var d=map.get(path);if(!d){home();return}var previous=studyState.lastRead,restoreY=route===false&&previous&&previous.subjectId===subject.id&&previous.path===d.path?Number(previous.scrollY)||0:0;if(route!==false){history.pushState(null,'','#doc/'+encodeURIComponent(path));window.scrollTo(0,0)}clearTimeout(saveScrollTimer);currentDoc=d;studyState.lastRead={subjectId:subject.id,subjectTitle:subject.title,path:d.path,title:d.title,scrollY:restoreY,updatedAt:Date.now()};saveStudyState();setNav(d.category);setCrumb([subject.title,d.category,d.title]);content.className='content';var favorite=isStudyFavorite(subject.id,d.path);content.innerHTML='<div class="reader-head"><button class="back" id="back">← '+esc(d.category)+'</button><span class="path">'+esc(d.path.replace(/\.md$/,''))+'</span></div><article class="article"><header class="article-head"><div class="article-tools"><span class="pill">'+esc(d.category)+'</span><button type="button" class="favorite-toggle'+(favorite?' is-saved':'')+'" aria-pressed="'+favorite+'">'+(favorite?'★ В избранном':'☆ В избранное')+'</button></div><h1>'+esc(d.title)+'</h1><div class="path">'+esc(subject.title.toUpperCase())+' · '+esc(d.path.replace(/\.md$/,''))+'</div></header><div class="prose">'+render(d.content,0,[],d)+'</div></article>'+footer(subject.title);content.querySelectorAll('.reader-head > .path, .article-head > .path').forEach(el=>el.remove());mountColloquiumTickets(d);mountCppTicketVersions(d);decorateTicketPreview(d);mountMarkdownDownloads(d);updateNextNavigation(d);content.querySelector('#back').onclick=function(){if(d.category==='Архив')archivePage(d.path.slice(0,d.path.lastIndexOf('/')+1));else if(d.category==='Обзор')home();else if(subject.id==='cpp'&&d.path.startsWith('Билеты C++/Краткие/'))cppTicketsPage(true,'short');else categoryPage(d.category)};var favButton=content.querySelector('.favorite-toggle');favButton.onclick=function(){var active=updateStudyFavorite({subjectId:subject.id,subjectTitle:subject.title,path:d.path,title:d.title});favButton.classList.toggle('is-saved',active);favButton.setAttribute('aria-pressed',String(active));favButton.textContent=active?'★ В избранном':'☆ В избранное';setNav(d.category)};typesetMath(content,function(){if(restoreY>0)window.scrollTo(0,restoreY)});content.querySelectorAll('a[href^="#doc/"]').forEach(function(a){a.onclick=function(e){e.preventDefault();openDoc(decodeURIComponent(a.getAttribute('href').slice(5)))}})}
function navigate(){var h=location.hash;if(subject.id==='cpp'&&h==='\x23tickets/short'){cppTicketsPage(false,'short');return}if(!h||h==='#'){home();return}if(h.indexOf('#doc/')===0)openDoc(decodeURIComponent(h.slice(5)),false);else if(h.indexOf('#archive/')===0)archivePage(decodeURIComponent(h.slice(9)),false);else if(h.indexOf('#section/')===0)categoryPage(decodeURIComponent(h.slice(9)),false);else home()}
var saveScrollTimer=0;window.addEventListener('scroll',function(){if(!currentDoc)return;clearTimeout(saveScrollTimer);saveScrollTimer=setTimeout(function(){if(!currentDoc)return;studyState.lastRead={subjectId:subject.id,subjectTitle:subject.title,path:currentDoc.path,title:currentDoc.title,scrollY:Math.max(0,window.scrollY||window.pageYOffset||0),updatedAt:Date.now()};saveStudyState()},350)},{passive:true});window.addEventListener('beforeunload',function(){if(!currentDoc)return;studyState.lastRead={subjectId:subject.id,subjectTitle:subject.title,path:currentDoc.path,title:currentDoc.title,scrollY:Math.max(0,window.scrollY||window.pageYOffset||0),updatedAt:Date.now()};saveStudyState()});
window.addEventListener('hashchange',navigate);window.addEventListener('keydown',function(e){if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'){e.preventDefault();document.getElementById('search').focus()}if(e.key==='Escape')document.getElementById('results').classList.remove('open')});
var input=document.getElementById('search'),results=document.getElementById('results');input.addEventListener('input',function(){var q=input.value.trim().toLowerCase();if(q.length<2){results.classList.remove('open');return}var found=visible.filter(function(d){return(d.title+' '+d.path+' '+d.content).toLowerCase().indexOf(q)>=0}).slice(0,12);results.innerHTML=found.length?found.map(function(d){return'<button class="result" data-result="'+encodeURIComponent(d.path)+'"><b>'+esc(d.title)+'</b><small>'+esc(d.category)+' · '+esc(d.path)+'</small></button>'}).join(''):'<div class="empty">Ничего не найдено</div>';results.classList.add('open');results.querySelectorAll('[data-result]').forEach(function(b){b.onclick=function(){openDoc(decodeURIComponent(b.dataset.result));results.classList.remove('open');input.value=''}})});document.addEventListener('click',function(e){if(!e.target.closest('.search'))results.classList.remove('open')});navigate()
})().catch(function(e){document.getElementById('content').innerHTML='<div class="empty"><b>Не удалось загрузить материалы</b>'+String(e)+'</div>'})
