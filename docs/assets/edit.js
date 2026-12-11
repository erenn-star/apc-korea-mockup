/* 편집 모드
   - 내 맥(scripts/serve.py)에서: 저장하면 data/<파일>.json 이 바로 바뀜
   - 웹(GitHub Pages)에서: '편집하기'로 GitHub 토큰을 한 번 넣으면, 저장할 때마다 저장소에 커밋되고 1분쯤 뒤 모두에게 반영
   고치는 법: 점선 밑줄 글자는 눌러서 바로, ✎ 버튼은 그 항목의 모든 칸(날짜, 상태, 출처 등)을 폼으로 */
(function () {
  "use strict";
  const APC = window.APC;
  if (!APC) return;
  const KR = APC.KR;
  const CFG = window.APC_CONFIG || {};
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const E = APC.ENUMS;
  const FILES = ["meta", "regulation", "companies", "vasps", "news", "decisions"];

  let backend = null; // "local" | "github"

  /* ---------- 경로 ---------- */
  const split = (path) => String(path).split(".").map((k) => (/^\d+$/.test(k) ? Number(k) : k));
  const getAt = (parts) => parts.reduce((o, k) => (o == null ? o : o[k]), KR);
  const setAt = (parts, val) => { const o = getAt(parts.slice(0, -1)); o[parts[parts.length - 1]] = val; };
  const FILE_LABEL = { meta: "기본 정보", regulation: "규제", companies: "기업", vasps: "라이선스", news: "뉴스", decisions: "결정 메모" };

  /* ---------- 저장 ---------- */
  const pending = new Set();
  let flushTimer = null, chain = Promise.resolve(), lastHint = "";
  function save(file, hint) {
    if (hint) lastHint = hint;
    if (backend === "local") return saveLocal(file);
    if (backend !== "github") return toast("편집 권한이 없어요. '편집하기'로 먼저 로그인하세요.", true);
    pending.add(file);
    toast("저장 중…");
    clearTimeout(flushTimer);
    flushTimer = setTimeout(() => { const files = Array.from(pending); pending.clear(); chain = chain.then(() => commitGitHub(files)); }, 500);
  }
  async function saveLocal(file) {
    try {
      const res = await fetch("/api/save", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ file, data: KR[file] }) });
      const out = await res.json();
      if (!out.ok) throw new Error(out.error || "저장 실패");
      toast(`저장됨, ${out.file}, ${out.at}`);
    } catch (e) {
      toast("저장하지 못했어요: " + e.message, true);
    }
  }
  const krJs = () => "/* 자동 생성: scripts/build-data.py. 직접 고치지 말고 data/*.json 을 고치세요. */\nwindow.KR = "
    + JSON.stringify(Object.fromEntries(FILES.map((f) => [f, KR[f] || {}]))) + ";\n";
  async function gh(method, path, body) {
    const r = await fetch(`https://api.github.com/repos/${CFG.repo}${path}`, {
      method, cache: "no-store",
      headers: { Authorization: "Bearer " + CFG.token, Accept: "application/vnd.github+json", "Content-Type": "application/json" },
      body: body ? JSON.stringify(body) : undefined,
    });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) { const e = new Error(j.message || `GitHub ${r.status}`); e.status = r.status; throw e; }
    return j;
  }
  async function commitGitHub(files, attempt = 1) {
    try {
      const ref = await gh("GET", `/git/ref/heads/${CFG.branch}`);
      const head = ref.object.sha;
      const commit = await gh("GET", `/git/commits/${head}`);
      const tree = await gh("POST", "/git/trees", {
        base_tree: commit.tree.sha,
        tree: files.map((f) => ({ path: `data/${f}.json`, mode: "100644", type: "blob", content: JSON.stringify(KR[f], null, 2) + "\n" }))
          .concat([{ path: "docs/data/kr.js", mode: "100644", type: "blob", content: krJs() }]),
      });
      const msg = `웹 편집: ${files.map((f) => `data/${f}.json`).join(", ")}${lastHint ? `\n\n${lastHint}` : ""}`;
      const next = await gh("POST", "/git/commits", { message: msg, tree: tree.sha, parents: [head] });
      await gh("PATCH", `/git/refs/heads/${CFG.branch}`, { sha: next.sha });
      lastHint = "";
      toast(`저장됨, GitHub에 반영, 1분쯤 뒤 모두에게 보여요`);
    } catch (e) {
      if (attempt < 3 && (e.status === 409 || e.status === 422)) return commitGitHub(files, attempt + 1);
      toast(e.status === 401 || e.status === 403 || e.status === 404 ? "저장 권한이 없어요. 토큰의 저장소와 'Contents: 읽기/쓰기' 권한을 확인하세요." : "저장하지 못했어요: " + e.message, true);
    }
  }
  let toastTimer;
  function toast(msg, bad) {
    let t = $("#edToast");
    if (!t) { t = document.createElement("div"); t.id = "edToast"; document.body.appendChild(t); }
    t.textContent = msg;
    t.className = "ed-toast show" + (bad ? " bad" : "");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => (t.className = "ed-toast"), bad ? 6000 : 2200);
  }

  /* ---------- 켜고 끄기 ---------- */
  function setEdit(on) {
    if (on && document.body.classList.contains("rq-on")) { const r = $("#rqBtn"); if (r) r.click(); }
    document.body.classList.toggle("edit-on", on);
    const b = $("#editBtn");
    if (b) b.setAttribute("aria-pressed", on);
    try { localStorage.setItem("apc-edit", on ? "1" : ""); } catch (e) {}
    applyEditable();
  }
  function applyEditable() {
    const on = document.body.classList.contains("edit-on");
    $$("[data-edit]").forEach((el) => {
      if (on) { if (!el.isContentEditable) { el.setAttribute("contenteditable", "plaintext-only"); el.spellcheck = false; } }
      else el.removeAttribute("contenteditable");
    });
  }
  new MutationObserver(() => { if (document.body.classList.contains("edit-on")) applyEditable(); }).observe(document.body, { childList: true, subtree: true });

  /* ---------- 글자 바로 고치기 ---------- */
  document.addEventListener("focusin", (e) => {
    const el = e.target.closest && e.target.closest("[data-edit]");
    if (el && document.body.classList.contains("edit-on")) el.dataset.before = el.textContent;
  });
  document.addEventListener("focusout", (e) => {
    const el = e.target.closest && e.target.closest("[data-edit]");
    if (!el || !document.body.classList.contains("edit-on")) return;
    const parts = split(el.dataset.edit);
    const now = el.textContent.replace(/ /g, " ").trim();
    const old = getAt(parts);
    if (el.dataset.before === el.textContent || now === (old == null ? "" : String(old))) return;
    setAt(parts, typeof old === "number" && /^-?\d+(\.\d+)?$/.test(now) ? Number(now) : now === "" && old == null ? null : now);
    save(parts[0], `${parts.slice(1).join(".")}: ${String(old == null ? "" : old).slice(0, 40)} → ${now.slice(0, 40)}`);
    if (parts[0] === "meta") APC.rerenderHeader();
  });
  document.addEventListener("keydown", (e) => {
    const el = e.target.closest && e.target.closest("[data-edit]");
    if (!el || !document.body.classList.contains("edit-on")) return;
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); el.blur(); }
    if (e.key === "Escape") { el.textContent = el.dataset.before || el.textContent; el.blur(); }
    // 버튼 안의 글자에서 스페이스가 버튼을 누르지 않게
    if (e.key === " ") e.stopPropagation();
  }, true);
  // 편집 모드에서는 고칠 글자를 눌러도 링크, 접기 동작이 일어나지 않게
  document.addEventListener("click", (e) => {
    if (!document.body.classList.contains("edit-on")) return;
    const ed = e.target.closest("[data-edit]");
    const btn = e.target.closest(".ed-btn");
    if (ed || btn) {
      const a = e.target.closest("a");
      if (a) e.preventDefault();
      if (btn) { e.preventDefault(); e.stopPropagation(); openItem(btn.dataset.editItem); }
      else e.stopPropagation();
    }
  }, true);

  /* ---------- 항목 편집 폼 ---------- */
  const LABEL = {
    id: "ID", title: "제목", name: "이름", name_ko: "한국어 이름", name_en: "영문 이름", date: "날짜", status: "상태", topics: "주제",
    summary: "요약", detail: "상세 메모", effective: "시행일", issuer: "발행 기관", bill_no: "의안번호", stage: "입법 단계", steps: "단계(한 줄에 하나)",
    current: "현재 단계 번호(0 발의, 1 심사, 2 통과, 3 공포, 4 시행)", source: "출처", fp: "포필러스 해설", url: "링크", outlet: "매체", kind: "종류", companies: "언급 기업(한 줄에 하나)",
    now: "지금 강도", next: "시행 후 강도(시행 중이면 비움)", key_label: "첫 행 이름", key: "첫 행 내용", note: "비고", level: "등급", reason: "근거", target: "평가 대상", q: "질문", individual: "개인", corporate: "법인", domestic: "국내 사업자", foreign: "해외 사업자",
    text: "설명", role: "맡은 일", on_crypto: "디지털자산 관련 권한", abbr: "약칭", one_liner: "한 줄 소개", operator: "운영 법인", category: "카테고리",
    since: "설립 연도", website: "웹사이트", licences: "라이선스", shareholders: "주요 주주", news: "최근 뉴스", sources: "출처 목록", fact: "사실",
    pct: "지분율", short: "관계도 알약의 짧은 표시(지분율, 원화 계좌 등)", logo_fit: "로고 채우기(full이면 여백 없음)", reg_note: "규제상 의미", reported_only: "언론 보도 기준", type: "관계 유형", from_name: "보낸 쪽(행)", to_name: "받는 쪽", to_col: "열(사업 영역)",
    from_type: "보낸 쪽 유형", covers: "다루는 업무", requirements: "요건(한 줄에 하나)", holders_count: "보유사 수", register_url: "공식 등록부",
    regulator: "감독기관", law: "근거법", law_short: "근거법(짧게)", bank: "실명계좌 은행", major_shareholder: "주요 주주", first_registered: "최초 수리일",
    renewed: "갱신일", expires: "만료일", renewal_status: "갱신 상태", fx_transfer_registered: "해외 이전 등록", notes: "메모", tags: "태그(한 줄에 하나)",
    one_line: "한 줄 요약", bullets: "불릿(한 줄에 하나)", story: "전체 이야기(문단마다 한 줄)", headline: "헤더 한 줄",
    future: "미래 일정", year: "연도", new: "신규", cancelled: "말소", holders: "보유", partial: "진행 중인 해", desc: "설명", question: "질문", why: "왜 필요한가", options: "선택지(한 줄에 하나)", current: "지금 시안", priority: "우선순위", decision: "결정 내용", block: "화면 블록", tab: "탭", source_kind: "출처 종류", press_url: "관련 기사 링크", logo: "로고 이미지(경로 또는 링크)", value: "값", label: "라벨", as_of: "기준일",
  };
  const indOpts = () => { const s = cur && E.IND[(getAt(cur.parts) || {}).id]; return s ? Object.fromEntries(Object.entries(s).map(([k, v]) => [k, v[1]])) : null; };
  const OPTS = {
    status: (file, parent) => (file === "decisions" ? { open: "결정 필요", decided: "결정함" } : file === "vasps" ? { under_review: "심사 중", preparing: "준비 중", cancelled: "말소", closed: "영업 종료" }
      : parent && /individual|corporate|domestic|foreign/.test(parent) ? { "가능": "가능", "조건부": "조건부", "불가": "불가", "시행 예정": "시행 예정", "입법 중": "입법 중" }
      : file === "regulation" ? E.STATUS : null),
    level: () => Object.fromEntries(Object.entries(E.LVL).map(([k, v]) => [k, v[0]])),
    now: () => indOpts(),
    next: () => indOpts(),
    kind: (file, parent) => (parent === "source" || parent === "fp" ? { primary: "1차 자료", secondary: "언론 보도" } : file === "news" ? E.KIND : null),
    type: (file) => (file === "companies" ? E.REL_TYPE : null),
    to_col: () => E.REL_COLS,
    from_type: () => E.FT,
    category: (file) => (file === "companies" ? Object.fromEntries((KR.companies.categories || []).map((c) => [c.id, c.name])) : file === "vasps" ? E.VCAT : null),
    licence: (file) => (file === "vasps" ? E.LIC_SHORT : null),
    renewal_status: () => ({ renewed: "갱신 완료", pending: "갱신 심사 중", initial: "최초 기간" }),
    source_kind: () => ({ primary: "1차 자료", secondary: "언론 보도" }),
    priority: () => ({ high: "높음", medium: "보통", low: "낮음" }),
    tab: (file) => (file === "decisions" ? { overview: "개요", companies: "기업", regulation: "규제", licences: "라이선스", news: "뉴스" } : null),
  };
  const MULTI = {
    topics: (file) => (file === "news" ? E.NEWS_TOPIC : file === "regulation" ? E.TOPIC : null),
    licences: (file) => (file === "companies" ? E.CO_LIC : null),
  };
  const isFlat = (o) => o && typeof o === "object" && !Array.isArray(o) && Object.values(o).every((v) => v == null || typeof v !== "object");

  function field(file, key, val, rel, parent) {
    const id = "f_" + rel.replace(/\W/g, "_");
    const lab = `<label for="${id}">${esc(LABEL[key] || key)}<small>${esc(key)}</small></label>`;
    const opt = OPTS[key] && OPTS[key](file, parent);
    if (opt && (typeof val === "string" || val == null)) {
      const keys = Object.keys(opt);
      if (val != null && !keys.includes(val)) keys.push(val);
      return `<div class="ef">${lab}<select id="${id}" data-k="${rel}" data-t="str"><option value="">(없음)</option>${keys.map((k) => `<option value="${esc(k)}" ${k === val ? "selected" : ""}>${esc(opt[k] || k)}</option>`).join("")}</select></div>`;
    }
    const multi = MULTI[key] && MULTI[key](file);
    if (multi && (Array.isArray(val) || val == null)) {
      const cur = Array.isArray(val) ? val : [];
      const keys = Object.keys(multi).concat(cur.filter((x) => !(x in multi)));
      return `<div class="ef">${lab}<div class="ef-multi" data-k="${rel}" data-t="multi">${keys.map((k) => `<label><input type="checkbox" value="${esc(k)}" ${cur.includes(k) ? "checked" : ""}> ${esc(multi[k] || k)}</label>`).join("")}</div></div>`;
    }
    if (key === "fx_transfer_registered" || typeof val === "boolean") {
      return `<div class="ef">${lab}<select id="${id}" data-k="${rel}" data-t="tri"><option value="true" ${val === true ? "selected" : ""}>예</option><option value="false" ${val === false ? "selected" : ""}>아니오</option><option value="null" ${val == null ? "selected" : ""}>모름</option></select></div>`;
    }
    if (typeof val === "number") return `<div class="ef">${lab}<input id="${id}" type="number" step="any" data-k="${rel}" data-t="num" value="${esc(val)}"></div>`;
    if (Array.isArray(val) && val.every((x) => typeof x === "string")) {
      return `<div class="ef">${lab}<textarea id="${id}" data-k="${rel}" data-t="lines" rows="${Math.min(10, Math.max(2, val.length + 1))}">${esc(val.join("\n"))}</textarea></div>`;
    }
    if (isFlat(val) && Object.keys(val).length) {
      return `<fieldset class="ef-group"><legend>${esc(LABEL[key] || key)} <small>${esc(key)}</small></legend>${Object.keys(val).map((k) => field(file, k, val[k], rel + "." + k, key)).join("")}</fieldset>`;
    }
    if (val && typeof val === "object" && !Array.isArray(val) && key === "stage") {
      return `<fieldset class="ef-group"><legend>${esc(LABEL[key])}</legend>${Object.keys(val).map((k) => field(file, k, val[k], rel + "." + k, key)).join("")}</fieldset>`;
    }
    if (val && typeof val === "object") {
      return `<div class="ef">${lab}<textarea id="${id}" class="mono" data-k="${rel}" data-t="json" rows="${Math.min(14, JSON.stringify(val, null, 1).split("\n").length + 1)}">${esc(JSON.stringify(val, null, 2))}</textarea><small class="ef-hint">여러 칸이 있는 목록이라 JSON으로 고칩니다. 따옴표와 쉼표를 지켜 주세요.</small></div>`;
    }
    if (val == null && (key === "source" || key === "fp")) {
      return `<fieldset class="ef-group"><legend>${esc(LABEL[key])} <small>비어 있음</small></legend>${field(file, "title", "", rel + ".title", key)}${field(file, "url", "", rel + ".url", key)}</fieldset>`;
    }
    const s = val == null ? "" : String(val);
    const date = /date|effective|registered|renewed|expires|as_of/.test(key) && /^\d{4}-\d{2}-\d{2}$|^$/.test(s);
    if (date) return `<div class="ef">${lab}<input id="${id}" type="text" placeholder="YYYY-MM-DD" data-k="${rel}" data-t="str" value="${esc(s)}"></div>`;
    if (s.length > 70 || /\n/.test(s) || /summary|detail|text|reason|note|fact|covers|story|role|on_crypto|one_liner|shareholder|desc/.test(key)) {
      return `<div class="ef">${lab}<textarea id="${id}" data-k="${rel}" data-t="str" rows="${Math.min(8, Math.max(2, Math.ceil(s.length / 60)))}">${esc(s)}</textarea></div>`;
    }
    return `<div class="ef">${lab}<input id="${id}" type="text" data-k="${rel}" data-t="str" value="${esc(s)}"></div>`;
  }

  let cur = null; // { parts, file }
  function openItem(path) {
    const parts = split(path);
    const obj = getAt(parts);
    if (!obj || typeof obj !== "object") return;
    cur = { parts, file: parts[0] };
    const parent = getAt(parts.slice(0, -1));
    const inList = Array.isArray(parent);
    const idx = parts[parts.length - 1];
    const keys = Array.isArray(obj) ? null : Object.keys(obj);
    const title = obj.title || obj.name || obj.q || obj.abbr || obj.from_name && `${obj.from_name} → ${obj.to_name}` || (obj.year != null ? String(obj.year) : "") || "항목";
    $("#drawerBody").innerHTML = `
      <div class="ed-head"><span class="chip">${esc(FILE_LABEL[cur.file] || cur.file)}</span><small class="mut mono">data/${esc(cur.file)}.json, ${esc(parts.slice(1).join(" › "))}</small></div>
      <h3 class="ed-title">${esc(String(title).slice(0, 80))}</h3>
      <form id="edForm" class="ed-form" autocomplete="off">
        ${keys ? keys.map((k) => field(cur.file, k, obj[k], k, null)).join("") : field(cur.file, "items", obj, "__self", null)}
        <div class="ed-actions">
          <button type="submit" class="btn">저장</button>
          <button type="button" class="btn ghost" data-ed="cancel">닫기</button>
          ${inList ? `<span class="ed-sp"></span>
          <button type="button" class="ed-mini" data-ed="up" ${idx === 0 ? "disabled" : ""} title="위로">↑</button>
          <button type="button" class="ed-mini" data-ed="down" ${idx === parent.length - 1 ? "disabled" : ""} title="아래로">↓</button>
          <button type="button" class="ed-mini" data-ed="dup" title="바로 아래에 복사본 추가">복제</button>
          <button type="button" class="ed-mini danger" data-ed="del" title="삭제">삭제</button>` : ""}
        </div>
        <p class="ef-hint">저장하면 data/${esc(cur.file)}.json 에 바로 반영됩니다. 실수했으면 Conductor 변경사항에서 되돌리거나 git으로 복구할 수 있어요.</p>
      </form>`;
    $("#drawer").classList.add("open", "ed-mode");
    $("#drawer").setAttribute("aria-hidden", "false");
    $("#drawerBg").classList.add("open");
    const first = $('#edForm [data-k="title"], #edForm [data-k="name"], #edForm [data-k="q"]') || $("#edForm textarea, #edForm input[type=text]");
    if (first) first.focus();
  }
  function collect(obj) {
    const out = JSON.parse(JSON.stringify(obj));
    const setRel = (rel, v) => {
      if (rel === "__self") return v;
      const ps = rel.split(".");
      let o = out;
      ps.slice(0, -1).forEach((k) => { if (o[k] == null || typeof o[k] !== "object") o[k] = {}; o = o[k]; });
      o[ps[ps.length - 1]] = v;
      return null;
    };
    let self = null;
    for (const el of $$("#edForm [data-k]")) {
      const t = el.dataset.t, rel = el.dataset.k;
      let v;
      if (t === "multi") v = $$("input:checked", el).map((x) => x.value);
      else if (t === "num") v = el.value === "" ? null : Number(el.value);
      else if (t === "tri") v = el.value === "true" ? true : el.value === "false" ? false : null;
      else if (t === "lines") v = el.value.split("\n").map((x) => x.trim()).filter(Boolean);
      else if (t === "json") { try { v = JSON.parse(el.value); } catch (e) { throw new Error(`${rel} 칸의 JSON 형식이 맞지 않아요`); } }
      else v = el.value.trim() === "" ? null : el.value.trim();
      const r = setRel(rel, v);
      if (rel === "__self") self = r;
    }
    // 비워 둔 출처, 해설은 null 로
    ["source", "fp"].forEach((k) => { if (out[k] && typeof out[k] === "object" && !out[k].title && !out[k].url) out[k] = null; });
    return self || out;
  }
  function closeEditor() {
    $("#drawer").classList.remove("ed-mode");
    APC.closeDrawer();
    cur = null;
  }
  function afterChange(file, hint) {
    APC.reindex();
    save(file, hint);
    APC.route();
    APC.rerenderHeader();
  }
  document.addEventListener("submit", (e) => {
    if (e.target.id !== "edForm" || !cur) return;
    e.preventDefault();
    const obj = getAt(cur.parts);
    let next;
    try { next = collect(obj); } catch (err) { toast(err.message, true); return; }
    if (Array.isArray(obj)) { obj.splice(0, obj.length, ...next); }
    else { Object.keys(obj).forEach((k) => delete obj[k]); Object.assign(obj, next); }
    const file = cur.file;
    const hint = `${cur.parts.slice(1).join(".")} 항목 수정`;
    closeEditor();
    afterChange(file, hint);
  });
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-ed]");
    if (!b || !cur) return;
    const act = b.dataset.ed;
    const parent = getAt(cur.parts.slice(0, -1));
    const idx = cur.parts[cur.parts.length - 1];
    const file = cur.file;
    if (act === "cancel") return closeEditor();
    if (act === "del") {
      if (!confirm("이 항목을 삭제할까요?")) return;
      parent.splice(idx, 1); closeEditor(); return afterChange(file);
    }
    if (act === "dup") {
      const copy = JSON.parse(JSON.stringify(parent[idx]));
      if (copy.id) copy.id = copy.id + "-copy";
      if (copy.title) copy.title = copy.title + " (복사본)";
      parent.splice(idx + 1, 0, copy);
      const p = cur.parts.slice(0, -1).concat(idx + 1).join(".");
      closeEditor(); afterChange(file);
      return setTimeout(() => openItem(p), 50);
    }
    if (act === "up" || act === "down") {
      const j = act === "up" ? idx - 1 : idx + 1;
      if (j < 0 || j >= parent.length) return;
      [parent[idx], parent[j]] = [parent[j], parent[idx]];
      const p = cur.parts.slice(0, -1).concat(j).join(".");
      closeEditor(); afterChange(file);
      return setTimeout(() => openItem(p), 50);
    }
  });
  $("#drawerX") && $("#drawerX").addEventListener("click", () => $("#drawer").classList.remove("ed-mode"));

  /* ---------- 웹 편집 로그인 ---------- */
  function openLogin() {
    const repoUrl = `https://github.com/${CFG.repo}`;
    const tokenUrl = `https://github.com/settings/personal-access-tokens/new?name=${encodeURIComponent("APC 시안 편집")}&description=${encodeURIComponent("policy 시안 웹 편집용")}&expires_in=90&contents=write`;
    $("#drawerBody").innerHTML = `
      <div class="ed-head"><span class="chip">웹 편집</span></div>
      <h3 class="ed-title">편집하기</h3>
      <p class="sub" style="font-size:15px">고친 내용은 GitHub 저장소 <a class="link ext" href="${repoUrl}" target="_blank" rel="noopener">${esc(CFG.repo)}</a>에 바로 저장돼요. 저장소에 쓸 수 있는 토큰이 한 번 필요해요. 토큰은 이 브라우저에만 저장돼요.</p>
      <ol class="login-steps">
        <li><a class="link ext" href="${tokenUrl}" target="_blank" rel="noopener">GitHub 토큰 만들기</a>를 열어요.</li>
        <li><b>Repository access</b>는 <b>Only select repositories</b>를 고르고 <code>${esc(CFG.repo.split("/")[1] || "")}</code>만 선택해요.</li>
        <li><b>Permissions → Repository permissions → Contents</b>를 <b>Read and write</b>로 바꿔요.</li>
        <li><b>Generate token</b>을 누르고 나온 <code>github_pat_…</code>을 아래에 붙여 넣어요.</li>
      </ol>
      <form id="loginForm" class="ed-form">
        <div class="ef"><label for="ghTok">GitHub 토큰<small>github_pat_…</small></label><input id="ghTok" type="password" autocomplete="off" placeholder="github_pat_..." required></div>
        <div class="ed-actions"><button type="submit" class="btn">확인하고 편집 시작</button><button type="button" class="btn ghost" data-login="cancel">닫기</button></div>
        <p class="ef-hint" id="loginMsg"></p>
      </form>`;
    $("#drawer").classList.add("open", "ed-mode");
    $("#drawerBg").classList.add("open");
    setTimeout(() => $("#ghTok") && $("#ghTok").focus(), 50);
  }
  window.APC_LOGIN = openLogin;
  document.addEventListener("submit", async (e) => {
    if (e.target.id !== "loginForm") return;
    e.preventDefault();
    const tok = $("#ghTok").value.trim();
    const msg = $("#loginMsg");
    msg.textContent = "확인 중…";
    try {
      const r = await fetch(`https://api.github.com/repos/${CFG.repo}/contents/data/meta.json?ref=${CFG.branch}`, { headers: { Authorization: "Bearer " + tok, Accept: "application/vnd.github+json" }, cache: "no-store" });
      if (!r.ok) throw new Error(r.status === 401 ? "토큰이 맞지 않아요." : r.status === 404 ? "이 저장소에 접근할 수 없는 토큰이에요." : `GitHub 응답 ${r.status}`);
      localStorage.setItem("apc-gh-token", tok);
      if (!localStorage.getItem("apc-rq")) localStorage.setItem("apc-edit", "1");
      msg.textContent = "확인됐어요. 최신 내용으로 다시 불러올게요.";
      setTimeout(() => location.reload(), 400);
    } catch (err) { msg.textContent = err.message; }
  });
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-login]");
    if (!b) return;
    if (b.dataset.login === "open") openLogin();
    if (b.dataset.login === "cancel") closeEditor();
    if (b.dataset.login === "logout") {
      if (!confirm("이 브라우저에서 편집 토큰을 지울까요?")) return;
      try { localStorage.removeItem("apc-gh-token"); localStorage.removeItem("apc-edit"); } catch (err) {}
      location.reload();
    }
  });

  /* ---------- 어디에 저장할지 정하고 스위치 노출 ---------- */
  function enable(kind, note) {
    backend = kind;
    const box = $("#editBox");
    if (box) {
      box.hidden = false;
      $("#editNote").innerHTML = note;
    }
    const b = $("#editBtn");
    if (b) { b.hidden = false; b.addEventListener("click", () => setEdit(!document.body.classList.contains("edit-on"))); }
    let on = false;
    try { on = !!localStorage.getItem("apc-edit"); } catch (err) {}
    setEdit(on);
  }
  function offerLogin() {
    const box = $("#editBox");
    if (!box) return;
    // 토큰이 없으면 '문구 편집'(request.js)만 보인다. 토큰 연결은 그 패널에서 연다
    box.hidden = true;
  }
  if (CFG.isLocalServer) {
    fetch("/api/ping", { cache: "no-store" }).then((r) => r.json()).then((j) => { if (j && j.editable) enable("local", "저장 위치: 내 맥 data/*.json"); }).catch(() => {});
  } else if (CFG.repo && location.protocol.startsWith("http")) {
    if (CFG.token && CFG.source === "github") enable("github", `저장 위치: GitHub, <button class="link" data-login="logout">로그아웃</button>`);
    else if (CFG.token && CFG.loadError) { toast("GitHub에서 읽지 못했어요: " + CFG.loadError, true); enable("github", `토큰 확인 필요, <button class="link" data-login="logout">로그아웃</button>`); }
    else offerLogin();
  }
})();
