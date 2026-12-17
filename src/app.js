/* ТП26 — public archive interface. The renderer and ticket helpers live in notes.js. */
"use strict";
const $ = (s) => document.querySelector(s),
  $$ = (s) => Array.from(document.querySelectorAll(s));
const base = new URL("../", document.currentScript.src).href;
const content = $("#content"),
  topbar = $(".topbar"),
  nextMaterialButton = $("#next-material");
const subjectId = document.body.dataset.subject;
let manifest = [],
  atlas = null,
  subject,
  payload,
  docs = [],
  visible = [],
  map = new Map(),
  currentDoc = null,
  saveScrollTimer = 0;
const icons = {
  home: "M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z",
  bookmark: "M6 4q0-1 1-1h10q1 0 1 1v17l-6-4-6 4z",
  search: "M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0ZM16 16l5 5",
  sun: "M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 2v2m0 16v2M2 12h2m16 0h2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42",
  moon: "M20 15a9 9 0 0 1-11-11 9 9 0 1 0 11 11Z",
  arrow: "M4 12h16m-7-7 7 7-7 7",
  diag: "M5 19 19 5M6 5h13v13",
  chev: "M9 5l7 7-7 7",
  down: "M5 9l7 7 7-7",
  close: "M5 5l14 14M5 19 19 5",
  back: "M20 12H4m7-7-7 7 7 7",
  book: "M12 6C8 3 6 3 2 4v15c4-1 6-1 10 2 4-3 6-3 10-2V4c-4-1-6-1-10 2Zm0 0v15",
  history: "M3 12a9 9 0 1 1 2.64 6.36M3 5v7h7m2-5v5l3 2",
  file: "M14 2H5v20h14V7l-5-5Zm0 0v6h5M8 12h8m-8 4h6",
  stack: "M2 7l10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5",
  star: "m12 2 3.2 6.5 7.1 1-5.15 5 .9 7-6.05-3.3-6.05 3.3.9-7-5.15-5 7.1-1Z",
  list: "M4 6h1m4 0h11M4 12h1m4 0h11M4 18h1m4 0h11",
  focus: "M3 9V3h6m6 0h6v6M3 15v6h6m6 0h6v-6",
  exit: "M9 3v6H3m12-6v6h6M3 15h6v6m6 0v-6h6",
  check: "m4 12 5 5L20 6",
  link: "M9 15l6-6m-2-2 2-2a4 4 0 1 1 6 6l-4 4q-3 3-6 0M13 9q-3-3-6 0l-4 4a4 4 0 1 0 6 6l2-2",
  pencil: "m4 16 12-12 4 4L8 20l-5 1zM14 6l4 4",
  cap: "M1 9l11-6 11 6-11 6zM5 12v5q7 6 14 0v-5M22 10v7",
  clock: "M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0M12 7v5l4 2",
};
function icon(name, size = 18) {
  return `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.75"><path d="${icons[name]}"/></svg>`;
}
const fields = {
  matan: [
    "#b9a2ff",
    "Матанализ",
    '<path d="M25 5c-7-3-8 6-9 12s-2 14-9 10"/><path d="M9 10h13M10 22h13" opacity=".55"/>',
  ],
  algebra: [
    "#a4e88a",
    "Алгебра",
    '<path d="M10 5H5v22h5M22 5h5v22h-5"/><path d="M11 12h2m6 0h2m-10 8h2m6 0h2" stroke-width="3"/>',
  ],
  topology: [
    "#ffae84",
    "Геометрия",
    '<path d="m16 3 12 7v13l-12 6-12-6V10zM4 10l12 7 12-7M16 17v12M16 3v14" />',
  ],
  discrete: [
    "#80cbff",
    "Дискретная математика",
    '<path d="m9 9 14 2-5 12L9 9l-3 14h12"/><g fill="var(--badge)"><circle cx="9" cy="9" r="3.3"/><circle cx="23" cy="11" r="3.3"/><circle cx="18" cy="23" r="3.3"/><circle cx="6" cy="23" r="3.3"/></g>',
  ],
  informatics: [
    "#f4da78",
    "Информатика",
    '<rect x="4" y="6" width="24" height="19" rx="3"/><path d="m9 12 4 4-4 4m8 0h5"/>',
  ],
  "tp-intro": [
    "#b3c0d0",
    "Введение в ТП",
    '<path d="m4 10 12-6 12 6-12 6zM4 16l12 6 12-6M4 22l12 6 12-6"/>',
  ],
};
function glyph(id) {
  return `<span class="glyph" style="--ink:${fields[id][0]}"><svg viewBox="0 0 32 32" width="30" height="30" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${fields[id][2]}</svg></span>`;
}
const plural = (n, a, b, c) =>
  n % 100 >= 11 && n % 100 <= 14
    ? c
    : n % 10 === 1
      ? a
      : n % 10 >= 2 && n % 10 <= 4
        ? b
        : c;
const count = (n) => n + " " + plural(n, "материал", "материала", "материалов");
const entry = (s, d) => studyDocUrl({ subjectId: s.id, path: d.path });
const all = (s) =>
  s.documentsIndex.filter((d) => !d.hidden && !isExcludedStudyPath(d.path));
const cats = (s) =>
  s.categories.filter((c) => all(s).some((d) => d.category === c));
const sec = (s, c) => studySectionUrl({ subjectId: s.id, category: c });
const byId = (id) => manifest.find((s) => s.id === id);
const clean = (s) =>
  s.replace(
    /^(Лекция|Практика|Билет|Задача)?\s*(?:№\s*)?\d+(?:[–-]\d+)?[. ]*\s*[–—-]\s*/i,
    "",
  );
const number = (s) =>
  s.match(
    /^(?:Лекция|Практика|Билет|Задача)?\s*(?:№\s*)?(\d+(?:[–-]\d+)?)/i,
  )?.[1];
const normalize = (s) =>
  s.toLocaleLowerCase("ru").replace(/ё/g, "е").normalize("NFC");
const byTitle = (a, b) =>
  a.title.localeCompare(b.title, "ru", { numeric: true });
const isFav = () => location.hash === "#favorites";
function menu() {
  $("#primary").innerHTML =
    `<a href="${base}" ${!subject && !location.hash ? 'aria-current="page"' : ""}>${icon("home", 16)}<span>Обзор</span></a>
 <a href="${base}#favorites" ${isFav() ? 'aria-current="page"' : ""}>${icon("bookmark", 16)}<span>Избранное</span>${studyFavorites().length ? `<small>${studyFavorites().length}</small>` : ""}</a>`;
}
function drawTheme() {
  const light = document.documentElement.dataset.theme === "light";
  $("#theme").innerHTML = icon(light ? "moon" : "sun", 20);
  $("#theme").title = light ? "Тёмная тема" : "Светлая тема";
  $("meta[name=theme-color]").content = light ? "#f8f8f6" : "#101216";
}
$("#theme").onclick = () => {
  const t =
    document.documentElement.dataset.theme === "light" ? "dark" : "light";
  document.documentElement.dataset.theme = t;
  try {
    localStorage.setItem("tp26-theme", t);
  } catch {}
  drawTheme();
};
drawTheme();
$("#top").onclick = () => window.scrollTo({ top: 0, behavior: "smooth" });
$("#open-search").innerHTML =
  icon("search") +
  "<span>Поиск по архиву</span><kbd>" +
  (/Mac|iPhone|iPad/.test(navigator.platform) ? "⌘ K" : "Ctrl K") +
  "</kbd>";
$("#magnify").innerHTML = icon("search", 22);
$("[data-close]").innerHTML = icon("close");
const finder = $("#finder"),
  input = $("#search"),
  results = $("#results");
let highlight = 0,
  localOnly = !!subjectId;
function search() {
  let words = normalize(input.value.trim())
    .replace(/№\s*/g, "")
    .split(/\s+/)
    .filter(Boolean);
  const scope = $(".search-scope");
  scope.innerHTML = subject
    ? `<button aria-pressed="${localOnly}" data-local>${esc(fields[subject.id][1])}</button><button aria-pressed="${!localOnly}" data-all>Все предметы</button>`
    : "<span>Все предметы</span>";
  scope.onclick = (e) => {
    if (e.target.matches("button")) {
      localOnly = e.target.hasAttribute("data-local");
      search();
      input.focus();
    }
  };
  let rows = [];
  if (subject && atlas && words.length) {
    for (const [id, node] of atlas.index) {
      const title = normalize(node.title.replace(/\$/g, ""));
      if (!words.every((w) => title.includes(w) || w === "билет")) continue;
      rows.push({
        s: subject,
        d: {
          ...node.doc,
          title: node.title.replace(/\$/g, "").replace(/\\mathbb R\^m/, "ℝᵐ"),
        },
        href: "#ticket/" + id,
        score: 12,
      });
    }
  }
  for (const s of manifest) {
    if (localOnly && s !== subject) continue;
    for (const d of all(s)) {
      const title = normalize(d.title),
        keys = normalize(
          [s.title, fields[s.id][1], d.path, d.category].join(" "),
        );
      const body =
        subject === s && words.length
          ? normalize(map.get(d.path)?.content || "")
          : "";
      if (
        words.length &&
        !words.every((w) => keys.includes(w) || body.includes(w))
      )
        continue;
      rows.push({
        s,
        d,
        score:
          (words.some(
            (w) => /^\d+$/.test(w) && Number(w) === Number(number(d.title)),
          )
            ? 20
            : 0) +
          words.reduce(
            (v, w) =>
              v +
              (title.startsWith(w)
                ? 8
                : title.includes(w)
                  ? 5
                  : keys.includes(w)
                    ? 2
                    : 0),
            0,
          ),
      });
    }
  }
  if (!words.length)
    rows = rows
      .filter((x) => /^(Лекция|Практика) /.test(x.d.title))
      .sort(
        (a, b) =>
          (parseInt(number(b.d.title)) || 0) -
          (parseInt(number(a.d.title)) || 0),
      )
      .slice(0, 6);
  else rows.sort((a, b) => b.score - a.score || byTitle(a.d, b.d));
  results.innerHTML = rows.length
    ? rows
        .slice(0, 35)
        .map(
          ({ s, d, href }) =>
            `<a class="result" href="${href || entry(s, d)}">${glyph(s.id)}<span><b>${esc(d.title)}</b><small>${esc(s.title)} · ${esc(d.category)}</small></span>${icon("diag", 16)}</a>`,
        )
        .join("")
    : '<p class="empty">Ничего не найдено. Попробуй другое название.</p>';
  highlight = 0;
  selectRow(0);
}
function selectRow(delta) {
  const rows = $$(".result");
  if (!rows.length) return;
  highlight = (highlight + delta + rows.length) % rows.length;
  rows.forEach((r, i) => r.classList.toggle("selected", highlight === i));
  rows[highlight].scrollIntoView({ block: "nearest" });
}
function showSearch() {
  input.value = "";
  finder.showModal();
  input.focus();
  search();
}
$("#open-search").onclick = showSearch;
input.oninput = search;
input.onkeydown = (e) => {
  if (["ArrowDown", "ArrowUp"].includes(e.key)) {
    e.preventDefault();
    selectRow(e.key === "ArrowDown" ? 1 : -1);
  } else if (e.key === "Enter") {
    e.preventDefault();
    $(".result.selected")?.click();
  }
};
finder.onclick = (e) => {
  if (e.target.closest("[data-close],.result") || e.target === finder)
    finder.close();
};
document.addEventListener("keydown", (e) => {
  if ((e.metaKey || e.ctrlKey) && e.code === "KeyK") {
    e.preventDefault();
    if (!finder.open) showSearch();
    else finder.close();
  }
  if (e.key === "Escape" && !finder.open)
    document.body.classList.remove("focus","map-expanded");
});
/* A projected, parametric (2,3) torus knot. Curves are depth-sorted so the
   projection stays legible without a WebGL dependency or a perpetual animation. */
function sculpture() {
  const canvas = $("#knot");
  if (!canvas) return;
  const ctx = canvas.getContext("2d"),
    k = 2;
  canvas.width = 540 * k;
  canvas.height = 240 * k;
  ctx.scale(k, k);
  const { sin, cos, PI } = Math,
    tau = 2 * PI;
  const center = (t) => {
    let r = 2.28 + 0.86 * cos(3 * t),
      x = r * cos(2 * t),
      y = r * sin(2 * t),
      z = 1.27 * sin(3 * t);
    return [x, y * 0.86 + z * 0.51, z * 0.86 - y * 0.51];
  };
  const unit = (v) => v.map((x) => x / Math.hypot(...v)),
    cross = ([a, b, c], [x, y, z]) => [
      b * z - c * y,
      c * x - a * z,
      a * y - b * x,
    ];
  const point = (t, u) => {
    const a = center(t),
      b = center(t + 0.0001),
      tangent = unit(b.map((v, i) => v - a[i])),
      n = unit(cross(tangent, [0, 0, 1])),
      m = cross(tangent, n);
    const [x, y, z] = a.map(
      (v, i) => v + 0.63 * (cos(u) * n[i] + sin(u) * m[i]),
    );
    return [
      256 + 48 * (x * 0.93 - y * 0.36),
      119 + 34 * (x * 0.36 + y * 0.93),
      z,
    ];
  };
  const segs = [],
    N = 152,
    M = 30;
  const mesh = Array.from({ length: N + 1 }, (_, i) =>
    Array.from({ length: M + 1 }, (_, j) =>
      point((i / N) * tau, (j / M) * tau),
    ),
  );
  for (let i = 0; i < N; i++)
    for (let j = 0; j < M; j++) {
      let a = mesh[i][j],
        b = mesh[i + 1][j],
        c = mesh[i + 1][j + 1],
        d = mesh[i][j + 1];
      segs.push({ a, b, c, d, z: (a[2] + b[2] + c[2] + d[2]) / 4, i, j });
    }
  segs.sort((a, b) => a.z - b.z);
  ctx.lineJoin = "round";
  for (const { a, b, c, d, z, i, j } of segs) {
    const l = Math.max(0, Math.min(1, (z + 3.1) / 6.5)),
      p = (1 + sin((i / N) * tau * 2 + 1)) / 2;
    ctx.beginPath();
    ctx.moveTo(a[0], a[1]);
    ctx.lineTo(b[0], b[1]);
    ctx.lineTo(c[0], c[1]);
    ctx.lineTo(d[0], d[1]);
    ctx.closePath();
    ctx.fillStyle = `rgb(${12 + l * 15},${29 + l * 31},${29 + l * 12})`;
    ctx.fill();
    ctx.strokeStyle = ctx.fillStyle;
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.strokeStyle = `rgba(${102 + 100 * p},${208 + 45 * p},${187 - 50 * p},${0.38 + l * 0.6})`;
    ctx.lineWidth = 0.66 + l * 0.38;
    ctx.beginPath();
    ctx.moveTo(a[0], a[1]);
    ctx.lineTo(b[0], b[1]);
    ctx.moveTo(c[0], c[1]);
    ctx.lineTo(d[0], d[1]);
    if (i % 2 === 0) {
      ctx.lineTo(a[0], a[1]);
      ctx.moveTo(b[0], b[1]);
      ctx.lineTo(c[0], c[1]);
    }
    ctx.stroke();
  }
}
const exams = [
  [
    "matan",
    "Экзамен",
    80,
    95,
    "Математический анализ",
    "Определения, теоремы и повторение коллоквиума",
  ],
  [
    "algebra",
    "Экзамен",
    0,
    46,
    "Алгебра и теория чисел",
    "Ориентир: список 2024 года",
  ],
  [
    "topology",
    null,
    null,
    null,
    "Топология и геометрия",
    "Список билетов ещё не добавлен",
  ],
];
function examPanel() {
  return `<aside class="right"><section class="exam"><div class="panel-title">${icon("cap", 23)}<h2>Экзамены и зачёты</h2></div>
<p class="hint">Готовность билетов</p>${exams.map(([id, c, n, total, title, note]) => `<a class="exam-row" href="${c ? sec(byId(id), c) : base + id + "/"}" title="${note}" style="--ink:${fields[id][0]}"><div><b>${title}</b>${total ? `<span class="digits">${n}<i> / ${total}</i></span>` : icon("diag", 16)}</div>${total ? `<div role="progressbar" aria-label="${title}: готово билетов" aria-valuenow="${n}" aria-valuemin="0" aria-valuemax="${total}" class="track"><div style="width:${(100 * n) / total}%"></div></div>` : "<small>Пока нет списка билетов</small>"}</a>`).join("")}</section>
 <a class="map-entry" href="${base}matan/#map">${icon("stack", 22)}<span><b>Карта связей билетов</b><small>Математический анализ</small></span></a></aside>`;
}
function resume() {
  const l = studyState.lastRead;
  if (!l || !studyDocExists(l)) return "";
  return `<a class="resume" href="${studyDocUrl(l)}">${icon("history", 18)}<span>Продолжить: <b>${esc(l.title)}</b></span>${icon("arrow", 18)}</a>`;
}
function portal() {
  const ranking = Object.keys(fields);
  const courseRows = manifest
    .slice()
    .sort((a, b) => ranking.indexOf(a.id) - ranking.indexOf(b.id))
    .map(
      (s) =>
        `<a class="course" data-course="${s.id}" href="${base + s.id}/">${glyph(s.id)}<div><h3>${esc(s.title)}</h3><span>${cats(s).join("<i>·</i>")}</span></div><small>${s.status === "completed" ? "<em>Завершён</em>" : ""}${count(all(s).length)}</small>${icon("chev", 16)}</a>`,
    )
    .join("");
  content.innerHTML = `<section class="hero">
 <div class="hero-copy"><div class="kicker"><i></i>МАТМЕХ СПбГУ <span>/</span> 1 СЕМЕСТР</div>
 <h1>Учебный архив</h1>
 <p>${manifest.length} предметов <i>·</i> ${count(manifest.reduce((sum, s) => sum + all(s).length, 0))}</p>
 ${resume() || ""}<button class="newest" id="exams-link">${icon("cap", 18)} Экзамены</button></div>
 <div class="drawing" aria-hidden="true"><canvas id="knot"></canvas><span class="fig">Рис. 01 &nbsp; / &nbsp; Трилистник</span></div>
 </section>
 <div class="dashboard"><section class="courses"><div class="section-title"><h2>Предметы</h2><div class="seg" aria-label="Фильтр предметов"><button aria-pressed="true" data-filter="all">Все</button><button aria-pressed="false" data-filter="active">В процессе</button><button aria-pressed="false" data-filter="completed">Завершённые</button></div></div>
 <div class="course-list">${courseRows}</div></section>${examPanel()}</div>`;
  sculpture();
  $("#exams-link")?.addEventListener("click", () => {
    $(".exam").scrollIntoView({ block: "start" });
    $(".exam-row")?.focus({ preventScroll: true });
  });
  $$(".seg button").forEach(
    (button) =>
      (button.onclick = () => {
        $$(".seg button").forEach((b) =>
          b.setAttribute("aria-pressed", String(b === button)),
        );
        for (const row of $$(".course"))
          row.hidden =
            button.dataset.filter !== "all" &&
            byId(row.dataset.course).status !== button.dataset.filter;
      }),
  );
}
function back(href, label) {
  return `<a class="back" href="${href}">${icon("back", 16)} ${esc(label)}</a>`;
}
function favorites() {
  const saved = studyFavorites();
  content.innerHTML = `<div class="single">${back(base, "Все предметы")}<h1>Избранное</h1><p class="hint">Хранится на этом устройстве</p>
 ${saved.length ? saved.map((v, i) => `<div class="saved-row"><a href="${v.type === "section" ? studySectionUrl(v) : studyDocUrl(v)}">${glyph(v.subjectId)}<span><b>${esc(v.title)}</b><small>${esc(v.subjectTitle)}</small></span></a><button class="icon" data-remove="${i}" aria-label="Убрать из избранного">${icon("close")}</button></div>`).join("") : `<div class="empty">${icon("bookmark", 32)}<h2>Здесь появятся закладки</h2><p>Открой материал или раздел и нажми «В избранное».</p><a class="newest" href="${base}">К предметам ${icon("arrow")}</a></div>`}</div>`;
  $$("[data-remove]").forEach(
    (b) =>
      (b.onclick = () => {
        const v = saved[Number(b.dataset.remove)];
        removeStudyFavorite(v.subjectId, v.path, v.type, v.category);
        menu();
        favorites();
      }),
  );
}
function navSubjects(category = "") {
  const sections=cats(subject);
  const listed=(atlas || graphDataUnavailable()) && !sections.includes("Справочник") ? [...sections,"Справочник"] : sections;
  return `<nav class="sections" aria-label="Разделы предмета"><a href="${base + subject.id}/" ${!category ? 'aria-current="page"' : ""}>Обзор</a>${listed
    .map(
      (c) =>
        `<a href="${sec(subject, c)}" ${category === c ? 'aria-current="page"' : ""}>${esc(c)}<small>${visible.filter((d) => d.category === c).length || (c==="Справочник"&&atlas ? "Карта" : 0)}</small></a>`,
    )
    .join("")}</nav>`;
}
function saveBtn(d, c) {
  const saved = d
    ? isStudyFavorite(subject.id, d.path)
    : isSectionFavorite(subject.id, c);
  return `<button type="button" class="bookmark" id="save" aria-pressed="${saved}">${icon("bookmark", 17)}<span>${saved ? "В избранном" : "В избранное"}</span></button>`;
}
function wireSave(d, c) {
  const button = $("#save");
  if (!button) return;
  button.onclick = () => {
    const item = { subjectId: subject.id, subjectTitle: subject.title };
    const state = d
      ? updateStudyFavorite({ ...item, path: d.path, title: d.title })
      : toggleSectionFavorite({ ...item, category: c });
    button.setAttribute("aria-pressed", String(state));
    button.querySelector("span").textContent = state
      ? "В избранном"
      : "В избранное";
    menu();
  };
}
function docRows(list) {
  return list
    .map(
      (d, i) =>
        `<a class="doc-row" href="${entry(subject, d)}"><span class="index">${esc(number(d.title) ?? String(i + 1).padStart(2, "0"))}</span><b>${esc(clean(d.title))}</b>${icon("arrow", 17)}</a>`,
    )
    .join("");
}
function subjectHead(c = "") {
  return `<div class="subject-head" style="--ink:${fields[subject.id][0]}">${back(base, "Все предметы")}<div class="subject-info">${glyph(subject.id)}<h1>${esc(subject.title)}</h1></div>${navSubjects(c)}</div>`;
}
function course() {
  document.title = subject.title + " · ТП26";
  content.innerHTML =
    subjectHead() + atlasShortcut() +
    `<div class="shelves">${cats(subject)
      .map((c) => {
        const list = visible.filter((d) => d.category === c).sort(byTitle);
        const preview =
          c === "Лекции" || c === "Практики"
            ? list.slice(-4).reverse()
            : list.slice(0, 4);
        return `<section class="shelf"><div class="section-title"><h2><a href="${sec(subject, c)}">${esc(c)}</a></h2><a class="more" href="${sec(subject, c)}">Открыть все ${icon("arrow", 16)}</a></div>
 ${docRows(preview)}</section>`;
      })
      .join("")}</div>`;
}
function categoryPage(c, prefix = "") {
  if (!cats(subject).includes(c) && !((atlas || graphDataUnavailable()) && c==="Справочник")) {
    course();
    return;
  }
  document.title = c + " · " + subject.title;
  const list = visible
    .filter((d) => d.category === c && d.path.startsWith(prefix))
    .sort(byTitle);
  const notice = subject.categoryNotices?.[c];
  const folderMode = c === "Архив";
  const folders = new Set();
  const files = list.filter((d) => {
    const rel = d.path.slice(prefix.length),
      at = rel.indexOf("/");
    if (folderMode && at >= 0) {
      folders.add(prefix + rel.slice(0, at + 1));
      return false;
    }
    return true;
  });
  const heading = prefix
    ? prefix
        .split("/")
        .filter(Boolean)
        .at(-1)
        .replace(/ - архив$/, "")
    : c;
  const parent = prefix.split("/").slice(0, -2).join("/");
  const goUp = parent
    ? "#archive/" + encodeURIComponent(parent + "/")
    : sec(subject, c);
  content.innerHTML =
    subjectHead(c) +
    `<section class="doc-list">${prefix ? back(goUp, "На уровень выше") : ""}<div class="section-title"><h2>${esc(heading)}</h2>${!prefix ? saveBtn(null, c) : ""}</div>${notice ? `<p class="notice">${esc(notice)}</p>` : ""}
 ${(atlas?.section===c || c==="Справочник") && !prefix ? atlasShortcut() : ""}
 ${Array.from(folders)
   .map(
     (folder) =>
       `<a class="doc-row" href="#archive/${encodeURIComponent(folder)}">${icon("stack", 20)}<b>${esc(folder.split("/").at(-2))}</b>${icon("chev", 16)}</a>`,
   )
   .join("")}
 ${files.length >= 6 ? '<label class="section-filter"><span>Найти в этом разделе</span><input type="search" autocomplete="off" placeholder="Название или номер"></label><p class="section-filter-count" role="status"></p>' : ''}
 <div class="section-filter-rows">${docRows(files)}</div></section>`;
  const filter = $(".section-filter input");
  if (filter) {
    const rows = $$(".section-filter-rows > .doc-row");
    const count = $(".section-filter-count");
    filter.oninput = () => {
      const terms = normalize(filter.value).replace(/№/g, " ").trim().split(/\s+/).filter(Boolean);
      let shown = 0;
      rows.forEach((row, i) => {
        const name = normalize(files[i].title);
        const displayed = row.querySelector(".index").textContent.trim();
        const indices = displayed.split(/[–-]/).map(Number);
        const matches = terms.every((term) =>
          /^\d+$/.test(term) ? indices.includes(Number(term)) : name.includes(term),
        );
        row.hidden = !matches;
        if (matches) shown++;
      });
      count.textContent = !terms.length ? "" : shown ? "Найдено: " + shown + " из " + rows.length : "Ничего не найдено";
    };
  }
  wireSave(null, c);
  $(".sections [aria-current]")?.scrollIntoView({
    block: "nearest",
    inline: "nearest",
  });
}
function clearNextNavigation() {
  nextMaterialButton.hidden = true;
  nextMaterialButton.onclick = null;
  nextMaterialButton.removeAttribute("aria-label");
  nextMaterialButton.title = "";
}
function savePosition() {
  if (
    !currentDoc ||
    !studyState.lastRead ||
    studyState.lastRead.path !== currentDoc.path
  )
    return;
  studyState.lastRead.scrollY = Math.max(0, window.scrollY || 0);
  saveStudyState();
}
function updateBar() {
  const full = document.documentElement.scrollHeight - innerHeight;
  $(".reading-progress").style.transform =
    "scaleX(" +
    (currentDoc && full > 0 ? Math.min(1, scrollY / full) : 0) +
    ")";
  if (!currentDoc) return;
  clearTimeout(saveScrollTimer);
  saveScrollTimer = setTimeout(savePosition, 220);
}
function openDoc(path) {
  if (location.hash !== "#doc/" + encodeURIComponent(path))
    location.hash = "doc/" + encodeURIComponent(path);
  else displayDoc(path);
}
function displayDoc(path, targetId = "", targetHeading = "") {
  const d = map.get(path);
  if (!d) {
    course();
    return;
  }
  currentDoc = d;
  const prior = studyState.lastRead;
  const restore =
    prior?.subjectId === subject.id && prior.path === d.path
      ? Number(prior.scrollY) || 0
      : 0;
  studyState.lastRead = {
    subjectId: subject.id,
    subjectTitle: subject.title,
    path: d.path,
    title: d.title,
    scrollY: restore,
    updatedAt: Date.now(),
  };
  saveStudyState();
  document.title = d.title + " · ТП26";
  const next = nextDocument(d);
  const returning =
    d.category === "Архив"
      ? "#archive/" +
        encodeURIComponent(d.path.slice(0, d.path.lastIndexOf("/") + 1))
      : sec(subject, d.category);
  const title = clean(d.title);
  const index = number(d.title);
  const kind =
    d.title.match(/^(Лекция|Практика|Билет|Задача)/)?.[0] || d.category;
  const mark =
    index && /^(Лекция|Практика|Билет|Задача)/.test(d.title)
      ? kind + " " + index
      : kind;
  content.innerHTML = `<div class="reader-tools">${back(returning, d.category)}<div><button id="mode" class="icon" aria-label="Режим чтения" title="Режим чтения">${icon("focus", 19)}</button>${saveBtn(d)}</div></div>
 <div class="reader"><article class="article"><header class="article-head">
 <div class="eyebrow"><a href="${base + subject.id}/">${esc(subject.title)}</a> <span>/</span> ${esc(mark)}</div><h1>${esc(title)}</h1></header>
 <div class="prose">${render(d.content, 0, [], d)}</div>
 ${next ? `<a class="end-next" href="${entry(subject, next)}"><span><small>Дальше по курсу</small>${esc(next.title)}</span>${icon("arrow", 22)}</a>` : ""}</article>
 <aside class="outline"></aside></div>`;
  const first = $(".prose > h1:first-child");
  if (first) {
    const original = first.textContent.trim();
    if (headingKey(clean(original)) !== headingKey(title)) {
      const subtitle = document.createElement("p");
      subtitle.className = "original-title";
      subtitle.textContent = original;
      $(".article-head").append(subtitle);
    }
    first.remove();
  }
  mountColloquiumTickets(d);
  const focusedCard = attachRelations(d, targetId);
  updateNextNavigation(d);
  wireSave(d);
  $("#mode").onclick = () => {
    const on = document.body.classList.toggle("focus");
    $("#mode").innerHTML = icon(on ? "exit" : "focus", 19);
    $("#mode").setAttribute("aria-pressed", String(on));
    updateBar();
  };
  const headings = $$(".prose > h2,.prose > h3,.prose > details[data-node] > summary").filter((h) =>
    h.textContent.trim(),
  );
  const nav = $(".outline");
  if (headings.length > 1) {
    const titleOf = (h) => {
      const text = h.textContent.trim().replace(/\$/g, "");
      const id = h.closest("details[data-node]")?.dataset.node;
      const node = subject.id === "matan" && atlas?.index.get(id);
      return node?.tablePosition ? (node.kind === "t" ? "Теорема " : "Определение ") + node.tablePosition + " (по порядку) · " + text : text;
    };
    const cleanKey = (value) => value.toLocaleLowerCase("ru").replace(/ё/g, "е").replace(/№/g, " ").trim();
    const cardCount = headings.filter((h) => h.tagName === "SUMMARY").length;
    const items = headings.map((h, i) => {
      const isCard = h.tagName === "SUMMARY";
      const label = isCard ? titleOf(h) : titleOf(h).replace(/^\d+(?:\.\d+)*[.)]?\s+/, "");
      return `<button type="button" data-index="${i}" class="${h.tagName === "H3" ? "sub" : ""}">${esc(label)}</button>`;
    }).join("");
    const list = (name) => {
      const filter = cardCount > 4
        ? `<label class="reader-outline-filter"><span>${subject.id === "matan" ? "Позиция в таблице или название" : "Номер или название билета"}</span><input type="search" autocomplete="off"></label>`
        : "";
      return filter + `<div class="reader-outline-items" aria-label="${name}">${items}</div><p class="reader-outline-empty" hidden role="status">Ничего не найдено</p>`;
    };
    nav.innerHTML = "<h3>На странице</h3>" + list("Разделы страницы");
    const mobile = document.createElement("details");
    mobile.className = "mobile-outline";
    mobile.innerHTML = `<summary>${cardCount ? "К билету или разделу" : "К разделу"}</summary>` + list("Разделы страницы");
    $(".article-head").after(mobile);

    for (const root of [nav, mobile]) {
      const buttons = [...root.querySelectorAll("button[data-index]")];
      const input = root.querySelector("input");
      if (input) input.addEventListener("input", () => {
        const query = cleanKey(input.value);
        const terms = query.split(/\s+/).filter(Boolean);
        let matching = 0;
        buttons.forEach((button, i) => {
          const label = cleanKey(titleOf(headings[i]));
          const ticketNumber = label.match(/^(?:билет|теорема|определение)\s+(\d+)/)?.[1];
          const numbers = ticketNumber ? [Number(ticketNumber)] : [];
          const visible = terms.every((term) => /^\d+$/.test(term) ? numbers.includes(Number(term)) : label.includes(term));
          button.hidden = !visible;
          if (visible) matching++;
        });
        root.querySelector(".reader-outline-empty").hidden = matching > 0;
      });
      root.addEventListener("click", (e) => {
        const button = e.target.closest("button[data-index]");
        if (!button) return;
        const heading = headings[Number(button.dataset.index)];
        if (!heading) return;
        const card = heading.closest("details[data-node]");
        if (root === mobile) mobile.open = false;
        if (card) {
          const id = card.dataset.node;
          const node = atlas?.index.get(id);
          const brief = node?.brief?.path ?? (atlas?.files?.brief ? atlas.folder + atlas.files.brief : "");
          const hash = "#ticket/" + encodeURIComponent(id) + (d.path === brief ? "/brief" : "");
          if (node && location.hash !== hash) {
            location.hash = hash;
            return;
          }
          card.open = true;
        }
        heading.scrollIntoView({
          block: "start",
          behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
        });
        if (!card && !heading.hasAttribute("tabindex")) heading.tabIndex = -1;
        heading.focus({ preventScroll: true });
      });
    }
    const outlineJump = document.createElement("button");
    outlineJump.type = "button";
    outlineJump.hidden = true;
    outlineJump.className = "reader-outline-jump";
    outlineJump.textContent = "К оглавлению ↑";
    outlineJump.onclick = () => {
      mobile.open = true;
      const summary = mobile.querySelector("summary");
      summary.focus({ preventScroll: true });
      mobile.scrollIntoView({ block: "start" });
    };
    $(".article").append(outlineJump);
    const track = () => {
      const idx = Math.max(0, headings.findLastIndex((h) => h.getBoundingClientRect().top <= 112));
      nav.querySelectorAll("button[data-index]").forEach((b, i) => b.classList.toggle("reading", i === idx));
      outlineJump.hidden = mobile.getBoundingClientRect().bottom >= 0;
      if (!outlineJump.hidden && outlineJump.offsetWidth) {
        const jumpBox = outlineJump.getBoundingClientRect();
        let bottom = 12;
        const controls = $$(".end-next,.footer a,.footer button").map((el) => el.getBoundingClientRect()).sort((a,b) => b.bottom - a.bottom);
        for (const rect of controls) {
          if (rect.left < jumpBox.right && rect.right > jumpBox.left &&
              rect.top < innerHeight - bottom && rect.bottom > innerHeight - bottom - jumpBox.height)
            bottom = innerHeight - rect.top + 10;
        }
        outlineJump.style.setProperty("--outline-jump-bottom", bottom + "px");
      }
    };
    track();
    window.onscroll = track;
  } else document.querySelector(".reader").classList.add("no-outline");
  const directHeadings = targetHeading ? [...$(".prose").children].filter(el =>
    /^H[1-6]$/.test(el.tagName) && headingKey(el.textContent) === headingKey(targetHeading)
  ) : [];
  const heading = directHeadings.length === 1 ? directHeadings[0] : null;
  if (heading) {
    heading.tabIndex = -1;
    heading.style.scrollMarginTop = "calc(var(--head, 0px) + 14px)";
  }
  function positionReader() {
    if (focusedCard) focusedCard.scrollIntoView({ block: "start" });
    else if (heading) heading.scrollIntoView({ block: "start" });
    else if (restore > 0) window.scrollTo(0, restore);
  }
  const article = $(".article");
  const go = () => {
    if (currentDoc === d && article.isConnected) {
      positionReader();
      if (focusedCard) focusedCard.querySelector("summary")?.focus({ preventScroll: true });
      else if (heading) heading.focus({ preventScroll: true });
      updateBar();
    }
  };
  positionReader();
  if (heading) heading.focus({ preventScroll: true });
  typesetMath(article, go);
}
function decodeRoutePart(value) {
  try { return value ? decodeURIComponent(value) : null; }
  catch { return null; }
}
function missingStudyMaterial() {
  document.title = "Материал недоступен · " + subject.title;
  content.innerHTML = back(base + subject.id + "/", "К предмету") +
    '<div class="empty"><h1>Материал недоступен</h1><p>Эта ссылка не ведёт к материалу в этом архиве.</p></div>';
}
function navigate() {
  clearTimeout(saveScrollTimer);
  window.onscroll = null;
  if (currentDoc) window.MathJax?.typesetClear?.([content]);
  currentDoc = null;
  document.body.classList.remove("focus","map-expanded");
  clearNextNavigation();
  menu();
  const h = location.hash;
  if (h === "#content") {
    content.focus();
    return;
  }
  window.scrollTo(0, 0);
  if (!subject) {
    document.title = "ТП26 · Учебный архив";
    if (h === "#favorites") favorites();
    else portal();
  } else if (h === "#map" || h.startsWith("#map/")) showAtlas(h.slice(5));
  else if (h.startsWith("#ticket/")) {
    const [, encodedId, version] = h.split("/");
    const id = decodeRoutePart(encodedId);
    const node = atlas?.index.get(id);
    const brief = node?.brief?.path || (atlas?.files?.brief ? atlas.folder + atlas.files.brief : "");
    if (!node && id && graphDataUnavailable()) showGraphUnavailable(true);
    else if (!node) missingStudyMaterial();
    else
      displayDoc(
        version === "brief" && (node.brief || atlas.lookup.has(brief + "#" + node.title))
          ? brief
          : node.doc.path,
        id,
      );
  } else if (h.startsWith("#doc/")) {
    const [encodedPath, encodedHeading] = h.slice(5).split("/heading/");
    const path = decodeRoutePart(encodedPath);
    const heading = decodeRoutePart(encodedHeading);
    if (path && map.has(path)) displayDoc(path, "", heading || "");
    else missingStudyMaterial();
  }
  else if (h.startsWith("#section/") || h.startsWith("#archive/")) {
    const value = decodeRoutePart(h.slice(9));
    if (value === null) missingStudyMaterial();
    else if (h.startsWith("#archive/")) categoryPage("Архив", value);
    else categoryPage(value);
  }
  else course();
  updateBar();
}
async function loadJSON(path) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 20000);
  try {
    const r = await fetch(base + path, { cache: "no-cache", signal: controller.signal });
    if (!r.ok) throw new Error(r.status + " " + path);
    return await r.json();
  } finally {
    clearTimeout(timeout);
  }
}
async function boot() {
  if ("scrollRestoration" in history) history.scrollRestoration = "manual";
  manifest = await loadJSON("subjects.json");
  subject = byId(subjectId);
  if (subject) {
    const math = document.createElement("script");
    math.src = base + "unified-assets/mathjax-3.2.2.js";
    math.async = true;
    math.onload = () => {
      if (currentDoc)
        window.MathJax?.startup?.promise?.then(() => {
          if (currentDoc && !$(".prose mjx-container"))
            typesetMath($(".prose"));
        });
    };
    document.head.append(math);
    payload = await loadJSON("unified-data/" + subject.id + ".json");
    docs = payload.docs.filter((d) => !isExcludedStudyPath(d.path));
    visible = docs.filter((d) => !d.hidden);
    map = new Map(docs.map((d) => [d.path, d]));
    atlas = atlasFor(subject);
  }
  window.addEventListener("hashchange", navigate);
  window.addEventListener("scroll", updateBar, { passive: true });
  window.addEventListener("pagehide", savePosition);
  document.querySelector(".skip").onclick = (e) => {
    e.preventDefault();
    content.focus();
  };
  navigate();
}
boot().catch((err) => {
  console.error(err);
  content.innerHTML =
    '<div class="empty"><h2>Не удалось открыть архив</h2><p>Проверь соединение и обнови страницу.</p><button class="newest" onclick="location.reload()">Попробовать снова</button></div>';
});
