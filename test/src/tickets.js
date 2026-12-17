/* Preview: curated dependencies for existing cards. Each edge has a short
   witness from the actual statement or its proof. Related links are undirected
   and never used to infer prerequisites. Only mapped cards receive a panel. */
const ticketMaps = {
  matan: {
    section: "Экзамен",
    folder: "Экзамены и коллоквиумы/Экзамен — подготовка/",
    files: {
      d: "01 — Определения.md",
      t: "03 — Теоремы — полно.md",
      brief: "02 — Теоремы — кратко.md",
    },
    // Resolve by the exact heading, not list position. Omit a missing ticket.
    headings: {
      d2: "Метрика, метрическое пространство, подпространство",
      d3: "Шар, замкнутый шар, окрестность точки в метрическом пространстве",
      d8: "Внутренняя точка множества, открытое множество, внутренность",
      d9: "Предельная точка множества",
      d10: "Замкнутое множество, замыкание, граница",
      d12: "Определения предела отображения (4 шт)",
      d13: "$o$ малое",
      d14: "Эквивалентные функции, таблица эквивалентностей",
      d15: "Непрерывное отображение (4 определения)",
      d16: "$O$ большое",
      d17: "Компактное множество, секвенциальная компактность",
      d18: "Фундаментальная последовательность",
      d19: "Полное метрическое пространство",
      d22: "Асимптотическое разложение",
      d24: "Путь в метрическом пространстве",
      t6: "Теорема о свойствах открытых множеств",
      t8: "Теорема о замене на эквивалентную при вычислении пределов",
      t9: "Теорема о характеристике компактов в $\\mathbb R^m$",
      t13: "Теорема Больцано--Коши о промежуточном значении",
      t25: "Лемма о связности отрезка",
      t26: "Теорема о бутерброде",
      t27: "Теорема о сохранении промежутка",
      t28: "Теорема Больцано--Коши о сохранении линейной связности",
      t29: "Описание линейно связных множеств в R",
    },
    topics: [
      {
        id: "metric",
        label: "Метрика и открытые множества",
        edges: [
          ["d2", "d3", "Шар задаётся через расстояние до центра."],
          [
            "d3",
            "d8",
            "Для внутренней точки ищут целиком лежащий в множестве шар.",
          ],
          [
            "d8",
            "t6",
            "В доказательстве открытости объединения и пересечения используют определение открытого множества.",
          ],
          [
            "d3",
            "d9",
            "В определении предельной точки рассматривают проколотый шар.",
          ],
          [
            "d9",
            "d12",
            "Предел отображения рассматривается в предельной точке области определения.",
          ],
        ],
      },
      {
        id: "compact",
        label: "Компактность и полнота",
        edges: [
          [
            "d8",
            "d17",
            "В определении компактности используются открытые покрытия.",
          ],
          [
            "d17",
            "t9",
            "В формулировке сравнивают компактность с замкнутостью и ограниченностью.",
          ],
          [
            "d10",
            "t9",
            "Замкнутость входит в критерий для евклидова пространства.",
          ],
          [
            "d2",
            "d18",
            "Условие Коши записывают через расстояние между членами последовательности.",
          ],
          [
            "d18",
            "d19",
            "Полнота требует сходимости каждой фундаментальной последовательности.",
          ],
        ],
      },
      {
        id: "limits",
        label: "Пределы и асимптотика",
        edges: [
          ["d12", "d13", "В определении множитель стремится к нулю."],
          ["d12", "d14", "В определении множитель стремится к единице."],
          [
            "d14",
            "t8",
            "Доказательство начинается с раскрытия эквивалентности обеих пар функций.",
          ],
          [
            "d13",
            "d22",
            "Малое o используется в асимптотической шкале и в записи остатка.",
          ],
        ],
      },
      {
        id: "continuous",
        label: "Непрерывность и связность",
        edges: [
          ["d15", "t13", "Непрерывность на отрезке входит в условие теоремы."],
          [
            "t25",
            "t13",
            "В доказательстве от противного получают невозможное разбиение отрезка.",
          ],
          [
            "t13",
            "t26",
            "Применяют теорему о промежуточном значении к непрерывной функции, меняющей знак.",
          ],
          [
            "t13",
            "t27",
            "Промежуточное значение получают на отрезке между выбранными точками.",
          ],
          [
            "d15",
            "d24",
            "Путь определяется как непрерывное отображение отрезка.",
          ],
          [
            "d24",
            "t28",
            "В доказательстве образ пути соединяет выбранные точки.",
          ],
          ["d24", "t29", "Для двух точек промежутка явно строят путь."],
        ],
      },
    ],
    related: [
      ["d13", "d16"],
      ["d13", "d14"],
      ["d8", "d9"],
      ["d17", "d19"],
      ["t26", "t27"],
      ["t28", "t29"],
    ],
  },
};
function withSupport(atlas, course) {
  const support=typeof graphSupportNodes==="undefined"?[]:(graphSupportNodes[course.id]||[]);
  for(const node of support){
    const doc=map.get(node.path), topic=atlas.topics.find(t=>t.id===node.topic);
    if(!doc||!doc.content.includes(node.heading)||!atlas.index.has(node.to)||!topic)continue;
    atlas.index.set(node.id,{doc,title:node.title,heading:node.heading});
    atlas.lookup.set(doc.path+"#"+node.heading,node.id);
    const edge=[node.id,node.to,node.witness];topic.edges.push(edge);atlas.edges.push(edge);
  }
  return atlas;
}
function graphDataUnavailable() {
  return typeof extraTicketMaps === "undefined";
}
function atlasFor(course) {
  const extra = course?.id==="matan" && typeof fullMathGraph!=="undefined"
    ? fullMathGraph : graphDataUnavailable() ? undefined : extraTicketMaps[course?.id];
  if (extra) {
    const index = new Map(), lookup = new Map();
    for (const [id, node] of Object.entries(extra.nodes)) {
      const doc = map.get(node.path);
      if (!doc || (node.heading && !doc.content.includes(node.heading))) continue;
      const brief = node.briefPath && map.get(node.briefPath);
      index.set(id, {...node,doc,brief:brief?.content.includes(node.briefHeading)?brief:null});
      lookup.set(doc.path + "#" + (node.heading || ""), id);
    }
    const valid = ([a,b]) => index.has(a) && index.has(b);
    const topics = extra.topics.map(t => ({...t, edges:t.edges.filter(valid), nodes:(t.nodes || []).filter(id=>index.has(id))}));
    return withSupport({...extra, index, lookup, topics, edges:topics.flatMap(t=>t.edges), related:(extra.related || []).filter(valid)}, course);
  }
  const plan = ticketMaps[course?.id];
  if (!plan) return null;
  const titles = Object.entries(plan.headings);
  const index = new Map(),
    lookup = new Map();
  for (const [family, file] of Object.entries(plan.files)) {
    const doc = map.get(plan.folder + file);
    if (!doc) continue;
    const matches = Array.from(
      doc.content.matchAll(/^> \[!(?:definition|theorem)\]- (.+)$/gm),
    );
    for (const [seq, m] of matches.entries()) {
      const title = m[1].trim();
      const id = titles.find(([, heading]) => heading === title)?.[0];
      if (!id) continue;
      const body = doc.content.slice(
        m.index,
        matches[seq + 1]?.index ?? doc.content.length,
      );
      if (body.includes("⏳")) continue;
      lookup.set(doc.path + "#" + title, id);
      if (id[0] === family) index.set(id, { doc, title });
    }
  }
  const valid = ([a, b]) => index.has(a) && index.has(b);
  const topics = plan.topics
    .map((t) => ({ ...t, edges: t.edges.filter(valid) }))
    .filter((t) => t.edges.length);
  const edges = topics.flatMap((t) => t.edges);
  const related = plan.related.filter(valid);
  return withSupport({ ...plan, index, lookup, topics, edges, related }, course);
}
function atlasLink(id, label) {
  const title = atlas.index.get(id)?.title;
  return title
    ? `<a href="#ticket/${encodeURIComponent(id)}" class="ticket-link" data-ticket="${id}">${esc(label || title)}</a>`
    : "";
}
function atlasShortcut() {
  return atlas || graphDataUnavailable()
    ? `<a class="map-entry" href="#map">${icon("stack", 20)}<span><b>Карта зависимостей</b><small>Темы, предпосылки и связанные материалы</small></span></a>`
    : "";
}
function showGraphUnavailable(isTicket = false) {
  const title = isTicket ? "Не удалось открыть билет по этой ссылке" : "Карта зависимостей недоступна";
  document.title = title + " · " + subject.title;
  content.innerHTML = back(sec(subject, "Справочник"), "К справочнику") +
    `<div class="empty"><h1>${title}</h1><p>Карта не загрузилась. Справочник и остальные материалы доступны.</p><button class="newest" type="button" onclick="location.reload()">Попробовать снова</button></div>`;
}
let graphUILoad, graphUIAttempt = 0;
function loadGraphUI() {
  if (!graphUILoad) {
    const attempt = graphUIAttempt++;
    const pending = new Promise((resolve, reject) => {
      const script = document.createElement("script");
      const url = new URL("src/graph-ui.js?v=night-theme-list-1216", base);
      if (attempt) url.searchParams.set("retry", String(attempt));
      script.src = url.href;
      let done = false;
      const finish = (ok, timedOut = false) => {
        if (done) return;
        done = true;
        clearTimeout(timer);
        script.onload = script.onerror = null;
        if (ok) resolve();
        else {
          script.remove();
          reject({ timedOut });
        }
      };
      const timer = setTimeout(() => finish(false, true), 12000);
      script.onload = () => finish(typeof graphCanvas === "function");
      script.onerror = () => finish(false);
      document.head.append(script);
    });
    graphUILoad = pending;
    pending.catch(({ timedOut }) => {
      if (!timedOut && graphUILoad === pending) graphUILoad = undefined;
    });
  }
  return graphUILoad;
}
function showAtlas(topicId, keyboardRetry = false) {
  if (graphDataUnavailable()) return showGraphUnavailable();
  if (!atlas) return course();
  if (typeof graphCanvas !== "function") {
    document.title = "Карта зависимостей · " + subject.title;
    const hash = location.hash;
    content.innerHTML = back(sec(subject, "Справочник"), "К справочнику") +
      '<div class="empty graph-loading" role="status">Загружаем карту зависимостей…</div>';
    const pending = content.querySelector(".graph-loading");
    const stillHere = () => pending.isConnected && location.hash === hash;
    loadGraphUI().then(() => {
      if (stillHere()) showAtlas(topicId, keyboardRetry);
    }, ({ timedOut }) => {
      if (!stillHere()) return;
      showGraphUnavailable();
      const retry = content.querySelector("button.newest");
      if (timedOut) retry.textContent = "Перезагрузить страницу";
      else retry.onclick = (event) => showAtlas(topicId, event.detail === 0);
      if (keyboardRetry) retry.focus();
    });
    return;
  }
  document.title = "Карта зависимостей · " + subject.title;
  content.innerHTML = `<section class="atlas atlas-world">
 ${back(sec(subject, "Справочник"), "К справочнику")}
 <div class="eyebrow">${esc(subject.title)} <span>/</span> Справочник</div>
 <div class="graph-header"><div><h1>Карта зависимостей</h1><p class="atlas-note">Все темы на одной карте · ${atlas.index.size} материалов</p></div><button type="button" class="graph-expand" data-fullscreen aria-expanded="false">На весь экран</button></div>
 <div class="graph-controls">
 <label class="graph-find">Найти узел<input class="graph-search" type="search" placeholder="Название материала" autocomplete="off"></label>
 <div class="graph-results" aria-live="polite"></div>
 <label class="graph-topic-label">Перейти к теме<select class="graph-topic"></select></label>
 <div class="graph-zoom-control" aria-label="Масштаб">
 <button data-zoom="out" aria-label="Уменьшить">−</button><output class="graph-zoom"></output><button data-zoom="in" aria-label="Увеличить">+</button>
 <button data-zoom="fit">Вся карта</button><button data-zoom="reset">Сбросить</button>
 </div>
 <label class="graph-legend"><input class="graph-related" type="checkbox"> Показать связи по теме</label>
 <button type="button" class="graph-expand graph-close" data-fullscreen aria-expanded="false">Закрыть полный экран</button>
 </div>
 <div class="graph-frame" tabindex="0" aria-label="Граф зависимостей. Стрелки клавиатуры перемещают карту, плюс и минус меняют масштаб."><div class="graph-stage"></div></div>
 <p class="graph-key">А → Б: А нужно для понимания Б. Пунктир: по теме. <span class="graph-gold">◆</span> Экзамен: материал в карте экзамена; «Архив билетов»: в списке-ориентире.</p>
 <div class="graph-detail" aria-live="polite"></div>
 <details class="graph-list"><summary>Связи списком</summary>
 <h2>Предпосылки</h2>
 <ol class="edge-list">${atlas.edges.map(([a,b,why])=>`<li class="edge-row"><div>${atlasLink(a)}<span class="edge-direction" role="img" aria-label="нужно для">${icon("arrow",21)}</span>${atlasLink(b)}</div><p>${esc(why)}</p></li>`).join("")}</ol>
 ${atlas.related.length?`<section class="graph-list-related" hidden>
 <h2>По теме</h2>
 <ul class="edge-list">${atlas.related.map(([a,b,why])=>`<li class="edge-row"><div>${atlasLink(a)}<span class="edge-direction" aria-hidden="true">·</span>${atlasLink(b)}</div>${why?`<p>${esc(why)}</p>`:""}</li>`).join("")}</ul>
 </section>`:""}
 </details></section>`;
  graphCanvas(topicId);
  if (keyboardRetry) content.querySelector(".graph-header button[data-fullscreen]").focus();
  typesetMath($(".graph-list"));
}
function relationPanel(id, doc, cardBody) {
  const node=atlas.index.get(id);
  const brief = node.brief?.path || (atlas.files?.brief ? atlas.folder + atlas.files.brief : "");
  const isBrief = Boolean(brief && brief === doc.path);
  const hasAlternate = Boolean(node.brief || atlas.lookup.has(brief + "#" + node.title));
  const canonical = "#ticket/" + encodeURIComponent(id);
  const alternate = hasAlternate
    ? `<a class="see-map" href="${canonical}${isBrief ? "" : "/brief"}">${isBrief ? "К полной версии" : "К краткой версии"}</a>`
    : "";
  const direct = canonical + (isBrief ? "/brief" : "");
  const note = cardBody?.firstElementChild?.textContent.trim() || "";
  const state = /^⏳\s*(?:Полная карточка|Краткая версия) пока не готова\./.test(note)
    ? "Нет готового ответа"
    : /^⚠/.test(note) && note.includes("пока отсутствуют") ? "Есть только часть ответа" : "";
  const version = hasAlternate ? (isBrief ? "Краткая версия" : "Полная версия") : "";
  const context = version || state
    ? `<p class="ticket-version-info">${version}${version && state ? " · " : ""}${state ? `<strong>${state}</strong>` : ""}</p>`
    : "";
  const groups = [
    ["Предпосылки", atlas.edges.filter((e) => e[1] === id).map((e) => e[0])],
    [
      "Связанные билеты",
      atlas.related
        .filter((e) => e.includes(id))
        .map((e) => (e[0] === id ? e[1] : e[0])),
    ],
    ["Используется в", atlas.edges.filter((e) => e[0] === id).map((e) => e[1])],
  ];
  return `<nav class="relation-panel" aria-label="Связи билета">${context}${groups
    .filter(([, links]) => links.length)
    .map(
      ([label, links]) =>
        `<div><b>${label}${label === "Связанные билеты" ? "<small>По теме, не обязательны</small>" : ""}</b><span>${links.map(id=>atlasLink(id)).join("")}</span></div>`,
    )
    .join(
      "",
    )}<a href="#map" class="see-map">Карта зависимостей</a>${alternate}<button type="button" class="ticket-copy-link" data-ticket-route="${esc(direct)}">Скопировать ссылку</button><span class="ticket-copy-status" role="status"></span></nav>`;
}
document.addEventListener("click", async (event) => {
  const button = event.target.closest?.(".ticket-copy-link");
  if (!button) return;
  const panel = button.closest(".relation-panel");
  const status = panel.querySelector(".ticket-copy-status");
  let fallback = panel.querySelector(".ticket-copy-fallback");
  const url = new URL(location.pathname, location.origin);
  url.hash = button.dataset.ticketRoute;
  try {
    await navigator.clipboard.writeText(url.href);
    if (!button.isConnected) return;
    if (fallback) fallback.remove();
    status.textContent = "Ссылка скопирована";
  } catch {
    if (!button.isConnected) return;
    status.textContent = "Не удалось скопировать автоматически. Скопируй выделенную ссылку.";
    if (!fallback) {
      fallback = document.createElement("input");
      fallback.className = "ticket-copy-fallback";
      fallback.type = "url";
      fallback.readOnly = true;
      fallback.setAttribute("aria-label", "Прямая ссылка на этот билет");
      status.after(fallback);
    }
    fallback.value = url.href;
    fallback.focus();
    fallback.select();
  }
});
function attachRelations(doc, targetId) {
  if (!atlas) return null;
  if (!atlas.folder || !doc.path.startsWith(atlas.folder)) {
    const all = [...atlas.index.entries()].filter(([,n])=>n.doc.path===doc.path || n.brief?.path===doc.path);
    if (!all.length) return null;
    const headings = [...document.querySelectorAll(".prose h2,.prose h3,.prose h4,.prose summary")];
    const textOf = h => h.textContent.trim().replace(/\s+/g," ");
    let target = null;
    for (const [id,n] of all) {
      const expected = (n.brief?.path===doc.path?n.briefHeading:n.heading)?.trim().replace(/\s+/g," ");
      const el = expected && (headings.find(h=>textOf(h)===expected) || headings.find(h=>textOf(h).includes(expected)));
      if (el) {
        if (el.tagName === "SUMMARY" && el.parentElement?.matches("details.callout"))
          el.parentElement.dataset.node = id;
        el.insertAdjacentHTML("afterend",relationPanel(id,doc,el.parentElement?.querySelector(":scope > .callout-body")));
        if (id===targetId) {
          const block=el.closest("details");
          if(block) block.open=true;
          target=block||el;
        }
      } else if (!n.heading || id===targetId) {
        $(".article-head").insertAdjacentHTML("afterend",relationPanel(id,doc));
        if(id===targetId) target=$(".article-head");
      }
    }
    return target;
  }
  if (!doc.path.startsWith(atlas.folder)) return null;
  let target = null;
  if (doc.path.startsWith(atlas.folder + "00 "))
    $(".article-head").insertAdjacentHTML("afterend", atlasShortcut());
  for (const node of $$(".prose > details.callout")) {
    const summary = node.querySelector(":scope > summary");
    if (!summary) continue;
    const id = atlas.lookup.get(doc.path + "#" + summary.textContent.trim());
    if (!id || !atlas.index.has(id)) continue;
    node.dataset.node = id;
    summary.insertAdjacentHTML("afterend", relationPanel(id, doc, node.querySelector(":scope > .callout-body")));
    if (id === targetId) {
      node.open = true;
      target = node;
    }
  }
  return target;
}
