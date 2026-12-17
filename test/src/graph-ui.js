/* One subject, one dependency canvas. World coordinates never depend on viewport. */
const graphViewState = new Map();
let graphResizeObserver;

function graphCanvas(initialTopic) {
  const section = $(".atlas"), frame = $(".graph-frame"),
    stage = $(".graph-stage"), show = $(".graph-detail");
  const edges = Array.from(new Map(atlas.edges.map(e=>[e[0]+"\0"+e[1],e])).values());
  const related = atlas.related;
  const nodes = [...atlas.index.keys()];
  const known = typeof examGraphStatus === "undefined" ? {} : (examGraphStatus[subject.id] || {});
  const exam = id => atlas.index.get(id).exam || known[id];
  const title = id => atlas.index.get(id).title;
  const label = id => title(id).replace(/\$([^$]+)\$/g, "$1").replace(/\\mathbb\s*R/g,"ℝ").replace(/\\/g,"").replace(/--/g,"–");
  const member = new Map();
  for (const t of atlas.topics) for (const id of [...(t.nodes||[]), ...t.edges.flatMap(e=>e.slice(0,2))])
    if (!member.has(id)) member.set(id,t.id);
  const groups = atlas.topics.map(t=>({...t,ids:nodes.filter(id=>member.get(id)===t.id)})).filter(t=>t.ids.length);
  const loose = nodes.filter(id=>!member.has(id));
  if(loose.length) groups.push({id:"other",label:"Прочие материалы",ids:loose});
  const narrowOverviewTitles=subject.id==="matan"?{
    metric:"Метрика",
    compact:"Компактность",
    limits:"Пределы",
    continuous:"Непрер. и связность",
    sequence:"Последов. и числа",
    sets:"Множества",
    linear:"Линейные пространства",
    derivative:"Разложения и Тейлор"
  }:{};
  const positions=new Map(), bounds=new Map(), groupHtml=[];
  const nw=238, dx=nw+28, gap=36, outer=30, inner=22, head=56;
  const cols=groups.length>5?3:groups.length>2?2:1;
  const widths=Array(cols).fill(0), serial=[];
  const nodeSize = id => {
    const canvas=document.createElement("canvas"), ctx=canvas.getContext("2d");
    ctx.font="600 15px system-ui";
    let lines=1,line="";
    for(const word of label(id).split(/\s+/)){
      const next=line?line+" "+word:word;
      if(line&&ctx.measureText(next).width>nw-43){lines++;line=word;}else line=next;
    }
    return Math.max(66,lines*20+31+(exam(id)?16:0)+(atlas.index.get(id).readiness==="placeholder"?14:0));
  };
  for (const [i,g] of groups.entries()){
    const members=new Set(g.ids), local=edges.filter(([a,b])=>members.has(a)&&members.has(b));
    const level=new Map(g.ids.map(id=>[id,0]));
    for(let pass=0;pass<g.ids.length;pass++){
      let changed=false;
      for(const [a,b] of local) if(level.get(b)<=level.get(a)){level.set(b,level.get(a)+1);changed=true;}
      if(!changed)break;
    }
    const tiers=new Map();
    for(const id of g.ids){const rank=level.get(id);if(!tiers.has(rank))tiers.set(rank,[]);tiers.get(rank).push(id);}
    const rows=[...tiers].sort(([a],[b])=>a-b).flatMap(([,ids])=>Array.from({length:Math.ceil(ids.length/3)},(_,j)=>ids.slice(j*3,j*3+3)));
    const columns=Math.max(...rows.map(row=>row.length)), w=2*inner+(columns-1)*dx+nw, col=i%cols;
    widths[col]=Math.max(widths[col],w);serial.push({g,rows,w,col});
  }
  const offsets=widths.map((_,i)=>outer+widths.slice(0,i).reduce((a,b)=>a+b+outer,0));
  const ys=Array(cols).fill(outer);
  for(const {g,rows,w,col} of serial){
    const x=offsets[col]+(widths[col]-w)/2, y=ys[col];
    let ny=y+head;
    for(const row of rows){
      const size=row.map(nodeSize), rowH=Math.max(...size);
      row.forEach((id,j)=>positions.set(id,[x+(w-nw-(row.length-1)*dx)/2+j*dx,ny,size[j]]));
      ny+=rowH+gap;
    }
    const h=ny-y-gap+inner;
    ys[col]=y+h+outer;bounds.set(g.id,{x,y,w,h});
    const gold=g.ids.filter(exam).length;
    const shortTitle=narrowOverviewTitles[g.id];
    const overviewTitle=shortTitle
      ? `<span class="graph-summary-full">${esc(g.label)}</span><span class="graph-summary-short" aria-hidden="true">${esc(shortTitle)}</span>`
      : `<span>${esc(g.label)}</span>`;
    groupHtml.push(`<div class="graph-cluster" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px"><b>${esc(g.label)}</b><small>${g.ids.length}</small></div>
    <button type="button" class="graph-summary" data-cluster="${esc(g.id)}" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px" aria-label="Приблизить: ${esc(g.label)}">${overviewTitle}<small>${g.ids.length}${gold?` · <em>◆ ${gold}</em>`:""}</small></button>`);
  }
  const width=widths.reduce((sum,w)=>sum+w+outer,outer), height=Math.max(...ys);
  function path([a,b], isRelated) {
    const [x,y,ah]=positions.get(a),[u,v,bh]=positions.get(b);
    const same=member.get(a)===member.get(b), downward=v>=y+ah;
    let d;
    if(same&&downward) {
      const m=(y+ah+v)/2;
      d=`M${x+nw/2},${y+ah} C${x+nw/2},${m} ${u+nw/2},${m} ${u+nw/2},${v-3}`;
    } else {
      const right=u>=x, sx=right?x+nw:x, ex=right?u-3:u+nw+3, m=(sx+ex)/2;
      d=`M${sx},${y+ah/2} C${m},${y+ah/2} ${m},${v+bh/2} ${ex},${v+bh/2}`;
    }
    return `<path data-a="${esc(a)}" data-b="${esc(b)}" class="${isRelated?"optional":""}" d="${d}" ${isRelated?"":'marker-end="url(#dependency-arrow)"'} />`;
  }
  stage.innerHTML = `<div class="graph-plane" style="width:${width}px;height:${height}px">${groupHtml.join("")}
    <svg aria-hidden="true" width="${width}" height="${height}"><defs><marker id="dependency-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>${related.map(e=>path(e,true)).join("")}${edges.map(e=>path(e,false)).join("")}</svg>
    ${nodes.map(id=>{const [x,y,h]=positions.get(id), state=exam(id);
      const badge=state==="current"?"Экзамен":state==="reference"?"Архив билетов":"";
      const node=atlas.index.get(id);
      const pending=node.readiness==="placeholder";
      const overviewLabel=state && node.tablePosition
        ? (node.kind==="t"?"Т":"О")+node.tablePosition : "";
      const overviewTitle=label(id).replace(/^(?:Теорема|Определение)\s*[:.]?\s+/i,"") || label(id);
      return `<a href="#ticket/${encodeURIComponent(id)}" data-node="${esc(id)}" ${state?`data-exam="${esc(state)}"`:""} style="left:${x}px;top:${y}px;width:${nw}px;height:${h}px" title="${esc(label(id))}">${subject.id==="matan"?`<span class="graph-node-overview" aria-hidden="true">${overviewLabel?`<b>${esc(overviewLabel)}</b>`:""}<i>${esc(overviewTitle)}</i></span>`:""}${badge?`<small>◆ ${badge}</small>`:""}<span>${esc(label(id))}</span>${pending?'<small class="node-pending">Без ответа</small>':''}</a>`;
    }).join("")}</div>`;
  const plane=stage.firstElementChild, topicInput=$(".graph-topic");
  if(subject.id==="matan") section.querySelector(".graph-zoom-control")
    .insertAdjacentHTML("afterend",'<small class="graph-overview-hint">Нажми на тему, чтобы приблизить</small>');
  const find=$(".graph-search"), results=$(".graph-results"), relatedInput=$(".graph-related");
  const graphList=section.querySelector(".graph-list");
  const relatedList=graphList.querySelector(".graph-list-related");
  const syncRelated=()=>{
    frame.classList.toggle("show-related",relatedInput.checked);
    if(relatedList)relatedList.hidden=!relatedInput.checked;
  };
  const listLinks=[...graphList.querySelectorAll(".edge-row a[href]")];
  const firstTopicLink=new Map();
  for(const row of graphList.querySelectorAll("ol.edge-list > .edge-row")){
    const [from,to]=row.querySelectorAll("a[data-ticket]");
    const group=member.get(from?.dataset.ticket);
    if(group&&group===member.get(to?.dataset.ticket)&&!firstTopicLink.has(group))
      firstTopicLink.set(group,from);
  }
  const topicListButton=document.createElement("button");
  topicListButton.type="button";
  topicListButton.className="graph-expand";
  topicListButton.style.gridColumn="1 / -1";
  topicListButton.textContent="К связям темы в списке";
  topicListButton.hidden=true;
  graphList.id="graph-dependency-list";
  topicListButton.setAttribute("aria-controls",graphList.id);
  topicInput.closest(".graph-topic-label").after(topicListButton);
  topicListButton.onclick=()=>{
    const link=firstTopicLink.get(topicInput.value);
    if(!link)return;
    graphList.open=true;
    saveView();
    link.focus({preventScroll:true});
    link.scrollIntoView({block:"center"});
  };

  const searchAction=document.createElement("div");
  searchAction.className="graph-search-action";
  searchAction.setAttribute("aria-live","polite");
  results.after(searchAction);
  let searchChoice="";
  function setSearchChoice(id) {
    if(searchChoice===id)return;
    searchChoice=id;
    const caption=id&&exam(id)?"Открыть выбранный билет":"Открыть материал";
    searchAction.innerHTML=id?atlasLink(id,caption):"";
    searchAction.querySelector("a")?.setAttribute("aria-label",caption+": "+label(id));
  }
  searchAction.onclick=e=>{
    if(searchChoice&&e.target.closest("a"))rememberKeyboardReturn(e,{id:searchChoice});
  };
  topicInput.innerHTML='<option value="">Вся карта</option>'+groups.map(g=>`<option value="${esc(g.id)}">${esc(g.label)}</option>`).join("");
  const nodesById=new Map([...plane.querySelectorAll("[data-node]")].map(el=>[el.dataset.node,el]));
  const saved=graphViewState.get(subject.id);
  let tx=0,ty=0,scale=1,selected="",moved=false,down=false,suppress=0;
  let low=.1, restoringFocus=false;
  const saveView=()=>graphViewState.set(subject.id,{
    tx,ty,scale,selected,topic:topicInput.value,
    showRelated:relatedInput.checked,query:find.value,resultsOpen:results.hasChildNodes(),searchChoice,listOpen:graphList.open
  });
  const refresh=()=>{
    plane.style.transform=`translate(${tx}px,${ty}px) scale(${scale})`;
    const wide=scale<.49;
    frame.classList.toggle("overview",wide);
    frame.classList.toggle("overview-caption",wide && nw*scale >= 54);
    frame.classList.toggle("overview-number",wide && nw*scale >= 44);
    for(const [id,node] of nodesById) {
      node.tabIndex=wide?-1:0;
      if(subject.id==="matan") node.classList.toggle("overview-tall",wide && positions.get(id)[2]*scale >= 26);
    }
    plane.style.setProperty("--map-scale",scale);
    $(".graph-zoom").textContent=Math.round(scale*100)+"%";
    topicListButton.hidden=window.innerWidth>650||
      section.classList.contains("graph-fullscreen")||!firstTopicLink.has(topicInput.value);
    saveView();
  };
  function fit(b={x:0,y:0,w:width,h:height}) {
    const rect=frame.getBoundingClientRect();
    const s=Math.min((rect.width-28)/b.w,(rect.height-28)/b.h,1);
    low=Math.max(.035,Math.min(.15,s*.8));scale=Math.max(low,s);
    if(b.x>0){ 
      scale=Math.max(.76,scale);
      tx=Math.max(14,(rect.width-b.w*scale)/2)-b.x*scale;
      ty=Math.max(14,(rect.height-b.h*scale)/2)-b.y*scale;
    }else{
      tx=(rect.width-b.w*scale)/2-b.x*scale;ty=rect.width<560?20:(rect.height-b.h*scale)/2-b.y*scale;
    }
    refresh();
  }
  function zoom(next,x=frame.clientWidth/2,y=frame.clientHeight/2) {
    const s=Math.min(2.4,Math.max(low,next));
    const k=s/scale; tx=x-(x-tx)*k;ty=y-(y-ty)*k;scale=s;refresh();
  }
  function select(id, center=false) {
    if(id&&!nodesById.has(id))return;
    if(searchChoice&&searchChoice!==id)setSearchChoice("");
    selected=id;
    const neighbors=new Set([id,...[...edges,...related].filter(e=>e.slice(0,2).includes(id)).flatMap(e=>e.slice(0,2))]);
    for(const [node,el] of nodesById) {
      el.classList.toggle("selected",node===id);
      el.classList.toggle("dim",!!id&&!neighbors.has(node));
    }
    stage.querySelectorAll("path[data-a]").forEach(el=>el.classList.toggle("dim",!!id&&id!==el.dataset.a&&id!==el.dataset.b));
    const notes=edges.filter(e=>e.slice(0,2).includes(id)).map(([a,b,why])=>`<li><b>${esc(label(a))} → ${esc(label(b))}</b> ${esc(why)}</li>`);
    show.innerHTML=id?`<b>${esc(label(id))}</b> ${atlasLink(id,"Открыть материал")}${notes.length?"<ul>"+notes.join("")+"</ul>":""}`:"Для перемещения тяни карту. Нажми на узел, чтобы открыть его материал.";
    if(center&&id){const [x,y]=positions.get(id);scale=Math.max(.78,scale);tx=frame.clientWidth/2-(x+nw/2)*scale;ty=frame.clientHeight/2-(y+positions.get(id)[2]/2)*scale;}
    refresh();
  }
  function rememberKeyboardReturn(e,focusTarget,restorePointer=false) {
    // Keyboard use and explicit narrow topic-list navigation restore the origin.
    if(e.button===0&&!e.metaKey&&!e.ctrlKey&&!e.shiftKey&&!e.altKey){
      const restore=e.isTrusted&&(e.detail===0||restorePointer);
      if(restore||history.state?.atlasKeyboardReturn){
        try {
          history.replaceState({...history.state,atlasKeyboardReturn:restore?{subject:subject.id,...focusTarget}:null},"");
        } catch {}
      }
    }
  }
  for(const [id,el] of nodesById) {
    el.onfocus=()=>{if(!restoringFocus)select(id,el.matches(":focus-visible"));};
    el.addEventListener("click",e=>{
      if(Date.now()<suppress){e.preventDefault();e.stopPropagation();return;}
      select(id);
      rememberKeyboardReturn(e,{id});
    });
  }
  graphList.addEventListener("toggle",()=>{if(section.isConnected)saveView();});
  graphList.addEventListener("click",e=>{
    const link=e.target.closest?.(".edge-row a[href]");
    const listIndex=listLinks.indexOf(link);
    if(listIndex===-1)return;
    saveView();
    const pair=[...link.closest(".edge-row").querySelectorAll("a[data-ticket]")];
    const topicPointer=!topicListButton.hidden&&pair.length===2&&
      pair.every(a=>member.get(a.dataset.ticket)===topicInput.value);
    rememberKeyboardReturn(e,{listIndex,href:link.getAttribute("href")},topicPointer);
  });
  for(const el of stage.querySelectorAll("[data-cluster]"))el.onclick=()=>{
    topicInput.value=el.dataset.cluster;fit(bounds.get(el.dataset.cluster));frame.focus({preventScroll:true});
  };
  frame.addEventListener("click",e=>{if(Date.now()<suppress){e.preventDefault();e.stopPropagation();}},true);
  const pointers=new Map();
  const metrics=()=>{const p=[...pointers.values()];return p.length===2?[(p[0][0]+p[1][0])/2,(p[0][1]+p[1][1])/2,Math.hypot(p[0][0]-p[1][0],p[0][1]-p[1][1])]:p[0];};
  const local=e=>{const r=frame.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top]};
  frame.onpointerdown=e=>{
    if((e.pointerType==="mouse"&&e.button!==0)||pointers.size>=2)return;
    if(!pointers.size){moved=false;down=true;suppress=0;}
    pointers.set(e.pointerId,local(e));
    if(pointers.size===2)moved=true;
    const target=e.target.closest?.("[data-node],[data-cluster]")||frame;
    target.setPointerCapture(e.pointerId);
  };
  frame.onpointermove=e=>{
    if(!down||!pointers.has(e.pointerId))return;
    const before=metrics(),point=local(e),origin=pointers.get(e.pointerId);
    if(!moved&&Math.hypot(point[0]-origin[0],point[1]-origin[1])<5)return;
    moved=true;frame.classList.add("dragging");
    if(!frame.hasPointerCapture(e.pointerId))frame.setPointerCapture(e.pointerId);
    pointers.set(e.pointerId,point);const after=metrics();
    tx+=after[0]-before[0];ty+=after[1]-before[1];
    if(after[2]&&before[2])zoom(scale*after[2]/before[2],after[0],after[1]);else refresh();
  };
  const end=e=>{if(!pointers.delete(e.pointerId))return;if(moved)suppress=Date.now()+250;if(!pointers.size){down=false;frame.classList.remove("dragging");}};
  frame.onpointerup=end;frame.onpointercancel=end;frame.onlostpointercapture=e=>{if(!frame.hasPointerCapture(e.pointerId))end(e)};
  frame.addEventListener("wheel",e=>{
    // A normal wheel scroll must not trap the reader on the embedded map.
    if(!section.classList.contains("graph-fullscreen")&&!e.ctrlKey&&!e.metaKey)return;
    const delta=e.deltaMode===1?e.deltaY*16:e.deltaMode===2?e.deltaY*frame.clientHeight:e.deltaY;
    if(!delta)return;
    e.preventDefault();
    const [x,y]=local(e);zoom(scale*Math.exp(-delta*.0017),x,y);
  },{passive:false});
  frame.onkeydown=e=>{
    if(e.target!==frame)return;
    const offset={ArrowLeft:[36,0],ArrowRight:[-36,0],ArrowUp:[0,36],ArrowDown:[0,-36]}[e.key];
    if(offset){e.preventDefault();tx+=offset[0];ty+=offset[1];refresh();}
    else if(e.key==="+"||e.key==="="||e.key==="-"){e.preventDefault();zoom(scale*(e.key==="-"?.8:1.25));}
    else if(e.key==="Home"){e.preventDefault();topicInput.value="";fit();}
  };
  $("[data-zoom='in']").onclick=()=>zoom(scale*1.25);
  $("[data-zoom='out']").onclick=()=>zoom(scale*.8);
  $("[data-zoom='fit']").onclick=()=>{topicInput.value="";fit()};
  $("[data-zoom='reset']").onclick=()=>{
    topicInput.value="";find.value="";results.replaceChildren();setSearchChoice("");selected="";fit();select("");
  };
  topicInput.onchange=()=>fit(bounds.get(topicInput.value));
  relatedInput.onchange=()=>{
    syncRelated();
    saveView();
  };
  const openButton=section.querySelector(".graph-header [data-fullscreen]");
  const closeButton=section.querySelector(".graph-close");
  let viewportWidth=frame.clientWidth, viewportHeight=frame.clientHeight;
  function syncViewport() {
    const w=frame.clientWidth,h=frame.clientHeight;
    if(!frame.isConnected||!w||!h||(w===viewportWidth&&h===viewportHeight))return;
    tx+=(w-viewportWidth)/2;
    ty+=(h-viewportHeight)/2;
    viewportWidth=w;
    viewportHeight=h;
    refresh();
  }
  graphResizeObserver?.disconnect();
  graphResizeObserver=new ResizeObserver(syncViewport);
  graphResizeObserver.observe(frame);
  function setFullscreen(full) {
    section.classList.toggle("graph-fullscreen",full);
    document.body.classList.toggle("map-expanded",full);
    if(full){
      section.setAttribute("role","dialog");
      section.setAttribute("aria-modal","true");
      section.setAttribute("aria-label","Карта зависимостей");
    }else{
      for(const attr of ["role","aria-modal","aria-label"])section.removeAttribute(attr);
    }
    for(const b of [openButton,closeButton])b.setAttribute("aria-expanded",String(full));
    syncViewport();
    (full?closeButton:openButton).focus({preventScroll:true});
  }
  openButton.onclick=()=>setFullscreen(true);
  closeButton.onclick=()=>setFullscreen(false);
  section.addEventListener("keydown",e=>{
    if(!section.classList.contains("graph-fullscreen")||e.isComposing)return;
    if(e.key==="Escape"){
      e.preventDefault();e.stopPropagation();setFullscreen(false);
    }else if(e.key==="Tab"&&!e.ctrlKey&&!e.metaKey&&!e.altKey){
      const focusable=[...section.querySelectorAll("a[href],button,input,select,[tabindex]")]
        .filter(el=>el.tabIndex>=0&&!el.disabled&&el.getClientRects().length&&getComputedStyle(el).visibility==="visible");
      const first=focusable.at(0),last=focusable.at(-1);
      const next=e.shiftKey&&e.target===first?last:!e.shiftKey&&e.target===last?first:null;
      if(next){e.preventDefault();next.focus({preventScroll:true});}
    }
  });
  const norm=s=>s.toLocaleLowerCase("ru").replace(/ё/g,"е");
  find.placeholder = subject.id === "matan" ? "Название или позиция в таблице" : "Название или номер билета";
  const positionLabel = id => {
    const node = atlas.index.get(id);
    return node.tablePosition
      ? (node.kind === "t" ? "Теорема " : "Определение ") + node.tablePosition + " (по порядку) · " + label(id)
      : label(id);
  };
  const aliasKey = value => norm(value).normalize("NFC").trim().replace(/\s*[‐‑‒–—−-]\s*/g,"-").replace(/\s+/g," ");
  function renderFind() {
    const query = norm(find.value.trim());
    const exactAlias = aliasKey(query);
    const byNumber = query.match(/^(?:(билет|теорема|определение)\s+)?№?\s*(\d+)$/);
    const found = query ? nodes.filter(id => {
      if (!byNumber) return norm(label(id)).includes(query) ||
        (atlas.index.get(id).aliases || []).some(alias => aliasKey(alias) === exactAlias);
      const [, type, number] = byNumber;
      const node = atlas.index.get(id);
      if (node.tablePosition) {
        const kind = node.kind === "t" ? "теорема" : "определение";
        return node.tablePosition === Number(number) && (!type || type === "билет" || type === kind);
      }
      if (type && type !== "билет") return false;
      const shown = norm(label(id)).match(/^(?:№\s*|билет\s+(?:№\s*)?)(\d+)(?!\d)/)?.[1];
      return shown != null && Number(shown) === Number(number);
    }) : [];
    results.innerHTML = query ? (found.length
      ? found.slice(0, 8).map(id => `<button type="button" data-find="${esc(id)}">${esc(positionLabel(id))}</button>`).join("")
      : "<small>Нет совпадений.</small>") : "";
  }
  find.oninput=()=>{setSearchChoice("");renderFind();saveView();};
  function chooseFind(id, keyboard=false) {
    if(!id)return;
    results.replaceChildren();
    setSearchChoice(id);
    select(id,true);
    const action=searchAction.querySelector("a");
    if(keyboard&&action?.getClientRects().length)action.focus();
    else nodesById.get(id)?.focus({preventScroll:true});
  }
  results.onclick=e=>chooseFind(e.target.closest("[data-find]")?.dataset.find,e.isTrusted&&e.detail===0);
  find.onkeydown=e=>{
    if(e.isComposing)return;
    if(e.key==="Enter"&&results.querySelector("[data-find]")){
      e.preventDefault();
      chooseFind(results.querySelector("[data-find]").dataset.find,true);
    }
    if(e.key==="Escape"){find.value="";results.replaceChildren();setSearchChoice("");saveView();}
  };
  if(saved&&!initialTopic){
    ({tx,ty,scale}=saved);
    topicInput.value=saved.topic||"";
    relatedInput.checked=!!saved.showRelated;
    graphList.open=!!saved.listOpen;
    syncRelated();
    find.value=saved.query||"";
    if(saved.resultsOpen)renderFind();
    else if(find.value&&saved.searchChoice===saved.selected&&nodesById.has(saved.searchChoice))
      setSearchChoice(saved.searchChoice);
    select(saved.selected||"");
    const marker=history.state?.atlasKeyboardReturn;
    const returnNode=marker?.subject===subject.id&&marker.id===selected?nodesById.get(marker.id):null;
    const returnLink=graphList.open&&marker?.subject===subject.id?listLinks[marker.listIndex]:null;
    if(returnLink&&!returnLink.closest("[hidden]")&&returnLink.getAttribute("href")===marker.href){
      returnLink.focus({preventScroll:true});
      returnLink.scrollIntoView({block:"center"});
    }else if(returnNode&&returnNode.tabIndex>=0){
      restoringFocus=true;
      returnNode.focus({preventScroll:true});
      restoringFocus=false;
    }
  }
  else {topicInput.value=bounds.has(initialTopic)?initialTopic:"";fit(bounds.get(topicInput.value));}
}
