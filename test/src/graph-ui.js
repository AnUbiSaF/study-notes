/* Dependency canvas: deterministic longest-path tiers, SVG edges and native links. */
function graphCanvas(topic) {
  const section = $(".atlas");
  const frame = section.querySelector(".graph-frame");
  const stage = frame.querySelector(".graph-stage");
  const ids = [...new Set([...(topic.nodes || []), ...topic.edges.flatMap(e => e.slice(0, 2))])];
  const edges = topic.edges;
  const related = atlas.related.filter(([a,b]) => ids.includes(a) && ids.includes(b));
  const levels = new Map(ids.map(id => [id, 0]));
  for (let pass = 0; pass < ids.length; pass++) {
    let changed = false;
    for (const [a,b] of edges) {
      if (levels.get(b) >= levels.get(a) + 1) continue;
      levels.set(b, levels.get(a) + 1); changed = true;
    }
    if (!changed) break;
  }
  const tiers = new Map();
  for (const id of ids) { const i=levels.get(id); if(!tiers.has(i)) tiers.set(i,[]); tiers.get(i).push(id); }
  let scale = 1, focused = "", optional = false, laidWidth = -1;
  const nodeLabel = id => atlas.index.get(id).title
    .replace(/\$[^$]+\$/g, t => t.slice(1,-1).replace(/\\mathbb\s*R/g,"ℝ").replace(/\\/g,""))
    .replace(/--/g,"–");
  const show = section.querySelector(".graph-detail");
  function focus(id, scroll = false) {
    focused = id;
    const neighbors = new Set([id,...[...edges, ...related].filter(e => e.slice(0,2).includes(id)).flatMap(e => e.slice(0,2))]);
    stage.querySelectorAll("[data-node]").forEach(el => {
      el.classList.toggle("selected", el.dataset.node === id);
      el.classList.toggle("dim", !!id && !neighbors.has(el.dataset.node));
    });
    stage.querySelectorAll("path[data-a]").forEach(el => el.classList.toggle("dim", !!id && id !== el.dataset.a && id !== el.dataset.b));
    const el = Array.from(stage.querySelectorAll("[data-node]")).find(el => el.dataset.node === id);
    if (scroll && el) { frame.scrollTo({left:el.offsetLeft * scale - frame.clientWidth / 3, top:el.offsetTop * scale - frame.clientHeight / 3}); el.focus({preventScroll:true}); }
    const notes = edges.filter(e => e.slice(0,2).includes(id)).map(([a,b,why]) => `<li><b>${esc(nodeLabel(a))} → ${esc(nodeLabel(b))}</b> ${esc(why)}</li>`);
    show.innerHTML = id ? `<b>${esc(nodeLabel(id))}</b> ${atlasLink(id, "Открыть материал")}${notes.length ? "<ul>"+notes.join("")+"</ul>" : ""}` : "Выбери узел в поиске или наведи на него, чтобы проследить связи.";
  }
  function draw() {
    const mobile = frame.clientWidth < 650, cw = mobile ? Math.min(174, Math.max(136, (frame.clientWidth-48)/2)) : 220, ch = 82, gap = mobile ? 24 : 38, pad = 12, columns = [...tiers].sort(([a],[b]) => a-b).map(([,row])=>row);
    const max = Math.max(1,...columns.map(x=>x.length));
    const unitX=cw+gap, unitY=ch+gap;
    const width=pad*2+(mobile ? max : columns.length)*unitX-gap;
    const height=pad*2+(mobile ? columns.length : max)*unitY-gap;
    const pos = new Map();
    columns.forEach((column, i) => column.forEach((id,j) => pos.set(id,mobile ?
      [pad+(max-column.length)*unitX/2+j*unitX,pad+i*unitY] :
      [pad+i*unitX,pad+(max-column.length)*unitY/2+j*unitY])));
    function path([a,b], isRelated) {
      const [x,y]=pos.get(a),[u,v]=pos.get(b);
      const q=mobile? `M${x+cw/2},${y+ch} C${x+cw/2},${(y+ch+v)/2} ${u+cw/2},${(y+ch+v)/2} ${u+cw/2},${v-3}`:
        `M${x+cw},${y+ch/2} C${(x+cw+u)/2},${y+ch/2} ${(x+cw+u)/2},${v+ch/2} ${u-3},${v+ch/2}`;
      const line=isRelated?`M${x+cw/2},${y+ch/2} L${u+cw/2},${v+ch/2}`:q;
      return `<path data-a="${esc(a)}" data-b="${esc(b)}" class="${isRelated?"optional":""}" d="${line}" ${isRelated?"":'marker-end="url(#dependency-arrow)"'} />`;
    }
    stage.style.cssText=`width:${width*scale}px;height:${height*scale}px;`;
    const links=ids.map(id=>{const [x,y]=pos.get(id);return `<a href="#ticket/${encodeURIComponent(id)}" data-node="${esc(id)}" style="left:${x}px;top:${y}px;width:${cw}px;height:${ch}px" title="${esc(nodeLabel(id))}"><span>${esc(nodeLabel(id))}</span></a>`;}).join("");
    stage.innerHTML=`<div class="graph-plane" style="transform:scale(${scale});width:${width}px;height:${height}px"><svg aria-hidden="true" width="${width}" height="${height}"><defs><marker id="dependency-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>${(optional?related:[]).map(e=>path(e,true)).join("")}${edges.map(e=>path(e,false)).join("")}</svg>${links}</div>`;
    stage.querySelectorAll("[data-node]").forEach(el => {el.onfocus=()=>focus(el.dataset.node); el.onpointerenter=e=>{if(e.pointerType==="mouse")focus(el.dataset.node)};});
    section.querySelector(".graph-zoom").textContent=Math.round(scale*100)+"%";
    focus(focused);
    return width;
  }
  section.querySelector("[data-zoom='in']").onclick=()=>{scale=Math.min(1.5,scale+.15);draw()};
  section.querySelector("[data-zoom='out']").onclick=()=>{scale=Math.max(.35,scale-.15);draw()};
  section.querySelector("[data-zoom='fit']").onclick=()=>{scale=1;const w=draw();scale=Math.max(.4,Math.min(1,(frame.clientWidth-4)/w));draw();frame.scrollTo(0,0)};
  section.querySelector("[data-zoom='reset']").onclick=()=>{scale=1;focused="";draw();frame.scrollTo(0,0)};
  section.querySelector(".graph-related").onchange=e=>{optional=e.target.checked;draw()};
  const find = section.querySelector(".graph-search");
  const results = section.querySelector(".graph-results");
  const norm=s=>s.toLocaleLowerCase("ru").replace(/ё/g,"е");
  find.oninput=()=>{const q=norm(find.value.trim());const found=q?ids.filter(id=>norm(nodeLabel(id)).includes(q)):[]; results.innerHTML=q?(found.length?found.slice(0,8).map(id=>`<button type="button" data-find="${esc(id)}">${esc(nodeLabel(id))}</button>`).join(""):"<small>Нет совпадений в этой теме.</small>"):"";};
  results.onclick=e=>{const id=e.target.closest("[data-find]")?.dataset.find;if(id) {results.replaceChildren();focus(id,true)}};
  find.onkeydown=e=>{if(e.key==="Enter") results.querySelector("button")?.click(); if(e.key==="Escape") {find.value="";results.replaceChildren();}};
  const observer = new ResizeObserver(()=>{if(!frame.isConnected){observer.disconnect();return} if(frame.clientWidth!==laidWidth){laidWidth=frame.clientWidth;draw()}});
  observer.observe(frame);
  draw();
}
