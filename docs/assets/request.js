/* 메모 남기기: 화면의 글을 누르면 바로 옆에 메모 칸이 뜬다. 글을 끌어서 고르면 그 부분에만 메모가 달린다
   - 메모는 쓰는 대로 저장된다(브라우저 localStorage, 내 맥 서버면 .context/requests.json 에도)
   - 보내기: 내 맥 서버면 Claude에게 바로 신호(.context/memo-signal), GitHub 토큰이 있으면 docs/data/requests.json 에 커밋, 둘 다 없으면 글로 복사
   - 반영: scripts/requests.py 로 목록을 보고 고친 뒤 done 으로 표시하면 화면에서 빠진다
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
  const TAB = { overview: "개요", companies: "기업", regulation: "규제", licences: "라이선스", news: "뉴스", plan: "템플릿 구성안" };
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
  const onBlock = (key) => live().filter((r) => (r.base || r.key) === key); // 한 글에 달린 메모 모두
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
    const all = onBlock(i.key), list = live();
    el.classList.toggle("rq-edited", all.some((x) => !x.quote));
    tint();
    if (all.length) { el.dataset.rqN = all.map((x) => list.indexOf(x) + 1).join(", "); el.title = all.map((x) => x.memo || (x.kind === "text" ? `고침: ${x.text || "(지움)"}` : "")).filter(Boolean).join("\n"); }
    else if (el.dataset.rqN) { tint(); delete el.dataset.rqN; el.removeAttribute("title"); }
  }
  // 끌어서 고른 부분만 칠한다(글자를 감싸지 않으니 화면이 흔들리지 않는다)
  let tintT;
  function tint() { clearTimeout(tintT); tintT = setTimeout(tintNow, 20); }
  function tintNow() {
    if (!window.CSS || !CSS.highlights) return;
    const hl = new Highlight();
    if (state.on) live().filter((r) => r.quote).forEach((r) => (blocks.get(r.base) || []).forEach((el) => {
      const w = document.createTreeWalker(el, 4), at = [];
      let all = "", n;
      while ((n = w.nextNode())) { at.push([all.length, n]); all += n.data; }
      const m = new RegExp(r.quote.split(" ").map((x) => x.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("\\s+")).exec(all);
      if (!m) return;
      const spot = (k) => { const [o, t] = at.filter(([x]) => x <= k).pop(); return [t, Math.min(k - o, t.length)]; };
      const g = document.createRange();
      g.setStart(...spot(m.index)); g.setEnd(...spot(m.index + m[0].length));
      hl.add(g);
    }));
    CSS.highlights.set("rq-q", hl);
  }
  let observer;
  function scan() {
    if (!state.on) return;
    // 다른 탭으로 옮기면 앞 탭에서 고르던 글을 놓는다(요청에 엉뚱한 탭이 적히지 않게)
    if (state.sel && state.selTab !== tabNow()) closePop();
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
    renderBar();
  }
  let scanT;
  observer = new MutationObserver((ms) => {
    if (ms.every((m) => m.target.closest && m.target.closest("#rqPanel,#edToast"))) return;
    clearTimeout(scanT); scanT = setTimeout(scan, 60);
  });
  function unscan() {
    observer.disconnect();
    $$(".rq-b").forEach((el) => { const i = info.get(el); if (i && norm(el.textContent) !== i.orig) el.innerHTML = i.html; el.classList.remove("rq-b", "rq-edited", "rq-sel"); if (el.dataset.rqN) { delete el.dataset.rqN; el.removeAttribute("title"); } info.delete(el); });
    $$(".rq-t").forEach((s) => s.replaceWith(...s.childNodes));
    $$(".rq-area-on,.rq-area-sel").forEach((x) => x.classList.remove("rq-area-on", "rq-area-sel"));
    blocks = new Map();
  }
  function mark() {
    $$(".rq-sel,.rq-area-sel").forEach((x) => x.classList.remove("rq-sel", "rq-area-sel"));
    const s = state.sel;
    if (!s) return;
    if (s.kind === "text") (blocks.get(s.base || s.key) || []).forEach((x) => x.classList.add("rq-sel"));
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
  function selectText(el, at, quote) {
    const i = info.get(el);
    state.selTab = tabNow();
    state.sel = { kind: "text", key: quote ? `${i.key}|${quote}` : i.key, base: quote ? i.key : undefined, quote, orig: i.orig, path: i.path, cands: i.cands, sec: i.sec, el };
    mark(); openPop(at);
  }
  function selectArea(a, at) { state.selTab = tabNow(); state.sel = a; mark(); openPop(at); }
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
  // 끌어서 고른 부분
  function picked() {
    const s = window.getSelection(), t = s && !s.isCollapsed ? norm(s.toString()) : "";
    if (t.length < 2) return null;
    const n = s.anchorNode, el = n && (n.nodeType === 1 ? n : n.parentElement), b = el && el.closest(".rq-b");
    return b && b.contains(s.focusNode) && t !== info.get(b).orig ? { el: b, quote: t } : null;
  }
  window.addEventListener("click", (e) => {
    if (!state.on || !state.pick || passing || e.altKey || !e.target.closest) return;
    const t = e.target;
    if (t.closest("#rqPanel")) return;
    closeList();
    if (t.closest("#sidebar,.subnav,.toc-float,.nd-btn,.drawer,.drawer-bg,.menu-btn,.ed-toast")) { closePop(); return; }
    const at = { x: e.clientX, y: e.clientY };
    const stop = () => { e.preventDefault(); e.stopPropagation(); };
    const q = picked();
    if (q) { stop(); selectText(q.el, at, q.quote); return; }
    const act = t.closest("button,summary,tr[data-act]"), link = t.closest("a"), b = t.closest(".rq-b") || nearBlock(t, e.clientX, e.clientY);
    if (b) {
      selectText(b, at);
      if (act && !link && !isOpenToggle(act)) return; // 접힌 줄이나 필터는 고르면서 동작도 한다
      stop(); return;
    }
    const pic = t.closest(".mono-logo,img,svg");
    if (t.closest("input,select,textarea") || (act && !t.closest(".mono-logo")) || !pic) { closePop(); return; }
    stop(); selectArea(areaOf(t), at);
  }, true);
  // 메모를 쓰는 동안에는 마우스를 올려 뜨는 팝업이 새로 열리거나 닫히지 않게 한다
  window.addEventListener("mouseover", (e) => { if (state.on && state.pick && state.sel && e.target.closest && !e.target.closest(".rm-wrap")) e.stopPropagation(); }, true);

  /* ---------- 메모 만들고 고치기 ---------- */
  // 배포 사이트의 팀원 코멘트: index.html 의 apc-comment-url(구글 시트 Apps Script 웹 앱 주소)로 보낸다
  const SHEET = ((document.querySelector('meta[name="apc-comment-url"]') || {}).content || "").trim();
  const canSend = () => (CFG.isLocalServer ? "local" : CFG.token && CFG.repo ? "github" : SHEET ? "sheet" : "");
  const NAME = "apc-commenter";
  const repaint = (r) => { if (r.kind === "text") (blocks.get(r.base || r.key) || []).forEach(paint); else { clearTimeout(scanT); scanT = setTimeout(scan, 30); } };
  function upsert(patch) {
    const s = state.sel;
    if (!s) return;
    let r = byKey(s.key);
    const text = patch.text != null ? patch.text : r ? r.text : s.orig;
    const memo = patch.memo != null ? patch.memo : r ? r.memo : "";
    const empty = !memo.trim() && (s.kind === "area" || norm(text) === norm(s.orig));
    if (empty) { if (r) drop(r); return; }
    const now = Date.now();
    if (!r) {
      r = { id: newId(), key: s.key, base: s.base, quote: s.quote, kind: s.kind, tab: tabNow(), hash: location.hash || "#overview", section: s.sec.name, label: s.label || null, path: s.path || null, cands: s.cands && s.cands.length ? s.cands : undefined, orig: s.orig || "", createdAt: now };
      reqs.push(r);
    }
    if (s.kind === "text") r.text = norm(text);
    r.memo = memo.trim(); r.updatedAt = now;
    after(r);
  }
  function drop(r) {
    if (r.sentAt || canSend() === "local") { r.cancelled = true; r.updatedAt = Date.now(); } else reqs = reqs.filter((x) => x !== r);
    after(r);
    live().forEach(repaint); // 번호를 다시 매긴다
  }
  function after(r) { persist(); repaint(r); renderBar(); renderList(); autosave(); }

  /* ---------- 화면: 아래 막대, 메모 칸, 목록 ---------- */
  let panel, note = "", noteBad = false, done = [];
  const crumb = (o) => [TAB[o.tab || tabNow()], o.section || (o.sec && o.sec.name)].filter(Boolean).join(" › ");
  function build() {
    panel = document.createElement("div");
    panel.id = "rqPanel";
    panel.innerHTML = `<div class="rq-pop" role="dialog" aria-label="메모" hidden></div><div class="rq-list" hidden></div><div class="rq-bar" role="toolbar" aria-label="메모 남기기"></div>`;
    document.body.appendChild(panel);
    // 여기서 한 동작이 앱(팝업 닫기, Esc)으로 새지 않게
    ["click", "keydown", "input", "mouseover", "focusin"].forEach((n) => panel.addEventListener(n, (e) => e.stopPropagation()));
    panel.addEventListener("click", onClick);
    panel.addEventListener("input", (e) => {
      const t = e.target;
      if (t.id === "rqMemo") upsert({ memo: t.value });
      if (t.id === "rqText") upsert({ text: t.value });
      if (t.id === "rqName") { flag(NAME, t.value.trim()); return; }
      fit(t); place();
    });
    panel.addEventListener("keydown", (e) => {
      if (e.isComposing) return; // 한글 조합 중의 Enter
      if (e.key === "Escape" || (e.key === "Enter" && !e.shiftKey && e.target.tagName === "TEXTAREA")) { e.preventDefault(); closePop(); closeList(); }
    });
    window.addEventListener("scroll", place, { passive: true });
    window.addEventListener("resize", place);
  }
  const fit = (t) => { t.style.height = "auto"; t.style.height = Math.min(t.scrollHeight + 2, 220) + "px"; };
  const pop = () => panel && $(".rq-pop", panel);
  function openPop(at) {
    const s = state.sel, r = byKey(s.key), box = pop();
    const el = s.el && s.el.isConnected ? s.el : null, b = el ? el.getBoundingClientRect() : { left: innerWidth / 2 - 170, top: innerHeight / 2, bottom: innerHeight / 2 };
    at = at || { x: b.left + 20, y: b.bottom };
    s.at = { dx: at.x - b.left, dy: at.y - b.top };
    const editing = s.kind === "text" && !s.quote && r && norm(r.text) !== r.orig;
    const link = el && el.closest("a[href]");
    box.innerHTML = `${s.quote || s.label ? `<p class="rq-q">${esc(s.quote || s.label)}</p>` : ""}
      <textarea id="rqMemo" rows="2" placeholder="메모" aria-label="메모">${esc(r ? r.memo : "")}</textarea>
      ${s.kind === "text" && !s.quote ? (editing ? editBox(r.text) : `<button class="rq-a" data-rq="edit">글 직접 고치기</button>`) : ""}
      <div class="rq-row">${link ? `<button class="rq-a" data-rq="press">링크 열기</button>` : ""}<span></span>${r ? `<button class="rq-a" data-rq="del">삭제</button>` : ""}<button class="rq-btn rq-main" data-rq="close">완료</button></div>`;
    box.hidden = false;
    $$("textarea", box).forEach(fit); place();
    const t = $("#rqMemo"); t.focus({ preventScroll: true }); t.setSelectionRange(t.value.length, t.value.length);
  }
  const editBox = (v) => `<textarea id="rqText" rows="3" aria-label="고칠 글">${esc(v)}</textarea>`;
  // 메모 칸을 고른 글 옆에 붙여 둔다
  function place() {
    const box = pop(), s = state.sel;
    if (!box || box.hidden || !s) return;
    const el = s.el && s.el.isConnected ? s.el : null, W = box.offsetWidth, H = box.offsetHeight;
    const b = el ? el.getBoundingClientRect() : { left: 0, top: 0 };
    const x = b.left + s.at.dx, y = b.top + s.at.dy;
    // 고른 글을 가리지 않게 글 아래, 자리가 없으면 글 위에 둔다. 아주 긴 글이나 일부만 고른 때는 누른 곳 아래에 둔다
    const own = el && !s.quote && b.height < 260;
    let top = (own ? b.bottom : y) + (own ? 10 : 18);
    if (top + H > innerHeight - 76) top = (own ? b.top - 10 : y - 18) - H;
    box.style.left = Math.max(12, Math.min(x - 24, innerWidth - W - 12)) + "px";
    box.style.top = Math.max(12, Math.min(top, innerHeight - H - 76)) + "px";
  }
  function closePop() { const box = pop(); if (!box || box.hidden) return; box.hidden = true; state.sel = null; mark(); }
  function closeList() { const l = panel && $(".rq-list", panel); if (l && !l.hidden) { l.hidden = true; renderBar(); } }
  function renderBar() {
    if (!panel) return;
    const n = live().length, u = unsent().length, how = canSend(), open = !$(".rq-list", panel).hidden;
    const msg = !storeOk ? "이 브라우저에 저장하지 못해요" : note;
    $(".rq-bar", panel).innerHTML = `<div class="rq-seg"><button data-rq="pick" aria-pressed="${state.pick}">메모</button><button data-rq="look" aria-pressed="${!state.pick}">둘러보기</button></div>
      <button class="rq-a" data-rq="list" aria-expanded="${open}">목록 ${n}</button>
      ${msg ? `<span class="rq-msg ${noteBad || !storeOk ? "rq-bad" : ""}" role="status">${esc(msg)}</span>` : ""}
      ${done.length ? `<button class="rq-btn" data-rq="reload">새로고침</button>` : ""}
      ${how === "sheet" ? `<input class="rq-name" id="rqName" placeholder="이름" aria-label="이름" value="${esc(flag(NAME) || "")}">` : ""}
      <button class="rq-btn rq-main" data-rq="${how ? "send" : "copy"}" ${(how ? u : n) ? "" : "disabled"}>${how === "sheet" ? `보내기${u ? ` ${u}` : ""}` : how ? `Claude에게 보내기${u ? ` ${u}` : ""}` : `복사하기${n ? ` ${n}` : ""}`}</button>
      <button class="rq-x" data-rq="off" aria-label="닫기">×</button>`;
  }
  const say = (m, bad) => { note = m || ""; noteBad = !!bad; renderBar(); };
  function renderList() {
    if (!panel) return;
    const list = live();
    $(".rq-list", panel).innerHTML = `${done.map((r) => `<div class="rq-item is-done"><p><b>반영됨</b> ${esc(r.memo || r.text || r.orig)}${r.say ? `<small>${esc(r.say)}</small>` : ""}</p></div>`).join("")}
      ${list.map((r, k) => `<div class="rq-item"><button data-rq-go="${esc(r.id)}"><i>${k + 1}</i><span><small>${esc(crumb(r))}${r.sentAt && r.updatedAt <= r.sentAt ? ", 보냄" : ""}</small>${r.memo ? `<b>${esc(r.memo)}</b>` : ""}${r.kind === "text" && !r.quote && norm(r.text) !== r.orig ? `<b>고침: ${esc(r.text) || "(지움)"}</b>` : ""}<em>${esc(r.quote || r.label || r.orig)}</em></span></button><button class="rq-x" data-rq-del="${esc(r.id)}" aria-label="삭제">×</button></div>`).join("")}
      ${list.length ? "" : `<p class="rq-none">아직 메모가 없어요.</p>`}
      <div class="rq-lf"><button class="rq-a" data-rq="page">화면 전체에 메모</button>${canSend() ? `<button class="rq-a" data-rq="copy">복사하기</button>` : ""}</div>`;
  }

  /* ---------- 메모를 글로 ---------- */
  function asText(list) {
    const one = (r, k) => [`${k + 1}. [${crumb(r)}${r.label ? " › " + r.label : ""}] #${r.id}`,
      r.path ? `   위치: ${r.path}` : r.kind === "text" ? `   위치: 화면 문구${r.cands ? ` (후보: ${r.cands.join(", ")})` : ""}` : "",
      r.kind === "text" ? `   원래: ${r.orig}` : "",
      r.quote ? `   고른 부분: ${r.quote}` : "",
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
    say(ok ? "복사했어요. Claude 채팅에 붙여 넣으세요." : "복사하지 못했어요.", !ok);
  }

  /* ---------- 보내기 ---------- */
  const strip = (r) => ({ id: r.id, status: r.cancelled ? "cancelled" : "open", kind: r.kind, tab: r.tab, hash: r.hash, section: r.section, label: r.label || undefined, path: r.path || undefined, cands: r.cands, orig: r.orig, quote: r.quote, text: r.kind === "text" ? r.text : undefined, memo: r.memo || undefined, at: new Date(r.updatedAt).toISOString(),
    ...(canSend() === "local" ? { key: r.key, base: r.base, createdAt: r.createdAt, sentAt: r.sentAt } : {}) });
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
  async function sendLocal(list, signal) {
    const p = await fetch("/api/requests", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ requests: list.map(strip), signal }) });
    const j = await p.json();
    if (!j.ok) throw new Error(j.error || "저장 실패");
  }
  // 내 맥에서는 쓰는 대로 파일에 남긴다. 보내기를 누르지 않아도 Claude가 읽을 수 있다
  let saveT;
  function autosave() {
    if (canSend() !== "local") return;
    clearTimeout(saveT);
    saveT = setTimeout(async () => {
      try { await sendLocal(reqs); reqs = reqs.filter((r) => !r.cancelled); persist(); if (noteBad) say(""); }
      catch (e) { say("내 맥 서버에 저장하지 못했어요", true); }
    }, 500);
  }
  async function sendSheet(list) {
    const body = JSON.stringify({ name: flag(NAME) || "", lang: window.APC_LANG || "ko", page: location.origin + location.pathname + location.search, requests: list.map(strip) });
    try {
      const p = await fetch(SHEET, { method: "POST", body });
      const j = await p.json().catch(() => ({ ok: p.ok }));
      if (!j.ok) throw new Error(j.error || "저장 실패");
    } catch (e) {
      if (e instanceof TypeError) await fetch(SHEET, { method: "POST", mode: "no-cors", body }); // 응답을 못 읽는 브라우저: 보내기만 한다
      else throw e;
    }
  }
  let sending = false;
  async function send() {
    const list = unsent();
    if (!list.length || sending) return;
    if (canSend() === "sheet" && !flag(NAME)) { say("이름을 적어 주세요", true); const i = $("#rqName", panel); if (i) i.focus(); return; }
    sending = true; clearTimeout(saveT); closePop();
    const stamp = Date.now();
    list.forEach((r) => { r.was = r.sentAt; r.sentAt = stamp; });
    say("보내는 중");
    try {
      await (canSend() === "local" ? sendLocal(reqs, true) : canSend() === "sheet" ? sendSheet(list) : sendGitHub(list));
      reqs = reqs.filter((r) => !r.cancelled);
      say(canSend() === "local" ? "보냈어요. Claude가 확인하고 있어요." : canSend() === "sheet" ? "보냈어요. 고마워요." : "보냈어요. Claude에게 알려 주세요.");
    } catch (e) {
      list.forEach((r) => { r.sentAt = r.was; });
      say([401, 403, 404].includes(e.status) ? "보낼 권한이 없어요" : "보내지 못했어요. 메모는 남아 있어요.", true);
    }
    list.forEach((r) => { delete r.was; });
    sending = false; persist(); renderList(); renderBar();
  }
  // 반영이 끝난 메모를 화면에서 뺀다
  async function sync() {
    try {
      const how = canSend();
      const r = how === "github"
        ? await fetch(`${ghUrl}?ref=${CFG.branch}&t=${Date.now()}`, { headers: { ...ghHead(), Accept: "application/vnd.github.raw+json" }, cache: "no-store" })
        : await fetch(how === "local" ? "/api/requests" : "data/requests.json?t=" + Date.now(), { cache: "no-store" });
      if (!r.ok) return;
      const doc = await r.json(), all = doc.requests || [], fin = new Map(all.filter((x) => x.status === "done").map((x) => [x.id, x]));
      const gone = reqs.filter((q) => fin.has(q.id) && (q.updatedAt || 0) <= (q.sentAt || Date.parse(fin.get(q.id).doneAt) || 0));
      let more = 0;
      if (how === "local") all.forEach((x) => { // 다른 창에서 남긴 메모
        if (x.status === "open" && x.key && !reqs.some((q) => q.id === x.id)) { reqs.push({ ...x, updatedAt: Date.parse(x.at) }); more++; }
      });
      if (how === "local") { if (siteVer == null) siteVer = doc.version; else if (doc.version !== siteVer) stale = true; }
      if (!gone.length && !more) { refresh(); return; }
      reqs = reqs.filter((q) => !gone.includes(q));
      persist();
      if (gone.length) { done.push(...gone.map((q) => ({ ...q, say: fin.get(q.id).say }))); say(`메모 ${done.length}건이 반영됐어요.`); }
      if (state.on) { gone.forEach(repaint); live().forEach(repaint); renderList(); renderBar(); }
      refresh();
    } catch (e) {}
  }
  setInterval(() => { if (state.on && canSend() === "local" && !document.hidden) sync(); }, 4000);
  // 고친 화면이 올라오면 보던 자리에서 새로 읽는다. 메모를 쓰는 중이면 다 쓸 때까지 기다린다
  let siteVer = null, stale = false;
  function refresh() {
    const a = document.activeElement;
    if (!stale || state.sel || sending || (a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)) || (window.getSelection() && !window.getSelection().isCollapsed)) return;
    try { sessionStorage.setItem("apc-back", JSON.stringify({ hash: location.hash, y: window.scrollY, n: done.length })); } catch (e) {}
    location.reload();
  }
  function comeBack() {
    let b = null;
    try { b = JSON.parse(sessionStorage.getItem("apc-back")); sessionStorage.removeItem("apc-back"); } catch (e) {}
    if (!b || b.hash !== location.hash) return;
    setTimeout(() => window.scrollTo({ top: b.y, behavior: "instant" }), 300);
    if (b.n) say(`메모 ${b.n}건이 반영된 최신 화면이에요.`);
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
      const el = (blocks.get(r.base || r.key) || [])[0];
      const at = (x) => { reveal(x); setTimeout(() => { if (r.kind === "text" && el) selectText(el, null, r.quote); else { state.selTab = tabNow(); state.sel = { ...r, sec: { name: r.section }, el: x }; mark(); openPop(); } }, 450); };
      if (el) return at(el);
      const a = r.kind === "area" ? $$("#view [data-tpl], #view .mono-logo, #view img, #view svg").map(areaOf).find((x) => x.key === r.key) : null;
      // 접힌 목록이나 팝업 안이라 지금 화면에 없을 때도 메모는 고칠 수 있게
      if (a) at(a.el); else { state.selTab = tabNow(); state.sel = { ...r, sec: { name: r.section }, el: null }; mark(); openPop(); }
    };
    if ((location.hash || "#overview") !== r.hash) { APC.go(r.hash); setTimeout(open, 350); } else open();
  }
  function onClick(e) {
    const b = e.target.closest("button");
    if (!b) return;
    const find = (id) => reqs.find((r) => r.id === id);
    if (b.dataset.rqGo) { const r = find(b.dataset.rqGo); closeList(); if (r) goTo(r); return; }
    if (b.dataset.rqDel) { const r = find(b.dataset.rqDel); if (r) drop(r); return; }
    const s = state.sel, l = $(".rq-list", panel);
    const pick = (on) => { state.pick = on; document.body.classList.toggle("rq-pick", on); closePop(); renderBar(); };
    switch (b.dataset.rq) {
      case "off": return toggle(false);
      case "pick": return pick(true);
      case "look": return pick(false);
      case "list": closePop(); l.hidden = !l.hidden; renderList(); return renderBar();
      case "page": closeList(); return selectArea({ kind: "area", el: null, label: "화면 전체", sec: { id: "page", name: "화면" }, key: `a:${tabNow()}:page:화면 전체` });
      case "edit": { b.outerHTML = editBox(s.orig); const t = $("#rqText"); fit(t); place(); return t.focus(); }
      case "close": return closePop();
      case "del": { const r = s && byKey(s.key); if (r) drop(r); return closePop(); }
      case "press": { const a = s && s.el && s.el.closest("a"); if (a) { passing = true; a.click(); passing = false; } return; }
      case "copy": return copy();
      case "send": return send();
      case "reload": return location.reload();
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
      if (!panel) build();
      panel.hidden = false;
      scan(); renderList(); renderBar(); sync();
    } else { closePop(); closeList(); unscan(); if (panel) panel.hidden = true; }
  }
  window.addEventListener("hashchange", () => { if (state.on) closePop(); });

  const tools = $(".sb-tools");
  if (tools) {
    const b = document.createElement("button");
    b.className = "tpl-switch"; b.id = "rqBtn"; b.setAttribute("aria-pressed", "false");
    b.innerHTML = `<span><b>메모 남기기</b><br>글을 눌러 메모하고 보내기</span><span class="toggle"></span>`;
    b.addEventListener("click", () => toggle(!state.on));
    tools.insertBefore(b, tools.children[1] || null);
  }
  window.APC_RQ = { toggle, scan, get reqs() { return reqs; }, asText };
  if (/[?&]edit\b/.test(location.search) || flag("apc-rq")) toggle(true);
  comeBack();
})();
