/* 영문 보기. window.EN_DICT(한국어 원문 → 영어, scripts/build-data.py 가 data/i18n 에서 만듦)를 써서
   1) 데이터(window.KR)의 글을 영어로 바꾸고
   2) 화면에 그려진 한국어 문구(app.js, index.html)를 그때그때 영어로 바꾼다. 숫자는 {n} 자리로 맞춘다. */
(function () {
  "use strict";
  const LANG = window.APC_LANG || "ko";
  if (LANG !== "en" || !window.EN_DICT) return;
  const D = window.EN_DICT;
  const HAN = /[가-힣]/;

  // 1) 데이터
  const walk = (v) => {
    if (Array.isArray(v)) { for (let i = 0; i < v.length; i++) v[i] = typeof v[i] === "string" ? tr(v[i]) : (walk(v[i]), v[i]); return; }
    if (v && typeof v === "object") for (const k of Object.keys(v)) {
      if (k === "notes" || k === "url") continue;
      const x = v[k];
      if (typeof x === "string") { const y = tr(x); if (y !== x) { koOf(v)[k] = x; v[k] = y; } } else { if (Array.isArray(x) && x.some((y) => typeof y === "string")) koOf(v)[k] = x.slice(); walk(x); }
    }
  };
  // 번역 전 한국어 원문을 남겨 둔다(정렬, 문장 자르기, 상태 판별용). 열거되지 않는 속성이라 다른 코드에 안 보인다
  const koOf = (o) => { if (!Object.prototype.hasOwnProperty.call(o, "_ko")) Object.defineProperty(o, "_ko", { value: {}, enumerable: false }); return o._ko; };
  const NUM = /\d[\d,]*(?:\.\d+)?/g;
  const sub = (x) => { const y = tr(x); return HAN.test(y) ? null : y; };
  const RULES = [
    [/^(.+), 보도$/, (m) => { const o = sub(m[1]); return o && `${o}, press report`; }],
    [/^(.+) 실명계좌$/, (m) => { const o = sub(m[1]); return o && `${o} real-name account`; }],
    [/^운영사 (.+)$/, (m) => { const o = sub(m[1]); return o && `Operated by ${o}`; }],
  ];
  function tr(s) {
    if (!s || !HAN.test(s)) return s;
    const t = s.trim();
    if (D[t] != null) return s.replace(t, D[t]);
    for (const [re, f] of RULES) { const m = t.match(re); if (m) { const x = f(m); if (x) return s.replace(t, x); } }
    const nums = t.match(NUM);
    if (nums) {
      const k = t.replace(NUM, "{n}");
      if (D[k] != null) { let i = 0; return s.replace(t, D[k].replace(/\{n\}/g, () => nums[i++] ?? "")); }
    }
    return s;
  }
  window.trEN = tr;
  if (window.KR) for (const f of ["meta", "regulation", "companies", "vasps", "news"]) walk(window.KR[f]);

  // 2) 화면
  const ATTRS = ["placeholder", "title", "aria-label", "alt", "data-t"];
  const doNode = (n) => {
    if (n.nodeType === 3) { if (n.parentNode && n.parentNode.closest && n.parentNode.closest("[translate=no]")) return; const v = n.nodeValue; if (HAN.test(v)) { const x = tr(v); if (x !== v) n.nodeValue = x; } return; }
    if (n.nodeType !== 1 || n.tagName === "SCRIPT" || n.tagName === "STYLE" || n.getAttribute("translate") === "no") return;
    for (const a of ATTRS) { const v = n.getAttribute(a); if (v && HAN.test(v)) { const x = tr(v); if (x !== v) n.setAttribute(a, x); } }
    for (let c = n.firstChild; c; c = c.nextSibling) doNode(c);
  };
  const run = () => {
    document.documentElement.lang = "en";
    document.documentElement.dataset.lang = "en";
    document.title = tr(document.title);
    doNode(document.body);
    new MutationObserver((ms) => {
      for (const m of ms) {
        if (m.type === "characterData") doNode(m.target);
        else if (m.type === "attributes") doNode(m.target);
        else m.addedNodes.forEach(doNode);
      }
    }).observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS });
  };
  if (document.body) run(); else document.addEventListener("DOMContentLoaded", run);
})();
