/* APC 국가별 템플릿 시안: 대한민국
   데이터: data/kr.js (window.KR) ← data/*.json 을 scripts/build-data.py 로 묶은 것 */
(function () {
  "use strict";
  const KR = window.KR || {};
  const REG = KR.regulation || {};
  const CO = KR.companies || {};
  const VA = KR.vasps || {};
  const NW = KR.news || {};
  const DEC = KR.decisions || {};
  const TODAY = KR.meta && KR.meta.today ? KR.meta.today : "2026-12-08";

  /* ---------- 공통 사전 ---------- */
  // 법적 효력이 강한 순서: 시행 중 > 시행 예정(확정) > 입법 중(법안, 입법예고) > 당국 지침(법 아님). 폐기는 기록용
  const STATUS = { in_force: "시행 중", upcoming: "시행 예정", bill: "입법 중", guidance: "당국 지침", repealed: "폐기" };
  const TOPIC = { exchange_custody: "거래소, 수탁", stablecoin: "스테이블코인", sto_etf: "토큰증권, ETF", tax: "세금", institutional: "법인 참여" };
  const TOPIC_ORDER = ["exchange_custody", "stablecoin", "sto_etf", "tax", "institutional"];
  const LVL = {
    established: ["시행", "명시적인 제도가 마련되어 시행 중"],
    developing: ["추진 중", "입법 또는 제도 정비가 공식적으로 진행 중"],
    limited: ["제한적", "일부 규정만 존재하거나 기존 법률에 의존"],
    absent: ["없음", "관련 제도 및 구체적인 제도화 움직임 없음"],
    prohibited: ["금지", "법이나 정부 방침으로 해당 활동이 명시적으로 금지됨"],
  };
  // 법안 막대: 모든 나라에 같은 다섯 단계를 쓴다. 데이터의 stage.current는 이 목록의 순번(0부터)
  const STAGES = ["발의", "심사", "통과", "공포", "시행"];
  // 보조 지표: 제도 등급(LVL)과 다른 잣대. 왼쪽이 느슨하고 오른쪽이 엄격하다. now는 지금, next는 확정된 법이 시행된 뒤
  const IND = {
    entry: {
      open: ["Open", "낮음", "현지 법인이나 인허가 없이 영업할 수 있음"],
      moderate: ["Moderate", "보통", "인허가를 받으면 해외 법인도 영업할 수 있음"],
      demanding: ["Demanding", "높음", "인허가에 더해 현지 은행 제휴나 현지 법인 같은 조건이 붙음"],
      closed: ["Closed", "진입 불가", "해외 법인의 영업을 금지하거나 허용한 사례가 없음"],
    },
    retail: {
      friendly: ["Friendly", "넓음", "현물과 파생상품, 현물 ETF까지 폭넓게 허용"],
      moderate: ["Moderate", "보통", "현물은 자유롭게 사고팔고 파생상품이나 ETF는 제한"],
      restrictive: ["Restrictive", "제한적", "자격이나 한도를 갖춰야 현물을 살 수 있음"],
      prohibited: ["Prohibited", "금지", "개인의 매매를 금지"],
    },
    tax: {
      none: ["None", "없음", "개인의 가상자산 매매 차익에 소득세를 매기지 않음"],
      reasonable: ["Reasonable", "보통", "다른 투자소득과 세율이 비슷하고 손실 공제를 인정"],
      heavy: ["Heavy", "높음", "다른 투자소득보다 세율이 높거나 손실 공제를 더 제한"],
      punitive: ["Punitive", "징벌적", "세율이 높고 손실 공제를 막으며 거래액에서도 세금을 뗌"],
    },
  };
  const IND_SCHEDULED = ["Scheduled", "시행 예정", "과세 규정은 법에 있지만 시행 전. 시행 후 강도를 함께 표시"];
  const TAX_EX = `. 예: <a class="link ext" href="https://static.pib.gov.in/WriteReadData/userfiles/highlight2022.pdf" target="_blank" rel="noopener">인도</a> (세율 30%, 다른 소득과 손실 상계 불가, 거래액 1% 원천징수)`;
  const NEWS_TOPIC = { exchange: "거래소", stablecoin: "스테이블코인", sto: "토큰증권", etf: "ETF", tax: "세금" };
  const KIND = { regulation: "규제", company: "기업" };
  const VCAT = { krw_exchange: "원화 거래소", coin_exchange: "코인마켓 거래소", custody: "수탁", wallet: "지갑", other: "그 외 신고 사업자" };
  const VCAT_DO = { krw_exchange: "원화 거래소", coin_exchange: "코인마켓 거래소", custody: "수탁", wallet: "지갑 서비스", other: "기타 가상자산업" };
  const LIC_SHORT = { exchange: "거래소", custody_wallet: "수탁, 지갑", sto_issuer_account: "토큰증권 계좌관리", sto_otc: "토큰증권 장외중개" };
  const CO_LIC = { vasp_exchange_krw: "원화 거래소 신고", vasp_custody: "수탁 신고", vasp_registered_type_unverified: "VASP 신고", bank: "은행", securities: "증권", asset_management: "자산운용", e_money_payment: "전자금융", innovative_finance_sandbox: "혁신금융서비스", otc_brokerage_preliminary: "장외중개 예비인가", electronic_registration_agency: "전자등록기관" };
  const REL_TYPE = { equity: "지분", required_contract: "인가에 필요한 계약", mou: "MOU, 실증" };
  const REL_RANK = { equity: 0, required_contract: 1, mou: 2 };
  const REL_COLS_ALL = [["exchange", "거래소"], ["custody", "수탁"], ["stablecoin_payment", "스테이블코인, 결제"]];
  const relCols = () => REL_COLS_ALL.filter(([c]) => arr(CO.relationships).some((r) => r.to_col === c));
  const REG_LOGO = { FSC: "fsc.go.kr-952f9e.png", FSS: "fss.or.kr-f905ec.png", KoFIU: "kofiu.go.kr-952f9e.png", FIU: "kofiu.go.kr-952f9e.png", BOK: "bok.or.kr-4550a3.jpg", NTS: "nts.go.kr-952f9e.png", MOEF: "moef.go.kr-952f9e.png" };
  const LOGO_URI = window.LOGO_URI_MAP || {};
  const PALETTE = ["#123886", "#1f49a6", "#3a6fc4", "#5d79a8", "#d08a2e", "#2b7a6f", "#7a4fb5", "#b0483f", "#33475b", "#0e7490"];

  /* ---------- 유틸 ---------- */
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const arr = (x) => (Array.isArray(x) ? x : []);
  const d = (s) => (s ? String(s).slice(0, 10).replace(/-/g, ".") : "");
  const ym = (s) => (s ? String(s).slice(0, 7) : "");
  const year = (s) => (s ? String(s).slice(0, 4) : "");
  const hash = (s) => { let h = 0; for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) | 0; return Math.abs(h); };
  const colorOf = (s) => PALETTE[hash(s) % PALETTE.length];
  const initials = (name) => {
    const n = String(name || "?").replace(/\(.*?\)/g, "").trim();
    if (/^[A-Za-z0-9]/.test(n)) { const w = n.split(/[\s\-]+/).filter(Boolean); return (w.length > 1 ? w[0][0] + w[1][0] : n.slice(0, 2)).toUpperCase(); }
    return n.slice(0, 1);
  };
  const FAV = window.FAV_MAP || {};
  const favUrl = (h, sz) => FAV[h] || `https://www.google.com/s2/favicons?domain=${encodeURIComponent(h)}&sz=${sz}`;
  const hostOf = (url) => { try { return new URL(url).hostname.replace(/^www\./, ""); } catch (e) { return ""; } };
  // 자체 배경이 있는 아이콘(logo_fit: "full")은 여백 없이 칸을 꽉 채운다
  const LOGO_FULL = new Set(arr(CO.companies).filter((c) => c.logo_fit === "full").map((c) => c.logo).concat(["samsung-securities", "dunamu-partners", "vivre", "levvels", "posco-international", "optimism"].map((k) => (CO.partner_logos || {})[k])));
  const mono = (name, cls = "", url = "", logo = "") => {
    const h = hostOf(url);
    const src = logo || (h ? favUrl(h, 64) : "");
    return `<span class="mono-logo ${cls} ${logo ? "has-logo" : ""}" style="--c:${colorOf(name)}" aria-hidden="true">${esc(initials(name))}${src ? `<img class="fav ${logo ? "real" : ""} ${LOGO_FULL.has(logo) ? "full" : ""}" alt="" loading="lazy" src="${esc(src)}">` : ""}</span>`;
  };
  // 날짜, 수치, 괄호가 든 어절이 줄 끝에서 쪼개지지 않게 묶기
  const keepTok = (x) => esc(x || "").split(" ").map((w) => (/[\d)]/.test(w) && w.length < 18 ? `<span class="nb">${w}</span>` : w)).join(" ");
  const noDot = (x) => String(x == null ? "" : x).replace(/\s*·\s*/g, ", ");
  const ext = (url, label, cls = "link ext") => (url ? `<a class="${cls}" href="${esc(url)}" target="_blank" rel="noopener">${esc(noDot(label))}</a>` : esc(noDot(label)));
  // 출처 링크: 1차가 아니면 '보도' 표시를 붙임
  const srcLink = (src, label) => (src && src.url ? ext(src.url, label || src.title) + (src.kind === "secondary" ? ` <span class="sec-tag" title="1차 자료를 찾지 못해 언론 보도를 출처로 둔 항목">보도</span>` : "") : "");
  const stChip = (st) => `<span class="rg-status"><span class="dot" style="--c:var(--st-${esc(st)})"></span>${esc(STATUS[st] || st)}</span>`;
  // 답 표시: 채운 점 가능, 반만 채운 점 조건부, 빈 점 불가, 점선 아직(시행 예정, 입법 중)
  const ansCls = (s) => ({ "가능": "", "조건부": "half", "불가": "hollow" }[s] == null ? "dash" : { "가능": "", "조건부": "half", "불가": "hollow" }[s]);
  const ans = (o) => (o ? `<span class="ans"><span class="dot ${ansCls(o.status)}"></span>${esc(o.status)}</span>` : "");
  const lvlTag = (lv) => {
    const c = `var(--lvl-${lv})`;
    const hollow = lv === "developing" || lv === "limited";
    return `<span class="lvl"><span class="dot ${hollow ? "hollow" : ""}" style="--c:${c}"></span>${esc((LVL[lv] || [lv])[0])}</span>`;
  };
  const indTag = (id, k) => {
    const sched = k === "scheduled", keys = Object.keys(IND[id]);
    return `<span class="lvl"><span class="dot ${sched ? "hollow" : ""}" style="--c:var(--ind-${sched ? "sched" : Math.max(0, keys.indexOf(k))})"></span>${esc((sched ? IND_SCHEDULED : IND[id][k] || [k, k])[1])}</span>`;
  };
  const indBar = (t) => `<ol class="stage-bar ind-bar">${Object.entries(IND[t.id]).map(([k, v]) => `<li class="${k === t.now ? "cur" : t.next && k === t.next ? "sched" : ""}"><i></i><span>${esc(v[1])}${t.next && k === t.now ? "<small>현재</small>" : t.next && k === t.next ? "<small>시행 후</small>" : ""}</span></li>`).join("")}</ol>`;
  const indCriteria = (id) => {
    const [first, ...rest] = Object.entries(IND[id]);
    const row = ([k, v]) => `<tr><td>${indTag(id, k)}</td><td class="sub">${esc(v[1])}: ${esc(v[2])}${id === "tax" && k === "punitive" ? TAX_EX : ""}</td></tr>`;
    return [first, ...(id === "tax" ? [["scheduled", IND_SCHEDULED]] : []), ...rest].map(row).join("");
  };
  const indList = () => arr(REG.indicators).filter((t) => IND[t.id]);
  const indBlock = () => (!indList().length ? "" : `
      <div class="inds">
        <h3 class="h-small">참고 지표</h3>
        <div class="ind-grid">${indList().map((t) => `
          <div class="rating ind">
            <div class="ind-h"><span class="nm" title="${esc(t.target || "")}">${esc(t.name_ko || t.name)}</span>${indTag(t.id, t.next ? "scheduled" : t.now)}</div>
            ${indBar(t)}
            <dl class="ind-dl">${[[t.key_label, "key"], ["비고", "note"]].filter(([, k]) => t[k]).map(([l, k]) => `<div><dt>${esc(l)}</dt><dd>${T(t, k)}</dd></div>`).join("")}</dl>
          </div>`).join("")}
        </div>
      </div>`);
  const opName = (s) => String(s || "").replace(/주식회사|\(주\)|㈜/g, "").replace(/\s+/g, " ").trim();
  const shortHolder = (s) => String(s || "").replace(/\s*\([^()]*(보도|미확인|공시|인용|미공개|기준)[^()]*\)/g, "").trim();
  const byDateDesc = (a, b) => String(b.date || "").localeCompare(String(a.date || ""));
  const uniq = (xs) => Array.from(new Set(xs));

  /* ---------- 편집 지원: 데이터 경로 색인 ----------
     T(obj, key): 화면 글자를 data/*.json 의 위치와 연결(편집 모드에서 바로 고칠 수 있음)
     B(obj): 항목 편집 버튼(날짜, 상태, 출처 등 모든 칸) */
  let PATHS = new WeakMap();
  function reindex() {
    PATHS = new WeakMap();
    const walk = (v, path) => {
      if (!v || typeof v !== "object") return;
      PATHS.set(v, path);
      if (Array.isArray(v)) v.forEach((x, k) => walk(x, path.concat(k)));
      else Object.keys(v).forEach((k) => walk(v[k], path.concat(k)));
    };
    ["meta", "regulation", "companies", "vasps", "news"].forEach((f) => walk(KR[f], [f]));
  }
  reindex();
  const pathOf = (obj) => (obj && typeof obj === "object" ? PATHS.get(obj) : null);
  const T = (obj, key, fallback) => {
    const v = obj ? obj[key] : undefined;
    const text = v == null || v === "" ? (fallback == null ? "" : fallback) : v;
    const p = pathOf(obj);
    return p ? `<span data-edit="${esc(p.concat(key).join("."))}">${esc(text)}</span>` : esc(text);
  };
  const B = (obj, label = "") => {
    const p = pathOf(obj);
    return p ? `<button class="ed-btn" data-edit-item="${esc(p.join("."))}" title="이 항목 편집">✎${label ? " " + esc(label) : ""}</button>` : "";
  };

  /* ---------- 템플릿 설명 (템플릿 보기) ---------- */
  const TPL = {
    "o-glance": ["① 규제 현황", "이 나라 규제는 한마디로 어떤가?", "한 줄 요약, 불릿 2개, 전체 이야기(접힘) / 핵심 제도 7항목 등급과 근거, 보조 지표 3개(해외 법인 시장 진입 난이도, 개인 투자 친화도, 세금 강도)", "글 + 등급 리스트(누르면 근거와 출처) + 보조 지표 막대 3칸. 기준은 부록 토글"],
    "o-progress": ["② 최근 규제 진척", "최근 무엇이 바뀌었고, 어디까지 왔나?", "최신 4건: 날짜, 상태, 주제, 한 줄 설명, 포필러스 해설", "목록 + 법안, 시행 예정 항목은 진척도 막대(발의 → 시행)"],
    "o-regulators": ["③ 규제기관", "누가 감독하나?", "기관별 역할, 가상자산 관련 권한, 웹사이트", "접히는 행. 기본은 이름만"],
    "o-licences": ["④ 라이선스", "사업하려면 어떤 라이선스가 있고, 몇 곳이 갖고 있나?", "라이선스명, 감독기관, 근거법, 보유사 수", "행 + 큰 숫자. 누르면 라이선스 탭의 보유사 목록으로"],
    "o-qa": ["⑨ 자주 묻는 질문", "가장 많이 묻는 질문의 답은?", "대표 질문 5개. 상태 라벨 먼저, 설명은 펼쳐서", "접히는 Q&A. 전체는 규제 탭"],
    "o-companies": ["⑧ 마켓맵", "누가 이 시장을 움직이나?", "카테고리별 기업 수와 로고. 펼치면 회사마다 한 줄 소개", "접히는 줄. 회사 상자를 누르면 기업 탭의 상세로"],
    "o-watch": ["⑤ 다가오는 일정", "다음에 무엇이 바뀌나?", "날짜가 있는 다가오는 이벤트 3~4개", "화살표 목록"],
    "o-news": ["⑥ 최근 뉴스", "이번 주에 무슨 일이 있었나?", "최신 5건: 날짜, 제목, 매체, 규제/기업 구분", "목록. 전체는 뉴스 탭"],
    "o-fp": ["⑦ 포필러스 리서치", "포필러스는 이 시장을 어떻게 보나?", "나라 태그가 붙은 research.4pillars.io 글을 자동으로 연결", "카드 3개"],
    "o-timeline": ["⑩ 타임라인", "어떻게 여기까지 왔나?", "주요 사건과 예정 일정. 오늘 표시로 과거와 미래를 나눔", "날짜 칸 + 세로선 타임라인"],
    "c-map": ["① 마켓맵", "이 나라 업계에는 누가 있나?", "카테고리별 기업 카드: 한 줄 소개, 라이선스, 최근 뉴스. 상세: 주주, 관계, 뉴스 3개, 웹사이트", "필터 칩 + 카드 그리드 + 옆 패널. 포함 기준은 토글로 공개"],
    "c-rel": ["② Relationship map", "누가 누구 편인가?", "금융그룹, 은행, 플랫폼 ↔ 거래소, 수탁, 스테이블코인. 관계 강도 3단계, 규제상 의미, 출처", "선 없는 관계 그리드(행=뒷배, 열=사업). 누르면 강조 + 옆 패널"],
    "r-board": ["① 제도 현황판", "제도가 얼마나 갖춰졌나?", "단계별 개수: 시행 중, 시행 예정, 입법 중, 당국 지침", "숫자 타일. 누르면 아래 제도 문서가 그 상태로 걸러짐"],
    "r-map": ["② 규제 지도", "주제별로 언제 무엇이 시행되나?", "5개 주제 × 시간축. 상태별 점, 오늘 선", "인터랙티브 타임라인. 점을 누르면 설명 카드"],
    "r-qa": ["③ 자주 묻는 질문", "나는, 우리 회사는 이걸 할 수 있나?", "투자, 이용(개인/법인), 사업(국내/해외 사업자)별 가능 여부", "표. 상태 라벨만 보이고 설명은 눌러서 펼침"],
    "r-docs": ["④ 제도 문서", "근거가 되는 문서는 무엇인가?", "법, 시행령, 법안, 당국 지침 전체와 1차 출처, 입법 단계", "타임라인(기본)과 표 전환, 주제 필터"],
    "l-find": ["① 라이선스 탐색", "누가 어떤 라이선스를 갖고 있나?", "라이선스로 찾기(상태, 종류 필터 표) / 기업으로 찾기(검색, 기업별 라이선스 카드)", "표 + 검색. 기업 칸은 나라를 넘어 같은 회사의 라이선스를 모으는 자리"],
    "l-list": ["② 라이선스 목록", "각 라이선스는 무엇을 요구하나?", "감독기관, 근거법, 다루는 업무, 요건, 보유사 수, 공식 등록부", "카드 목록(기존 유지)"],
    "l-trend": ["③ 라이선스 추이", "시장에 들어오고 나가는 속도는?", "연도별 신규, 말소, 보유 수", "막대(신규/말소) + 선(보유). 숫자 표 토글"],
    "n-asa": ["① ASA 뉴스", "파트너(Asia Stablecoin Alliance) 소식은?", "한국 관련 ASA 공지, 행사", "강조 카드"],
    "n-feed": ["② 최근 뉴스", "무슨 일이 있었나?", "날짜, 제목, 매체, 한 줄 요약, 기업 태그", "월별 목록 + 필터(전체/기업/규제, 주제 5개). 기업 이름은 필터가 아닌 기사 태그"],
  };
  const tpl = (id) => {
    const t = TPL[id];
    if (!t) return "";
    return `<div class="tpl-tag"><b>${esc(t[0])}</b><div><i>질문</i><span>${esc(t[1])}</span><i>내용</i><span>${esc(t[2])}</span><i>형식</i><span>${esc(t[3])}</span></div></div>`;
  };
  const sec = (id, title, more, body, extra = "") =>
    `<section class="sec" data-tpl="${id}" data-title="${esc(title)}" ${extra}>${tpl(id)}${title && !/no-head/.test(extra) ? `<div class="sec-h"><h2>${esc(title)}</h2>${more || ""}</div>` : ""}${body}</section>`;
  const moreLink = (href, label) => `<a class="more" href="${href}">${esc(label)} →</a>`;

  /* ---------- 탭 ---------- */
  const TABS = [
    ["overview", "개요"],
    ["companies", "기업"],
    ["regulation", "규제"],
    ["licences", "라이선스"],
    ["news", "뉴스"],
  ];
  function renderTabs(cur) {
    const tplOn = document.body.classList.contains("tpl-on");
    const tabs = TABS.concat(tplOn ? [["plan", "구성안"]] : []);
    $("#tabs").innerHTML = tabs
      .map(([id, label]) => `<a href="#${id}" ${cur === id ? 'aria-current="page"' : ""}>${label}</a>`)
      .join("");
  }

  /* =========================================================
     (1) 개요
     ========================================================= */
  function viewOverview() {
    const s = REG.summary || {};
    const ratings = arr(REG.ratings);
    const glance = `
      <div class="glance">
        <div class="story-text">
          <p class="sl-lead">${T(s, "title", glanceTitle(s))} ${B(s)}</p>
          <ul class="sl-lines">${arr(s.bullets).map((b, k) => `<li class="sl-line">${T(s.bullets, k)}</li>`).join("")}</ul>
          <div class="story story-para" id="story">${arr(s.story).map((p, k) => `<p>${T(s.story, k)}</p>`).join("")}</div>
          ${arr(s.story).length ? `<button class="more-btn" data-act="story">자세히 보기 <span>+</span></button>` : ""}
        </div>
        <div>
          <h3 class="h-small">규제 현황</h3>
          <div class="ratings">
            ${ratings.map((r) => `
              <div class="rating">
                <button data-act="rating"><span class="nm" title="${esc(r.name || "")}">${esc(r.name_ko || r.name)}</span>${lvlTag(r.level)}</button>
                <div class="why">${T(r, "reason")} ${r.source ? `<br>${srcLink(r.source)}` : ""} ${B(r)}</div>
              </div>`).join("")}
          </div>
          <details class="legend-lvl"><summary>등급 기준 보기</summary>
            <table>${Object.entries(LVL).map(([k, v]) => `<tr><td>${lvlTag(k)}</td><td class="sub">${esc(v[1])}</td></tr>`).join("")}</table>
          </details>
        </div>
      </div>${indBlock()}`;

    const pool = arr(REG.items).filter((i) => i.date && i.date <= TODAY && i.status !== "repealed").sort(byDateDesc);
    const recent = [], seen = new Set();
    pool.forEach((i) => { const t = arr(i.topics)[0]; if (recent.length < 4 && !seen.has(t)) { seen.add(t); recent.push(i); } });
    pool.forEach((i) => { if (recent.length < 4 && !recent.includes(i)) recent.push(i); });
    recent.sort(byDateDesc);
    const progress = `<ul class="ov-peek ov-progress">${recent.map((i) => `<li><time>${d(i.date)}</time><div><a href="#regulation"><strong>${T(i, "title")}</strong><span>${stChip(i.status)} ${esc(i.issuer || "")} ${B(i)}</span></a>${stepsBar(i)}</div></li>`).join("")}</ul>`;

    const regs = `<ul class="regs">${arr(REG.regulators).map((r) => `
      <li class="acc">
        <button data-act="acc"><span class="reg-id">${REG_LOGO[r.abbr] ? `<span class="logo"><img src="assets/logos/${REG_LOGO[r.abbr]}" alt="" loading="lazy"></span>` : `<span class="logo logo-ini">${esc(r.abbr)}</span>`}<strong>${esc(r.abbr)}</strong></span><span class="fn">${esc(r.name)}</span><span class="pm">+</span></button>
        <div class="body reg-body"><div><p class="reg-k">역할</p><p>${T(r, "role")}</p></div><div><p class="reg-k">디지털 자산 관련</p><p>${T(r, "on_crypto")}</p></div>${r.url ? `<a class="more" href="${esc(r.url)}" target="_blank" rel="noopener">${esc(r.abbr)} 웹사이트 <span aria-hidden="true">↗</span></a>` : ""} ${B(r)}</div>
      </li>`).join("")}</ul>`;

    const lics = arr(VA.licences).map((l) => {
      const n = l.holders_count;
      return `<a class="licrow" href="#licences/lic:${esc(l.id)}">
        <div><h4>${esc(l.name)}</h4><p>${esc(l.regulator)}, ${esc(l.law_short || l.law)}${l.effective && l.effective > TODAY ? ` (${d(l.effective)} 시행)` : ""}</p></div>
        <div class="cnt">${n ? `<b>${n}</b><span>곳 보유</span>` : `<b class="zero">0</b><span>보유사 없음</span>`}</div></a>`;
    }).join("");

    const news = `<ul class="ov-peek">${arr(NW.news).slice().sort(byDateDesc).slice(0, 4).map((n) => `<li><time>${d(n.date)}</time><a href="${esc(n.url || "")}" target="_blank" rel="noopener"><strong>${T(n, "title")} <span aria-hidden="true">↗</span></strong><span>${n.source_kind === "secondary" ? `<em class="sec-tag">보도</em>` : ""}${esc(n.outlet || "")}</span></a></li>`).join("")}</ul>`;
    const coMini = `<ul class="mm">${catStats().map((c) => `<li>
      <button data-act="mm" aria-expanded="false"><span class="mm-nm">${esc(c.name)}<b>${c.n}</b></span><span class="mm-logos">${cmLogos(c.list, c.n)}</span><span class="pm" aria-hidden="true">+</span></button>
      <div class="mm-body" inert><ul class="mm-cos">${c.list.map((x) => `<li><a href="#companies/${esc(x.id)}"><span class="mm-co">${mono(x.name, "", x.website, x.logo)}<strong>${esc(x.name)}</strong></span><span class="mm-what">${keepTok(x.one_liner)}</span></a></li>`).join("")}</ul></div>
    </li>`).join("")}</ul>`;

    return `
      ${sec("o-glance", "규제 현황", "", glance, "no-head")}
      ${sec("o-progress", "최근 규제 진전", moreLink("#regulation", "규제 전체 보기"), progress)}
      ${sec("o-regulators", "규제기관", "", regs)}
      ${sec("o-licences", "라이선스", moreLink("#licences", "라이선스 바로 가기"), lics)}
      ${arr(REG.watch).length ? sec("o-watch", "다가오는 일정", "", watchList()) : ""}
      ${sec("o-news", "최근 뉴스", moreLink("#news", "전체 뉴스"), news)}
      ${sec("o-companies", "마켓맵", moreLink("#companies", "마켓맵 바로 가기"), coMini)}
      ${sec("o-qa", "자주 묻는 질문", moreLink("#regulation/qa", "자주 묻는 질문 바로 가기"), quickAnswers())}
      ${sec("o-timeline", "타임라인", "", timeline())}
    `;
  }

  /* 개요 자주 묻는 질문: 질문과 답은 regulation.json faq. sources_from으로 등급, 지표, 제도 문서의 출처를 붙인다 */
  function faqSources(key) {
    if (!key) return [];
    const [kind, id, kw] = key.split(":");
    if (kind === "rating") { const r = arr(REG.ratings).find((x) => x.id === id); return r ? (r.sources || [r.source]).filter(Boolean) : []; }
    if (kind === "indicator") { const t = arr(REG.indicators).find((x) => x.id === id); return t ? arr(t.sources) : []; }
    if (kind === "item") { const it = arr(REG.items).find((x) => x.date === id && (!kw || String(x.title).includes(kw))); return it && it.source ? [it.source] : []; }
    return [];
  }
  function quickAnswers() {
    const qa = (q, body) => `<details><summary><h3>${q}</h3></summary><div class="qa-a">${body}</div></details>`;
    return `<div class="qa-list">${arr(REG.faq).map((f, k) => qa(T(REG.faq[k], "q"), `<p>${T(REG.faq[k], "a")}</p>${arr(f.sources).map((x) => `<p class="qa-src">${srcLink(x)}</p>`).join("")}`)).join("")}</div>`;
  }

  function glanceTitle(s) {
    if (s.title) return s.title;
    const first = arr(s.story)[0] || "";
    const m = first.match(/^.+?다\./);
    return m ? m[0] : s.one_line || "";
  }
  function progItem(i) {
    const steps = stepsBar(i);
    const tps = arr(i.topics).map((t) => `<span class="chip">${esc(TOPIC[t] || t)}</span>`).join("");
    const eff = i.effective && i.effective > TODAY && !steps ? `<span class="chip">${d(i.effective)} 시행</span>` : "";
    return `<div class="prog rg-row"><div class="rg-when"><time>${d(i.date)}</time>${stChip(i.status)}${eff ? `<span class="rg-eff">${eff.replace(/<[^>]+>/g, "")}</span>` : ""}</div><div class="rg-what">
      <h4>${i.source && i.source.url ? `<a href="${esc(i.source.url)}" target="_blank" rel="noopener">${T(i, "title")}</a>` : T(i, "title")} ${B(i)}</h4>
      <p class="rg-sum">${T(i, "summary")}</p>${steps}
      <div class="rg-meta">${arr(i.topics).map((t) => `<span>${esc(TOPIC[t] || t)}</span>`).join("")}${i.issuer ? `<span>${esc(i.issuer)}</span>` : ""}${i.bill_no ? `<span>의안 ${esc(i.bill_no)}</span>` : ""}${i.source && i.source.url ? `<a class="more" href="${esc(i.source.url)}" target="_blank" rel="noopener">${i.source.kind === "secondary" ? "보도 보기" : "원문 보기"} ↗</a>` : ""}${i.source && i.source.kind === "secondary" ? `<span class="sec-tag">보도</span>` : ""}</div>
      ${i.fp && i.fp.url ? `<div class="fp">포필러스 해설: ${ext(i.fp.url, i.fp.title)}</div>` : ""}
    </div></div>`;
  }
  function stepsBar(i) {
    const st = i.stage;
    if (!st) return "";
    const cur = Number(st.current) || 0;
    return `<ol class="stage-bar" aria-label="입법 단계: ${esc(STAGES[cur] || "")}">${STAGES.map((s, k) => `<li class="${k < cur ? "done" : k === cur ? "cur" : ""}"><i></i><span>${esc(s)}</span></li>`).join("")}</ol>`;
  }

  function watchList() {
    return `<ul class="watch">${arr(REG.watch).map((w) => `<li><time>${d(w.date)}</time><b>${T(w, "title")}</b> ${T(w, "detail")} ${B(w)}</li>`).join("")}</ul>`;
  }
  function timeline() {
    const tl = arr(REG.timeline).slice().sort((a, b) => String(a.date).localeCompare(String(b.date)));
    const lastPast = tl.filter((t) => !(t.future || t.date > TODAY)).slice(-1)[0];
    const items = tl.map((t) => {
      const fut = t.future || t.date > TODAY;
      return `<li class="${fut ? "fut" : ""} ${t === lastPast ? "is-latest" : ""}"><time>${d(t.date)}</time><div><div class="tl-title">${T(t, "title")} ${B(t)}</div><p class="tl-detail">${T(t, "detail")}</p></div></li>`;
    }).join("");
    return `<ol class="tl">${items}</ol>`;
  }

  /* =========================================================
     (2) 기업
     ========================================================= */
  const catName = (id) => (arr(CO.categories).find((c) => c.id === id) || { name: id }).name;
  const companyById = (id) => arr(CO.companies).find((c) => c.id === id);
  const recentNewsCount = (c) => arr(c.news).filter((n) => n.date && n.date >= shiftDays(TODAY, -31)).length;
  function shiftDays(iso, n) { const t = new Date(iso + "T00:00:00Z"); t.setUTCDate(t.getUTCDate() + n); return t.toISOString().slice(0, 10); }
  function catStats() {
    return arr(CO.categories).map((c) => {
      const list = arr(CO.companies).filter((x) => x.category === c.id);
      return { ...c, list, n: list.length, news: list.reduce((s, x) => s + (recentNewsCount(x) ? 1 : 0), 0) };
    }).filter((c) => c.n).sort((a, b) => b.n - a.n);
  }
  function catCard(c) {
    const shown = c.list.slice(0, 6);
    return `<a class="cat-card" href="#companies/cat:${esc(c.id)}">
      <div class="top"><h4>${esc(c.name)}</h4><span class="n">${c.n}</span></div>
      <p>${esc(c.desc || "")}</p>
      <div class="logos">${shown.map((x) => mono(x.name, "", x.website, x.logo)).join("")}${c.n > shown.length ? `<small>+${c.n - shown.length}</small>` : ""}</div>
      <div class="foot"><span class="${c.news ? "live" : ""}">${c.news ? `이번 달 뉴스에 ${c.news}곳` : "이번 달 뉴스 없음"}</span><span>→</span></div></a>`;
  }

  const coState = { cat: "all", q: "", open: null };
  function viewCompanies(arg) {
    coState.open = null;
    if (arg && arg.startsWith("cat:")) coState.cat = arg.slice(4);
    else if (arg && arg !== "rel") { const c = companyById(arg); if (c) { coState.cat = c.category; coState.open = c.id; coState.q = ""; } }
    else if (!arg) coState.cat = "all";
    return `
      <div class="page-h"><h2>마켓맵</h2><p>대한민국 가상자산 업계를 하는 일별로 정리했다. 카테고리를 고르면 그 회사들과 관련 소식이, 회사를 누르면 상세가 열린다.</p></div>
      ${sec("c-map", "마켓맵", "", `<div class="cm" id="cm"></div>`, "no-head")}
      ${sec("c-rel", "관계도", "", `<p class="sub rel-lead">회사를 고르면 그 회사를 가운데 두고 지분, 인수와 계열사, 사업 계약, 공동 실증, 업무협약으로 묶은 관계가 열린다.</p>${relPicker()}`, 'id="relSec"')}`;
  }
  function cmLogos(list, k = 5) {
    return list.slice(0, k).map((x) => mono(x.name, "", x.website, x.logo)).join("") + (list.length > k ? `<span class="cm-ocard-more">+${list.length - k}</span>` : "");
  }
  function cmCo(c) {
    const n = arr(c.news).slice().sort(byDateDesc)[0];
    return `<li><button class="cm-co ${coState.open === c.id ? "is-open" : ""}" data-co="${esc(c.id)}">
      <span class="cm-co-head">${mono(c.name, "lg", c.website, c.logo)}<span class="cm-name"><span>${esc(c.name)}</span><em>${esc([c.name_en, c.operator && c.operator !== c.name ? c.operator : ""].filter(Boolean).join(", "))}</em></span></span>
      ${recentNewsCount(c) ? `<span class="cm-live" title="지난 31일 사이 소식"></span>` : ""}
      <span class="cm-co-what">${esc(c.one_liner || "")}</span>
      ${n ? `<span class="cm-co-news"><time>${d(n.date)}</time>${esc(n.title)}</span>` : ""}
    </button></li>`;
  }
  function renderCm() {
    const el = $("#cm");
    if (!el) return;
    const cos = arr(CO.companies), cats = catStats(), q = coState.q.trim().toLowerCase();
    const inNews = cos.filter((c) => recentNewsCount(c)).length;
    let body;
    if (q) {
      const hit = cos.filter((c) => [c.name, c.name_en, c.operator, c.shareholders].join(" ").toLowerCase().includes(q));
      body = hit.length ? cats.map((cat) => { const l = hit.filter((c) => c.category === cat.id); return l.length ? `<div class="cm-rgroup"><h3>${esc(cat.name)}<span>${l.length}</span></h3><ul class="cm-cards">${l.map(cmCo).join("")}</ul></div>` : ""; }).join("") : `<p class="cm-empty">'${esc(coState.q)}'에 맞는 회사가 없다.</p>`;
    } else if (coState.cat === "all") {
      body = `<ul class="cm-overview">${cats.map((c) => `<li><button class="cm-ocard" data-cat="${esc(c.id)}">
        <span class="cm-ocard-top"><strong>${esc(c.name)}</strong><span class="cm-ocard-n">${c.n}</span></span>
        <span class="cm-ocard-blurb">${esc(c.desc || "")}</span>
        <span class="cm-ocard-logos">${cmLogos(c.list)}</span>
        <span class="cm-ocard-foot"><span>${c.news ? `<span class="cm-live"></span> 이번 달 소식 ${c.news}곳` : "이번 달 소식 없음"}</span><span aria-hidden="true">→</span></span>
      </button></li>`).join("")}</ul>`;
    } else {
      const k = cats.findIndex((c) => c.id === coState.cat);
      const cat = cats[k] || cats[0];
      const catNews = cat.list.flatMap((c) => arr(c.news).map((n) => ({ ...n, co: c.name }))).sort(byDateDesc);
      const seenT = new Set(); const uniqNews = catNews.filter((n) => (seenT.has(n.title) ? false : seenT.add(n.title))).slice(0, 6);
      const prev = cats[(k - 1 + cats.length) % cats.length], next = cats[(k + 1) % cats.length];
      body = `<section class="cm-cat">
        <div class="cm-cat-head"><button class="cm-back" data-cat="all">← 모든 카테고리</button>
          <p class="cm-cat-no">${String(k + 1).padStart(2, "0")} / ${String(cats.length).padStart(2, "0")}</p>
          <h3>${esc(cat.name)}</h3><p class="cm-cat-blurb">${esc(cat.desc || "")}</p>
          <dl class="cm-cat-stats"><div><dt>기업</dt><dd>${cat.n}</dd></div><div><dt>이번 달 소식</dt><dd>${cat.news}</dd></div></dl></div>
        <ul class="cm-cards">${cat.list.map(cmCo).join("")}</ul>
        ${uniqNews.length ? `<div class="cm-cat-news"><h4>이 카테고리 최근 소식</h4><ul>${uniqNews.map((n) => `<li><a href="${esc(n.url || "")}" target="_blank" rel="noopener"><span><strong>${esc(n.title)}</strong><small>${d(n.date)}, ${esc(n.co)}${n.outlet ? `, ${esc(n.outlet)}` : ""}</small></span></a></li>`).join("")}</ul></div>` : ""}
        <div class="cm-cat-pager"><button data-cat="${esc(prev.id)}"><small>이전</small>← ${esc(prev.name)}</button><button class="is-next" data-cat="${esc(next.id)}"><small>다음</small>${esc(next.name)} →</button></div>
      </section>`;
    }
    el.innerHTML = `
      <div class="cm-top"><div class="cm-stats"><span><strong>${cos.length}</strong>기업</span><span><strong>${cats.length}</strong>카테고리</span><span><strong>${inNews}</strong>이번 달 소식에 등장</span></div>
        <input class="cm-search" id="coSearch" placeholder="회사 찾기" value="${esc(coState.q)}" autocomplete="off"></div>
      <div class="cm-cats" id="coCats"><button data-cat="all" class="${coState.cat === "all" && !q ? "is-active" : ""}">전체 <span>${cos.length}</span></button>${cats.map((c) => `<button data-cat="${esc(c.id)}" class="${coState.cat === c.id && !q ? "is-active" : ""}">${esc(c.name)} <span>${c.n}</span></button>`).join("")}</div>
      ${body}
      <p class="cm-legend"><span class="cm-live"></span>지난 31일 사이 소식이 있는 회사</p>
      <details class="legend-lvl cm-criteria"><summary>기업 포함 기준</summary>
        <ul class="sub">${arr(CO.inclusion_criteria).map((x, i) => `<li>${T(CO.inclusion_criteria, i)}</li>`).join("")}</ul>
        <div class="ed-only">${arr(CO.categories).map((c) => `<div>${T(c, "name")}: <span class="sub">${T(c, "desc")}</span> ${B(c)}</div>`).join("")}</div></details>`;
    if (coState.open) openCompany(coState.open);
  }
  function renderCoGrid() { renderCm(); }

  /* 회사 카드: 원본 cm-card 처럼 누른 자리 아래에 뜸 */
  function openCompany(id) {
    const c = companyById(id);
    const cm = $("#cm");
    if (!c || !cm) return;
    coState.open = id; cmByHover = false;
    $$(".cm-co", cm).forEach((b) => b.classList.toggle("is-open", b.dataset.co === id));
    const old = $("#cmCard"); if (old) old.remove();
    const rels = arr(CO.relationships).filter((r) => r.to === id || r.from === id || r.from_company === id || r.to_company === id);
    const vasp = arr(VA.vasps).find((v) => v.id === (c.vasp_id || id));
    const gl = CO.licence_glossary || {};
    const news = arr(c.news).slice().sort(byDateDesc).slice(0, 3);
    const facts = [
      arr(c.licences).length ? `라이선스: ${c.licences.map((l) => esc(gl[l] || CO_LIC[l] || l)).join(", ")}` : "",
      vasp && vasp.bank ? `원화 거래 은행: ${esc(vasp.bank)}` : "",
      c.shareholders ? `주요 주주: ${T(c, "shareholders")}` : "",
    ].filter(Boolean);
    const card = document.createElement("div");
    card.className = "cm-card"; card.id = "cmCard"; card.setAttribute("role", "dialog");
    card.innerHTML = `
      <div class="cm-card-head">${mono(c.name, "lg", c.website, c.logo)}<div><strong>${T(c, "name")}</strong><em>${esc([c.name_en, c.operator && c.operator !== c.name ? c.operator : ""].filter(Boolean).join(", "))}</em></div><button class="cm-card-x" data-act="cmclose" aria-label="닫기">×</button></div>
      <div class="cm-card-meta"><span class="tag">${esc(catName(c.category))}</span>${c.since ? `<span>운영 법인 ${esc(c.since)}년 설립</span>` : ""}${B(c, "편집")}</div>
      <p class="cm-card-what">${T(c, "one_liner")}</p>
      ${facts.length ? `<ul class="cm-card-facts">${facts.map((f) => `<li>${f}</li>`).join("")}</ul>` : ""}
      <div class="cm-card-news"><h4>최근 소식${news.length ? ` <span>${arr(c.news).length}건</span>` : ""}</h4>
        ${news.length ? `<ul>${news.map((n) => `<li><a href="${esc(n.url || "")}" target="_blank" rel="noopener"><time>${d(n.date)}</time><span>${T(n, "title")}</span></a></li>`).join("")}</ul>` : `<p class="cm-card-none">회사 발표나 공시로 확인한 최근 소식이 없다.</p>`}</div>
      <div class="cm-card-foot">${c.website ? `<a href="${esc(c.website)}" target="_blank" rel="noopener">${esc(c.website.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, ""))} ↗</a>` : "<span></span>"}${rels.length ? `<button class="link" data-relfocus="${esc(id)}">관계 ${rels.length}건 보기 →</button>` : ""}</div>
      ${arr(c.sources).length ? `<details class="cm-card-src"><summary>출처 ${c.sources.length}건</summary>${c.sources.map((x) => `<p>${srcLink(x)}</p>`).join("")}</details>` : ""}`;
    cm.appendChild(card);
    const btn = $(`.cm-co[data-co="${CSS.escape(id)}"]`, cm);
    if (window.innerWidth < 720 || !btn) { card.classList.add("is-sheet"); }
    else placeCard(card, btn, cm);
    requestAnimationFrame(() => card.classList.add("is-in"));
  }
  /* 상세 팝업 자리: 아래, 위, 옆 순서로 잘리지 않고 다 보이는 쪽에 띄운다.
     셋 다 안 되면 회사 카드를 덮더라도 화면 안에 다 보이게 하고, 화면보다 길 때만 안에서 스크롤한다 */
  function placeCard(card, btn, cm) {
    const gap = 8, edge = 12, cr = cm.getBoundingClientRect(), br = btn.getBoundingClientRect(), nav = $(".subnav");
    const top = Math.max(0, nav ? nav.getBoundingClientRect().bottom : 0) + edge, bottom = document.documentElement.clientHeight - edge;
    const below = bottom - br.bottom - gap, above = br.top - gap - top;
    const roomR = document.documentElement.clientWidth - edge - br.right - gap, roomL = br.left - gap - cr.left;
    const w = card.offsetWidth;
    let side = card.offsetHeight <= below ? "below" : card.offsetHeight <= above ? "above" : Math.max(roomR, roomL) >= 320 ? (roomR >= Math.min(w, roomL) ? "right" : "left") : "over";
    if (side === "right" || side === "left") card.style.width = `${Math.min(w, side === "right" ? roomR : roomL)}px`;
    const H = card.offsetHeight, W = card.offsetWidth;
    const x = side === "right" ? br.right + gap : side === "left" ? br.left - gap - W : Math.min(br.left, cr.right - W);
    const y = side === "below" ? br.bottom + gap : side === "above" ? br.top - gap - H : Math.max(top, Math.min(br.top, bottom - H));
    card.dataset.side = side;
    card.style.left = `${Math.max(0, x - cr.left)}px`;
    // 위에 뜬 팝업은 아래를 고정해 '출처'를 펼쳐도 회사 카드를 덮지 않는다
    if (side === "above") card.style.bottom = `${cr.bottom - br.top + gap}px`; else card.style.top = `${y - cr.top}px`;
    card.style.maxHeight = `${(side === "above" ? above : bottom - y) + 2}px`; // 2px: 소수점 반올림 때문에 스크롤바가 생기지 않게
  }
  /* 마우스가 있는 화면에서는 회사 카드에 올리면 바로 상세가 열린다. 팝업 안으로 옮겨도 유지, 둘 다 벗어나면 닫힘 */
  const canHover = () => window.matchMedia && window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  let cmHoverT = null, cmByHover = false;
  document.addEventListener("mouseover", (e) => {
    if (!canHover() || !e.target.closest) return;
    const b = e.target.closest("#cm .cm-co");
    if (e.target.closest("#cmCard")) { clearTimeout(cmHoverT); return; }
    if (b) {
      clearTimeout(cmHoverT);
      if (coState.open !== b.dataset.co) cmHoverT = setTimeout(() => { setHash("#companies/" + b.dataset.co); openCompany(b.dataset.co); cmByHover = true; }, 150);
      return;
    }
    if (cmByHover && coState.open && $("#cmCard")) { clearTimeout(cmHoverT); cmHoverT = setTimeout(closeCompany, 250); }
  });
  function closeCompany() {
    const card = $("#cmCard"); if (card) card.remove();
    coState.open = null;
    $$(".cm-co.is-open").forEach((b) => b.classList.remove("is-open"));
    if (/^#companies\/(?!cat:|rel$)/.test(curHash)) setHash(coState.cat === "all" ? "#companies" : "#companies/cat:" + coState.cat);
  }
  function closeDrawer() {
    $("#drawer").classList.remove("open");
    $("#drawer").setAttribute("aria-hidden", "true");
    $("#drawerBg").classList.remove("open");
  }
  function relItem(r) {
    return `<div class="rel-item"><div class="top"><span class="str ${esc(r.type)}"></span><b style="font-weight:500">${esc(r.from_name)} → ${esc(r.to_name)}</b><span class="chip">${esc(REL_TYPE[r.type])}${r.pct ? ` ${esc(r.pct)}` : ""}</span></div>
      <div>${T(r, "fact")}${r.date ? ` <span class="mut">(${d(r.date)})</span>` : ""}</div>
      ${r.reg_note ? `<div class="rn"><b>규제상 의미</b>: ${T(r, "reg_note")}</div>` : ""}
      <div class="rn">${r.source ? srcLink(r.source) : ""}${r.reported_only && !(r.source && r.source.kind === "secondary") ? ` <span class="sec-tag">보도</span>` : ""} ${B(r)}</div></div>`;
  }

  /* 관계 그리드 */
  const relState = { row: null, to: null };
  function relPicker() {
    const ids = uniq(arr(CO.relationships).flatMap((r) => [relKey(r, "from"), relKey(r, "to")])).filter((id) => companyById(id));
    const rows = ids.map((id) => ({ c: companyById(id), n: relsOf(id).length })).sort((a, b) => b.n - a.n || a.c.name.localeCompare(b.c.name, "ko"));
    if (!rows.length) return `<div class="empty">관계 데이터 준비 중</div>`;
    return `<ul class="rel-pick">${rows.map(({ c, n }) => `<li><button data-relfocus="${esc(c.id)}">${mono(c.name, "", c.website, c.logo)}<span><b>${esc(c.name)}</b><small>${esc(catName(c.category))}</small></span><em>${n}</em></button></li>`).join("")}</ul>`;
  }
  function relGrid() {
    const rels = arr(CO.relationships);
    if (!rels.length) return `<div class="empty">관계 데이터 준비 중</div>`;
    const rk = (r) => r.from_company || r.from;
    const rows = uniq(rels.map(rk)).map((id) => {
      const rs = rels.filter((r) => rk(r) === id);
      const co = companyById(id);
      const types = uniq(rs.map((r) => r.from_type));
      return { id, name: co ? co.name : rs[0].from_name, type: types.includes("financial_group") ? "financial_group" : rs[0].from_type, rs, score: rs.reduce((s, r) => s + (3 - REL_RANK[r.type]), 0) };
    }).sort((a, b) => b.score - a.score);
    const FT = { financial_group: "금융그룹", bank: "은행", platform: "플랫폼", telco: "통신사", securities: "증권" };
    return `
      <p class="sub" style="margin-top:16px;max-width:760px">행은 지분이나 계약으로 뒤에 선 금융그룹, 은행, 플랫폼, 열은 사업 영역이다. 회사 이름을 누르면 그 회사를 가운데 둔 관계 지도가 열린다.</p>
      <div class="rel-legend"><span><i class="str equity"></i>지분</span><span><i class="str required_contract"></i>인가에 필요한 계약(실명계좌 등)</span><span><i class="str mou"></i>MOU, 실증, 컨소시엄</span><button class="link" data-act="relreset" style="margin-left:auto;font-size:13.5px">전체 보기</button></div>
      <div class="rel-wrap">
        <div style="overflow-x:auto"><table class="rel-grid" id="relGrid">
          <thead><tr><th></th>${relCols().map((c) => `<th>${c[1]}</th>`).join("")}</tr></thead>
          <tbody>${rows.map((r) => `<tr data-row="${esc(r.id)}"><td class="rowh"><button data-relrow="${esc(r.id)}">${esc(r.name)}<small>${esc(FT[r.type] || "")}, ${r.rs.length}건${companyById(r.id) ? "" : ""}</small></button></td>
            ${relCols().map(([col]) => `<td>${relChips(r.rs.filter((x) => x.to_col === col))}</td>`).join("")}</tr>`).join("")}</tbody>
        </table></div>
      </div>`;
  }
  /* 관계 지도 팝업: 회사를 가운데 두고 관계 유형별 줄기에 상대 회사를 단다. 상대를 누르면 그 회사가 가운데로 온다 */
  const relKey = (r, side) => (side === "from" ? (r.from_company || r.from) : (r.to_company || r.to));
  const relSideName = (r, side) => { const c = companyById(relKey(r, side)); return c ? c.name : (side === "from" ? r.from_name : r.to_name); };
  const BIG_CO = ["naver-financial", "kakaopay", "posco-international"];
  // 알약에 적는 이름: 주주와 계약 당사자는 실제 법인명(하나은행 등), 괄호 설명은 뺀다
  const relChipName = (r, side) => (side === "from" && relKey(r, "from") !== "upbit" ? r.from_name.replace(/\s*\(.*\)$/, "") : relSideName(r, side).replace(/\s*\(가칭\)$/, ""));
  const relKind = (id, r, side) => {
    if (BIG_CO.includes(id)) return "big";
    const c = companyById(id), cat = c ? c.category : "";
    if (cat === "bank_group" || cat === "securities_am") return "fin";
    if (cat === "bigtech_platform") return "big";
    if (cat) return "crypto";
    const ft = side === "from" ? r.from_type : "";
    return ft === "platform" || ft === "telco" ? "big" : side === "from" ? "fin" : "crypto";
  };
  const RM_KIND = { fin: "은행, 금융", big: "대기업, 빅테크, 통신", crypto: "크립토 기업", sub: "계열사" };
  const relmState = { path: [] };
  function relsOf(id) { return arr(CO.relationships).filter((r) => relKey(r, "from") === id || r.from === id || relKey(r, "to") === id || r.to === id); }
  function openRelMap(id, push) {
    id = (companyById(id) || {}).id || id;
    if (push) relmState.path.push(id); else relmState.path = [id];
    closeCompany();
    let m = $("#relm");
    if (!m) {
      m = document.createElement("div"); m.id = "relm"; m.className = "rm-wrap";
      m.innerHTML = `<div class="rm-bg" data-act="rmclose"></div><div class="rm" role="dialog" aria-modal="true" aria-label="관계도"><div class="rm-top"><div class="rm-path" id="rmPath"></div><button class="rm-x" data-act="rmclose" aria-label="닫기">×</button></div><div class="rm-map" id="rmMap"></div><div class="rm-detail" id="rmDetail"></div></div>`;
      document.body.appendChild(m);
    }
    document.body.classList.add("rm-open");
    renderRelMap();
  }
  function closeRelMap() { const m = $("#relm"); if (m) m.remove(); document.body.classList.remove("rm-open"); relmState.path = []; }
  function renderRelMap() {
    const id = relmState.path[relmState.path.length - 1];
    const rels = relsOf(id);
    const c = companyById(id);
    const r0 = rels[0] || {};
    const name = c ? c.name : ((relKey(r0, "from") === id || r0.from === id ? r0.from_name : r0.to_name) || id);
    const isTo = (r) => relKey(r, "to") === id || r.to === id;
    const chip = (r, side, sub) => {
      const oid = relKey(r, side), kind = sub ? "sub" : relKind(oid, r, side), k = arr(CO.relationships).indexOf(r), oc = companyById(oid);
      const more = relsOf(oid).some((x) => x !== r);
      kinds.add(kind);
      return `<button class="rm-chip k-${kind}" ${more ? `data-rmgo="${esc(oid)}"` : ""} data-rmi="${k}">${mono(relChipName(r, side), "", oc && oc.website, (oc && oc.logo) || (CO.partner_logos || {})[oid] || "")}<span>${esc(relChipName(r, side))}${r.short ? ` <small>${esc(r.short)}</small>` : ""}</span></button>`;
    };
    const kinds = new Set();
    // 운영사가 따로 있는 회사(업비트와 두나무)는 주주와 계열사의 주체를 운영사로 적는다
    const op = c && c.category !== "bank_group" && c.operator && opName(c.operator) !== c.name.replace(/\(.*\)$/, "") ? opName(c.operator) : "";
    const josa = (w) => { const x = w.charCodeAt(w.length - 1) - 0xac00; return x >= 0 && x < 11172 ? w + (x % 28 ? "이" : "가") : "이 회사가"; };
    const other = (r) => (isTo(r) ? "from" : "to");
    const kindOf = (r) => r.kind || (r.type === "required_contract" ? "contract" : r.type);
    const pctN = (r) => parseFloat(String(r.pct || "").replace(/[^\d.]/g, "")) || 0;
    const own = (r) => (kindOf(r) === "equity" || kindOf(r) === "subsidiary");
    // 실제 보유자가 계열사이면(하나은행, 미래에셋컨설팅 등) 이 회사가 직접 가진 것처럼 적지 않는다
    const viaAff = !op && rels.some((r) => own(r) && !isTo(r) && relChipName(r, "from") !== name);
    const ownSub = viaAff ? "계열사가 가진 지분 포함" : `${op ? josa(op) : "이 회사가"} 지분을 가진 회사`;
    const groups = [
      ["지분", op ? `${name} 운영사 ${op}의 주주` : "이 회사의 주주", rels.filter((r) => own(r) && isTo(r))],
      ["인수, 계열사", ownSub, rels.filter((r) => own(r) && !isTo(r) && (kindOf(r) === "subsidiary" || pctN(r) > 50))],
      ["지분 투자", ownSub, rels.filter((r) => own(r) && !isTo(r) && !(kindOf(r) === "subsidiary" || pctN(r) > 50))],
      ["사업 계약", "계좌, 기술 도입처럼 대가가 오가는 계약", rels.filter((r) => kindOf(r) === "contract")],
      ["공동 실증", "PoC와 시범사업", rels.filter((r) => kindOf(r) === "poc")],
      ["업무협약", "구속력 없는 협약과 파트너십", rels.filter((r) => kindOf(r) === "mou")],
    ].map(([t, sub, list]) => [t, sub, list.map((r) => chip(r, other(r), t === "인수, 계열사"))]).filter((g) => g[2].length);
    const prevId = relmState.path[relmState.path.length - 2];
    $("#rmPath").innerHTML = prevId ? `<button class="link" data-act="rmback">← ${esc((companyById(prevId) || { name: prevId }).name)}</button>` : `<span class="rm-kicker">관계도</span>`;
    $("#rmMap").innerHTML = `
      <div class="rm-center">${mono(name, "lg", c && c.website, c && c.logo)}<h3>${esc(name)}</h3><p>${esc(c ? [op ? "운영사 " + op : "", catName(c.category)].filter(Boolean).join(", ") : "")}</p></div>
      <svg class="rm-lines" aria-hidden="true"></svg>
      <div class="rm-groups">${groups.map(([t, sub, chips]) => `<div class="rm-g"><div class="rm-gh"><strong>${t} <span>${chips.length}</span></strong><small>${sub}</small></div><div class="rm-chips">${chips.join("")}</div></div>`).join("") || `<p class="sub">기록된 관계가 없다.</p>`}</div>`;
    $("#rmDetail").innerHTML = `<div class="rm-legend">${Object.keys(RM_KIND).filter((k) => kinds.has(k)).map((k) => `<span><i class="k-${k}"></i>${RM_KIND[k]}</span>`).join("")}</div><p class="rm-tip">회사에 마우스를 올리면 관계 내용과 출처가 나오고, 누르면 그 회사의 관계도로 넘어간다.</p>`;
    drawRelLines(); requestAnimationFrame(drawRelLines);
  }
  function drawRelLines() {
    const map = $("#rmMap"), svg = $("#rmMap .rm-lines"), ctr = $("#rmMap .rm-center");
    if (!map || !svg || !ctr) return;
    const mr = map.getBoundingClientRect(), cr = ctr.getBoundingClientRect();
    svg.setAttribute("width", mr.width); svg.setAttribute("height", mr.height);
    const x0 = cr.right - mr.left + 8, y0 = cr.top - mr.top + cr.height / 2;
    svg.innerHTML = $$("#rmMap .rm-gh").map((g) => {
      const r = g.getBoundingClientRect(), x1 = r.left - mr.left - 10, y1 = r.top - mr.top + r.height / 2, mx = (x0 + x1) / 2;
      return `<path d="M${x0},${y0} C${mx},${y0} ${mx},${y1} ${x1},${y1}" />`;
    }).join("");
  }
  window.addEventListener("resize", () => { if ($("#relm")) drawRelLines(); });
  function relDetail(k) {
    const r = arr(CO.relationships)[k], box = $("#rmDetail");
    if (!r || !box) return;
    box.innerHTML = `<p class="rm-d-h"><span class="tag">${esc(REL_TYPE[r.type] || r.type)}</span><strong>${esc(r.from_name)} → ${esc(r.to_name)}</strong>${r.date ? `<time>${d(r.date)}</time>` : ""}</p>
      <p>${esc(r.fact || "")}</p>${r.reg_note ? `<p class="sub">${esc(r.reg_note)}</p>` : ""}${r.source ? `<p class="rm-d-src">${srcLink(r.source)}</p>` : ""}`;
  }
  document.addEventListener("mouseover", (e) => { const b = e.target.closest && e.target.closest("#relm .rm-chip"); if (b) relDetail(+b.dataset.rmi); });
  document.addEventListener("focusin", (e) => { const b = e.target.closest && e.target.closest("#relm .rm-chip"); if (b) relDetail(+b.dataset.rmi); });

  function relChips(rs) {
    const by = {};
    rs.forEach((x) => { (by[x.to] = by[x.to] || []).push(x); });
    return Object.values(by).map((g) => g.sort((a, b) => REL_RANK[a.type] - REL_RANK[b.type]))
      .sort((a, b) => REL_RANK[a[0].type] - REL_RANK[b[0].type])
      .map((g) => { const x = g[0]; const pct0 = (g.find((y) => y.type === "equity" && y.pct) || {}).pct; const pm = pct0 && String(pct0).match(/^(약\s*)?[\d.]+%/); const pct = pm ? pm[0] : pct0;
        return `<button class="rc ${esc(x.type)}" data-relto="${esc(x.to)}" title="${esc(g.map((y) => y.from_name + " → " + y.to_name + ", " + REL_TYPE[y.type]).join("\n"))}">${esc(x.to_name)}${pct ? ` <small>${esc(pct)}</small>` : ""}${g.length > 1 ? ` <small>+${g.length - 1}</small>` : ""}</button>`; }).join("");
  }
  function renderRelPanel() {
    const rels = arr(CO.relationships);
    const p = $("#relPanel");
    if (!p) return;
    let list = [], title = "", sub = "";
    if (relState.to) {
      list = rels.filter((r) => r.to === relState.to);
      const c = companyById((list[0] && list[0].to_company) || relState.to);
      title = (list[0] && list[0].to_name) || relState.to;
      sub = `이 회사 뒤에 선 곳 ${uniq(list.map((r) => r.from)).length}곳`;
      if (c) sub += `, <button class="link" data-co="${esc(c.id)}">기업 상세 →</button>`;
    } else if (relState.row) {
      list = rels.filter((r) => (r.from_company || r.from) === relState.row);
      const rc = companyById(relState.row);
      title = rc ? rc.name : (list[0] && list[0].from_name) || relState.row;
      sub = `연결된 회사 ${uniq(list.map((r) => r.to)).length}곳` + (rc ? `, <button class="link" data-co="${esc(rc.id)}">기업 상세 →</button>` : "");
    }
    if (!list.length) {
      const n = rels.length, eq = rels.filter((r) => r.type === "equity").length, rc = rels.filter((r) => r.type === "required_contract").length;
      p.innerHTML = `<h4>관계 ${n}건</h4><p class="hint">지분 ${eq}건, 인가에 필요한 계약 ${rc}건, MOU, 실증 ${n - eq - rc}건. 왼쪽에서 회사나 그룹을 선택하세요.</p>
        <h5 style="margin:18px 0 6px;font:500 11.5px/1 var(--mono);letter-spacing:.12em;color:var(--ink-3)">규제와 연결되는 지점</h5>
        <ul class="sub" style="font-size:14px;padding-left:18px;margin:0">${uniq(rels.map((r) => r.reg_note).filter(Boolean)).slice(0, 4).map((x) => `<li style="margin:5px 0">${esc(x)}</li>`).join("")}</ul>`;
      return;
    }
    list.sort((a, b) => REL_RANK[a.type] - REL_RANK[b.type]);
    p.innerHTML = `<h4>${esc(title)}</h4><p class="hint">${sub}</p>${list.map(relItem).join("")}`;
  }
  function applyRelHighlight() {
    const g = $("#relGrid");
    if (!g) return;
    $$("tr[data-row]", g).forEach((tr) => {
      const hasTo = relState.to ? !!tr.querySelector(`[data-relto="${CSS.escape(relState.to)}"]`) : true;
      const isRow = relState.row ? tr.dataset.row === relState.row : true;
      tr.classList.toggle("dim", !(hasTo && isRow));
      tr.classList.toggle("hl", !!relState.row && tr.dataset.row === relState.row);
    });
    $$(".rc", g).forEach((b) => b.classList.toggle("dim", !!relState.to && b.dataset.relto !== relState.to));
    renderRelPanel();
  }

  /* =========================================================
     (3) 규제
     ========================================================= */
  const regState = { status: null, topic: null, view: "timeline", sel: null };
  const BOARD = [
    { id: "in_force", name: "시행 중", of: ["in_force"], hint: "지금 적용되는 법과 규칙" },
    { id: "upcoming", name: "시행 예정", of: ["upcoming"], hint: "확정돼 시행일을 기다리는 법과 규칙" },
    { id: "bill", name: "입법 중", of: ["bill"], hint: "발의됐거나 입법예고된 법과 규칙" },
    { id: "guidance", name: "당국 지침", of: ["guidance"], hint: "법은 아니지만 당국이 밝힌 기준과 방침" },
  ];
  const boardOf = (id) => (BOARD.find((g) => g.id === id) || { of: [id] }).of;
  function viewRegulation(arg) {
    const items = arr(REG.items);
    const cnt = (s) => items.filter((i) => i.status === s).length;
    const board = `<div class="rg-glance" id="board">${BOARD.map((g) =>
      `<button class="rg-tile" style="--rg-c:var(--st-${g.id})" data-status="${g.id}" aria-pressed="${regState.status === g.id}"><strong>${g.of.reduce((n, s) => n + cnt(s), 0)}</strong><span class="rg-tile-k">${g.name}</span><span class="rg-tile-hint">${g.hint}</span></button>`).join("")}</div>`;

    const rmap = regMap();

    const docs = `
      <div class="rg-bar"><div class="rg-view" id="docView"><button data-view="timeline" class="${regState.view === "timeline" ? "is-on" : ""}">타임라인</button><button data-view="topic" class="${regState.view === "topic" ? "is-on" : ""}">주제별</button></div><p class="rg-count" id="docStatusNote"></p></div>
      <div id="docs"></div>`;

    const cid = (rows, cols, keys) => `<table class="cid"><thead><tr>${cols.map((c) => `<th>${c}</th>`).join("")}<th class="pmc"></th></tr></thead><tbody>
      ${rows.map((r) => `<tr data-act="cid"><td class="q">${T(r, "q")} ${B(r)}</td>${keys.map((k) => `<td class="st">${ans(r[k])}</td>`).join("")}<td class="pmc"><span class="pm" aria-hidden="true">+</span></td></tr>
      <tr class="cid-d"><td colspan="${cols.length + 1}"><dl>${keys.map((k, n) => r[k] ? `<div><dt>${cols[n + 1]}</dt><dd>${T(r[k], "text")}</dd></div>` : "").join("")}</dl>${r.source ? `<p class="cid-src">${ext(r.source.url, "출처")}</p>` : ""}</td></tr>`).join("")}</tbody></table>`;
    const qa = `
      <div style="display:flex;justify-content:flex-end;margin-top:10px"><button class="link" data-act="cidall" style="font-size:14px">답 모두 펼치기</button></div>
      ${cid(arr(REG.qa_users), ["투자, 이용", "개인", "법인"], ["individual", "corporate"])}
      <div style="height:30px"></div>
      ${cid(arr(REG.qa_business), ["사업", "국내 사업자", "해외 사업자"], ["domestic", "foreign"])}`;

    return `
      <div class="page-h"><h2>주요 규제 진척</h2><p>대한민국의 가상자산 관련 법, 규칙, 당국 지침을 모았다. 지금 적용되는 것과 앞으로 바뀔 것, 당국이 규칙을 어떻게 읽는지 쉬운 말로 풀고 원문을 연결했다.</p></div>
      <p class="rg-checked">원문 대조 ${d(KR.meta && KR.meta.reviewed || TODAY)}</p>
      ${sec("r-board", "제도 현황판", `<span class="mut" style="font-size:13px">${d(REG.as_of)} 기준, 전체 ${items.length}건${cnt("repealed") ? `(폐기된 법안 ${cnt("repealed")}건 포함)` : ""}</span>`, board)}
      ${sec("r-map", "규제 지도", "", rmap)}
      ${sec("r-qa", "자주 묻는 질문", "", qa, 'id="qa"')}
      ${sec("r-docs", "제도 문서", "", docs)}
    `;
  }

  /* 규제 지도: 주제 5줄 × 시간 */
  const X0 = Date.UTC(2024, 0, 1), X1 = Date.UTC(2030, 0, 1);
  function xPct(iso) {
    if (!iso) return 96;
    const t = Date.parse(iso.slice(0, 10) + "T00:00:00Z");
    if (t < X0) return 3;
    if (t >= X1) return 96;
    return 8 + ((t - X0) / (X1 - X0)) * 82;
  }
  function mapPoints(topic) {
    const mine = arr(REG.items).filter((i) => arr(i.topics).includes(topic) && i.status !== "repealed");
    const pending = mine.filter((i) => i.status === "bill" && !i.effective);
    const pts = mine.filter((i) => !pending.includes(i)).map((i) => {
      const when = i.status === "upcoming" ? i.effective || i.date : i.status === "bill" ? i.effective : i.effective && i.effective <= TODAY ? i.effective : i.date;
      return { i, x: xPct(when) };
    }).sort((a, b) => a.x - b.x);
    // 겹치는 점은 살짝 벌림
    const LANES = [0, -1, 1, -2, 2], last = {};
    pts.forEach((p) => {
      const lane = LANES.find((l) => last[l] == null || p.x - last[l] >= 1.7);
      if (lane == null) { p.x = Math.min(92, Math.max(...Object.values(last)) + 1.7); p.lane = 0; last[0] = p.x; }
      else { p.lane = lane; last[lane] = p.x; }
    });
    if (pending.length) pts.push({ i: { id: "agg:" + topic, status: "bill", title: `계류 법안 ${pending.length}건`, date: "" }, x: 96, agg: pending });
    return pts;
  }
  function regMap() {
    const topics = TOPIC_ORDER.map((id) => arr(REG.topics).find((t) => t.id === id) || { id, name: TOPIC[id] });
    const years = [2024, 2025, 2026, 2027, 2028, 2029];
    const scale = `<span style="left:3%">이전</span>${years.map((y) => `<span style="left:${xPct(y + "-01-01")}%">${y}</span>`).join("")}<span style="left:96%">계류</span>`;
    const today = xPct(TODAY);
    const all = TOPIC_ORDER.flatMap(mapPoints);
    if (!regState.sel && all.length) {
      const pick = arr(REG.items).filter((i) => i.date <= TODAY && i.status !== "repealed").sort(byDateDesc)[0];
      regState.sel = pick && pick.id;
    }
    const lc = (s) => `var(--st-${s})`;
    return `
      <div class="rmap-legend"><span><i class="dot" style="--c:${lc("in_force")}"></i>시행 중</span><span><i class="dot" style="--c:${lc("upcoming")}"></i>시행 예정</span><span><i class="dot" style="--c:${lc("bill")}"></i>입법 중</span><span><i class="dot" style="--c:${lc("guidance")}"></i>당국 지침</span></div>
      <details class="howto"><summary>읽는 법</summary><p>한 줄이 한 주제다. 점 하나가 법, 시행령, 법안, 지침 하나이고, 가로 위치는 시행일이다. 점선이 오늘이라 오른쪽 점은 앞으로 바뀔 일이다. 시행일이 정해지지 않은 법안은 맨 오른쪽 계류 칸에 모았고, 원 안의 숫자가 법안 수다.</p></details>
      <div class="rmap">
        <div class="axis"><div class="lab"></div><div class="scale">${scale}</div></div>
        ${topics.map((t) => `<div class="row"><div class="lab"><b>${esc(t.name || TOPIC[t.id])}</b>${t.status ? stChip(t.status) : ""} ${B(t)}<p>${T(t, "one_line")}</p></div>
          <div class="track" style="height:${44 + 26 * Math.max(0, ...mapPoints(t.id).map((p) => Math.abs(p.lane || 0)))}px"><span class="today" style="left:${today}%"></span>${mapPoints(t.id).map((p) => `<button class="pt ${p.agg ? "dash agg" : ""} ${regState.sel === p.i.id ? "on" : ""}" style="left:${p.x}%;top:calc(50% + ${(p.lane || 0) * 13}px);--c:${lc(p.i.status)}" data-pt="${esc(p.i.id)}" title="${esc((p.i.date ? d(p.i.date) + " " : "") + p.i.title)}" aria-label="${esc(p.i.title)}">${p.agg ? p.agg.length : ""}</button>`).join("")}</div></div>`).join("")}
        <div class="foot"><div class="lab"></div><div class="scale"><span style="left:${today}%">오늘</span></div></div>
      </div>
      <div class="rmap-card" id="rmapCard"></div>`;
  }
  function renderMapCard() {
    const el = $("#rmapCard");
    if (!el) return;
    if (String(regState.sel).startsWith("agg:")) {
      const tp = regState.sel.slice(4);
      const list = arr(REG.items).filter((x) => arr(x.topics).includes(tp) && x.status === "bill" && !x.effective);
      el.innerHTML = `<div class="tags">${stChip("bill")}<span>${esc(TOPIC[tp])}</span><span>시행일 미정</span></div><h4>국회에 계류 중인 법안 ${list.length}건</h4><p>시행일이 정해지지 않은 법안이다. 지도에서는 계류 칸에 한 점으로 모았다.</p>${billList(list)}`;
      $$(".rmap .pt").forEach((b) => b.classList.toggle("on", b.dataset.pt === regState.sel));
      return;
    }
    const i = arr(REG.items).find((x) => x.id === regState.sel);
    if (!i) { el.innerHTML = `<p class="mut">점을 누르면 설명이 여기에 열린다.</p>`; return; }
    el.innerHTML = `<div class="tags">${stChip(i.status)}<span>${arr(i.topics).map((t) => TOPIC[t]).join(", ")}</span><span>${d(i.date)}</span>${i.effective ? `<span>시행 ${d(i.effective)}</span>` : ""}${i.issuer ? `<span>${esc(i.issuer)}</span>` : ""}</div>
      <h4>${i.source && i.source.url ? `<a href="${esc(i.source.url)}" target="_blank" rel="noopener">${T(i, "title")}</a>` : T(i, "title")} ${B(i)}</h4>
      <p>${T(i, "summary")}</p>${stepsBar(i)}
      ${i.fp && i.fp.url ? `<div class="fp">포필러스 해설: ${ext(i.fp.url, i.fp.title)}</div>` : ""}`;
    $$(".rmap .pt").forEach((b) => b.classList.toggle("on", b.dataset.pt === regState.sel));
  }
  const MEANS = { in_force: "지금 적용", upcoming: "시행 전", guidance: "법은 아님", bill: "확정 전", repealed: "기록용" };
  function rgRow(i) {
    const st = stageLabel(i);
    return `<li class="rg-row rg-is-${esc(i.status)}"><div class="rg-when"><time>${d(i.date)}</time>${stChip(i.status)}<span class="rg-means">${MEANS[i.status] || ""}</span></div><div class="rg-what">
      <h4>${i.source && i.source.url ? `<a href="${esc(i.source.url)}" target="_blank" rel="noopener">${T(i, "title")}</a>` : T(i, "title")} ${B(i)}</h4>
      <p class="rg-sum">${T(i, "summary")}</p>
      <p class="rg-meta">${i.issuer ? `<span>${esc(i.issuer)}</span>` : ""}${i.bill_no ? `<span>의안 ${esc(i.bill_no)}</span>` : ""}${st ? `<span class="rg-stage">${esc(st)}</span>` : ""}${i.effective && i.effective > TODAY ? `<span>${d(i.effective)} 시행</span>` : ""}${i.source && i.source.kind === "secondary" ? `<span class="sec-tag">보도</span>` : ""}</p>
      ${i.fp && i.fp.url ? `<p class="rg-fp">포필러스 해설: ${ext(i.fp.url, i.fp.title)}</p>` : ""}
      ${i.source && i.source.url ? `<a class="more rg-orig" href="${esc(i.source.url)}" target="_blank" rel="noopener">${i.source.kind === "secondary" ? "기사 보기" : "원문 보기"} <span aria-hidden="true">↗</span></a>` : ""}
    </div></li>`;
  }
  function renderDocs() {
    const el = $("#docs");
    if (!el) return;
    let items = arr(REG.items).slice();
    if (regState.status) items = items.filter((i) => boardOf(regState.status).includes(i.status));
    items.sort(byDateDesc);
    const g = BOARD.find((x) => x.id === regState.status);
    $("#docStatusNote").innerHTML = g ? `${g.name} ${items.length}건 <button class="link" data-act="clearstatus">전체 보기</button>` : `전체 ${items.length}건`;
    if (!items.length) { el.innerHTML = `<div class="empty">해당하는 문서가 없다.</div>`; return; }
    const rows = (list) => `<ol class="rg-list">${bundleBills(list).map((i) => (i.bundle ? bundleItem(i) : rgRow(i))).join("")}</ol>`;
    if (regState.view === "topic") {
      const groups = TOPIC_ORDER.map((t) => ({ t, list: items.filter((i) => arr(i.topics)[0] === t) })).filter((x) => x.list.length);
      const meta = (t) => arr(REG.topics).find((x) => x.id === t) || {};
      el.innerHTML = `<nav class="rg-jump">${groups.map((x) => `<a href="javascript:void(0)" data-jump="rg-${x.t}">${esc(TOPIC[x.t])} <span>${x.list.length}</span></a>`).join("")}</nav>` +
        groups.map((x) => `<section class="rg-sec" id="rg-${x.t}"><header class="rg-sec-head"><h3>${esc(TOPIC[x.t])}</h3>${meta(x.t).one_line ? `<p>${T(meta(x.t), "one_line")}</p>` : ""}</header>${rows(x.list)}</section>`).join("");
    } else {
      const years = uniq(items.map((i) => year(i.date)));
      el.innerHTML = years.map((yy) => `<section class="rg-sec"><header class="rg-sec-head"><h3>${yy}</h3></header>${rows(items.filter((i) => year(i.date) === yy))}</section>`).join("");
    }
  }

  /* 같은 날 함께 심사된 의원 법안(해설 없는 것)은 한 묶음으로 */
  function bundleBills(items) {
    const key = (i) => (i.status === "bill" && !(i.fp && i.fp.url) ? i.date : null);
    const groups = {};
    items.forEach((i) => { const k = key(i); if (k) (groups[k] = groups[k] || []).push(i); });
    const out = [], done = new Set();
    items.forEach((i) => {
      const k = key(i);
      if (k && groups[k].length >= 3) { if (!done.has(k)) { done.add(k); out.push({ bundle: true, date: k, items: groups[k] }); } }
      else out.push(i);
    });
    return out;
  }
  function stageLabel(i) { return i.stage ? STAGES[i.stage.current] || "" : ""; }
  function billList(list) {
    return `<table class="doc-table" style="margin-top:12px"><tbody>${list.map((b) => `<tr><td style="white-space:normal">${b.source && b.source.url ? `<a href="${esc(b.source.url)}" target="_blank" rel="noopener">${T(b, "title")}</a>` : T(b, "title")} ${B(b)}<div class="mut" style="font-size:13px;margin-top:3px">${T(b, "summary")}</div></td><td class="hide-sm" style="white-space:nowrap">${b.bill_no ? `의안 ${esc(b.bill_no)}` : ""}</td><td style="white-space:nowrap">${esc(stageLabel(b))}</td></tr>`).join("")}</tbody></table>`;
  }
  function bundleItem(g) {
    const tps = uniq(g.items.flatMap((i) => arr(i.topics))).map((t) => `<span class="chip">${esc(TOPIC[t] || t)}</span>`).join("");
    return `<li class="rg-row rg-is-bill"><div class="rg-when"><time>${d(g.date)}</time>${stChip("bill")}<span class="rg-means">${g.items.length}건</span></div><div class="rg-what">
      <h4>같은 날 함께 심사된 의원 법안 ${g.items.length}건</h4>
      <p class="rg-sum">정부 제정안과 함께 병합 심사되는 의원 법안이다. 단계가 같아 한 묶음으로 보여 준다.</p>
      <details class="rg-bundle"><summary>법안 ${g.items.length}건 보기</summary>${billList(g.items)}</details>
    </div></li>`;
  }

  /* =========================================================
     (4) 라이선스
     ========================================================= */
  const licState = { mode: "lic", status: "active", cat: "all", lic: null, co: null, q: "" };
  function viewLicences(arg) {
    if (arg && arg.startsWith("lic:")) { licState.mode = "lic"; licState.lic = arg.slice(4); licState.cat = "all"; licState.status = "active"; }
    if (arg && arg.startsWith("co:")) { licState.mode = "co"; licState.co = arg.slice(3); }
    const finder = `
      <div class="seg" id="licMode" style="margin-top:18px"><button data-mode="lic" aria-pressed="${licState.mode === "lic"}">라이선스로 찾기</button><button data-mode="co" aria-pressed="${licState.mode === "co"}">기업으로 찾기</button></div>
      <div id="licFinder"></div>`;
    const list = `<div class="licences">${arr(VA.licences).map((l) => {
      const holders = arr(VA.vasps).filter((v) => v.licence === l.id);
      return `
      <div class="licence" id="lic-${esc(l.id)}">
        <div class="licence-main"><h3>${T(l, "name")} ${B(l)}</h3><p class="licence-by">${esc(l.regulator)}, ${T(l, "law")}</p>
          <p class="licence-covers">${T(l, "covers")}</p>
          ${arr(l.requirements).length || holders.length ? `<details><summary>요건 보기</summary>${arr(l.requirements).length ? `<ul>${l.requirements.map((r, k2) => `<li>${T(l.requirements, k2)}</li>`).join("")}</ul>` : ""}
            ${holders.length ? `<div class="holders"><p class="holders-h">보유사</p><ul>${holders.map((v) => { const co = arr(CO.companies).find((c) => (c.vasp_id || c.id) === v.id); return `<li><a href="#licences/co:${esc(v.id)}">${mono(v.name, "sm", (co && co.website) || v.website, co && co.logo)}<span>${esc(v.name)}</span></a></li>`; }).join("")}</ul></div>` : ""}</details>` : ""}</div>
        <div class="licence-side">${l.holders_count ? `<strong>${l.holders_count}</strong><span>곳 보유, ${d(VA.as_of)}</span>` : `<strong class="zero">0</strong><span>${l.effective && l.effective > TODAY ? `${d(l.effective)} 시행 전` : "보유사 없음"}</span>`}
          ${l.holders_count ? `<button class="more" data-golic="${esc(l.id)}">보유사 보기 →</button>` : ""}
          ${l.register_url ? `<a class="more" href="${esc(l.register_url)}" target="_blank" rel="noopener">공식 등록부 ↗</a>` : ""}</div>
      </div>`; }).join("")}</div>`;
    return `
      <div class="page-h"><h2>라이선스</h2><p>대한민국에서 가상자산 사업을 하는 데 필요한 라이선스 ${arr(VA.licences).length}종. 누가 내주고, 무엇을 요구하고, 누가 갖고 있는지.</p></div>
      ${sec("l-find", "라이선스 탐색", `<span class="mut" style="font-size:13px">${VA.source ? `${esc(VA.source.title)}, ` : ""}${d(VA.as_of)} 기준</span>`, finder)}
      ${sec("l-list", "라이선스 목록", "", list)}
      ${sec("l-trend", "라이선스 추이", "", trendBlock())}
    `;
  }
  function vaspCat(v) { return v.category === "custody" || v.category === "wallet" ? "custody_wallet" : v.category; }
  function renderFinder() {
    const el = $("#licFinder");
    if (!el) return;
    if (licState.mode === "co") return renderCoFinder(el);
    const active = arr(VA.vasps);
    const pipe = arr(VA.pipeline);
    const review = pipe.filter((p) => p.status === "under_review" || p.status === "preparing");
    const gone = pipe.filter((p) => p.status === "cancelled" || p.status === "closed");
    const st = licState.status;
    const tabs = `<div class="subtabs" id="licStatus"><button data-st="active" aria-pressed="${st === "active"}">신고 수리<small>${active.length}</small></button><button data-st="review" aria-pressed="${st === "review"}">심사, 준비 중<small>${review.length}</small></button><button data-st="gone" aria-pressed="${st === "gone"}">말소, 종료<small>${gone.length}</small></button></div>`;
    if (st !== "active") {
      const rows = st === "review" ? review : gone;
      el.innerHTML = tabs + (rows.length ? `<table class="lt"><thead><tr><th>회사</th><th>상태</th><th>날짜</th><th>내용</th></tr></thead><tbody>${rows.map((p) => `<tr><td>${esc(p.name)}</td><td><span class="chip">${esc({ under_review: "심사 중", preparing: "준비 중", cancelled: "말소", closed: "영업 종료" }[p.status] || p.status)}</span></td><td class="mut">${d(p.date)}</td><td class="sub">${T(p, "detail")} ${p.source ? srcLink(p.source, "출처") : ""} ${B(p)}</td></tr>`).join("")}</tbody></table>` : `<div class="empty">해당 사업자가 없다.</div>`);
      return;
    }
    // 신고 수리 목록
    const groups = [["all", "전체", active], ["krw_exchange", VCAT.krw_exchange], ["coin_exchange", VCAT.coin_exchange], ["custody_wallet", "수탁/지갑"], ["other", VCAT.other]]
      .map(([id, name, list]) => [id, name, list || active.filter((v) => vaspCat(v) === id)]).filter((g) => g[0] === "all" || g[2].length);
    if (licState.lic === "exchange") licState.cat = licState.cat === "all" ? "all" : licState.cat;
    let rows = licState.cat === "all" ? active : active.filter((v) => vaspCat(v) === licState.cat);
    if (licState.lic) rows = rows.filter((v) => v.licence === licState.lic);
    const licFilter = licState.lic ? `<span class="chip" style="background:var(--blue-50);color:var(--blue)">${esc((arr(VA.licences).find((l) => l.id === licState.lic) || {}).name || licState.lic)} <button data-act="clearlic" aria-label="해제">×</button></span>` : "";
    el.innerHTML = tabs + `
      <div class="filters" id="licCats"><select class="select" aria-label="나라"><option>대한민국</option><option disabled>일본 (준비 중)</option><option disabled>싱가포르 (준비 중)</option></select>
        ${groups.map(([id, name, list]) => `<button class="fbtn" data-cat="${id}" aria-pressed="${licState.cat === id}">${esc(name)} <small>${list.length}</small></button>`).join("")}${licFilter}</div>
      <table class="lt"><thead><tr><th>회사</th><th>라이선스</th><th class="hide-sm">하는 일</th><th>주요 주주, 제휴</th><th class="hide-sm">유효기간</th></tr></thead><tbody>
      ${rows.map((v) => `<tr><td>${B(v)} <a class="co" href="#licences/co:${esc(v.id)}">${esc(v.name)}${v.category === "krw_exchange" && v.operator && !v.name.includes(opName(v.operator)) ? ` <span class="mut">(${esc(opName(v.operator))})</span>` : ""}</a></td>
        <td><span class="chip">${esc(LIC_SHORT[v.licence] || v.licence)}${v.category === "krw_exchange" ? ", 원화" : ""}</span></td>
        <td class="hide-sm" style="white-space:nowrap">${esc(VCAT_DO[v.category] || "")}</td>
        <td class="sub" title="${esc(v.major_shareholder || "")}">${esc([shortHolder(v.major_shareholder), v.bank ? `실명계좌 ${v.bank}` : ""].filter(Boolean).join(", ")) || `<span class="mut">-</span>`}</td>
        <td class="hide-sm mut" style="white-space:nowrap">${v.expires ? `~${d(v.expires)}` : v.renewal_status === "pending" ? "갱신 심사 중<br><small>새 만료일 미공개</small>" : "-"}</td></tr>`).join("")}</tbody></table>
      ${rows.length ? `<p class="note">지분율은 DART, KIND 공시 기준이며, 공시가 없는 값은 회사 상세에 '보도'로 표시했다. 유효기간은 최근 수리일부터 3년(시행령 제10조의15)으로 계산했다. 갱신 심사 중인 사업자는 결정 전까지 기존 신고가 유효하다.</p>` : `<div class="empty">해당 사업자가 없다.</div>`}`;
  }
  function renderCoFinder(el) {
    const all = arr(VA.vasps);
    const q = licState.q.trim().toLowerCase();
    const shown = all.filter((v) => !q || [v.name, v.operator].join(" ").toLowerCase().includes(q));
    if (!licState.co && all[0]) licState.co = all[0].id;
    const v = all.find((x) => x.id === licState.co);
    const lic = v && arr(VA.licences).find((l) => l.id === v.licence);
    const co = v && (companyById(v.id) || arr(CO.companies).find((c) => c.name === v.name));
    const fx = VA.fx_transfer;
    el.innerHTML = `
      <div style="margin-top:16px"><input class="search" id="licSearch" placeholder="회사 이름 검색 (예: 비트고, 업비트)" value="${esc(licState.q)}" style="width:min(420px,100%)"></div>
      <div class="namechips">${shown.map((x) => `<button class="fbtn" data-coid="${esc(x.id)}" aria-pressed="${x.id === licState.co}">${esc(x.name)}</button>`).join("") || `<span class="empty">검색 결과가 없다.</span>`}</div>
      ${v ? `<div class="co-detail">
        <div class="mut" style="font-size:14px">대한민국, ${esc(VCAT[v.category] || "")}</div>
        <h3>${T(v, "name")} ${B(v)}</h3><div class="mut" style="font-size:14px;margin-bottom:4px">${esc(opName(v.operator))}</div>
        <div class="mut" style="font-size:14px">한국에서 가진 라이선스 1개</div>
        <dl>
          <dt>한국 라이선스</dt><dd><span class="chip st st-in_force">${esc(LIC_SHORT[v.licence] || v.licence)}${v.category === "krw_exchange" ? ", 원화 마켓" : ""}</span> <b style="font-weight:500">${esc(lic ? lic.name : "가상자산사업자 신고")}</b>
            <div class="mut" style="font-size:13.5px;margin-top:6px">${esc(lic ? lic.regulator : "FIU")}${v.first_registered ? `, 최초 수리 ${d(v.first_registered)}` : ""}${v.renewed ? `, 갱신 ${d(v.renewed)}` : ""}${v.expires ? `, 만료 ${d(v.expires)}` : v.renewal_status === "pending" ? ", 갱신 심사 중(결정 전까지 유효, 새 만료일 미공개)" : ""}</div></dd>
          ${v.category === "krw_exchange" || v.bank ? `<dt>원화 거래 은행</dt><dd>${esc(v.bank || "없음")} ${v.bank ? `<a class="link" href="#regulation">(1거래소 1은행)</a>` : ""}</dd>` : ""}
          <dt>해외 이전 등록</dt><dd>${v.fx_transfer_registered === true ? "외국환거래법상 가상자산이전업 등록" : v.fx_transfer_registered === false ? "미등록" : "확인 중"}${fx && fx.registered ? ` <span class="mut">(신고 ${fx.of}곳 중 ${fx.registered}곳 등록, ${d(fx.as_of)})</span>` : ""}</dd>
          <dt>주요 주주, 제휴</dt><dd>${T(v, "major_shareholder", "확인 중")}</dd>
          ${co ? `<dt>기업 프로필</dt><dd><a class="link" href="#companies/${esc(co.id)}">${esc(co.name)} 관계, 뉴스 보기 →</a></dd>` : ""}
          <dt>다른 나라</dt><dd class="mut">다른 나라 등록부가 채워지면 같은 회사의 해외 라이선스가 여기에 모인다.</dd>
          ${arr(v.sources).length ? `<dt>출처</dt><dd style="font-size:13.5px">${v.sources.map((s) => srcLink(s)).join("<br>")}</dd>` : ""}
        </dl></div>` : ""}`;
  }

  const trendState = { lic: "exchange", table: false };
  function trendBlock() {
    return `<div class="lh" id="trend"></div>`;
  }
  function renderTrend() {
    const el = $("#trend");
    if (!el) return;
    const T = (VA.trend || {})[trendState.lic] || [];
    if (!T.length) { el.innerHTML = `<div class="empty">추이 데이터 준비 중</div>`; return; }
    const rows = T.slice().sort((a, b) => a.year - b.year);
    const last = rows[rows.length - 1];
    const W = 900, H = 330, L = 44, R = 20, Tp = 20, Bm = 40;
    const maxV = Math.max(5, ...rows.map((r) => Math.max(r.new || 0, r.holders || 0)));
    const minV = Math.min(0, ...rows.map((r) => -(r.cancelled || 0)));
    const top = Math.ceil(maxV / 10) * 10, bot = Math.floor(minV / 10) * 10;
    const y = (v) => Tp + ((top - v) / (top - bot)) * (H - Tp - Bm);
    const step = (W - L - R) / rows.length;
    const x = (k) => L + step * k + step / 2;
    const bw = Math.min(56, step * 0.42);
    let grid = "";
    for (let v = bot; v <= top; v += 10) grid += `<line x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}" stroke="var(--rule)" /><text x="${L - 8}" y="${y(v) + 4}" text-anchor="end">${v}</text>`;
    const bars = rows.map((r, k) => `
      ${r.new ? `<rect x="${x(k) - bw / 2}" y="${y(r.new)}" width="${bw}" height="${y(0) - y(r.new)}" rx="3" fill="var(--new)"><title>${r.year} 신규 ${r.new}</title></rect>` : ""}
      ${r.cancelled ? `<rect x="${x(k) - bw / 2}" y="${y(0)}" width="${bw}" height="${y(-r.cancelled) - y(0)}" rx="3" fill="var(--cancel)"><title>${r.year} 말소 ${r.cancelled}</title></rect>` : ""}
      <text x="${x(k)}" y="${H - 12}" text-anchor="middle">${r.year}${r.partial ? "*" : ""}</text>`).join("");
    const line = rows.map((r, k) => `${k ? "L" : "M"}${x(k)},${y(r.holders)}`).join(" ");
    const lastK = rows.length - 1;
    const names = { exchange: "거래소 신고", custody_wallet: "수탁, 지갑 신고" };
    el.innerHTML = `
      <div class="lh-head"><h3>라이선스 추이</h3><p>해마다 새로 받은 곳, 말소, 반납된 곳, 그리고 지금 보유한 곳.</p></div>
      <div class="lh-pick" id="trendTabs">${["exchange", "custody_wallet"].filter((k) => arr((VA.trend || {})[k]).length).map((k) => `<button data-tl="${k}" class="${trendState.lic === k ? "is-active" : ""}">${names[k] || k}</button>`).join("")}</div>
      <dl class="lh-stats">
        <div><dt><i class="lh-key lh-key-line"></i>지금 보유</dt><dd>${last.holders}</dd></div>
        <div><dt><i class="lh-key lh-key-new"></i>${last.year}년 신규</dt><dd>+${last.new || 0}</dd></div>
        <div><dt><i class="lh-key lh-key-gone"></i>${last.year}년 말소</dt><dd>−${last.cancelled || 0}</dd></div>
      </dl>
      <div class="lh-plot"><svg viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="연도별 신규, 말소, 보유 추이">${grid.replace(/stroke="var\(--rule\)"/g, 'class="lh-grid"').replace(/<text /g, '<text class="lh-tick" ')}<line class="lh-base" x1="${L}" x2="${W - R}" y1="${y(0)}" y2="${y(0)}"/>${bars.replace(/fill="var\(--new\)"/g, 'class="lh-new"').replace(/fill="var\(--cancel\)"/g, 'class="lh-gone"').replace(/<text /g, '<text class="lh-tick" ')}
        <path class="lh-halo" d="${line}"/><path class="lh-line" d="${line}"/>
        ${rows.map((r, k) => `<circle class="lh-dot" cx="${x(k)}" cy="${y(r.holders)}" r="${k === lastK ? 5 : 3.5}"><title>${r.year} 보유 ${r.holders}</title></circle>`).join("")}
        <text class="lh-end" x="${x(lastK)}" y="${y(last.holders) - 14}" text-anchor="middle">${last.holders}</text></svg></div>
      <details class="lh-table" ${trendState.table ? "open" : ""}><summary>숫자 보기</summary><table><thead><tr><th>연도</th><th>신규</th><th>말소</th><th>보유</th></tr></thead><tbody>${rows.slice().reverse().map((r) => `<tr><th>${r.year}${r.partial ? " (진행 중)" : ""} ${B(r)}</th><td>+${r.new || 0}</td><td>${r.cancelled ? "−" + r.cancelled : "-"}</td><td>${r.holders}</td></tr>`).join("")}</tbody></table></details>
      ${VA.trend && VA.trend.method ? `<p class="lh-note"><strong>집계 방법</strong>: ${esc(VA.trend.method)}</p>` : ""}`;
  }

  /* =========================================================
     (5) 뉴스
     ========================================================= */
  const newsState = { kind: "all", topic: null, co: null, limit: 20 };
  function viewNews(arg) {
    if (arg && arg.startsWith("co:")) newsState.co = decodeURIComponent(arg.slice(3));
    const asa = arr(NW.asa);
    const asaBlock = asa.length ? `<div class="asa"><h3><img class="on-light" src="assets/brand/logo-wordmark-color.svg" alt="Asia Stablecoin Alliance" height="28"><img class="on-dark" src="assets/brand/asa-wordmark-white.svg" alt="Asia Stablecoin Alliance" height="28"><span class="nw-badge">파트너</span></h3>
      <div class="items">${asa.slice(0, 3).map((a) => `<a href="${esc(a.url)}" target="_blank" rel="noopener"><time>${d(a.date)}</time> ${B(a)}<b>${T(a, "title")}</b><p>${T(a, "summary")}</p></a>`).join("")}</div></div>` : `<div class="asa"><h3>ASIA STABLECOIN ALLIANCE</h3><p class="sub" style="margin-top:8px;font-size:14.5px">한국 관련 ASA 소식이 여기에 표시된다.</p></div>`;
    const feed = `
      <div class="news-filter" id="newsKind">
        <div class="nf-row"><span class="nf-region">구분</span><div class="nf-links">${[["all", "전체"], ["company", "기업"], ["regulation", "규제"]].map(([k, l]) => `<button data-kind="${k}" class="${newsState.kind === k ? "is-active" : ""}">${l}</button>`).join("")}</div></div>
        <div class="nf-row"><span class="nf-region">주제</span><div class="nf-links"><button data-ntopic="" class="${!newsState.topic ? "is-active" : ""}">전체</button>${Object.entries(NEWS_TOPIC).map(([k, l]) => `<button data-ntopic="${k}" class="${newsState.topic === k ? "is-active" : ""}">${l}</button>`).join("")}</div></div>
      </div>
      <div id="newsCo"></div>
      <div id="newsList" class="news-list"></div>`;
    return `
      <div class="page-h"><h2>뉴스</h2><p>정부, 기업 발표와 공시를 중심으로 모은 대한민국 가상자산 소식. 1차 자료를 찾지 못한 기사에는 '보도'를 표시했다.</p></div>
      ${sec("n-asa", "ASA 뉴스", "", asaBlock)}
      ${sec("n-feed", "최근 뉴스", `<span class="mut" style="font-size:13px">${d(NW.as_of)} 기준</span>`, feed)}
    `;
  }
  function newsItem(n) {
    const h = hostOf(n.url);
    const tags = [KIND[n.kind]].concat(arr(n.topics).map((t) => NEWS_TOPIC[t] || t)).filter(Boolean);
    return `<details class="news-item"><summary><time>${d(n.date)}</time><span class="news-title">${T(n, "title")}</span><span class="news-src">${n.source_kind === "secondary" ? `<em class="sec-tag">보도</em>` : ""}${h ? `<img class="fav-s" src="${esc(favUrl(h, 32))}" alt="" loading="lazy">` : ""}${esc(n.outlet || "")}</span></summary>
      <div class="news-body">${n.summary != null ? `<p>${T(n, "summary")}</p>` : ""}
        <div class="news-tags">${tags.map((x) => `<span>${esc(x)}</span>`).join("")}${arr(n.companies).map((c) => `<a href="#news/co:${encodeURIComponent(c)}">${esc(c)}</a>`).join("")}${B(n)}</div>
        <a class="more" href="${esc(n.url || "")}" target="_blank" rel="noopener">${n.source_kind === "secondary" ? "기사 보기" : "원문 보기"} ↗</a></div></details>`;
  }
  function renderNews() {
    const el = $("#newsList");
    if (!el) return;
    let list = arr(NW.news).slice().sort(byDateDesc);
    if (newsState.kind !== "all") list = list.filter((n) => n.kind === newsState.kind);
    if (newsState.topic) list = list.filter((n) => arr(n.topics).includes(newsState.topic));
    if (newsState.co) list = list.filter((n) => arr(n.companies).includes(newsState.co));
    $("#newsCo").innerHTML = newsState.co ? `<p class="nw-count">${esc(newsState.co)} 관련 소식만 보는 중, <button class="link" data-act="clearnco">전체 보기</button></p>` : "";
    let m = "";
    el.innerHTML = list.length ? `<p class="nw-count">${list.length}건</p>` + list.slice(0, newsState.limit).map(newsItem).join("") + (list.length > newsState.limit ? `<div class="news-more"><button class="btn-soft" data-act="newsmore">더 보기</button></div>` : "") : `<div class="empty">조건에 맞는 소식이 없다.</div>`;
  }
  function fpCard(f) {
    return `<a class="fp-card" href="${esc(f.url)}" target="_blank" rel="noopener"><span class="k">${esc(arr(f.tags)[0] || "Research")} ${B(f)}</span><b>${T(f, "title")}</b><p>${T(f, "summary")}</p><time>${d(f.date)}</time></a>`;
  }

  /* =========================================================
     구성안 (템플릿 보기에서만 노출)
     ========================================================= */
  const TAB_KO = { overview: "개요", companies: "기업", regulation: "규제", licences: "라이선스", news: "뉴스" };
  const PRI_KO = { high: "높음", medium: "보통", low: "낮음" };
  function decisionsBlock() {
    const items = arr(DEC.items);
    if (!items.length) return "";
    const open = items.filter((x) => x.status !== "decided");
    const order = ["high", "medium", "low"];
    const byTab = Object.keys(TAB_KO).map((t) => ({ t, list: items.filter((x) => x.tab === t).sort((a, b) => order.indexOf(a.priority) - order.indexOf(b.priority)) })).filter((g) => g.list.length);
    return `<section class="sec dec-wrap" id="decisions"><div class="page-h"><h2>결정이 필요한 것</h2><p>조사하면서 시안이 임의로 정하지 않고 남겨 둔 질문이다. 지금 화면은 '지금 시안' 칸대로 되어 있다. 정하면 편집 모드에서 상태를 '결정함'으로 바꾸고 결정 내용을 적는다.</p></div>
      <p class="dec-count">남은 질문 ${open.length}개, 결정한 질문 ${items.length - open.length}개</p>
      ${byTab.map((g) => `<div class="dec-group"><h3 class="dec-tab">${TAB_KO[g.t]} <span>${g.list.length}</span></h3><ol class="dec-list">${g.list.map((x) => `
        <li class="dec ${x.status === "decided" ? "is-done" : ""}"><div class="dec-head"><span class="dec-pri dec-${esc(x.priority || "medium")}">${PRI_KO[x.priority] || "보통"}</span><span class="dec-block">${esc(x.block || "")}</span>${x.status === "decided" ? `<span class="rg-status rg-s-in_force">결정함</span>` : ""} ${B(x)}</div>
          <p class="dec-q">${T(x, "question")}</p>
          ${x.why ? `<p class="dec-why">${T(x, "why")}</p>` : ""}
          ${arr(x.options).length ? `<ul class="dec-opts">${x.options.map((o, k) => `<li>${T(x.options, k)}</li>`).join("")}</ul>` : ""}
          ${x.current ? `<p class="dec-cur"><b>지금 시안</b> ${T(x, "current")}</p>` : ""}
          ${x.decision ? `<p class="dec-cur"><b>결정</b> ${T(x, "decision")}</p>` : ""}
        </li>`).join("")}</ol></div>`).join("")}
    </section>`;
  }
  function viewPlan() {
    const groups = [["(1) 개요", "o-"], ["(2) 기업", "c-"], ["(3) 규제", "r-"], ["(4) 라이선스", "l-"], ["(5) 뉴스", "n-"]];
    return `
      ${decisionsBlock()}
      <div class="page-h"><h2>템플릿 구성안</h2><p>모든 나라가 같은 순서, 같은 블록을 쓴다. 블록마다 "방문자가 묻는 질문 하나"에 답하도록 짰고, 내용과 형식을 그 질문에 맞췄다.</p></div>
      <section class="sec"><div class="sec-h"><h2>탭과 블록</h2></div>
      ${groups.map(([g, p]) => `<h3 style="font-size:18px;margin:26px 0 0">${g}</h3><table class="plan-table"><thead><tr><th>블록</th><th>답하는 질문</th><th>내용</th><th>형식</th></tr></thead><tbody>
        ${Object.entries(TPL).filter(([k]) => k.startsWith(p)).map(([, t]) => `<tr><td>${esc(t[0])}</td><td>${esc(t[1])}</td><td class="sub">${esc(t[2])}</td><td class="sub">${esc(t[3])}</td></tr>`).join("")}</tbody></table>`).join("")}
      </section>
      <section class="sec"><div class="sec-h"><h2>형식을 고른 원칙</h2></div>
        <ul class="watch">
          <li><b>인터랙션은 "관계와 시간"에만.</b> 규제 지도(주제×시간), 관계 그리드(뒷배×사업), 라이선스 탐색처럼 표로는 한눈에 안 읽히는 곳에만 썼다.</li>
          <li><b>표는 "찾아보는 정보"에만.</b> 라이선스 보유사, Can I do, 제도 문서(표 보기)처럼 줄을 따라 읽는 정보이다.</li>
          <li><b>글은 "판단"에.</b> 국가 요약, 등급 근거, 규제상 의미는 짧은 문장으로 쓴다.</li>
          <li><b>상태 라벨이 먼저, 설명은 펼쳐서.</b> 시행 중, 시행 예정, 입법 중, 당국 지침, 가능, 조건부, 불가를 먼저 보여 주고 근거는 한 번 더 눌러 본다.</li>
          <li><b>모든 숫자와 사실에 1차 출처.</b> 등급, 관계, 라이선스, 문서마다 출처 링크가 붙는다.</li>
        </ul>
      </section>
      <section class="sec"><div class="sec-h"><h2>현재 사이트 대비 바뀐 점</h2></div>
        <table class="plan-table"><thead><tr><th>영역</th><th>현재 policy.4pillars.io</th><th>시안</th></tr></thead><tbody>
          <tr><td>탭</td><td>Overview, Regulatory progress, Licences, News, Companies</td><td>개요, 기업, 규제, 라이선스, 뉴스. 탭 안 블록은 원본 구조에 노션 확정안을 더함</td></tr>
          <tr><td>등급</td><td>5항목, Comprehensive/Developing</td><td>7항목, Established/Developing/Limited/Absent/Prohibited + 보조 지표 3개 + 기준 공개</td></tr>
          <tr><td>규제 진척</td><td>날짜, 제목 목록</td><td>상태, 주제 라벨 + 법안 진척도 막대 + 포필러스 해설</td></tr>
          <tr><td>규제</td><td>문서 목록</td><td>현황판 숫자 + 규제 지도 + 문서(타임라인/표) + Can I do</td></tr>
          <tr><td>라이선스</td><td>보유사 수만</td><td>보유사 이름, 주주, 은행 표, 기업으로 찾기, 연도별 추이</td></tr>
          <tr><td>기업</td><td>카테고리 카드(로그인 벽)</td><td>기업 카드 + 상세 패널 + 관계 그리드(지분/필수 계약/MOU)</td></tr>
          <tr><td>뉴스</td><td>전체 피드</td><td>ASA 뉴스 + 규제/기업, 주제 필터, 회사는 태그</td></tr>
        </tbody></table>
      </section>
      <section class="sec"><div class="sec-h"><h2>등급 기준 (부록)</h2></div>
        <table class="plan-table"><thead><tr><th>등급</th><th>판단 기준</th></tr></thead><tbody>${Object.entries(LVL).map(([k, v]) => `<tr><td>${lvlTag(k)}</td><td>${esc(v[1])}</td></tr>`).join("")}</tbody></table>
        <table class="plan-table" style="margin-top:20px"><thead><tr><th>평가 항목</th><th>평가 대상</th></tr></thead><tbody>${arr(REG.ratings).map((r) => `<tr><td>${esc(r.name)}</td><td>${esc(r.target || r.name_ko || "")}</td></tr>`).join("")}</tbody></table>
        ${indList().map((t) => `<table class="plan-table" style="margin-top:20px"><thead><tr><th>${esc(t.name_ko || t.name)}</th><th>판단 기준</th></tr></thead><tbody>${indCriteria(t.id)}</tbody></table>`).join("")}
      </section>`;
  }

  /* =========================================================
     라우터와 이벤트
     ========================================================= */
  let curHash = (() => { try { return location.hash || "#overview"; } catch (e) { return "#overview"; } })();
  function setHash(h, push) {
    curHash = h;
    try { if (location.hash !== h) history[push ? "pushState" : "replaceState"](null, "", h); } catch (e) { /* 미리보기 창 등 주소를 못 바꾸는 환경 */ }
  }
  function go(h) { setHash(h, true); route(); }
  function route() {
    const h = (curHash || "#overview").slice(1);
    const [tab, ...rest] = h.split("/");
    const arg = rest.join("/");
    const cur = ["overview", "companies", "regulation", "licences", "news", "plan"].includes(tab) ? tab : "overview";
    renderTabs(cur);
    $("#hero").classList.toggle("is-sub", cur !== "overview");
    document.body.classList.toggle("sub-tab", cur !== "overview");
    const v = $("#view");
    v.classList.remove("view"); void v.offsetWidth; v.classList.add("view");
    const decHere = arr(DEC.items).filter((x) => x.tab === cur && x.status !== "decided");
    v.innerHTML = (decHere.length ? `<aside class="dec-pin"><b>이 탭에서 결정이 필요한 것 ${decHere.length}개</b><ul>${decHere.map((x) => `<li><span class="dec-block">${esc(x.block || "")}</span> ${esc(x.question)}</li>`).join("")}</ul><a class="more" href="#plan">구성안에서 자세히 →</a></aside>` : "") + { overview: viewOverview, companies: viewCompanies, regulation: viewRegulation, licences: viewLicences, news: viewNews, plan: viewPlan }[cur](arg);
    closeDrawerSilently();
    if (cur === "companies") {
      renderCm(); applyRelHighlight();
      if (arg === "rel") setTimeout(() => $("#relSec") && $("#relSec").scrollIntoView({ behavior: "smooth", block: "start" }), 60);
      if (coState.open) setTimeout(() => { const b = $(`.cm-co[data-co="${CSS.escape(coState.open)}"]`); if (b) b.scrollIntoView({ block: "center" }); openCompany(coState.open); }, 60);
    }
    if (cur === "regulation") { renderMapCard(); renderDocs(); }
    if (cur === "licences") { renderFinder(); renderTrend(); }
    if (cur === "news") renderNews();
    const target = arg === "qa" ? $("#qa") : arg.startsWith("lic:") || arg.startsWith("co:") ? $("#licFinder") : null;
    if (target) setTimeout(() => target.scrollIntoView({ behavior: "smooth", block: "start" }), 60);
    else if (!(cur === "companies" && arg && !arg.startsWith("cat:"))) window.scrollTo({ top: Math.min(window.scrollY, $(".subnav").offsetTop), behavior: "instant" in window ? "instant" : "auto" });
    $("#sidebar").classList.remove("open");
    buildRail();
  }
  function buildRail() {
    const rail = $("#rail");
    if (!rail) return;
    const secs = $$("#view .sec").filter((x) => x.dataset.title || x.querySelector(".sec-h h2"));
    secs.forEach((x, k) => { if (!x.id) x.id = "s-" + k; });
    const on = secs.length > 2;
    rail.classList.toggle("has", on);
    document.body.classList.toggle("has-toc", on);
    const label = (x) => x.dataset.title || x.querySelector(".sec-h h2").textContent;
    rail.innerHTML = on ? `<ul class="toc-dashes">${secs.map((x) => `<li data-rail-dash="${x.id}"></li>`).join("")}</ul>
      <div class="toc-panel">${secs.map((x, k) => `<a href="javascript:void(0)" data-rail="${x.id}"><span>${String(k + 1).padStart(2, "0")}</span>${esc(label(x))}</a>`).join("")}</div>` : "";
    railSpy();
  }
  function railSpy() {
    const links = $$("#rail a");
    if (!links.length) return;
    let cur = links[0].dataset.rail;
    links.forEach((a) => { const el = document.getElementById(a.dataset.rail); if (el && el.getBoundingClientRect().top < window.innerHeight * 0.35) cur = a.dataset.rail; });
    links.forEach((a) => a.classList.toggle("on", a.dataset.rail === cur));
    $$("#rail [data-rail-dash]").forEach((li) => li.classList.toggle("on", li.dataset.railDash === cur));
  }
  window.addEventListener("scroll", () => requestAnimationFrame(railSpy), { passive: true });
  function closeDrawerSilently() {
    $("#drawer").classList.remove("open"); $("#drawerBg").classList.remove("open");
  }

  document.addEventListener("click", (e) => {
    const r = e.target.closest("[data-rail]");
    if (r) { e.preventDefault(); const el = document.getElementById(r.dataset.rail); if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 64, behavior: "smooth" }); return; }
    const t = e.target.closest("button, [data-act], tr[data-act]");
    if (!t) return;
    const act = t.dataset.act;
    if (act === "mm") { const on = t.parentElement.classList.toggle("open"); t.setAttribute("aria-expanded", on); t.nextElementSibling.inert = !on; return; }
    if (act === "story") { const s = $("#story"); s.classList.toggle("open"); t.innerHTML = s.classList.contains("open") ? "접기 <span>−</span>" : "자세히 보기 <span>+</span>"; return; }
    if (act === "rating") { t.parentElement.classList.toggle("open"); return; }
    if (act === "acc") { t.parentElement.classList.toggle("open"); return; }
    if (act === "qa") { t.parentElement.classList.toggle("open"); return; }
    if (act === "cid" && document.body.classList.contains("edit-on") && e.target.closest("[data-edit], .ed-btn")) return;
    if (act === "cid") { t.classList.toggle("open"); return; }
    if (act === "cidall") { const rows = $$("tr[data-act=cid]"); const open = !rows.every((r) => r.classList.contains("open")); rows.forEach((r) => { r.classList.toggle("open", open); }); t.textContent = open ? "답 모두 접기" : "답 모두 펼치기"; return; }
    if (act === "relreset") { relState.row = null; relState.to = null; applyRelHighlight(); return; }
    if (act === "clearstatus") { regState.status = null; $$("#board button").forEach((b) => b.setAttribute("aria-pressed", "false")); renderDocs(); return; }
    if (act === "clearlic") { licState.lic = null; renderFinder(); return; }
    if (act === "trendtable") { trendState.table = !trendState.table; renderTrend(); return; }
    if (act === "clearnco") { newsState.co = null; setHash("#news"); renderNews(); return; }
    // 기업
    if (act === "cmclose") { closeCompany(); return; }
    if (t.dataset.cat && t.closest("#cm")) { coState.cat = t.dataset.cat; coState.q = ""; coState.open = null; setHash(coState.cat === "all" ? "#companies" : "#companies/cat:" + coState.cat); renderCm(); if (!t.closest("#coCats")) $("#cm").scrollIntoView({ behavior: "smooth", block: "start" }); return; }
    if (t.dataset.co) {
      const c = companyById(t.dataset.co);
      if (!c) return;
      if (!t.closest("#cm")) { go("#companies/" + c.id); return; }
      if (coState.open === c.id) { if (!canHover()) closeCompany(); return; }
      setHash("#companies/" + c.id); openCompany(c.id); return;
    }
    if (t.dataset.relfocus) { openRelMap(t.dataset.relfocus); return; }
    if (t.dataset.jump) { const el = document.getElementById(t.dataset.jump); if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 120, behavior: "smooth" }); return; }
    if (t.dataset.relrow) { openRelMap(t.dataset.relrow); return; }
    if (t.dataset.relto) { const r = arr(CO.relationships).find((x) => x.to === t.dataset.relto); openRelMap(r ? relKey(r, "to") : t.dataset.relto); return; }
    if (t.dataset.rmgo) { openRelMap(t.dataset.rmgo, true); return; }
    if (act === "rmclose") { closeRelMap(); return; }
    if (act === "rmback") { relmState.path.pop(); renderRelMap(); return; }
    // 규제
    if (t.dataset.status) { regState.status = regState.status === t.dataset.status ? null : t.dataset.status; $$("#board button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.status === regState.status)); renderDocs(); $("#docs").scrollIntoView({ behavior: "smooth", block: "start" }); return; }
    if (t.dataset.topic !== undefined && t.closest("#docTopics")) { regState.topic = t.dataset.topic || null; $$("#docTopics .fbtn").forEach((b) => b.setAttribute("aria-pressed", b === t)); renderDocs(); return; }
    if (t.dataset.view) { regState.view = t.dataset.view; $$("#docView button").forEach((b) => b.classList.toggle("is-on", b === t)); renderDocs(); return; }
    if (t.dataset.pt) { regState.sel = t.dataset.pt; renderMapCard(); return; }
    // 라이선스
    if (t.dataset.mode) { licState.mode = t.dataset.mode; $$("#licMode button").forEach((b) => b.setAttribute("aria-pressed", b === t)); renderFinder(); return; }
    if (t.dataset.st) { licState.status = t.dataset.st; renderFinder(); return; }
    if (t.dataset.cat && t.closest("#licCats")) { licState.cat = t.dataset.cat; renderFinder(); return; }
    if (t.dataset.coid) { licState.co = t.dataset.coid; renderFinder(); return; }
    if (t.dataset.golic) { licState.mode = "lic"; licState.status = "active"; licState.cat = "all"; licState.lic = t.dataset.golic; $$("#licMode button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.mode === "lic")); renderFinder(); $("#licFinder").scrollIntoView({ behavior: "smooth" }); return; }
    if (t.dataset.tl) { trendState.lic = t.dataset.tl; trendState.table = !!($("#trend details") && $("#trend details").open); renderTrend(); return; }
    // 뉴스
    if (act === "newsmore") { newsState.limit += 20; renderNews(); return; }
    if (t.dataset.kind) { newsState.limit = 20; newsState.kind = t.dataset.kind; $$("#newsKind [data-kind]").forEach((b) => b.classList.toggle("is-active", b === t)); renderNews(); return; }
    if (t.dataset.ntopic !== undefined && t.closest("#newsKind")) { newsState.limit = 20; newsState.topic = t.dataset.ntopic || null; $$("#newsKind [data-ntopic]").forEach((b) => b.classList.toggle("is-active", (b.dataset.ntopic || null) === newsState.topic)); renderNews(); return; }
  });
  document.addEventListener("input", (e) => {
    if (e.target.id === "coSearch") { coState.q = e.target.value; coState.open = null; const pos = e.target.selectionStart; renderCm(); const s = $("#coSearch"); s.focus(); s.setSelectionRange(pos, pos); }
    if (e.target.id === "licSearch") { licState.q = e.target.value; const pos = e.target.selectionStart; renderFinder(); const s = $("#licSearch"); s.focus(); s.setSelectionRange(pos, pos); }
  });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") { closeDrawer(); closeCompany(); closeRelMap(); } });
  document.addEventListener("click", (e) => { const card = $("#cmCard"); if (card && !card.contains(e.target) && !e.target.closest('[data-co], a[href^="#companies/"]')) closeCompany(); });
  // 파비콘이 없거나 너무 작으면 이니셜만 남김
  document.addEventListener("error", (e) => { if (e.target.classList && e.target.classList.contains("fav")) e.target.remove(); }, true);
  document.addEventListener("load", (e) => { const t = e.target; if (t.classList && t.classList.contains("fav")) { if (!t.classList.contains("real") && t.naturalWidth < 32) t.remove(); else t.classList.add("ok"); } }, true);
  $("#drawerX").addEventListener("click", closeDrawer);
  $("#drawerBg").addEventListener("click", closeDrawer);
  $("#menuBtn").addEventListener("click", () => $("#sidebar").classList.toggle("open"));

  // 템플릿 보기
  const tplBtn = $("#tplBtn");
  const setTpl = (on) => { document.body.classList.toggle("tpl-on", on); tplBtn.setAttribute("aria-pressed", on); try { localStorage.setItem("apc-tpl", on ? "1" : ""); } catch (e) {} };
  tplBtn.addEventListener("click", () => { setTpl(!document.body.classList.contains("tpl-on")); route(); });
  try { if (localStorage.getItem("apc-tpl") || /tpl=1/.test(location.search)) setTpl(true); } catch (e) {}
  // 테마
  const setTheme = (t) => {
    const real = t === "system" ? (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light") : t;
    document.documentElement.dataset.theme = real;
    $$("#themeSw button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.t === t));
    try { localStorage.setItem("apc-theme", t); } catch (e) {}
  };
  $$("#themeSw button").forEach((b) => b.addEventListener("click", () => setTheme(b.dataset.t)));
  let savedTheme = "light"; try { savedTheme = localStorage.getItem("apc-theme") || "light"; } catch (e) {}
  setTheme(savedTheme);
  // 사이드바 로그인 버튼: 누르면 로그아웃 버튼으로만 바뀐다(실제 로그인 없음). 모든 탭은 로그인 없이 다 보인다
  const setMember = (on) => { document.documentElement.dataset.member = on ? "1" : "0"; try { localStorage.setItem("apc-member", on ? "1" : "0"); } catch (e) {} };
  document.addEventListener("click", (e) => { const m = e.target.closest("button[data-member]"); // html에도 data-member가 있어 button으로 좁힘
    if (!m) return; e.preventDefault(); setMember(m.dataset.member === "login"); });
  // 사이드바 지역 펼치기
  $$(".sb-region > .sb-region-btn").forEach((b) => b.addEventListener("click", () => b.parentElement.classList.toggle("is-open")));

  // 헤더, 인용
  $("#lede").innerHTML = KR.meta ? T(KR.meta, "headline") : "";
  const nSrc = arr(REG.items).filter((i) => i.source && i.source.url).length;
  $("#cite").innerHTML = `<strong>이 페이지 인용하기</strong>: Four Pillars Asia Digital Asset Policy Center, "대한민국 디지털자산 규제", 검토 ${d(KR.meta && KR.meta.reviewed || TODAY)} (1차 출처 ${nSrc}건), https://policy.4pillars.io/south-korea. 출처를 밝히면 자유롭게 인용할 수 있다. 이 화면은 내부 공유용 시안이다.`;

  { const n = arr(DEC.items).filter((x) => x.status !== "decided").length; const l = $("#decLink"); if (l && n) { l.hidden = false; $("#decN").textContent = n; } }
  window.APC = {
    KR, route, go, reindex, pathOf, closeDrawer,
    ENUMS: { STATUS, TOPIC, LVL, IND, NEWS_TOPIC, KIND, VCAT, LIC_SHORT, CO_LIC, REL_TYPE, REL_COLS: Object.fromEntries(REL_COLS_ALL), FT: { financial_group: "금융그룹", bank: "은행", platform: "플랫폼", telco: "통신사", securities: "증권" } },
    rerenderHeader() { $("#lede").innerHTML = KR.meta ? T(KR.meta, "headline") : ""; },
  };
  window.addEventListener("hashchange", () => { curHash = location.hash || "#overview"; route(); });
  window.addEventListener("popstate", () => { try { curHash = location.hash || "#overview"; } catch (e) {} route(); });
  // 페이지 안 링크(#…)는 브라우저 이동 대신 직접 화면을 바꿈
  document.addEventListener("click", (e) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey) return;
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    const h = a.getAttribute("href");
    if (h === "#" ) { e.preventDefault(); return; }
    if (document.body.classList.contains("edit-on") && e.target.closest("[data-edit]")) return;
    e.preventDefault();
    go(h);
  }, true);
  route();
})();
