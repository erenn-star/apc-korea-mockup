/* 문구 편집: 화면의 글을 눌러 고치거나 메모를 남기면 '수정 요청'으로 모인다.
   - 고친 내용은 이 브라우저(localStorage)에 바로 저장되고, 내 화면에는 고친 대로 보인다
   - 보내기: GitHub 토큰이 있으면 docs/data/requests.json 에 커밋, 내 맥 서버면 파일로 저장, 둘 다 없으면 글로 복사
   - 반영: scripts/requests.py 로 목록을 보고 고친 뒤 done 으로 표시하면 화면 목록에서 빠진다
   data/*.json 을 곧장 고치는 예전 편집 모드는 edit.js */
(function () {
  "use strict";
  const APC = window.APC;
  if (!APC) return;
  const KR = APC.KR, CFG = window.APC_CONFIG || {};
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const norm = (s) => String(s == null ? "" : s).replace(/\s+/g, " ").trim();
  const hasWord = (s) => /[\p{L}\p{N}]/u.test(s || "");
  const FILES = ["meta", "regulation", "companies", "vasps", "news", "decisions"];
  const TAB = { overview: "개요", companies: "기업", regulation: "규제", licences: "라이선스", news: "뉴스", plan: "템플릿 구성안", regmap: "규제 지도 안" };
  const REQ_FILE = "docs/data/requests.json";

  /* ---------- 저장소(브라우저) ---------- */
  const LS = "apc-requests";
  let reqs = [];
  try { reqs = JSON.parse(localStorage.getItem(LS) || "[]"); } catch (e) {}
  if (!Array.isArray(reqs)) reqs = [];
  let savedAt = "", storeOk = true;
  function persist() {
    try { localStorage.setItem(LS, JSON.stringify(reqs)); storeOk = true; savedAt = new Date().toTimeString().slice(0, 5); }
    catch (e) { storeOk = false; }
  }
  const flag = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) {} return null; };
  const live = () => reqs.filter((r) => !r.cancelled);
  const byKey = (key) => live().find((r) => r.key === key);
  const unsent = () => reqs.filter((r) => (r.cancelled ? r.sentAt : !r.sentAt || r.updatedAt > r.sentAt));
  const newId = () => Date.now().toString(36).slice(-5) + Math.random().toString(36).slice(2, 5);

  /* ---------- 데이터 위치: 화면 글자가 data/*.json 어디에서 왔는지 ---------- */
  const SKIP_KEY = /^(id|url|logo|logo_fit|website|category|kind|type|from|to|from_company|to_company|from_type|to_col|notes|unverified|vasp_id|status|group|review)$/;
  const byText = new Map();
  function stable(parts) {
    let o = KR, out = "";
    for (const k of parts) {
      const el = o == null ? undefined : o[k];
      out += Array.isArray(o) ? (el && typeof el === "object" && el.id ? `[id=${el.id}]` : `[${k}]`) : (out ? "." : "") + k;
      o = el;
    }
    return out;
  }
  function resolve(path) {
    let o = KR;
    for (const m of String(path).matchAll(/\[id=([^\]]+)\]|\[(\d+)\]|([^.[\]]+)/g)) {
      if (o == null) return undefined;
      o = m[1] ? (Array.isArray(o) ? o.find((x) => x && x.id === m[1]) : undefined) : m[2] ? o[Number(m[2])] : o[m[3]];
    }
    return o;
  }
  function indexSource() {
    byText.clear();
    const walk = (v, parts, key) => {
      if (typeof v === "string") {
        const n = norm(v);
        if (n.length < 2 || SKIP_KEY.test(key) || /^https?:|^\d{4}-\d\d-\d\d$/.test(n)) return;
        if (!byText.has(n)) byText.set(n, []);
        byText.get(n).push(stable(parts));
      } else if (Array.isArray(v)) v.forEach((x, k) => walk(x, parts.concat(k), key));
      else if (v && typeof v === "object") Object.keys(v).forEach((k) => walk(v[k], parts.concat(k), k));
    };
    FILES.forEach((f) => walk(KR[f], [f], f));
  }
  indexSource();
  const fileOf = (path) => `data/${String(path).split(/[.[]/)[0]}.json`;

  /* ---------- 화면에서 고칠 글 찾기 ---------- */
  const ROOTS = [".fb", "#hero", "#view", "#cite", ".siblings", ".ftr", ".rm-wrap"];
  const SKIP_EL = "script,style,svg,img,input,textarea,select,.mono-logo,.ed-btn,.ed-only,.tpl-tag,.pm";
  const INLINE = "b,strong,em,i,br,code,sup,sub,small,mark,a,span.nb";
  const info = new WeakMap();   // 요소 → { key, orig, path, cands, html }
  let blocks = new Map();       // key → [요소]
  let state = { on: false, pick: true, sel: null };

  const tabNow = () => { const t = (location.hash || "#overview").slice(1).split("/")[0]; return TAB[t] ? t : "overview"; };
  function sectionOf(el) {
    const card = el.closest("#cmCard");
    if (card) { const n = $(".cm-card-head strong", card); return { id: "popup:" + norm(n && origText(n)), name: `기업 상세: ${norm(n && origText(n))}` }; }
    if (el.closest(".rm-wrap")) return { id: "relmap", name: "관계도 팝업" };
    const s = el.closest("[data-tpl]");
    if (s) return { id: s.dataset.tpl, name: s.dataset.title || s.dataset.tpl };
    if (el.closest(".page-h")) return { id: "page-h", name: "탭 제목" };
    if (el.closest(".dec-pin")) return { id: "dec", name: "결정 필요 안내" };
    if (el.closest("#hero")) return { id: "hero", name: "맨 위 제목" };
    if (el.closest(".ftr")) return { id: "footer", name: "맨 아래" };
    if (el.closest(".fb")) return { id: "banner", name: "위쪽 띠" };
    return { id: "page", name: "화면" };
  }
  function origText(el) {
    const i = info.get(el);
    if (i) return i.orig;
    const t = document.createElement("template");
    t.innerHTML = el.innerHTML;
    return norm(t.content.textContent);
  }
  function collect(el, out) {
    if (el.matches(SKIP_EL)) return;
    if (info.has(el)) { out.push(el); return; }
    if (el.dataset.edit != null) { if (hasWord(el.textContent)) out.push(el); return; }
    const texts = Array.from(el.childNodes).filter((n) => n.nodeType === 3 && hasWord(n.data));
    if (texts.length) {
      const simple = Array.from(el.children).every((c) => c.matches(INLINE) && !c.querySelector("[data-edit],div,p,ul,button")
        && (c.classList.contains("nb") || !/^[\d,.+\s]+$/.test(c.textContent) || c.tagName === "BR"));
      if (simple) { out.push(el); return; }
      // 글과 다른 요소가 섞인 칸: 글만 따로 감싸서 고칠 수 있게
      texts.forEach((n) => { const s = document.createElement("span"); s.className = "rq-t"; n.replaceWith(s); s.appendChild(n); });
    }
    Array.from(el.children).forEach((c) => collect(c, out));
  }
  function describe(el, seen) {
    const orig = norm(el.textContent);
    let path = null, cands = [];
    if (el.dataset.edit) path = stable(el.dataset.edit.split(".").map((k) => (/^\d+$/.test(k) ? Number(k) : k)));
    else {
      const c = byText.get(orig) || [];
      if (c.length === 1) path = c[0];
      else if (c.length > 1) {
        const near = el.closest("[data-co],[data-pt]");
        const id = near && (near.dataset.co || near.dataset.pt);
        const hit = id ? c.filter((p) => p.includes(`[id=${id}]`)) : [];
        if (hit.length === 1) path = hit[0]; else cands = c.slice(0, 4);
      }
    }
    const sec = sectionOf(el);
    let key;
    if (path) key = "p:" + path;
    else {
      const base = `t:${tabNow()}:${sec.id}:${orig}`;
      const n = seen.get(base) || 0;
      seen.set(base, n + 1);
      key = base + (n ? "#" + n : "");
    }
    return { key, orig, path, cands, sec, html: el.innerHTML };
  }
  function paint(el) {
    const i = info.get(el), r = byKey(i.key);
    const text = r && r.kind === "text" && r.text !== r.orig ? r.text : null;
    if (text != null) { if (norm(el.textContent) !== norm(text)) el.textContent = text; }
    else if (norm(el.textContent) !== i.orig) el.innerHTML = i.html;
    el.classList.toggle("rq-edited", !!r);
  }
  let observer;
  function scan() {
    if (!state.on) return;
    // 다른 탭으로 옮기면 앞 탭에서 고르던 글을 놓는다(요청에 엉뚱한 탭이 적히지 않게)
    if (state.sel && state.selTab !== tabNow()) { state.sel = null; renderEditor(); }
    observer.disconnect();
    const list = [], seen = new Map();
    ROOTS.forEach((q) => $$(q).forEach((r) => collect(r, list)));
    blocks = new Map();
    list.forEach((el) => {
      const old = info.get(el);
      // 앱이 같은 요소의 글만 바꿔 쓴 경우에는 원래 글을 다시 읽는다
      const changed = old && norm(el.textContent) !== old.orig && !(byKey(old.key) && norm(el.textContent) === norm(byKey(old.key).text));
      if (!old || changed) info.set(el, describe(el, seen));
      else if (old.key.startsWith("t:")) { const b = old.key.replace(/#\d+$/, ""); seen.set(b, (seen.get(b) || 0) + 1); }
      const i = info.get(el);
      el.classList.add("rq-b");
      if (!blocks.has(i.key)) blocks.set(i.key, []);
      blocks.get(i.key).push(el);
      paint(el);
    });
    $$(".rq-area-on").forEach((x) => x.classList.remove("rq-area-on"));
    const areas = live().filter((r) => r.kind === "area" && r.tab === tabNow());
    if (areas.length) {
      const keys = new Set(areas.map((r) => r.key));
      $$("#view [data-tpl], #view .mono-logo, #view img, #view svg").forEach((x) => { if (keys.has(areaOf(x).key)) x.classList.add("rq-area-on"); });
    }
    mark();
    observer.observe(document.body, { childList: true, subtree: true });
    renderStatus();
  }
  let scanT;
  observer = new MutationObserver((ms) => {
    if (ms.every((m) => m.target.closest && m.target.closest("#rqPanel,#edToast"))) return;
    clearTimeout(scanT); scanT = setTimeout(scan, 60);
  });
  function unscan() {
    observer.disconnect();
    $$(".rq-b").forEach((el) => { const i = info.get(el); if (i && norm(el.textContent) !== i.orig) el.innerHTML = i.html; el.classList.remove("rq-b", "rq-edited", "rq-sel"); info.delete(el); });
    $$(".rq-t").forEach((s) => s.replaceWith(...s.childNodes));
    $$(".rq-area-on,.rq-area-sel").forEach((x) => x.classList.remove("rq-area-on", "rq-area-sel"));
    blocks = new Map();
  }
  function mark() {
    $$(".rq-sel,.rq-area-sel").forEach((x) => x.classList.remove("rq-sel", "rq-area-sel"));
    const s = state.sel;
    if (!s) return;
    if (s.kind === "text") (blocks.get(s.key) || []).forEach((x) => x.classList.add("rq-sel"));
    else if (s.el && s.el.isConnected) s.el.classList.add("rq-area-sel");
  }

  /* ---------- 글이 아닌 곳(로고, 그래프, 섹션) ---------- */
  function areaOf(t) {
    const logo = t.closest(".mono-logo") || t.closest("img"), svg = t.closest("svg"), sec = sectionOf(t);
    let el, label;
    if (logo) {
      const box = logo.closest("li,button,a,tr,.cm-card-head,.rm-center") || logo.parentElement;
      el = logo; label = `로고: ${logo.dataset.nm || logo.alt || norm(box ? box.textContent : "").slice(0, 24) || "이름 없음"}`;
    } else if (svg) { el = svg; label = "그림, 그래프"; }
    else { el = t.closest("[data-tpl]") || t.closest("#hero,.ftr,.rm-wrap,#cmCard") || $("#view"); label = el.id === "view" ? "화면 전체" : "섹션 전체"; }
    const secId = el.id === "view" ? "page" : sec.id;
    return { kind: "area", el, label, sec: el.id === "view" ? { id: "page", name: "화면" } : sec, key: `a:${tabNow()}:${secId}:${label}` };
  }

  /* ---------- 고르기 ---------- */
  function selectText(el) {
    const i = info.get(el);
    state.selTab = tabNow();
    state.sel = { kind: "text", key: i.key, orig: i.orig, path: i.path, cands: i.cands, sec: i.sec, el };
    mark(); renderEditor(true);
  }
  function selectArea(a) { state.selTab = tabNow(); state.sel = a; mark(); renderEditor(true); }
  let passing = false;
  // 이미 펼쳐진 줄을 또 눌러 접히지 않게: 고치려고 누른 것으로 본다
  function isOpenToggle(t) {
    if (t.tagName === "SUMMARY") return t.parentElement.open;
    if (t.getAttribute("aria-expanded") === "true") return true;
    if (t.matches("tr")) return t.classList.contains("open");
    return /^(mm|rating|acc|qa)$/.test(t.dataset.act || "") && t.parentElement.classList.contains("open");
  }
  // 줄과 줄 사이를 눌러도 그 글을 고른다
  function nearBlock(t, x, y) {
    if (t.closest("button,.mono-logo,svg,img")) return null;
    return $$(".rq-b", t).filter((el) => { const r = el.getBoundingClientRect(); return x >= r.left && x <= r.right && y >= r.top && y <= r.bottom; })
      .sort((m, n) => m.offsetWidth * m.offsetHeight - n.offsetWidth * n.offsetHeight)[0] || null;
  }
  window.addEventListener("click", (e) => {
    if (!state.on || !state.pick || passing || e.altKey || !e.target.closest) return;
    const t = e.target;
    if (t.closest("#rqPanel,#sidebar,.subnav,.toc-float,.nd-btn,.drawer,.drawer-bg,.menu-btn,.ed-toast")) return;
    const stop = () => { e.preventDefault(); e.stopPropagation(); };
    const act = t.closest("button,summary,tr[data-act]"), link = t.closest("a"), b = t.closest(".rq-b") || nearBlock(t, e.clientX, e.clientY);
    if (b) {
      selectText(b);
      if (act && !link && !isOpenToggle(act)) return; // 접힌 줄이나 필터는 고르면서 동작도 한다
      stop(); return;
    }
    const logo = t.closest(".mono-logo");
    if (t.closest("input,select,textarea") || (act && !logo)) return;
    if (!act || isOpenToggle(act)) stop();
    selectArea(areaOf(t));
  }, true);
  // 편집하는 동안에는 마우스만 올려도 뜨는 팝업을 막는다(눌러서 연다)
  window.addEventListener("mouseover", (e) => { if (state.on && state.pick && e.target.closest && !e.target.closest(".rm-wrap")) e.stopPropagation(); }, true);

  /* ---------- 요청 만들고 고치기 ---------- */
  function upsert(patch) {
    const s = state.sel;
    if (!s) return;
    let r = byKey(s.key);
    const text = patch.text != null ? patch.text : r ? r.text : s.orig;
    const memo = patch.memo != null ? patch.memo : r ? r.memo : "";
    const empty = !memo.trim() && (s.kind === "area" || norm(text) === norm(s.orig));
    if (empty) { if (r) drop(r); }
    else {
      const now = Date.now();
      if (!r) {
        r = { id: newId(), key: s.key, kind: s.kind, tab: tabNow(), hash: location.hash || "#overview", section: s.sec.name, label: s.label || null, path: s.path || null, cands: s.cands && s.cands.length ? s.cands : undefined, orig: s.orig || "", createdAt: now };
        reqs.push(r);
      }
      if (s.kind === "text") r.text = norm(text);
      r.memo = memo.trim(); r.updatedAt = now;
    }
    persist();
    if (s.kind === "text") (blocks.get(s.key) || []).forEach(paint); else if (s.el) s.el.classList.toggle("rq-area-on", !!byKey(s.key));
    renderStatus(); renderList(); renderFoot();
  }
  function drop(r) {
    if (r.sentAt) { r.cancelled = true; r.updatedAt = Date.now(); } else reqs = reqs.filter((x) => x !== r);
    persist();
    if (r.kind === "text") (blocks.get(r.key) || []).forEach(paint); else clearTimeout(scanT), scanT = setTimeout(scan, 30);
  }

  /* ---------- 패널 ---------- */
  let panel;
  function buildPanel() {
    panel = document.createElement("aside");
    panel.id = "rqPanel"; panel.setAttribute("aria-label", "문구 편집");
    panel.innerHTML = `
      <div class="rq-top"><b>문구 편집</b><button class="rq-btn" data-rq="pick"></button><button class="rq-x" data-rq="off" aria-label="닫기">×</button></div>
      <p class="rq-status" id="rqStatus" aria-live="polite"></p>
      <div class="rq-scroll"><div id="rqEditor"></div><div id="rqList"></div></div>
      <div class="rq-foot" id="rqFoot"></div>`;
    document.body.appendChild(panel);
    // 패널 안의 동작이 앱(팝업 닫기, Esc)으로 새지 않게
    ["click", "keydown", "input", "mouseover", "focusin"].forEach((n) => panel.addEventListener(n, (e) => e.stopPropagation()));
    panel.addEventListener("click", onPanelClick);
    panel.addEventListener("input", (e) => {
      if (e.target.id === "rqText") upsert({ text: e.target.value });
      if (e.target.id === "rqMemo") upsert({ memo: e.target.value });
    });
    panel.addEventListener("keydown", (e) => { if (e.key === "Escape") { state.sel = null; mark(); renderEditor(); } });
  }
  function renderStatus() {
    if (!panel) return;
    const n = Array.from(blocks.values()).reduce((a, b) => a + b.length, 0);
    const p = $('[data-rq="pick"]', panel);
    p.textContent = state.pick ? "편집 켜짐" : "편집 꺼짐";
    p.classList.toggle("is-on", state.pick);
    p.title = state.pick ? "누르면 평소처럼 화면을 둘러볼 수 있어요" : "누르면 다시 글을 골라 고칠 수 있어요";
    $("#rqStatus").innerHTML = `<span>이 화면의 글 ${n}</span><span>요청 ${live().length}</span><span>${storeOk ? (savedAt ? `저장됨 ${savedAt}` : "자동 저장") : `<b class="rq-bad">이 브라우저에 저장하지 못해요</b>`}</span>`;
  }
  const crumb = (o) => [TAB[o.tab || tabNow()], o.section || (o.sec && o.sec.name)].filter(Boolean).join(" › ");
  function renderEditor(focus) {
    const box = $("#rqEditor"), s = state.sel;
    if (!s) {
      box.innerHTML = `<div class="rq-hint"><p>고칠 글을 화면에서 누르세요. 로고나 빈 곳을 누르면 메모로 요청할 수 있어요.</p><button class="rq-btn" data-rq="page">이 화면 전체에 메모 남기기</button></div>`;
      return;
    }
    const r = byKey(s.key), el = s.el && s.el.isConnected ? s.el : (blocks.get(s.key) || [])[0];
    const go = el && el.closest && s.kind === "text" && el.closest("a");
    const n = s.kind === "text" ? (blocks.get(s.key) || []).length : 0;
    box.innerHTML = `<div class="rq-card">
      <p class="rq-crumb">${esc(crumb(s))}${s.label ? ` › ${esc(s.label)}` : ""}</p>
      ${s.kind === "text" ? `<p class="rq-src">${s.path ? `${esc(fileOf(s.path))}${n > 1 ? `, 이 화면 ${n}곳에 같이 나와요` : ""}` : "화면에 적힌 문구"}</p>
      <textarea id="rqText" rows="${Math.min(12, Math.max(3, Math.ceil(s.orig.length / 24)))}" aria-label="고칠 글">${esc(r ? r.text : s.orig)}</textarea>` : ""}
      <textarea id="rqMemo" rows="${s.kind === "text" ? 2 : 5}" aria-label="메모" placeholder="${s.kind === "text" ? "메모 (Claude에게 남길 말)" : "여기를 어떻게 바꿀까요? (Claude에게 남길 말)"}">${esc(r ? r.memo : "")}</textarea>
      <div class="rq-row"><button class="rq-btn" data-rq="revert">${s.kind === "text" ? "원래대로" : "메모 지우기"}</button><button class="rq-btn" data-rq="close">닫기</button>${go ? `<button class="rq-btn" data-rq="press">링크 열기</button>` : ""}</div>
      ${s.kind === "text" ? `<details><summary>원래 글</summary><p>${esc(s.orig)}</p></details>` : ""}</div>`;
    if (focus) { const t = $("#rqText") || $("#rqMemo"); t.focus({ preventScroll: true }); t.setSelectionRange(t.value.length, t.value.length); $(".rq-scroll").scrollTop = 0; }
  }
  // 보낸 뒤 원문이 달라졌는지
  function drift(r) {
    if (r.kind !== "text" || !r.path) return "";
    const v = resolve(r.path);
    return typeof v === "string" && norm(v) !== r.orig ? "원문이 바뀌었어요" : "";
  }
  function renderList() {
    const list = live().slice().sort((a, b) => b.updatedAt - a.updatedAt);
    $("#rqList").innerHTML = list.length ? `<h4>요청 ${list.length}</h4>${list.map((r) => {
      const st = drift(r) || (!r.sentAt ? "" : r.updatedAt > r.sentAt ? "보낸 뒤 고침" : "보냄");
      return `<div class="rq-item ${state.sel && state.sel.key === r.key ? "is-sel" : ""}"><button data-rq-go="${esc(r.id)}"><span class="rq-crumb">${esc(crumb(r))}${st ? `<em>${esc(st)}</em>` : ""}</span><span class="rq-new">${r.kind === "text" ? esc(r.text) || "(지움)" : esc(r.label)}</span>${r.memo ? `<span class="rq-memo">메모: ${esc(r.memo)}</span>` : ""}</button><button class="rq-del" data-rq-del="${esc(r.id)}" aria-label="이 요청 지우기">×</button></div>`;
    }).join("")}` : "";
  }
  const canSend = () => (CFG.isLocalServer ? "local" : CFG.token && CFG.repo ? "github" : "");
  function renderFoot(msg, bad) {
    const n = unsent().length, how = canSend();
    $("#rqFoot").innerHTML = `${msg ? `<p class="rq-msg ${bad ? "rq-bad" : ""}" role="status">${esc(msg)}</p>` : ""}
      ${how ? `<button class="rq-btn rq-main" data-rq="send" ${n ? "" : "disabled"}>${n ? `요청 ${n}건 Claude에게 보내기` : "보낼 요청 없음"}</button><button class="rq-btn" data-rq="copy" ${live().length ? "" : "disabled"}>복사</button>`
        : `<button class="rq-btn rq-main" data-rq="copy" ${live().length ? "" : "disabled"}>${live().length ? `요청 ${live().length}건 복사하기` : "보낼 요청 없음"}</button><p class="rq-tip">복사해서 Claude 채팅에 붙여 넣으세요. <button class="rq-link" data-rq="login">GitHub를 연결</button>하면 복사 없이 바로 보낼 수 있어요.</p>`}`;
  }

  /* ---------- 요청 글로 만들기 ---------- */
  function asText(list) {
    const one = (r, k) => [`${k + 1}. [${crumb(r)}${r.label ? " › " + r.label : ""}] #${r.id}`,
      r.path ? `   위치: ${r.path}` : r.kind === "text" ? `   위치: 화면 문구${r.cands ? ` (후보: ${r.cands.join(", ")})` : ""}` : "",
      r.kind === "text" ? `   원래: ${r.orig}` : "",
      r.kind === "text" && norm(r.text) !== r.orig ? `   고침: ${r.text || "(지움)"}` : "",
      r.memo ? `   메모: ${r.memo}` : ""].filter(Boolean).join("\n");
    return `대한민국 시안 수정 요청 ${list.length}건이야. 반영해 줘.\n\n${list.map(one).join("\n\n")}\n`;
  }
  async function copy() {
    const list = live(), text = asText(list);
    let ok = false;
    try { await navigator.clipboard.writeText(text); ok = true; } catch (e) {
      const t = document.createElement("textarea"); t.value = text; panel.appendChild(t); t.select();
      try { ok = document.execCommand("copy"); } catch (e2) {} t.remove();
    }
    if (ok && !canSend()) { const now = Date.now(); list.forEach((r) => { r.sentAt = now; }); reqs = reqs.filter((r) => !r.cancelled); persist(); renderList(); }
    renderFoot(ok ? "복사했어요. Claude 채팅에 붙여 넣으세요." : "복사하지 못했어요.", !ok);
  }

  /* ---------- 보내기 ---------- */
  const strip = (r) => ({ id: r.id, status: r.cancelled ? "cancelled" : "open", kind: r.kind, tab: r.tab, hash: r.hash, section: r.section, label: r.label || undefined, path: r.path || undefined, cands: r.cands, orig: r.orig, text: r.kind === "text" ? r.text : undefined, memo: r.memo || undefined, at: new Date(r.updatedAt).toISOString() });
  function merge(doc, list) {
    const out = doc && Array.isArray(doc.requests) ? doc : { requests: [] };
    list.forEach((r) => { const k = out.requests.findIndex((x) => x.id === r.id), v = strip(r); if (k < 0) { if (!r.cancelled) out.requests.push(v); } else out.requests[k] = v; });
    return out;
  }
  const ghUrl = `https://api.github.com/repos/${CFG.repo}/contents/${REQ_FILE}`;
  const ghHead = () => ({ Authorization: "Bearer " + CFG.token, Accept: "application/vnd.github+json" });
  const b64 = (s) => { const u = new TextEncoder().encode(s); let o = ""; u.forEach((c) => { o += String.fromCharCode(c); }); return btoa(o); };
  const unb64 = (s) => new TextDecoder().decode(Uint8Array.from(atob(String(s).replace(/\s/g, "")), (c) => c.charCodeAt(0)));
  async function sendGitHub(list, attempt = 1) {
    const g = await fetch(`${ghUrl}?ref=${CFG.branch}&t=${Date.now()}`, { headers: ghHead(), cache: "no-store" });
    let doc = null, sha;
    if (g.ok) { const j = await g.json(); sha = j.sha; doc = JSON.parse(unb64(j.content)); }
    else if (g.status !== 404) throw Object.assign(new Error(`GitHub 응답 ${g.status}`), { status: g.status });
    const p = await fetch(ghUrl, { method: "PUT", headers: { ...ghHead(), "Content-Type": "application/json" }, body: JSON.stringify({ message: `수정 요청 ${list.length}건`, branch: CFG.branch, sha, content: b64(JSON.stringify(merge(doc, list), null, 2) + "\n") }) });
    if ((p.status === 409 || p.status === 422) && attempt < 3) return sendGitHub(list, attempt + 1);
    if (!p.ok) throw Object.assign(new Error(`GitHub 응답 ${p.status}`), { status: p.status });
  }
  async function sendLocal(list) {
    const p = await fetch("/api/requests", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ requests: list.map(strip) }) });
    const j = await p.json();
    if (!j.ok) throw new Error(j.error || "저장 실패");
  }
  let sending = false;
  async function send() {
    const list = unsent();
    if (!list.length || sending) return;
    sending = true;
    const stamp = Date.now();
    renderFoot("보내는 중이에요.");
    try {
      await (canSend() === "local" ? sendLocal(list) : sendGitHub(list));
      list.forEach((r) => { r.sentAt = stamp; });
      reqs = reqs.filter((r) => !r.cancelled);
      persist(); renderList(); renderFoot("보냈어요. Claude에게 '요청 반영해 줘'라고 하면 돼요.");
    } catch (e) {
      renderFoot([401, 403, 404].includes(e.status) ? "보낼 권한이 없어요. 복사해서 붙여 넣거나 GitHub를 다시 연결하세요." : "보내지 못했어요. 요청은 그대로 남아 있어요.", true);
    }
    sending = false;
  }
  // 반영이 끝난 요청을 목록에서 뺀다
  async function sync() {
    try {
      const r = canSend() === "github"
        ? await fetch(`${ghUrl}?ref=${CFG.branch}&t=${Date.now()}`, { headers: { ...ghHead(), Accept: "application/vnd.github.raw+json" }, cache: "no-store" })
        : await fetch("data/requests.json?t=" + Date.now(), { cache: "no-store" });
      if (r.ok) {
        const done = new Map(((await r.json()).requests || []).filter((x) => x.status === "done").map((x) => [x.id, x]));
        reqs = reqs.filter((q) => !(done.has(q.id) && (q.updatedAt || 0) <= (q.sentAt || 0)));
      }
    } catch (e) {}
    // 메모 없이 글만 고친 요청은 원본이 이미 그 글이면 반영된 것
    reqs = reqs.filter((q) => !(q.kind === "text" && q.path && !q.memo && norm(resolve(q.path)) === norm(q.text)));
    persist();
    if (state.on) { scan(); renderList(); renderFoot(); }
  }

  /* ---------- 요청 자리로 가기 ---------- */
  function reveal(el) {
    for (let p = el; p && p !== document.body; p = p.parentElement) {
      if (p.tagName === "DETAILS") p.open = true;
      if (p.hidden && p.tagName === "LI") p.hidden = false;
      if (p.matches("tr.cid-d") && p.previousElementSibling) p.previousElementSibling.classList.add("open");
      if (p.matches(".mm-body")) { p.parentElement.classList.add("open"); p.inert = false; }
      const par = p.parentElement;
      if (par && Array.from(par.children).some((c) => /^(rating|acc|qa)$/.test(c.dataset.act || ""))) par.classList.add("open");
    }
    el.scrollIntoView({ block: "center", behavior: "smooth" });
  }
  function goTo(r) {
    const open = () => {
      scan();
      const el = (blocks.get(r.key) || [])[0];
      if (el) { selectText(el); reveal(el); }
      else {
        const a = r.kind === "area" ? $$("#view [data-tpl], #view .mono-logo, #view img, #view svg").map(areaOf).find((x) => x.key === r.key) : null;
        if (a) { selectArea(a); reveal(a.el); }
        // 접힌 목록이나 팝업 안이라 지금 화면에 없을 때도 내용은 고칠 수 있게
        else { state.selTab = tabNow(); state.sel = { kind: r.kind, key: r.key, orig: r.orig, path: r.path, sec: { name: r.section }, label: r.label, tab: r.tab, el: r.kind === "area" && r.section === "화면" ? $("#view") : null }; mark(); renderEditor(true); }
      }
      renderList();
    };
    if ((location.hash || "#overview") !== r.hash) { APC.go(r.hash); setTimeout(open, 350); } else open();
  }
  function onPanelClick(e) {
    const b = e.target.closest("button");
    if (!b) return;
    const find = (id) => reqs.find((r) => r.id === id);
    if (b.dataset.rqGo) { const r = find(b.dataset.rqGo); if (r) goTo(r); return; }
    if (b.dataset.rqDel) { const r = find(b.dataset.rqDel); if (r) { drop(r); renderStatus(); renderList(); renderEditor(); renderFoot(); } return; }
    const s = state.sel;
    switch (b.dataset.rq) {
      case "off": return toggle(false);
      case "pick": state.pick = !state.pick; document.body.classList.toggle("rq-pick", state.pick); return renderStatus();
      case "page": return selectArea({ kind: "area", el: $("#view"), label: "화면 전체", sec: { id: "page", name: "화면" }, key: `a:${tabNow()}:page:화면 전체` });
      case "close": state.sel = null; mark(); renderEditor(); return renderList();
      case "revert": { const r = s && byKey(s.key); if (r) drop(r); renderStatus(); renderEditor(true); renderList(); return renderFoot(); }
      case "press": { const a = s && s.el && s.el.closest("a"); if (a) { passing = true; a.click(); passing = false; } return; }
      case "copy": return copy();
      case "send": return send();
      case "login": if (window.APC_LOGIN) window.APC_LOGIN(); return;
    }
  }

  /* ---------- 켜고 끄기 ---------- */
  function toggle(on) {
    state.on = on;
    flag("apc-rq", on ? "1" : "");
    document.body.classList.toggle("rq-on", on);
    document.body.classList.toggle("rq-pick", on && state.pick);
    const b = $("#rqBtn");
    if (b) b.setAttribute("aria-pressed", on);
    if (on) {
      const old = $("#editBtn"); // 예전 '바로 저장' 편집과 동시에 켜지지 않게
      if (document.body.classList.contains("edit-on") && old) old.click();
      if (!panel) buildPanel();
      panel.hidden = false;
      scan(); renderEditor(); renderList(); renderFoot(); sync();
    } else { state.sel = null; unscan(); if (panel) panel.hidden = true; }
  }
  window.addEventListener("hashchange", () => { if (state.on) { state.sel = null; renderEditor(); } });

  const tools = $(".sb-tools");
  if (tools) {
    const b = document.createElement("button");
    b.className = "tpl-switch"; b.id = "rqBtn"; b.setAttribute("aria-pressed", "false");
    b.innerHTML = `<span><b>문구 편집</b><br>글을 눌러 고치고 요청 남기기</span><span class="toggle"></span>`;
    b.addEventListener("click", () => toggle(!state.on));
    tools.insertBefore(b, tools.children[1] || null);
  }
  window.APC_RQ = { toggle, scan, get reqs() { return reqs; }, asText };
  if (/[?&]edit\b/.test(location.search) || flag("apc-rq")) toggle(true);
})();
