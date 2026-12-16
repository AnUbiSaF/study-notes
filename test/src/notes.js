function esc(s) {
  return String(s).replace(/[&<>"']/g, function (c) {
    return {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    }[c];
  });
}
function findDoc(t, source) {
  var target = t
      .split("#")[0]
      .replace(/\\/g, "/")
      .replace(/\.md$/i, "")
      .normalize("NFC"),
    parts = target.split("/"),
    matches;
  if (parts.length > 1) {
    for (var i = 0; i < parts.length - 1; i++) {
      var suffix = parts.slice(i).join("/");
      matches = docs.filter(function (d) {
        var p = d.path.replace(/\.md$/i, "").normalize("NFC");
        return p === suffix || p.endsWith("/" + suffix);
      });
      if (matches.length === 1) return matches[0];
      if (matches.length > 1) return chooseDoc(matches, source);
    }
    return null;
  }
  matches = docs.filter(function (d) {
    return (
      d.title.normalize("NFC") === target ||
      (d.aliases || []).some(function (a) {
        return a.normalize("NFC") === target;
      })
    );
  });
  return chooseDoc(matches, source);
}
function chooseDoc(matches, source) {
  if (matches.length <= 1) return matches[0] || null;
  if (source) {
    function score(d) {
      var a = source.path.split("/"),
        b = d.path.split("/"),
        n = 0;
      for (var i = 0; i < Math.min(a.length, b.length); i++) {
        if (a[i] !== b[i]) break;
        n++;
      }
      var archived =
        source.path.toLowerCase().indexOf("- архив") >= 0 ===
        d.path.toLowerCase().indexOf("- архив") >= 0;
      return n * 2 + (archived ? 1 : 0);
    }
    var sorted = matches.slice().sort(function (a, b) {
      return score(b) - score(a);
    });
    return score(sorted[0]) !== score(sorted[1]) ? sorted[0] : null;
  }
  return null;
}
function headingKey(x) {
  return x
    .normalize("NFKC")
    .toLowerCase()
    .replace(/\\[a-zA-Z]+/g, "")
    .replace(/[^\p{L}\p{N}]/gu, "");
}
function section(d, a) {
  if (!d) return "";
  if (!a) return d.content;
  var lines = d.content.split("\n");
  if (a.charAt(0) === "^") {
    var id = a.slice(1),
      bi = lines.findIndex(function (l) {
        return l.trim() === "^" + id;
      });
    if (bi < 0) return null;
    var end = bi;
    while (end > 0 && !lines[end - 1].trim()) end--;
    if (end === 0) return null;
    var start = end - 1;
    if (lines[start].trim().startsWith(">")) {
      while (start > 0) {
        var prev = lines[start - 1];
        if (prev.trim().startsWith(">")) start--;
        else if (
          !prev.trim() &&
          start > 1 &&
          lines[start - 2].trim().startsWith(">")
        )
          start--;
        else break;
      }
    } else {
      while (
        start > 0 &&
        lines[start - 1].trim() &&
        !/^#{1,6}\s+/.test(lines[start - 1])
      )
        start--;
    }
    return lines.slice(start, end).join("\n");
  }
  var wanted = headingKey(a),
    i = lines.findIndex(function (l) {
      return (
        /^#{1,6}\s+/.test(l) &&
        headingKey(l.replace(/^#{1,6}\s+/, "")) === wanted
      );
    });
  if (i < 0) return null;
  var lv = lines[i].match(/^#+/)[0].length,
    j = i + 1;
  for (; j < lines.length; j++) {
    var h = lines[j].match(/^(#{1,6})\s+/);
    if (h && h[1].length <= lv) break;
  }
  return lines.slice(i + 1, j).join("\n");
}
function imagePath(target, sourceDoc) {
  target = target.split("|")[0].replace(/\\/g, "/").normalize("NFC");
  try {
    if (/^https?:\/\//i.test(target))
      target = decodeURIComponent(new URL(target).pathname);
    else target = decodeURIComponent(target);
  } catch (e) {}
  target = target.split(/[?#]/)[0];
  var subjectPrefix = subject.directory + "/";
  if (target.indexOf(subjectPrefix) === 0)
    target = target.slice(subjectPrefix.length);
  var parent = sourceDoc
      ? sourceDoc.path.split("/").slice(0, -1).join("/")
      : "",
    candidates = [];
  function clean(p) {
    var out = [];
    p.split("/").forEach(function (part) {
      if (!part || part === ".") return;
      if (part === "..") out.pop();
      else out.push(part);
    });
    return out.join("/");
  }
  candidates.push(clean(parent + "/" + target), clean(target));
  var p = candidates.find(function (x) {
    return payload.assets.indexOf(x) >= 0;
  });
  if (!p) {
    var matches = payload.assets.filter(function (x) {
      return x.split("/").pop() === target.split("/").pop();
    });
    if (matches.length === 1) p = matches[0];
  }
  if (!p) {
    var key = function (x) {
        return x
          .normalize("NFKC")
          .toLowerCase()
          .replace(/[^\p{L}\p{N}]/gu, "");
      },
      alias = key(
        target
          .split("/")
          .pop()
          .replace(/\.[^.]+$/, "")
          .replace(/^lecture-\d+-/i, ""),
      ),
      matches = payload.assets.filter(function (x) {
        return (
          key(
            x
              .split("/")
              .pop()
              .replace(/\.[^.]+$/, ""),
          ) === alias
        );
      });
    if (matches.length === 1) p = matches[0];
  }
  return p
    ? base +
        "unified-assets/" +
        encodeURIComponent(subject.id) +
        "/" +
        p.split("/").map(encodeURIComponent).join("/")
    : null;
}
// Missing documents can be intentional: the preview contains only a subset
// of the published course. Never emit a URL, title or tooltip for withheld
// material. Keep the surrounding guide readable and its source unchanged.
function unavailablePreview(kind) {
  return (
    '<span class="preview-unavailable preview-unavailable-' +
    kind +
    '">Материал недоступен в тестовой версии</span>'
  );
}
function render(raw, depth, wikiSlots, sourceDoc) {
  depth = depth || 0;
  wikiSlots = wikiSlots || [];
  sourceDoc = sourceDoc || currentDoc;
  if (depth > 5) return esc(raw);
  raw = raw.replace(/^---[\s\S]*?---\s*/, "");
  raw = raw.replace(/\n*---\s*\n+→ \[\[[^\]]+\|Следующий материал\]\]\s*$/, "");
  raw = raw.replace(/^>\s*\[!todo\][^\n]*\n(?:>.*(?:\n|$))*/gim, "");
  var texSlots = [];
  function saveTex(m) {
    var token = "SITETEX" + texSlots.length + "END";
    texSlots.push(m);
    return token;
  }
  raw = raw.replace(/!?\[\[([\s\S]*?)\]\]/g, function (m) {
    var token = "SITEWIKI" + wikiSlots.length + "END";
    wikiSlots.push(m);
    return token;
  });
  var slots = [];
  function put(h) {
    var k = "@@SITEBLOCK" + slots.length + "@@";
    slots.push(h);
    return "\n\n" + k + "\n\n";
  }
  var inlineSlots = [];
  function unavailableLink() {
    var key = "SITEUNAVAILABLE" + inlineSlots.length + "END";
    inlineSlots.push(unavailablePreview("link"));
    return key;
  }
  // A few source callouts end inside a display equation. Keep the closing
  // delimiter in the callout; otherwise the next block swallows images and links.
  raw = raw.replace(
    /(<!-- site-callout:[^>]*-->)([\s\S]*?)(<!-- \/site-callout -->)(\s*\$\$)(?=\s|$)/g,
    (all, start, body, end, delim) =>
      (body.match(/\$\$/g) || []).length % 2
        ? start + body + delim.trim() + "\n" + end
        : all,
  );
  var siteCallouts = {
    definition: ["info", "Определение", "Определение."],
    theorem: ["theorem", "Утверждение", "Утверждение."],
    example: ["example", "Пример", "Пример."],
  };
  raw = raw.replace(
    /^<!-- site-callout:(definition|theorem|example) -->\n([\s\S]*?)^<!-- \/site-callout -->$/gm,
    function (_, kind, body) {
      var spec = siteCallouts[kind],
        lines = body.split("\n");
      if (
        lines[0] &&
        (lines[0].trim() === "**" + spec[2] + "**" ||
          (kind === "theorem" && lines[0].trim() === "**Теорема.**"))
      )
        lines.shift();
      while (lines.length && !lines[0].trim()) lines.shift();
      while (lines.length && !lines[lines.length - 1].trim()) lines.pop();
      var rendered = render(lines.join("\n"), depth + 1, wikiSlots, sourceDoc);
      return put(
        '<div class="callout-block ' +
          esc(spec[0]) +
          '"><b class="callout-block-title">' +
          esc(spec[1]) +
          '</b><div class="callout-block-body">' +
          rendered +
          "</div></div>",
      );
    },
  );
  var lines = raw.split("\n"),
    out = [];
  for (var i = 0; i < lines.length; i++) {
    var m = lines[i].match(/^>\s*\[!([^\]]+)\]([-+])?\s*(.*)$/);
    if (!m) {
      out.push(lines[i]);
      continue;
    }
    var j = i + 1,
      b = [];
    while (
      j < lines.length &&
      /^>/.test(lines[j]) &&
      !/^>\s*\[!/.test(lines[j])
    )
      b.push(lines[j++].replace(/^>\s?/, ""));
    var type = m[1].toLowerCase(),
      title =
        m[3] ||
        {
          definition: "Определение",
          theorem: "Теорема",
          example: "Пример",
          summary: "Кратко",
          note: "Заметка",
          warning: "Важно",
          info: "Информация",
        }[type] ||
        type,
      body = render(b.join("\n"), depth + 1, wikiSlots, sourceDoc),
      h;
    if (depth > 0 || !m[2])
      h =
        '<div class="callout-block ' +
        esc(type) +
        '"><b class="callout-block-title">' +
        esc(title) +
        '</b><div class="callout-block-body">' +
        body +
        "</div></div>";
    else
      h =
        '<details class="callout ' +
        esc(type) +
        '" ' +
        (m[2] === "-" ? "" : "open") +
        "><summary>" +
        esc(title) +
        '</summary><div class="callout-body">' +
        body +
        "</div></details>";
    out.push(put(h));
    i = j - 1;
  }
  raw = out.join("\n");
  var quoteLines = raw.split("\n"),
    quoteOut = [];
  for (var qi = 0; qi < quoteLines.length; qi++) {
    var qo = quoteLines[qi].match(/^([ \t]*>(?:[ \t]*>[ \t]*)*)\$\$[ \t]*$/);
    if (!qo) {
      quoteOut.push(quoteLines[qi]);
      continue;
    }
    var qn = (qo[1].match(/>/g) || []).length,
      qj = qi + 1,
      qbody = [],
      qc = false;
    for (; qj < quoteLines.length; qj++) {
      var qline = quoteLines[qj],
        qclose =
          /^[ \t]*(?:>[ \t]*)+\$\$[ \t]*$/.test(qline) &&
          (qline.match(/>/g) || []).length === qn;
      if (qclose) {
        qc = true;
        break;
      }
      var stripped = qline;
      for (var qk = 0; qk < qn; qk++)
        stripped = stripped.replace(/^[ \t]*>[ \t]?/, "");
      qbody.push(stripped);
    }
    if (!qc) {
      quoteOut.push(quoteLines[qi]);
      continue;
    }
    quoteOut.push("$$\n" + qbody.join("\n") + "\n$$");
    qi = qj;
  }
  raw = quoteOut.join("\n");
  raw = raw.replace(
    /(\$\$[\s\S]*?\$\$|\\\[[\s\S]*?\\\]|\\\([\s\S]*?\\\)|(?<!\\)\$(?!\$)(?:\\.|[^$\\\n])*?(?<!\\)\$)/g,
    saveTex,
  );
  raw = raw.replace(/SITEWIKI(\d+)END/g, function (_, i) {
    return wikiSlots[Number(i)] || "SITEWIKI" + i + "END";
  });
  raw = raw.replace(/!\[\[([\s\S]*?)\]\]/g, function (_, spec) {
    var a = spec.replace(/%7C/gi, "|").split("#"),
      target = a[0],
      asset = imagePath(target, sourceDoc);
    if (asset) {
      if (/\.pdf$/i.test(target))
        return put(
          '<p class="attachment"><a href="' +
            asset +
            '" target="_blank" rel="noopener">Открыть PDF: ' +
            esc(target.split("/").pop()) +
            "</a></p>",
        );
      return put(
        '<figure><img src="' +
          asset +
          '" alt="' +
          esc(target.split("/").pop()) +
          '"></figure>',
      );
    }
    var d = findDoc(target, sourceDoc);
    if (!d) return put(unavailablePreview("embed"));
    var selected = section(d, a[1]);
    if (selected === null) return put(unavailablePreview("embed"));
    var embedded = render(selected, depth + 1, wikiSlots, d);
    return put(
      depth > 0
        ? '<div class="embed-body embedded-inline">' + embedded + "</div>"
        : '<details class="embed-card"><summary>' +
            esc(a[1] || d.title) +
            '</summary><div class="embed-body">' +
            embedded +
            "</div></details>",
    );
  });
  raw = raw.replace(/\[\[([\s\S]*?)\]\]/g, function (_, spec) {
    var a = spec.split("|"),
      d = findDoc(a[0], sourceDoc);
    if (d) {
      var heading = a[0].replace(/%7C/gi, "|").split("#")[1];
      if (heading && section(d, heading) === null) return unavailableLink();
      return d.hidden && (a[1] || "").trim().charAt(0) === "←"
        ? ""
        : "[" +
            (a[1] || d.title) +
            "](#doc/" +
            encodeURIComponent(d.path) +
            (heading && heading.charAt(0) !== "^" ? "/heading/" + encodeURIComponent(heading) : "") +
            ")";
    }
    var ext = findGlobalDoc(a[0]);
    return ext
      ? ext.hidden && (a[1] || "").trim().charAt(0) === "←"
        ? ""
        : "[" +
          (a[1] || ext.title) +
          "](" +
          base +
          encodeURIComponent(ext.subject.id) +
          "/#doc/" +
          encodeURIComponent(ext.path) +
          ")"
      : unavailableLink();
  });
  raw = raw.replace(
    /!\[([^\]]*)\]\(([^)\s]+)(?:\s+[^)]*)?\)/g,
    function (m, alt, target) {
      var local = imagePath(target, sourceDoc);
      return local ? "![" + alt + "](" + local + ")" : m;
    },
  );
  raw = raw.replace(/^\s*·\s*/gm, "");
  raw = window.marked ? marked.parse(raw) : "<pre>" + esc(raw) + "</pre>";
  slots.forEach(function (h, i) {
    var k = "@@SITEBLOCK" + i + "@@";
    raw = raw
      .replace("<p>" + k + "</p>", function () {
        return h;
      })
      .replace(k, function () {
        return h;
      });
  });
  raw = raw.replace(/SITEUNAVAILABLE(\d+)END/g, function (match, i) {
    return inlineSlots[Number(i)] || match;
  });
  texSlots.forEach(function (m, i) {
    raw = raw.replace("SITETEX" + i + "END", function () {
      return esc(m);
    });
  });
  return raw;
}

var studyStorageKey = "tp26-study-state-test-v1";
function isExcludedStudyPath(path) {
  return /(?:^|\/)(?:Темы|Контрольные)(?:\/|$)/i.test(path || "");
}
function readStudyState() {
  try {
    var value = JSON.parse(localStorage.getItem(studyStorageKey) || "{}");
    return {
      favorites: Array.isArray(value.favorites) ? value.favorites : [],
      lastRead: value.lastRead || null,
    };
  } catch (e) {
    return { favorites: [], lastRead: null };
  }
}
var studyState = readStudyState();
function saveStudyState() {
  try {
    localStorage.setItem(studyStorageKey, JSON.stringify(studyState));
  } catch (e) {}
}
function studyDocExists(item) {
  var s = manifest.find(function (x) {
    return x.id === item.subjectId;
  });
  return !!(
    !isExcludedStudyPath(item.path) &&
    s &&
    (s.documentsIndex || []).some(function (d) {
      return d.path === item.path;
    })
  );
}
function studySectionExists(item) {
  var s = manifest.find(function (x) {
    return x.id === item.subjectId;
  });
  return !!(
    !["Темы", "Контрольные"].includes(item.category) &&
    s &&
    (s.categories || []).indexOf(item.category) >= 0
  );
}
function studyDocUrl(item) {
  return (
    base +
    encodeURIComponent(item.subjectId) +
    "/#doc/" +
    encodeURIComponent(item.path)
  );
}
function studySectionUrl(item) {
  return (
    base +
    encodeURIComponent(item.subjectId) +
    "/#section/" +
    encodeURIComponent(item.category)
  );
}
function studyFavorites(subjectFilter) {
  return studyState.favorites.filter(function (item) {
    return (
      (!subjectFilter || item.subjectId === subjectFilter) &&
      (item.type === "section"
        ? studySectionExists(item)
        : studyDocExists(item))
    );
  });
}
function studyFavoriteIndex(subjectFilter) {
  return studyFavorites(subjectFilter)
    .filter(function (item) {
      return item.type !== "section";
    })
    .map(function (item, index) {
      return { item: item, index: index };
    });
}
function isStudyFavorite(subjectFilter, path) {
  return studyState.favorites.some(function (item) {
    return (
      item.type !== "section" &&
      item.subjectId === subjectFilter &&
      item.path === path
    );
  });
}
function isSectionFavorite(subjectFilter, category) {
  return studyState.favorites.some(function (item) {
    return (
      item.type === "section" &&
      item.subjectId === subjectFilter &&
      item.category === category
    );
  });
}
function updateStudyFavorite(item) {
  var index = studyState.favorites.findIndex(function (saved) {
    return (
      saved.type !== "section" &&
      saved.subjectId === item.subjectId &&
      saved.path === item.path
    );
  });
  if (index >= 0) studyState.favorites.splice(index, 1);
  else
    studyState.favorites.unshift({
      type: "document",
      subjectId: item.subjectId,
      subjectTitle: item.subjectTitle,
      path: item.path,
      title: item.title,
      savedAt: Date.now(),
    });
  saveStudyState();
  return index < 0;
}
function toggleSectionFavorite(item) {
  var index = studyState.favorites.findIndex(function (saved) {
    return (
      saved.type === "section" &&
      saved.subjectId === item.subjectId &&
      saved.category === item.category
    );
  });
  if (index >= 0) studyState.favorites.splice(index, 1);
  else
    studyState.favorites.unshift({
      type: "section",
      subjectId: item.subjectId,
      subjectTitle: item.subjectTitle,
      category: item.category,
      title: item.category,
      savedAt: Date.now(),
    });
  saveStudyState();
  return index < 0;
}
function removeStudyFavorite(subjectFilter, path, type, category) {
  studyState.favorites = studyState.favorites.filter(function (item) {
    return !(
      item.subjectId === subjectFilter &&
      (type === "section"
        ? item.type === "section" && item.category === category
        : item.type !== "section" && item.path === path)
    );
  });
  saveStudyState();
}
function findGlobalDoc(target) {
  target = target
    .split("#")[0]
    .replace(/\\/g, "/")
    .replace(/\.md$/i, "")
    .normalize("NFC");
  var matches = [];
  manifest.forEach(function (s) {
    (s.documentsIndex || []).forEach(function (d) {
      if (isExcludedStudyPath(d.path)) return;
      var p = d.path.replace(/\.md$/i, "").normalize("NFC");
      if (
        d.title.normalize("NFC") === target ||
        p === target ||
        p.endsWith("/" + target)
      )
        matches.push({
          subject: s,
          path: d.path,
          title: d.title,
          hidden: d.hidden,
        });
    });
  });
  return matches.length === 1 ? matches[0] : null;
}
function sequenceMeta(d) {
  var parent = d.path.slice(0, d.path.lastIndexOf("/")),
    m = d.title.match(
      /^(Билет|Лекция|Практика|Задача|Тема|Вопрос|Карточка|Занятие|Упражнение|Задание)\s*(?:№\s*)?0*(\d+(?:[–-]\d+)?)/i,
    );
  if (!m) {
    var numbered = d.title.match(/^(?:№\s*)?0*(\d{1,3})\s*[—–-]/);
    if (numbered && !/^00\s*[—–-]\s*(?:Карта|Список)/i.test(d.title))
      m = ["", "номер", numbered[1]];
  }
  if (!m) return null;
  var kind = m[1].toLocaleLowerCase("ru"),
    number = parseInt(m[2].split(/[–-]/)[0], 10);
  if (!Number.isFinite(number)) return null;
  var family = kind === "билет" ? "Билеты" : d.category || "Материалы";
  return {
    key: family + "|" + parent + "|" + kind,
    kind: kind,
    number: number,
    title: d.title,
  };
}
function explicitNextDoc(d) {
  var m = d.content.match(/→\s*\[\[([^\]|#]+)\|Следующий материал\]\]\s*$/m);
  if (!m) return null;
  var target = findDoc(m[1], d);
  return target && !target.hidden ? target : null;
}
function inferredNextDoc(d) {
  var meta = sequenceMeta(d);
  if (!meta) return null;
  var candidates = visible
    .map(function (item) {
      return { doc: item, meta: sequenceMeta(item) };
    })
    .filter(function (x) {
      return (
        x.meta &&
        x.meta.key === meta.key &&
        (x.meta.number > meta.number ||
          (x.meta.number === meta.number && x.meta.title > d.title))
      );
    })
    .sort(function (a, b) {
      return (
        a.meta.number - b.meta.number ||
        a.meta.title.localeCompare(b.meta.title, "ru")
      );
    });
  return candidates.length ? candidates[0].doc : null;
}
function nextDocument(d) {
  return explicitNextDoc(d) || inferredNextDoc(d);
}
function isMatanExamTicketPage(doc) {
  return (
    subject.id === "matan" &&
    /^Экзамены и коллоквиумы\/Экзамен — подготовка\/(?:0[123] — |Повторение коллоквиума\/)/.test(
      doc.path,
    )
  );
}
function examStageKind(title) {
  const label = title.trim().replace(/^\d+\.\s*/, "");
  const namedPart = label.match(
    /\s[—–]\s(дано|тогда|(?:короткое|краткое|полное) доказательство)$/i,
  );
  if (namedPart) return examStageKind(namedPart[1]);
  if (
    /^(Тогда|Утверждение|Требуется доказать|Формулировка|Определение(?:\s+\d+)?|Равносильно|Равносильная запись через отношение|Вывод|Следствие)(?=\s*[:.]|$)/i.test(
      label,
    )
  )
    return "statement";
  if (
    /^(?:(?:Полное|Короткое|Краткое)\s+)?Доказательство(?=\s|[:.]|$)/i.test(
      label,
    )
  )
    return "proof";
  if (
    /^(Дано|Контекст|Маршрут(?: доказательства)?|Общая схема|(?:Мини[-‑–]?)?Пример(?: из лекции)?|Примеры|Контрпример|Смысл|Важно|Замечание|Дополнение|Справка)(?=\s*[:.]|$)/i.test(
      label,
    )
  )
    return "support";
  return "";
}
function styleUnlabeledDefinition(body) {
  const formulation = [];
  for (const node of body.children) {
    if (
      !formulation.length &&
      node.matches("h1,h2,h3,h4,h5,h6,.callout-block.warning")
    )
      continue;
    if (
      node.matches(
        ".exam-stage,.callout-block,.embedded-inline,h1,h2,h3,h4,h5,h6,hr,details",
      ) ||
      /^Источники?\s*:/i.test(node.textContent.trim())
    )
      break;
    formulation.push(node);
  }
  if (!formulation.some((node) => node.textContent.trim())) return;
  const panel = document.createElement("div");
  panel.className = "exam-stage exam-stage-statement";
  formulation[0].before(panel);
  panel.append(...formulation);
}
function hideRepeatedExamTitle(root) {
  const headingKey = (text) =>
    text
      .normalize("NFC")
      .toLowerCase()
      .trim()
      .replace(/^\d+(?:\.\d+)*[.)]?\s+/u, "")
      .replace(
        /\s+[-–—]\s+(?:определение|определения|формулировка|формулировки)[.!]?$/u,
        "",
      )
      .replace(/, е[ёе] координатные функции$/u, " и координатные функции")
      .replace(/,|\s+и\s+/gu, " ")
      .replace(/[.!]+$/u, "")
      .replace(/\s+/gu, " ")
      .trim();
  for (const ticket of root.querySelectorAll("details.callout")) {
    const title = ticket.querySelector(":scope > summary");
    const body = ticket.querySelector(":scope > .callout-body");
    if (!title || !body) continue;
    const key = headingKey(title.textContent);
    for (const part of [body, ...body.querySelectorAll(".embedded-inline")]) {
      const first = part.firstElementChild;
      if (
        first?.matches("h1,h2,h3,h4,h5,h6") &&
        headingKey(first.textContent) === key
      )
        first.remove();
    }
  }
}
function styleExamTicketStages(root) {
  hideRepeatedExamTitle(root);
  for (const block of root.querySelectorAll(".callout-block")) {
    const title = block.querySelector(":scope > .callout-block-title");
    const kind = title && examStageKind(title.textContent);
    if (kind) block.classList.add("exam-stage-" + kind);
  }
  for (const body of root.querySelectorAll(
    ".callout-body, details.definition .embedded-inline",
  )) {
    const definition = Boolean(body.closest("details.definition"));
    let stage;
    for (const node of Array.from(body.children)) {
      const label = node.matches("p") && node.firstElementChild;
      const bold = label && label.matches("strong");
      const standalone =
        bold && node.textContent.trim() === label.textContent.trim();
      const embeddedHeading =
        definition &&
        body.classList.contains("embedded-inline") &&
        node.matches("h2,h3,h4,h5,h6");
      const definitionHeading =
        definition &&
        standalone &&
        /^(?:\d+\.\s+|Точка разрыва$|Классификация разрывов$|Коэффициенты$|Нюанс терминологии$)/i.test(
          label.textContent.trim(),
        );
      const inlineDefinition =
        definition &&
        bold &&
        !standalone &&
        /^(?:Определение|Точка разрыва)[.:]$/i.test(label.textContent.trim());
      const headingKind = standalone
        ? examStageKind(label.textContent)
        : embeddedHeading
          ? examStageKind(node.textContent)
          : "";
      const kind =
        headingKind ||
        (embeddedHeading || definitionHeading || (inlineDefinition && !stage)
          ? "statement"
          : "");
      if (kind) {
        stage = document.createElement("div");
        stage.className = "exam-stage exam-stage-" + kind;
        if (!inlineDefinition) node.classList.add("exam-stage-title");
        node.before(stage);
      } else if (
        node.matches("h1,h2,h3,h4,h5,h6,hr,.callout-block,details") ||
        (bold && /^Источники?\s*:/i.test(label.textContent.trim()))
      ) {
        stage = null;
      }
      // Bold sublabels belong to the current stage until a section boundary.
      if (stage) stage.append(node);
    }
    for (const section of body.querySelectorAll(":scope > .exam-stage")) {
      const title = section.firstElementChild;
      if (
        section.childElementCount === 1 &&
        title.classList.contains("exam-stage-title")
      ) {
        title.classList.remove("exam-stage-title");
        section.replaceWith(title);
      }
    }
    if (definition) styleUnlabeledDefinition(body);
  }
}
function mountColloquiumTickets(doc) {
  if (!isMatanExamTicketPage(doc)) return;
  const prose = content.querySelector(".prose");
  prose.classList.add("exam-ticket-prose");
  styleExamTicketStages(prose);
  const link = Array.from(prose.querySelectorAll('a[href^="#doc/"]')).find(
    (candidate) =>
      candidate.textContent.trim() === "Повторить билеты с коллоквиума",
  );
  if (!link) return;
  const repeat = map.get(
    decodeURIComponent(link.getAttribute("href").slice(5)),
  );
  if (!repeat) return;
  const firstCard = repeat.content.indexOf("\n> [!");
  if (firstCard < 0) return;
  const button = document.createElement("button");
  button.type = "button";
  button.className = "exam-repeat-toggle";
  button.setAttribute("aria-expanded", "false");
  const list = document.createElement("div");
  list.id = "exam-colloquium-repeat";
  list.className = "exam-repeat-list";
  list.hidden = true;
  button.setAttribute("aria-controls", list.id);
  button.textContent = "Показать билеты с коллоквиума";
  list.innerHTML = render(repeat.content.slice(firstCard + 1), 0, [], repeat);
  styleExamTicketStages(list);
  button.onclick = () => {
    list.hidden = !list.hidden;
    button.setAttribute("aria-expanded", String(!list.hidden));
    button.textContent =
      (list.hidden ? "Показать" : "Скрыть") + " билеты с коллоквиума";
    if (!list.hidden) typesetMath(list);
    updateNextNavigation(doc);
  };
  link.parentElement.replaceWith(button, list);
}
function ticketCards(d) {
  var standaloneTicket = /^Билет\s*(?:№\s*)?\d+/i.test(d.title);
  if (
    standaloneTicket ||
    !/(?:экзамен|коллоквиум|билеты)/i.test(d.path + " " + d.title)
  )
    return [];
  return Array.prototype.slice.call(
    content.querySelectorAll(
      ".prose > details.callout, .prose > .callout-block, .prose > details.embed-card, .exam-repeat-list:not([hidden]) > details.callout",
    ),
  );
}
function updateNextNavigation(d) {
  var next = nextDocument(d),
    cards = ticketCards(d),
    hasCards = cards.length > 1;
  if (!next && !hasCards) {
    clearNextNavigation();
    return;
  }
  nextMaterialButton.hidden = false;
  nextMaterialButton.disabled = false;
  var meta = sequenceMeta(d),
    label = hasCards
      ? "Следующая карточка"
      : meta && meta.kind === "билет"
        ? "Следующий билет"
        : "Следующий материал";
  nextMaterialButton.innerHTML =
    '<span class=\"next-label\">' +
    label +
    '</span><span aria-hidden=\"true\">→</span>';
  nextMaterialButton.setAttribute(
    "aria-label",
    hasCards
      ? "Перейти к следующей карточке билета"
      : (meta && meta.kind === "билет"
          ? "Открыть следующий билет: "
          : "Открыть следующий материал: ") + (next ? next.title : ""),
  );
  nextMaterialButton.title = hasCards
    ? "Следующая карточка билета"
    : next
      ? (meta && meta.kind === "билет"
          ? "Следующий билет: "
          : "Следующий материал: ") + next.title
      : "";
  nextMaterialButton.onclick = function () {
    if (currentDoc !== d) return;
    var items = ticketCards(d),
      threshold = topbar.getBoundingClientRect().height + 12,
      target = items.find(function (item) {
        return item.getBoundingClientRect().top > threshold + 10;
      });
    if (target) {
      if (target.tagName === "DETAILS") target.open = true;
      window.scrollTo({
        top:
          window.scrollY +
          target.getBoundingClientRect().top -
          topbar.getBoundingClientRect().height -
          14,
        behavior: "smooth",
      });
      return;
    }
    if (next) {
      openDoc(next.path);
      return;
    }
    clearNextNavigation();
  };
}

function typesetMath(node, done) {
  if (!node) {
    if (done) done();
    return;
  }
  var tries = 0;
  function run() {
    if (window.MathJax && window.MathJax.typesetPromise) {
      // MathJax 3 respects mathjax_ignore while walking the DOM. Keep
      // summaries visible; scan collapsed bodies only when they are opened.
      const scopes = node.querySelectorAll("details.callout > .callout-body,.exam-repeat-list");
      for (const scope of scopes) {
        const hidden = scope.classList.contains("exam-repeat-list")
          ? scope.hidden
          : !scope.parentElement.open;
        scope.classList.toggle("mathjax_ignore", hidden);
      }
      if (node.classList.contains("exam-repeat-list"))
        node.classList.toggle("mathjax_ignore", node.hidden);
      window.MathJax.typesetPromise([node])
        .then(function () {
          // Fit modestly wide formulas, but keep long derivations readable and scrollable.
          for (const expression of node.querySelectorAll(
            'mjx-container[display=true]>svg[width$="ex"]',
          )) {
            const original = parseFloat(expression.getAttribute("width"));
            if (original > 0)
              expression.style.maxWidth = "max(100%, " + original * 0.8 + "ex)";
          }
          if (done) done();
        })
        .catch(function () {
          if (done) done();
        });
      return;
    }
    if (tries++ < 50) setTimeout(run, 100);
    else if (done) done();
  }
  run();
}
document.addEventListener(
  "toggle",
  function (e) {
    if (e.target && e.target.matches("details[open]"))
      setTimeout(function () {
        typesetMath(e.target);
      }, 80);
  },
  true,
);
