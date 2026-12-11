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
  /* 오늘: 데이터에 적힌 날짜와 보는 날 중 늦은 쪽. 남은 날짜와 지난 일정은 보는 날 기준으로 계산한다 */
  const TODAY = (() => { const m = KR.meta && KR.meta.today ? KR.meta.today : "2026-12-08"; const n = new Date(); const t = `${n.getFullYear()}-${String(n.getMonth() + 1).padStart(2, "0")}-${String(n.getDate()).padStart(2, "0")}`; return t > m ? t : m; })();

  /* ---------- 공통 사전 ---------- */
  // 법적 효력이 강한 순서: 시행 중 > 시행 예정(확정) > 입법 중(법안, 입법예고) > 당국 지침(법 아님). 폐기는 기록용
  const STATUS = { in_force: "시행 중", upcoming: "시행 예정", bill: "입법 중", guidance: "당국 지침", repealed: "폐기" };
  const TOPIC = { exchange_custody: "거래소와 이용자 보호", stablecoin: "스테이블코인과 발행", sto_etf: "토큰증권과 ETF", tax: "세금", institutional: "법인 참여" };
  const TOPIC_ORDER = ["exchange_custody", "stablecoin", "sto_etf", "tax", "institutional"];
  const LVL = {
    established: ["시행", "명시적인 제도가 마련되어 시행 중"],
    developing: ["추진 중", "입법 또는 제도 정비가 공식적으로 진행 중이거나, 법은 통과됐지만 시행 전"],
    limited: ["제한적", "일부 규정만 존재하거나 기존 법률에 의존"],
    absent: ["없음", "관련 제도 및 구체적인 제도화 움직임 없음"],
    prohibited: ["금지", "법이나 정부 방침으로 해당 활동이 명시적으로 금지됨"],
  };
  // 법안 막대: 모든 나라에 같은 다섯 단계를 쓴다. 데이터의 stage.current는 이 목록의 순번(0부터)
  const STAGES = ["발의", "심사", "통과", "공포", "시행"];
  // 보조 지표: 제도 등급(LVL)과 다른 잣대. 왼쪽이 느슨하고 오른쪽이 엄격하다. now는 지금, next는 확정된 법이 시행된 뒤
  const IND = {
    entry: {
      open: ["Open", "낮음", "등록만 하면 영업할 수 있음"],
      moderate: ["Moderate", "보통", "인허가가 필요하지만 현지 법인이나 현지 제휴는 요구하지 않음"],
      demanding: ["Demanding", "높음", "인허가 외에 현지 법인, 은행 제휴, 보안 인증 같은 요건이 있음"],
      closed: ["Closed", "진입 불가", "해외 사업자의 영업을 금지"],
    },
    retail: {
      friendly: ["Friendly", "넓음", "현물, 파생상품, ETF를 모두 이용할 수 있음"],
      moderate: ["Moderate", "보통", "현물은 자유롭게 거래할 수 있고 파생상품이나 ETF는 이용할 수 없음"],
      restrictive: ["Restrictive", "제한적", "현물 거래에도 자격이나 한도가 있음"],
      prohibited: ["Prohibited", "금지", "개인 거래를 금지"],
    },
    tax: {
      none: ["None", "없음", "매매 차익에 과세하지 않음"],
      reasonable: ["Reasonable", "보통", "주식 같은 다른 투자소득과 비슷한 세율과 공제"],
      heavy: ["Heavy", "높음", "다른 투자소득보다 세율이 높거나 손실을 공제할 수 없음"],
      punitive: ["Punitive", "징벌적", "30% 이상 단일세율에 손실 공제도 없음"],
    },
  };
  const IND_SCHEDULED = ["Scheduled", "시행 예정", "과세 규정은 법에 있지만 시행 전. 시행 후 강도를 함께 표시"];
  const TAX_EX = `. 예: <a class="link ext" href="https://static.pib.gov.in/WriteReadData/userfiles/highlight2022.pdf" target="_blank" rel="noopener">인도</a> (세율 30%, 다른 소득과 손실 상계 불가, 거래액 1% 원천징수)`;
  const NEWS_TOPIC = { exchange: "거래소와 이용자 보호", stablecoin: "스테이블코인과 발행", sto: "토큰증권과 ETF", tax: "세금", institutional: "법인 참여" };
  const KIND = { regulation: "규제", company: "기업" };
  const VCAT = { krw_exchange: "원화 거래소", coin_exchange: "코인마켓 거래소", custody: "수탁", wallet: "지갑", other: "기타" };
  const VCAT_DO = { krw_exchange: "원화 거래소", coin_exchange: "코인마켓 거래소", custody: "수탁", wallet: "지갑 서비스", other: "기타" };
  const LIC_SHORT = { exchange: "거래소", custody_wallet: "수탁, 지갑", sto_issuer_account: "토큰증권 계좌관리", sto_otc: "장외거래중개", fx_transfer: "가상자산이전업" };
  const CO_LIC = { vasp_exchange_krw: "가상자산사업자 신고, 원화 거래소", vasp_exchange_coin: "가상자산사업자 신고, 코인마켓 거래소", vasp_custody: "가상자산사업자 신고, 수탁", vasp_registered_type_unverified: "가상자산사업자 신고, 기타", bank: "은행", securities: "증권", asset_management: "자산운용", e_money_payment: "전자금융", innovative_finance_sandbox: "혁신금융서비스", otc_brokerage_preliminary: "장외중개 예비인가", electronic_registration_agency: "전자등록기관" };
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
    return `<span class="mono-logo ${cls} ${logo ? "has-logo" : ""}" style="--c:${colorOf(name)}" data-nm="${esc(name)}" aria-hidden="true">${esc(initials(name))}${src ? `<img class="fav ${logo ? "real" : ""} ${LOGO_FULL.has(logo) ? "full" : ""}" alt="" loading="lazy" src="${esc(src)}">` : ""}</span>`;
  };
  // 날짜, 수치, 괄호가 든 어절이 줄 끝에서 쪼개지지 않게 묶기
  const keepTok = (x) => esc(x || "").split(" ").map((w) => (/[\d)]/.test(w) && w.length < 18 ? `<span class="nb">${w}</span>` : w)).join(" ");
  const noDot = (x) => String(x == null ? "" : x).replace(/\s*·\s*/g, ", ");
  const ext = (url, label, cls = "link ext") => (url ? `<a class="${cls}" href="${esc(url)}" target="_blank" rel="noopener">${esc(noDot(label))}</a>` : esc(noDot(label)));
  // 출처 링크: 1차가 아니면 '보도' 표시를 붙임
  const srcLink = (src, label) => (src && src.url ? ext(src.url, label || src.title) + (src.kind === "secondary" ? ` <span class="sec-tag" title="1차 자료를 찾지 못해 언론 보도를 출처로 둔 항목">보도</span>` : "") : "");
  const stChip = (st) => `<span class="rg-status"><span class="dot" style="--c:var(--st-${esc(st)})"></span>${esc(STATUS[st] || st)}</span>`;
  // 답 표시: 채운 점 가능, 반만 채운 점 조건부, 빈 점 불가, 규제 지도와 같은 색 점 아직(시행 예정, 입법 중)
  const ANS_COLOR = { "시행 예정": "var(--st-upcoming)", "입법 중": "var(--st-bill)" };
  const ansCls = (s) => ({ "가능": "", "조건부": "half", "불가": "hollow" }[s] == null ? (ANS_COLOR[s] ? "" : "dash") : { "가능": "", "조건부": "half", "불가": "hollow" }[s]);
  const ans = (o) => (o ? `<span class="ans"><span class="dot ${ansCls(o.status)}" ${ANS_COLOR[o.status] ? `style="--c:${ANS_COLOR[o.status]}"` : ""}></span>${esc(o.status)}</span>` : "");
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
    return [first, ...rest].map(row).join("");
  };
  const indList = () => arr(REG.indicators).filter((t) => IND[t.id]);
  const indBlock = () => (!indList().length ? "" : `
      <div class="inds">
        <h3 class="h-small">참고 지표</h3>
        <div class="ind-grid">${indList().map((t) => `
          <div class="rating ind panel">
            <div class="ind-h"><span class="nm" title="${esc(t.target || "")}">${esc(t.name_ko || t.name)}</span>${indTag(t.id, t.now)}</div>
            ${indBar(t)}
            <dl class="ind-dl">${[[t.key_label, "key"], ["비고", "note"]].filter(([, k]) => t[k]).map(([l, k]) => `<div><dt>${esc(l)}</dt><dd>${T(t, k)}</dd></div>`).join("")}</dl>
          </div>`).join("")}
        </div>
      </div>`);
  const opName = (s) => String(s || "").replace(/주식회사|유한책임회사|\(주\)|㈜/g, "").replace(/\s+/g, " ").trim();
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
    "o-progress": ["② 최근 규제 진전", "최근 무엇이 바뀌었고, 어디까지 왔나?", "최신 4건: 날짜, 상태, 제목, 발의 기관", "2×2 판 + 진척 막대(발의 → 시행)"],
    "o-regulators": ["③ 규제기관", "누가 감독하나?", "기관별 역할, 가상자산 관련 권한, 웹사이트", "접히는 행. 기본은 이름만"],
    "o-licences": ["④ 라이선스", "사업하려면 어떤 라이선스가 있고, 몇 곳이 갖고 있나?", "라이선스명, 감독기관, 근거법, 보유사 수", "행 + 큰 숫자. 누르면 라이선스 탭의 보유사 목록으로"],
    "o-qa": ["⑨ 자주 묻는 질문", "가장 많이 묻는 질문의 답은?", "대표 질문 5개. 상태 라벨 먼저, 설명은 펼쳐서", "접히는 Q&A. 전체는 규제 탭"],
    "o-companies": ["⑧ 마켓맵", "누가 이 시장을 움직이나?", "카테고리별 기업 수와 로고. 펼치면 회사마다 한 줄 소개", "접히는 줄. 회사 상자를 누르면 기업 탭의 상세로"],
    "o-watch": ["⑤ 다가오는 일정", "다음에 무엇이 바뀌나?", "날짜가 있는 다가오는 이벤트 3~4개", "남은 날 수를 크게 적은 가로 축"],
    "o-news": ["⑥ 최근 뉴스", "이번 주에 무슨 일이 있었나?", "최신 5건: 날짜, 제목, 매체, 규제/기업 구분", "목록. 전체는 뉴스 탭"],
    "o-fp": ["⑦ 포필러스 리서치", "포필러스는 이 시장을 어떻게 보나?", "나라 태그가 붙은 research.4pillars.io 글을 자동으로 연결", "카드 3개"],
    "o-timeline": ["⑩ 타임라인", "어떻게 여기까지 왔나?", "주요 사건과 예정 일정. 오늘 표시로 과거와 미래를 나눔", "날짜 칸 + 세로선 타임라인"],
    "c-map": ["① 마켓맵", "이 나라 업계에는 누가 있나?", "카테고리별 기업 카드: 한 줄 소개, 라이선스, 최근 뉴스. 상세: 주주, 관계, 뉴스 3개, 웹사이트", "카테고리 글자 탭 + 회사 목록 + 눌러서 뜨는 상세. 포함 기준은 토글로 공개"],
    "c-rel": ["② 관계도", "누가 누구와 이어져 있나?", "국내 금융사, 거래소, 체인, 글로벌 기업의 지분, 인수, 계약, 실증, 협약과 출처", "묶음 탭 10개. 회사를 누르면 관계 종류별 또는 상대별 관계도가 열림"],
    "r-board": ["① 제도 현황판", "제도가 얼마나 갖춰졌나?", "단계별 개수: 시행 중, 시행 예정, 입법 중, 당국 지침", "상태 이름과 개수. 누르면 아래 제도 문서가 그 상태로 걸러짐"],
    "r-map": ["② 규제 지도", "주제별로 어디에 규제가 몰려 있고 어디가 비었나?", "5개 주제 × 상태 4칸. 한 층이 제도 하나", "입체 지도. 기둥이나 이름을 누르면 오른쪽에 제도 목록과 설명. 다른 두 안은 #regmap"],
    "r-qa": ["③ 자주 묻는 질문", "나는, 우리 회사는 이걸 할 수 있나?", "투자, 이용(개인/법인), 사업(국내/해외 사업자)별 가능 여부", "표. 상태 라벨만 보이고 설명은 눌러서 펼침"],
    "r-docs": ["④ 제도 문서", "근거가 되는 문서는 무엇인가?", "법, 시행령, 법안, 당국 지침 전체와 1차 출처, 입법 단계", "연도별(기본)과 주제별 전환. 묶음마다 5건을 먼저 보여 줌"],
    "l-find": ["① 라이선스 탐색", "누가 어떤 라이선스를 갖고 있나?", "신고 사업자 전체 로고, 라이선스로 찾기(상태, 종류 필터 표), 기업으로 찾기", "로고 벽 + 표(지분, 유효기간 막대) + 검색"],
    "l-list": ["② 라이선스 목록", "각 라이선스는 무엇을 요구하나?", "보유사 수, 감독기관, 근거법, 다루는 업무, 요건, 공식 등록부", "판 목록. 요건은 펼쳐서"],
    "l-trend": ["③ 라이선스 추이", "시장에 들어오고 나가는 속도는?", "연도별 신규, 만료, 남은 곳 수", "막대(신규/만료) + 선(남은 곳). 숫자 표 토글"],
    "n-asa": ["① ASA 뉴스", "파트너(Asia Stablecoin Alliance) 소식은?", "한국 관련 ASA 공지, 행사", "로고 + 최신 3건"],
    "n-feed": ["② 최근 뉴스", "무슨 일이 있었나?", "날짜, 제목, 매체, 한 줄 요약, 기업 태그", "월별 목록 + 필터(전체/기업/규제, 주제 5개). 기업 이름은 필터가 아닌 기사 태그"],
  };
  const tpl = (id) => {
    const t = TPL[id];
    if (!t) return "";
    return `<div class="tpl-tag"><b>${esc(t[0])}</b><div><i>질문</i><span>${esc(t[1])}</span><i>내용</i><span>${esc(t[2])}</span><i>형식</i><span>${esc(t[3])}</span></div></div>`;
  };
  const sec = (id, title, more, body, extra = "") =>
    `<section class="sec" data-tpl="${id}" data-title="${esc(title)}" ${extra}>${tpl(id)}${title && !/no-head/.test(extra) ? `<div class="sec-h"><h2>${esc(title)}</h2>${more || ""}</div>` : ""}${body}</section>`;
  const nfRow = (label, links, attr = "") => `<div class="nf-row"><span class="nf-region">${label}</span><div class="nf-links" ${attr}>${links}</div></div>`;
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
      <div class="glance panel">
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
            ${arr(REG.rating_rules).length ? `<ul class="sub lvl-rules">${REG.rating_rules.map((x, k) => `<li>${T(REG.rating_rules, k)}</li>`).join("")}</ul>` : ""}
          </details>
        </div>
      </div>${indBlock()}`;

    const evRank = (i) => (i.status === "in_force" ? 0 : i.status === "upcoming" ? 1 : i.status === "bill" ? 2 - Math.min(2, (i.stage && i.stage.current) || 0) + 1 : 4);
    const evName = (i) => (i.status === "in_force" && i.effective === i.date ? "시행" : i.status === "bill" ? ["발의", "심사", "본회의 통과", "공포", "시행"][(i.stage && i.stage.current) || 0] : i.status === "upcoming" ? "통과" : "발표");
    const pool = arr(REG.items).filter((i) => i.date && i.date <= TODAY && i.date >= shiftDays(TODAY, -60) && i.status !== "repealed").sort((a, b) => byDateDesc(a, b) || evRank(a) - evRank(b));
    const recent = [], seen = new Set();
    pool.forEach((i) => { const t = arr(i.topics)[0]; if (recent.length < 4 && !seen.has(t)) { seen.add(t); recent.push(i); } });
    pool.forEach((i) => { if (recent.length < 4 && !recent.includes(i)) recent.push(i); });
    recent.sort(byDateDesc);
    const progress = `<ul class="ov-cards">${recent.map((i) => `<li><a href="#regulation"><span class="ov-card-top"><time>${d(i.date)} ${evName(i)}</time>${stChip(i.status)}</span><strong>${T(i, "title")}</strong><span class="ov-card-by">${esc(i.issuer || "")} ${B(i)}</span></a>${stepsBar(i) || `<p class="ov-card-sum">${T(i, "summary")}</p>`}</li>`).join("")}</ul>`;

    const regs = `<ul class="regs">${arr(REG.regulators).map((r) => `
      <li class="acc">
        <button data-act="acc"><span class="reg-id">${REG_LOGO[r.abbr] ? `<span class="logo"><img src="assets/logos/${REG_LOGO[r.abbr]}" alt="" loading="lazy"></span>` : `<span class="logo logo-ini">${esc(r.abbr)}</span>`}<strong>${esc(r.abbr)}</strong></span><span class="fn">${esc(r.name)}</span><span class="pm">+</span></button>
        <div class="body reg-body"><div><p class="reg-k">역할</p><p>${T(r, "role")}</p></div><div><p class="reg-k">디지털 자산 관련</p><p>${T(r, "on_crypto")}</p></div>${r.url ? `<a class="more" href="${esc(r.url)}" target="_blank" rel="noopener">${esc(r.abbr)} 웹사이트 <span aria-hidden="true">↗</span></a>` : ""} ${B(r)}</div>
      </li>`).join("")}</ul>`;

    const lics = `<div class="licband">${arr(VA.licences).map((l) => {
      const n = l.holders_count, logos = licLogos(l.id);
      return `<a class="licrow" href="#licences/lic:${esc(l.id)}"><b class="${n ? "" : "zero"}">${n || 0}</b><h4>${esc(l.name)}</h4><p>${esc(l.regulator)}, ${esc(l.law_short || l.law)}${l.effective && l.effective > TODAY ? `, ${d(l.effective)} 시행` : ""}</p>${logos ? `<span class="licrow-logos">${logos}</span>` : `<span class="licrow-none">${esc(l.effective && l.effective > TODAY ? "시행 전" : [`${l.count_label || "보유"} ${n || 0}곳`, l.count_note].filter(Boolean).join(", "))}</span>`}</a>`;
    }).join("")}</div>`;

    const nl = arr(NW.news).slice().sort(byDateDesc), lead = nl.slice(0, 6).find((n) => n.summary) || nl[0];
    const nsrc = (n) => `${n.source_kind === "secondary" ? `<em class="sec-tag">보도</em>` : ""}${esc(n.outlet || "")}`;
    const news = `<div class="ov-news">${lead ? `<a class="ov-lead" href="${esc(lead.url || "")}" target="_blank" rel="noopener"><time>${d(lead.date)}</time><strong>${T(lead, "title")}</strong><p>${T(lead, "summary")}</p><span>${nsrc(lead)} <span aria-hidden="true">↗</span></span></a>` : ""}
      <ul>${nl.filter((n) => n !== lead).slice(0, 5).map((n) => `<li><a href="${esc(n.url || "")}" target="_blank" rel="noopener"><strong>${T(n, "title")}</strong><span>${d(n.date)} ${nsrc(n)}</span></a></li>`).join("")}</ul></div>`;
    const coMini = `<ul class="mm">${catStats().map((c) => `<li>
      <button data-act="mm" aria-expanded="false"><span class="mm-nm">${esc(c.name)}<b>${c.n}</b></span><span class="mm-logos">${cmLogos(c.list)}</span><span class="pm" aria-hidden="true">+</span></button>
      <div class="mm-body" inert><ul class="mm-cos">${c.list.map((x) => `<li><a href="#companies/${esc(x.id)}"><span class="mm-co">${mono(x.name, "", x.website, x.logo)}<strong>${esc(x.name)}</strong></span><span class="mm-what">${keepTok(x.one_liner)}</span></a></li>`).join("")}</ul></div>
    </li>`).join("")}</ul>`;

    return `
      ${sec("o-glance", "규제 현황", "", glance, "no-head")}
      ${sec("o-progress", "최근 규제 진전", moreLink("#regulation", "규제 바로 가기"), progress)}
      ${sec("o-regulators", "규제기관", "", regs + (REG.regulators_note ? `<p class="note">${T(REG, "regulators_note")}</p>` : ""), 'data-band="1"')}
      ${sec("o-licences", "라이선스", moreLink("#licences", "라이선스 바로 가기"), lics)}
      ${arr(REG.watch).length ? sec("o-watch", "다가오는 일정", "", watchList()) : ""}
      ${sec("o-news", "최근 뉴스", moreLink("#news", "뉴스 바로 가기"), news, 'data-band="1"')}
      ${sec("o-companies", "마켓맵", moreLink("#companies", "마켓맵 바로 가기"), coMini)}
      ${sec("o-qa", "자주 묻는 질문", moreLink("#regulation/qa", "자주 묻는 질문 바로 가기"), quickAnswers(), 'data-band="1"')}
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
    return `<div class="qa-list panel">${arr(REG.faq).map((f, k) => qa(T(REG.faq[k], "q"), `<p>${T(REG.faq[k], "a")}</p>${arr(f.sources).map((x) => `<p class="qa-src">${srcLink(x)}</p>`).join("")}`)).join("")}</div>`;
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
    const left = (x) => Math.round((Date.parse(x) - Date.parse(TODAY)) / 864e5);
    return `<ol class="dday">${arr(REG.watch).filter((w) => w.date > TODAY).map((w) => `<li><span class="dday-n">${left(w.date) > 0 ? `${left(w.date)}<small>일 남음</small>` : "진행"}</span><time>${d(w.date)}</time><strong>${T(w, "title")} ${B(w)}</strong><p>${T(w, "detail")}</p></li>`).join("")}</ol>`;
  }
  function timeline() {
    const tl = arr(REG.timeline).slice().sort((a, b) => String(a.date).localeCompare(String(b.date)));
    const lastPast = tl.filter((t) => !(t.future || t.date > TODAY)).slice(-1)[0];
    const items = tl.map((t) => {
      const fut = t.future || t.date > TODAY;
      return `<li class="${fut ? "fut" : ""} ${t === lastPast ? "is-latest" : ""}"><time>${d(t.date)}</time><div><div class="tl-title">${T(t, "title")} ${B(t)}</div><p class="tl-detail">${T(t, "detail")}</p></div></li>`;
    }).join("");
    return `<ol class="tl panel">${items}</ol>`;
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
    }).filter((c) => c.n);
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
      <div class="page-h"><h2>마켓맵</h2><p>한국 가상자산 업계의 회사를 하는 일별로 정리했다.</p></div>
      ${sec("c-map", "마켓맵", "", `<div class="cm" id="cm"></div>`, "no-head")}
      ${sec("c-rel", "관계도", "", `<p class="sub rel-lead">국내 금융사와 거래소, 체인, 글로벌 기업이 서로 맺은 관계 ${arr(CO.relationships).length}건. 지분과 인수, 사업 계약, 공동 실증, 업무협약을 원문과 대조했다.</p>${relPicker()}`, 'id="relSec"')}`;
  }
  function cmLogos(list, k = 5) {
    return list.slice(0, k).map((x) => mono(x.name, "", x.website, x.logo)).join("") + (list.length > k ? `<span class="cm-ocard-more">+${list.length - k}</span>` : "");
  }
  function cmCo(c) {
    const n = arr(c.news).slice().sort(byDateDesc)[0];
    return `<li><button class="cm-co ${coState.open === c.id ? "is-open" : ""}" data-co="${esc(c.id)}">
      <span class="cm-co-head">${mono(c.name, "lg", c.website, c.logo)}<span class="cm-name"><span>${esc(c.name)}</span><em>${esc([c.name_en, c.operator && c.operator !== c.name ? c.operator : ""].filter(Boolean).join(", "))}</em></span></span>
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
        <span class="cm-ocard-foot"><span class="cm-ocard-logos">${cmLogos(c.list)}</span>${c.news ? `<span class="cm-ocard-news">이번 달 소식 ${c.news}곳</span>` : ""}</span>
      </button></li>`).join("")}</ul>`;
    } else {
      const k = cats.findIndex((c) => c.id === coState.cat);
      const cat = cats[k] || cats[0];
      const catNews = cat.list.flatMap((c) => arr(c.news).map((n) => ({ ...n, co: c.name }))).sort(byDateDesc);
      const seenT = new Set(); const uniqNews = catNews.filter((n) => (seenT.has(n.title) ? false : seenT.add(n.title))).slice(0, 6);
      const prev = cats[(k - 1 + cats.length) % cats.length], next = cats[(k + 1) % cats.length];
      body = `<section class="cm-cat">
        <div class="cm-cat-head"><button class="cm-back" data-cat="all">← 모든 카테고리</button>
          <h3>${esc(cat.name)}</h3><p class="cm-cat-blurb">${esc(cat.desc || "")}</p>
          <p class="cm-cat-stats">기업 ${cat.n}곳${cat.news ? `, 이번 달 소식에 나온 곳 ${cat.news}곳` : ""}</p></div>
        <ul class="cm-cards">${cat.list.map(cmCo).join("")}</ul>
        ${uniqNews.length ? `<div class="cm-cat-news"><h4>이 카테고리 최근 소식</h4><ul>${uniqNews.map((n) => `<li><a href="${esc(n.url || "")}" target="_blank" rel="noopener"><span><strong>${esc(n.title)}</strong><small>${d(n.date)}, ${esc(n.co)}${n.outlet ? `, ${esc(n.outlet)}` : ""}</small></span></a></li>`).join("")}</ul></div>` : ""}
        <div class="cm-cat-pager"><button data-cat="${esc(prev.id)}"><small>이전</small>← ${esc(prev.name)}</button><button class="is-next" data-cat="${esc(next.id)}"><small>다음</small>${esc(next.name)} →</button></div>
      </section>`;
    }
    el.innerHTML = `
      <div class="cm-bar panel"><div class="cm-top"><div class="cm-stats"><span><strong>${cos.length}</strong>기업</span><span><strong>${cats.length}</strong>카테고리</span><span><strong>${inNews}</strong>이번 달 소식에 등장</span></div>
        <input class="cm-search" id="coSearch" placeholder="회사 찾기" value="${esc(coState.q)}" autocomplete="off"></div>
      <div class="cm-cats" id="coCats"><button data-cat="all" class="${coState.cat === "all" && !q ? "is-active" : ""}">전체 <span>${cos.length}</span></button>${cats.map((c) => `<button data-cat="${esc(c.id)}" class="${coState.cat === c.id && !q ? "is-active" : ""}">${esc(c.name)} <span>${c.n}</span></button>`).join("")}</div></div>
      ${body}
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
      vasp && vasp.bank ? `원화 실명계좌: ${esc(vasp.bank)}` : "",
      c.shareholders ? `주요 주주: ${T(c, "shareholders")}` : "",
    ].filter(Boolean);
    const card = document.createElement("div");
    card.className = "cm-card"; card.id = "cmCard"; card.setAttribute("role", "dialog");
    card.innerHTML = `
      <div class="cm-card-head">${mono(c.name, "lg", c.website, c.logo)}<div><strong>${T(c, "name")}</strong><em>${esc([c.name_en, c.operator && c.operator !== c.name ? c.operator : ""].filter(Boolean).join(", "))}</em></div><button class="cm-card-x" data-act="cmclose" aria-label="닫기">×</button></div>
      <div class="cm-card-meta"><span class="tag">${esc(catName(c.category))}</span>${c.since ? `<span>운영 법인 ${esc(c.since)}년 설립</span>` : ""}${B(c, "편집")}</div>
      <p class="cm-card-what">${T(c, "one_liner")}</p>
      ${facts.length ? `<ul class="cm-card-facts">${facts.map((f) => `<li>${f}</li>`).join("")}</ul>` : ""}
      ${c.review === "pending" && !news.length ? `<p class="cm-card-none">소개와 주주, 소식은 1차 출처로 확인하기 전이다.</p>` : `<div class="cm-card-news"><h4>최근 소식${news.length ? ` <span>${arr(c.news).length}건</span>` : ""}</h4>
        ${news.length ? `<ul>${news.map((n) => `<li><a href="${esc(n.url || "")}" target="_blank" rel="noopener"><time>${d(n.date)}</time><span>${T(n, "title")}</span></a></li>`).join("")}</ul>` : `<p class="cm-card-none">회사 발표나 공시로 확인한 최근 소식이 없다.</p>`}</div>`}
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
    const rqW = document.body.classList.contains("rq-on") && window.innerWidth > 900 ? 360 : 0; // 문구 편집 패널이 가리는 폭
    const roomR = document.documentElement.clientWidth - rqW - edge - br.right - gap, roomL = br.left - gap - cr.left;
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
  // 관계도에만 나오는 상대(체인, 글로벌 기업, 기관)는 partners 에 있다. 마켓맵의 기업 수에는 넣지 않는다
  const relEnt = (id) => { const c = companyById(id); if (c) return c; const p = arr(CO.partners).find((x) => x.id === id); return p || null; };
  const REL_GROUPS = [["chain", "체인"], ["global", "글로벌 기업"], ["bank", "은행, 보험, 금융그룹"], ["sec", "증권, 자산운용"], ["sto", "토큰증권, RWA"], ["pay", "스테이블코인, 결제"], ["plat", "대기업, 플랫폼, 통신"], ["exch", "거래소"], ["cust", "수탁, 지갑"], ["infra", "블록체인, 인프라"], ["secd", "보안, 규제 준수, 데이터"], ["etc", "기관, 그 외"]];
  const REL_CAT = { bank_group: "bank", securities_am: "sec", sto_rwa: "sto", stablecoin_payment: "pay", bigtech_platform: "plat", exchange: "exch", custody_wallet: "cust", infra: "infra", security_data: "secd" };
  const REL_FIX = { kaia: "chain", giwa: "chain", circle: "global", ripple: "global", moonpay: "global", binance: "global", okx: "global", "cryptocom-korea": "global", chainalysis: "global", krx: "etc", ksd: "etc", kftc: "etc" };
  const relGroup = (id) => { if (REL_FIX[id]) return REL_FIX[id]; const c = companyById(id); if (c) return REL_CAT[c.category] || "etc"; const p = relEnt(id); return p && REL_GROUPS.some(([g]) => g === p.group) ? p.group : "etc"; };
  const relLogo = (id) => { const e = relEnt(id); return (e && e.logo) || (CO.partner_logos || {})[id] || ""; };
  const relOther = (r, id) => (relKey(r, "from") === id || r.from === id ? relKey(r, "to") : relKey(r, "from"));
  function relPicker() {
    const ids = uniq(arr(CO.relationships).flatMap((r) => [relKey(r, "from"), relKey(r, "to")])).filter((id) => relEnt(id));
    if (!ids.length) return `<div class="empty">관계 데이터 준비 중</div>`;
    const order = ["bank", "sec", "sto", "pay", "plat", "exch", "cust", "infra", "secd", "chain", "global", "etc"];
    const by = {};
    ids.forEach((id) => { const n = relsOf(id).length; const g = relGroup(id); if (n && (companyById(id) || g === "chain" || g === "global" || n >= 3) && !(g === "etc" && n < 2)) (by[g] = by[g] || []).push({ id, e: relEnt(id), n }); });
    const gs = order.filter((g) => by[g]), nm = Object.fromEntries(REL_GROUPS);
    return `<nav class="rel-jump" aria-label="관계도 묶음">${gs.map((g) => `<button data-reljump="${g}" class="${g === (relState.group || gs[0]) ? "is-active" : ""}">${nm[g]}<span>${by[g].length}</span></button>`).join("")}</nav>${gs.map((g) => {
      const l = by[g].sort((a, b) => b.n - a.n || a.e.name.localeCompare(b.e.name, "ko")), more = l.length - REL_MAX;
      return `<section class="rel-sec" id="rel-${g}" ${g === (relState.group || gs[0]) ? "" : "hidden"}><ul class="rel-pick">${l.map(({ id, e, n }, k) => {
        const os = uniq(relsOf(id).map((r) => relOther(r, id))).filter((o) => o !== id);
        return `<li ${k >= REL_MAX ? "hidden" : ""}><button data-relfocus="${esc(id)}"><span class="rel-top">${mono(e.name, "", e.website, relLogo(id))}<b>${esc(e.name)}</b><em>${n}</em></span><span class="rel-with">${os.slice(0, 7).map((o) => { const x = relEnt(o), r = relsOf(id).find((y) => relOther(y, id) === o); return mono(x ? x.name : relSideName(r, relKey(r, "from") === o ? "from" : "to"), "sm", x && x.website, relLogo(o)); }).join("")}${os.length > 7 ? `<span class="cm-ocard-more">+${os.length - 7}</span>` : ""}</span></button></li>`;
      }).join("")}</ul>${more > 0 ? `<button class="rmx-more" data-relmore="${g}">${more}곳 더 보기</button>` : ""}</section>`;
    }).join("")}`;
  }
  const REL_MAX = 18;
  document.addEventListener("click", (e) => {
    const j = e.target.closest && e.target.closest("[data-reljump]"), m = e.target.closest && e.target.closest("[data-relmore]"), v = e.target.closest && e.target.closest("[data-relview]");
    if (j) { relState.group = j.dataset.reljump; $$(".rel-jump button").forEach((b) => b.classList.toggle("is-active", b === j)); $$(".rel-sec").forEach((x) => { x.hidden = x.id !== "rel-" + relState.group; }); }
    if (m) { $$(`#rel-${m.dataset.relmore} li[hidden]`).forEach((x) => { x.hidden = false; }); m.remove(); }
    if (v) { relmState.view = v.dataset.relview; renderRelMap(); }
  });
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
      <p class="sub" style="margin-top:16px;max-width:760px">행은 지분이나 계약으로 뒤에 선 금융그룹, 은행, 플랫폼, 열은 사업 영역이다.</p>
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
  const relSideName = (r, side) => { const c = companyById(relKey(r, side)) || (relKey(r, side) !== r[side] ? relEnt(relKey(r, side)) : null); return c ? c.name : (side === "from" ? r.from_name : r.to_name); };
  // 관계도에 적는 이름: 주주와 계약 당사자는 실제 법인명(하나은행 등), 괄호 설명은 뺀다
  const relChipName = (r, side) => (side === "from" && relKey(r, "from") !== "upbit" ? r.from_name.replace(/\s*\(.*\)$/, "") : relSideName(r, side).replace(/\s*\(가칭\)$/, ""));
  const REL_KIND = { equity: "지분", subsidiary: "계열사", contract: "사업 계약", poc: "공동 실증", mou: "업무협약" };
  const relmState = { path: [] };
  function relsOf(id) { return arr(CO.relationships).filter((r) => relKey(r, "from") === id || r.from === id || relKey(r, "to") === id || r.to === id); }
  function openRelMap(id, push) {
    id = (relEnt(id) || {}).id || id;
    if (push) relmState.path.push(id); else relmState.path = [id];
    closeCompany();
    let m = $("#relm");
    if (!m) {
      m = document.createElement("div"); m.id = "relm"; m.className = "rm-wrap";
      m.innerHTML = `<div class="rm-bg" data-act="rmclose"></div><div class="rm" role="dialog" aria-modal="true" aria-label="관계도"><div class="rm-orb" id="rmOrb"></div><div class="rm-side"><div class="rm-top"><div class="rm-view" id="rmView"></div><button class="rm-x" data-act="rmclose" aria-label="닫기">×</button></div><div class="rm-list" id="rmList"></div></div></div>`;
      document.body.appendChild(m);
    }
    document.body.classList.add("rm-open");
    renderRelMap();
  }
  function closeRelMap() { const m = $("#relm"); if (m) m.remove(); document.body.classList.remove("rm-open"); relmState.path = []; }
  // 왼쪽은 회사를 가운데 두고 관계가 깊은 순서(지분, 계약, 실증, 협약)로 궤도를 두른 그림, 오른쪽은 관계마다 내용, 날짜, 출처를 적은 목록
  const REL_RINGS = ["지분", "사업 계약", "공동 실증", "업무협약"];
  function renderRelMap() {
    const id = relmState.path[relmState.path.length - 1];
    const rels = relsOf(id);
    const c = relEnt(id);
    const r0 = rels[0] || {};
    const name = c ? c.name : ((relKey(r0, "from") === id || r0.from === id ? r0.from_name : r0.to_name) || id);
    const isTo = (r) => relKey(r, "to") === id || r.to === id;
    const byWho = relmState.view === "who";
    // 운영사가 따로 있는 회사(업비트와 두나무)는 주주와 계열사의 주체를 운영사로 적는다
    const op = c && c.category !== "bank_group" && c.operator && c.category && opName(c.operator) !== c.name.replace(/\(.*\)$/, "") ? opName(c.operator) : "";
    const josa = (w) => { const x = w.charCodeAt(w.length - 1) - 0xac00; return x >= 0 && x < 11172 ? w + (x % 28 ? "이" : "가") : "이 회사가"; };
    const side = (r) => (isTo(r) ? "from" : "to");
    const oidOf = (r) => relKey(r, side(r));
    const nmOf = (r) => relChipName(r, side(r));
    const kindOf = (r) => r.kind || (r.type === "required_contract" ? "contract" : r.type);
    const pctN = (r) => parseFloat(String(r.pct || "").replace(/[^\d.]/g, "")) || 0;
    const own = (r) => (kindOf(r) === "equity" || kindOf(r) === "subsidiary");
    const ring = (r) => (own(r) ? 0 : { contract: 1, poc: 2 }[kindOf(r)] || 3);
    const logoOf = (oid, nm, cls) => { const oc = relEnt(oid); return mono(nm, cls || "", oc && oc.website, relLogo(oid)); };
    // 실제 보유자가 계열사이면(하나은행, 미래에셋컨설팅 등) 이 회사가 직접 가진 것처럼 적지 않는다
    const viaAff = !op && rels.some((r) => own(r) && !isTo(r) && relChipName(r, "from") !== name);
    const ownSub = viaAff ? "계열사가 가진 지분 포함" : `${op ? josa(op) : "이 회사가"} 지분을 가진 회사`;
    const groups = (byWho ? REL_GROUPS.map(([g, t]) => [t, "", rels.filter((r) => relGroup(oidOf(r)) === g)]) : [
      ["주주", op ? `${name} 운영사 ${op}의 주주` : "", rels.filter((r) => own(r) && isTo(r))],
      ["인수, 계열사", "", rels.filter((r) => own(r) && !isTo(r) && (kindOf(r) === "subsidiary" || pctN(r) > 50))],
      ["지분 투자", ownSub, rels.filter((r) => own(r) && !isTo(r) && !(kindOf(r) === "subsidiary" || pctN(r) > 50))],
      ["사업 계약", "", rels.filter((r) => kindOf(r) === "contract")],
      ["공동 실증", "", rels.filter((r) => kindOf(r) === "poc")],
      ["업무협약", "", rels.filter((r) => kindOf(r) === "mou")],
    ]).filter((g) => g[2].length);
    const oids = uniq(rels.map(oidOf));

    // 궤도 그림
    const inner = oids.map((oid) => { const l = rels.filter((r) => oidOf(r) === oid); return { oid, r: l[0], n: l.length, k: Math.min(...l.map(ring)), t: uniq(l.slice().sort((x, y) => ring(x) - ring(y)).map((r) => r.short || REL_KIND[kindOf(r)])).slice(0, 2).join(", ") }; });
    const used = [0, 1, 2, 3].filter((k) => inner.some((x) => x.k === k));
    const cnt = used.map((k) => inner.filter((x) => x.k === k).length);
    // 식구가 많은 궤도는 넓게, 나머지는 바깥 끝까지 고르게 벌린다
    const base = { 1: [34], 2: [24, 42], 3: [20, 32, 44.5], 4: [17, 26.5, 36, 45.5] }[used.length] || [34];
    const R = []; cnt.forEach((n, i) => { R.push(Math.max(base[i], ((n + 1) * 8.4) / (2 * Math.PI), i ? R[i - 1] + 8.6 : 0)); });
    const over = Math.max(...R, 1) / 45.5; if (over > 1) R.forEach((x, i) => { R[i] = x / over; });
    const size = Math.min(oids.length > 18 ? 7.4 : 8.8, ...cnt.map((n, i) => (2 * Math.PI * R[i]) / (n + 1) / 1.1));
    const named = oids.length <= 8;
    const pos = {}, put = [];
    // 맨 위는 궤도 이름 자리로 비우고, 안쪽 궤도 로고와 가장 멀어지는 각도를 고른다
    used.forEach((k, i) => {
      const l = inner.filter((x) => x.k === k), n = l.length, gap = 360 / (n + 1);
      const at = (t) => l.map((x, j) => { const g = ((-90 + gap * (j + 1) + t) * Math.PI) / 180; return [50 + R[i] * Math.cos(g), 50 + R[i] * Math.sin(g)]; });
      let best = null;
      for (let f = -0.45; f <= 0.451; f += 0.05) {
        const ps = at(f * gap);
        let m = 99; ps.forEach((p) => { put.forEach((q) => { m = Math.min(m, Math.hypot(p[0] - q[0], (p[1] - q[1]) * (named ? 0.7 : 1))); }); used.forEach((_, z) => { m = Math.min(m, Math.hypot((p[0] - 50) * 0.8, p[1] - (50 - R[z]))); }); });
        m = Math.min(m, 13) - Math.abs(f) * 0.5;
        if (!best || m > best.m) best = { m, ps };
      }
      l.forEach((x, j) => { pos[x.oid] = best.ps[j]; put.push(best.ps[j]); });
    });
    const prevId = relmState.path[relmState.path.length - 2];
    const sub = c ? [op ? "운영사 " + op : "", c.category ? catName(c.category) : Object.fromEntries(REL_GROUPS)[c.group]].filter(Boolean).join(", ") : "";
    $("#rmOrb").innerHTML = `
      <div class="ro-head">${prevId ? `<button class="ro-back" data-act="rmback">← ${esc((relEnt(prevId) || { name: prevId }).name)}</button>` : ""}<h3>${esc(name)}</h3><p>${esc(sub)}</p></div><p class="ro-sum"><b>${rels.length}</b>건의 관계, <b>${oids.length}</b>곳</p>
      <div class="ro ${named ? "named" : ""}" style="--sz:${size.toFixed(2)}cqw">
        <svg viewBox="0 0 100 100" aria-hidden="true">${used.map((k, i) => `<circle cx="50" cy="50" r="${R[i]}"/>`).join("")}${inner.map((x) => `<line data-o="${esc(x.oid)}" x1="50" y1="50" x2="${pos[x.oid][0].toFixed(2)}" y2="${pos[x.oid][1].toFixed(2)}"/>`).join("")}</svg>
        <div class="ro-c">${mono(name, "", c && c.website, (c && c.logo) || relLogo(id))}</div>
        ${used.map((k, i) => `<span class="ro-l" style="top:${(50 - R[i]).toFixed(2)}%">${REL_RINGS[k]} ${rels.filter((r) => ring(r) === k).length}</span>`).join("")}
        ${inner.map((x) => `<button class="ro-n" data-o="${esc(x.oid)}" style="left:${pos[x.oid][0].toFixed(2)}%;top:${pos[x.oid][1].toFixed(2)}%" aria-label="${esc(nmOf(x.r))}">${logoOf(x.oid, nmOf(x.r))}<span><b>${esc(nmOf(x.r))}</b>${named ? "" : `<small>${esc(x.t)}</small>`}</span></button>`).join("")}
      </div>`;

    // 목록
    const vw = $("#rmView"); vw.innerHTML = [["kind", "관계 종류"], ["who", "상대 업종"]].map(([k, t]) => `<button data-relview="${k}" aria-pressed="${(relmState.view || "kind") === k}">${t}</button>`).join("");
    const when = (r) => String(r.date || "");
    const fact = (r) => `<div class="rl-f"><p class="rl-k"><b>${esc([byWho && !own(r) ? REL_KIND[kindOf(r)] : "", r.short || REL_KIND[kindOf(r)]].filter(Boolean).join(", "))}</b>${r.date ? `<time>${d(r.date)}</time>` : ""}</p><p>${esc(r.fact || "")}</p>${r.reg_note ? `<p class="rl-r">${esc(r.reg_note)}</p>` : ""}${r.source ? `<p class="rl-s">${srcLink(r.source)}</p>` : ""}</div>`;
    $("#rmList").innerHTML = groups.map(([t, s2, l]) => {
      const os = uniq(l.slice().sort((x, y) => when(y).localeCompare(when(x))).map(oidOf));
      return `<section class="rl-g"><h4>${t}<span>${l.length}</span>${s2 ? `<small>${esc(s2)}</small>` : ""}</h4>${os.map((oid) => {
        const rs = l.filter((r) => oidOf(r) === oid).sort((x, y) => when(y).localeCompare(when(x))), nm = nmOf(rs[0]), more = relsOf(oid).length > rels.filter((r) => oidOf(r) === oid).length;
        return `<article class="rl" data-o="${esc(oid)}">${logoOf(oid, nm)}<div class="rl-b">${more ? `<button class="rl-n" data-rmgo="${esc(oid)}">${esc(nm)}<i aria-hidden="true">→</i></button>` : `<p class="rl-n">${esc(nm)}</p>`}${rs.map(fact).join("")}</div></article>`;
      }).join("")}</section>`;
    }).join("") || `<p class="sub">기록된 관계가 없다.</p>`;
    $("#rmList").scrollTop = 0; const box = $("#relm .rm"); if (box) box.scrollTop = 0;
  }
  // 그림과 목록을 서로 비춘다: 한쪽에 올리면 다른 쪽이 밝아지고, 로고를 고르면 목록이 그 회사로 간다
  function relLight(oid) {
    $$("#relm [data-o]").forEach((x) => x.classList.toggle("on", !!oid && x.dataset.o === oid));
    const o = $("#rmOrb"); if (o) o.classList.toggle("lit", !!oid);
  }
  document.addEventListener("mouseover", (e) => { if (!$("#relm") || !e.target.closest) return; const b = e.target.closest("#relm [data-o]"); relLight(b ? b.dataset.o : ""); });
  document.addEventListener("focusin", (e) => { const b = e.target.closest && e.target.closest("#relm [data-o]"); if (b) relLight(b.dataset.o); });
  document.addEventListener("click", (e) => {
    const b = e.target.closest && e.target.closest("#relm .ro-n"); if (!b) return;
    const x = $$("#rmList .rl").find((y) => y.dataset.o === b.dataset.o);
    if (x) x.scrollIntoView({ block: "center", behavior: "smooth" });
    relLight(b.dataset.o);
  });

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
    { id: "guidance", name: "당국 지침", of: ["guidance"], hint: "법은 아닌 당국의 기준과 방침" },
  ];
  const boardOf = (id) => (BOARD.find((g) => g.id === id) || { of: [id] }).of;
  function viewRegulation(arg) {
    const items = arr(REG.items);
    const cnt = (s) => items.filter((i) => i.status === s).length;
    const num = (g) => g.of.reduce((n, x) => n + cnt(x), 0);
    const board = `<div class="panel rg-board"><div class="rg-stack" aria-hidden="true">${BOARD.map((g) => `<i style="flex:${num(g)};--c:var(--st-${g.id})"></i>`).join("")}</div><div class="rg-glance" id="board">${BOARD.map((g) =>
      `<button class="rg-tile" data-status="${g.id}" aria-pressed="${regState.status === g.id}"><strong>${num(g)}</strong><span class="rg-tile-k"><i class="dot" style="--c:var(--st-${g.id})"></i>${g.name}</span><span class="rg-tile-hint">${g.hint}</span></button>`).join("")}</div></div>`;

    const rmap = regMap();

    const docs = `
      <div class="rg-bar"><div class="rg-view" id="docView"><button data-view="timeline" class="${regState.view === "timeline" ? "is-on" : ""}">타임라인</button><button data-view="topic" class="${regState.view === "topic" ? "is-on" : ""}">주제별</button></div><p class="rg-count" id="docStatusNote"></p></div>
      <div id="docs" class="panel"></div>`;

    // 답은 칸 이름을 붙여 적는다(개인 가능). 답이 없는 칸은 비워 둔다
    const cid = (rows, cols, keys) => `<table class="cid"><thead><tr><th colspan="${cols.length + 1}"><h3>${cols[0]}</h3></th></tr></thead><tbody>
      ${rows.map((r) => `<tr data-act="cid"><td class="q">${T(r, "q")} ${B(r)}</td>${keys.map((k, n) => `<td class="st ${r[k] ? "" : "no"}">${r[k] ? `<span class="cid-who">${cols[n + 1]}</span>${ans(r[k])}` : ""}</td>`).join("")}<td class="pmc"><span class="pm" aria-hidden="true">+</span></td></tr>
      <tr class="cid-d"><td colspan="${cols.length + 1}"><dl>${keys.map((k, n) => r[k] ? `<div><dt>${cols[n + 1]}</dt><dd>${T(r[k], "text")}</dd></div>` : "").join("")}</dl>${r.source ? `<p class="cid-src">${ext(r.source.url, "출처")}</p>` : ""}</td></tr>`).join("")}</tbody></table>`;
    const qa = `${REG.qa_legend ? `<p class="note" style="margin:0 0 14px">${T(REG, "qa_legend")}</p>` : ""}
      <div class="cid-2"><div class="panel">${cid(arr(REG.qa_users), ["투자, 이용", "개인", "법인"], ["individual", "corporate"])}</div>
      <div class="panel">${cid(arr(REG.qa_business), ["사업", "국내 사업자", "해외 사업자"], ["domestic", "foreign"])}</div></div>`;

    return `
      <div class="page-h"><h2>주요 규제 진척</h2><p>한국의 가상자산 관련 법과 법안, 당국 지침을 모았다. 사업자나 이용자가 따라야 하는 규칙이 담긴 문서만 싣고, 한 번의 조치나 발표는 뉴스 탭에 둔다.</p></div>
      <p class="rg-checked">원문 대조 ${d(KR.meta && KR.meta.reviewed || TODAY)}</p>
      ${sec("r-board", "제도 현황판", `<span class="mut" style="font-size:13px">${d(REG.as_of)} 기준, 전체 ${items.length}건${cnt("repealed") ? `(폐기된 법안 ${cnt("repealed")}건 포함)` : ""}</span>`, board)}
      ${sec("r-map", "규제 지도", moreLink("#regmap", "다른 두 가지 안 보기"), rmap)}
      ${sec("r-qa", "자주 묻는 질문", `<button class="more" data-act="cidall">답 모두 펼치기</button>`, qa, 'id="qa"')}
      ${sec("r-docs", "제도 문서", "", docs)}
    `;
  }

  /* ---------- 규제 지도 ----------
     세 가지 그림이 같은 자료(제도, 주제, 상태)를 쓴다.
     1안 입체 지도(규제 탭에 쓰는 것): 주제 × 단계 칸마다 기둥, 한 층이 제도 하나
     2안 레이더: 가운데가 지금 적용되는 것, 바깥이 아직 먼 것
     3안 노선도: 주제가 노선, 단계가 역. 두 주제에 걸친 제도는 환승역 */
  function rmxItems(topic, status) {
    const list = arr(REG.items).filter((i) => arr(i.topics).includes(topic) && i.status === status);
    const when = (i) => String(i.effective || i.date || "");
    const stage = (i) => (i.stage ? Number(i.stage.current) || 0 : 0);
    if (status === "upcoming") return list.sort((x, y) => when(x).localeCompare(when(y)));
    // 법안은 많이 진행된 것부터, 같은 단계면 정부 제정안부터
    if (status === "bill") return list.sort((x, y) => stage(y) - stage(x) || (y.id === "dabl-gov-bill") - (x.id === "dabl-gov-bill"));
    return list.sort((x, y) => when(y).localeCompare(when(x)));
  }
  function rmxWhen(i) {
    if (i.status === "bill") return i.effective ? `${d(i.effective)} 시행 예정` : stageLabel(i) === "통과" ? "본회의 통과" : stageLabel(i) ? `국회 ${stageLabel(i)}` : d(i.date);
    return i.status === "guidance" ? d(i.date) : `${d(i.effective || i.date)} 시행`;
  }
  const mapTopics = () => TOPIC_ORDER.map((id) => arr(REG.topics).find((t) => t.id === id) || { id, name: TOPIC[id] });
  const mapTopic = (id) => mapTopics().find((t) => t.id === id);
  // 칸 하나에 든 제도. 법안은 아니지만 시행일이 정해진 현행법(세금)은 note로 넣는다
  function mapCell(tid, gid) {
    const t = mapTopic(tid), g = BOARD.find((x) => x.id === gid);
    const note = gid === "upcoming" && t.upcoming_note;
    return (note ? [{ id: `note:${tid}`, note }] : []).concat(g.of.flatMap((st) => rmxItems(tid, st)));
  }
  const mapItemById = (id) => (String(id).startsWith("note:") ? { id, note: (mapTopic(id.slice(5)) || {}).upcoming_note } : arr(REG.items).find((x) => x.id === id));
  const mapName = (i) => (i.note ? i.note.short : i.short || i.title);

  /* 오른쪽 목록: 고른 기둥(또는 주제, 단계 하나)에 든 제도를 모두 적고, 누르면 그 자리에서 내용이 열린다 */
  function mapList() {
    const { mt, mg } = regState;
    const t = mt && mapTopic(mt), g = mg && BOARD.find((x) => x.id === mg);
    const row = (i, tid) => {
      const on = regState.sel === i.id;
      const when = i.note ? i.note.when : rmxWhen(i);
      const extra = !t || !g ? [!t ? TOPIC[tid] : "", !g ? (BOARD.find((x) => x.of.includes(i.note ? "upcoming" : i.status)) || {}).name : ""].filter(Boolean).join(", ") : "";
      return `<li class="${on ? "is-on" : ""}"><button data-pt="${esc(i.id)}" data-row="${esc(tid)}" aria-expanded="${on}"><span>${i.note ? T(i.note, "short") : esc(mapName(i))}</span><time>${[extra, when].filter(Boolean).map(esc).join(", ")}</time></button>${on ? mapDetail(i) : ""}</li>`;
    };
    const seen = new Set(), rows = [];
    (t ? [t.id] : TOPIC_ORDER).forEach((tid) => (g ? [g] : BOARD).forEach((x) => mapCell(tid, x.id).forEach((i) => { if (!seen.has(i.id)) { seen.add(i.id); rows.push(row(i, tid)); } })));
    const title = t && g ? `${esc(t.name)} <em><i class="dot" style="--c:var(--st-${g.id})"></i>${g.name}</em>` : t ? esc(t.name) : g ? `<i class="dot" style="--c:var(--st-${g.id})"></i>${g.name}` : "전체";
    return `<h3 class="cty-h">${title}<b>${rows.length}</b></h3><p class="cty-one">${t ? T(t, "one_line") : g ? g.hint : ""}</p>${rows.length ? `<ol class="cty-list">${rows.join("")}</ol>` : `<p class="cty-none">이 칸에 해당하는 제도가 아직 없다.</p>`}`;
  }
  function mapDetail(i) {
    if (i.note) return `<div class="cty-d"><p>${T(mapTopic(i.id.slice(5)), "one_line")}</p></div>`;
    return `<div class="cty-d"><p>${T(i, "summary")} ${B(i)}</p>${stepsBar(i)}<p class="rmx-links">${i.source && i.source.url ? `<a class="more" href="${esc(i.source.url)}" target="_blank" rel="noopener">${i.source.kind === "secondary" ? "기사 보기" : "원문 보기"} ↗</a>` : ""}${i.fp && i.fp.url ? `<a class="more" href="${esc(i.fp.url)}" target="_blank" rel="noopener">포필러스 해설 ↗</a>` : ""}</p></div>`;
  }

  /* 1안 입체 지도. 뒤쪽이 앞쪽에 가리지 않게 제도가 많은 칸(거래소, 당국 지침)을 뒤에 둔다 */
  const CITY_ROWS = ["guidance", "bill", "upcoming", "in_force"];
  function cityMap() {
    const U = 96, cx = 0.866, cy = 0.5, FH = 14, GAP = 2.5, PAD = 0.17, OX = 462, OY = 150;
    const P = (x, y, z = 0) => [OX + (x - y) * cx * U, OY + (x + y) * cy * U - z];
    const poly = (pts, cls) => `<polygon class="${cls}" points="${pts.map((p) => p.map((n) => n.toFixed(1)).join(",")).join(" ")}"/>`;
    const box = (x0, y0, x1, y1, z0, z1) => poly([P(x0, y1, z1), P(x1, y1, z1), P(x1, y1, z0), P(x0, y1, z0)], "f-l") + poly([P(x1, y0, z1), P(x1, y1, z1), P(x1, y1, z0), P(x1, y0, z0)], "f-r") + poly([P(x0, y0, z1), P(x1, y0, z1), P(x1, y1, z1), P(x0, y1, z1)], "f-t");
    let out = `<g class="cty-base">${box(-0.12, -0.12, 5.12, 4.12, -16, -4)}</g>`;
    const cells = [];
    TOPIC_ORDER.forEach((tid, gx) => CITY_ROWS.forEach((gid, gy) => cells.push({ tid, gid, gx, gy })));
    cells.sort((a, b) => a.gx + a.gy - (b.gx + b.gy));
    cells.forEach(({ tid, gid, gx, gy }, k) => {
      const list = mapCell(tid, gid), n = list.length;
      const x0 = gx + PAD, y0 = gy + PAD, x1 = gx + 1 - PAD, y1 = gy + 1 - PAD;
      const name = `${TOPIC[tid]}, ${BOARD.find((g) => g.id === gid).name} ${n}건`;
      const floors = list.slice().reverse().map((i, f) => `<g class="cty-f" data-pt="${esc(i.id)}" data-row="${tid}" data-nm="${esc(mapName(i))}" style="--k:${k * 18 + f * 45}ms">${box(x0, y0, x1, y1, f * (FH + GAP), f * (FH + GAP) + FH)}</g>`).join("");
      const [tx, ty] = P(gx + 0.5, gy + 0.5, n * (FH + GAP));
      out += `<g class="cty-t ${n ? "" : "is-empty"}" data-mt="${tid}" data-mg="${gid}" style="--c:var(--st-${gid})" ${n ? `role="button" tabindex="0" aria-label="${esc(name)}"` : ""}>
        ${poly([P(gx + 0.05, gy + 0.05), P(gx + 0.95, gy + 0.05), P(gx + 0.95, gy + 0.95), P(gx + 0.05, gy + 0.95)], "cty-lot")}${floors}
        ${n ? `<text class="cty-n" x="${tx.toFixed(1)}" y="${(ty + 5).toFixed(1)}">${n}</text>` : ""}</g>`;
    });
    const tl = TOPIC_ORDER.map((tid, gx) => { const [x, y] = P(gx + 0.5, 4.3); return `<text class="cty-ax" data-mt="${tid}" x="${x - 8}" y="${y + 8}" text-anchor="end" tabindex="0" role="button">${esc(TOPIC[tid])}</text>`; }).join("");
    const gl = CITY_ROWS.map((gid, gy) => { const [x, y] = P(5.3, gy + 0.5); return `<g class="cty-ax" data-mg="${gid}" tabindex="0" role="button"><circle cx="${x + 10}" cy="${y + 2}" r="4.5" style="fill:var(--st-${gid})"/><text x="${x + 22}" y="${y + 8}">${BOARD.find((g) => g.id === gid).name}</text></g>`; }).join("");
    return `<svg class="cty" viewBox="46 -40 925 680" role="group" aria-label="규제 입체 지도">${out}${tl}${gl}</svg>`;
  }
  function regMap() {
    if (!regState.mt && !regState.mg) { regState.mt = "exchange_custody"; regState.mg = "in_force"; }
    return `<div class="cty-wrap"><div class="cty-stage"><p class="cty-hint">${T(REG, "map_note", "칸마다 해당 주제와 단계에 속하는 제도를 한 층씩 쌓았다.")}</p>${cityMap()}<div class="cty-tip" hidden></div></div><div class="cty-side" id="mapSide">${mapList()}</div></div>`;
  }
  function renderMapCard() {
    const side = $("#mapSide"); if (side) side.innerHTML = mapList();
    const { mt, mg, sel } = regState;
    $$(".cty-t,.cty-ax,.rdr-b,.mtr-st").forEach((g) => {
      const t = g.dataset.mt, st = g.dataset.mg;
      g.classList.toggle("is-on", (!t || !mt || t === mt) && (!st || !mg || st === mg) && !(!t && !mg) && !(!st && !mt));
    });
    $$(".cty").forEach((x) => x.classList.toggle("has-sel", !!(mt || mg)));
    $$(".cty-f").forEach((f) => f.classList.toggle("is-sel", f.dataset.pt === sel));
  }
  function pickMap(mt, mg, sel) {
    regState.mt = mt || null; regState.mg = mg || null; regState.sel = sel || null; regState.row = mt || null;
    renderMapCard();
  }
  document.addEventListener("mousemove", (e) => {
    const f = e.target.closest && e.target.closest(".cty-f"), tip = $(".cty-tip"); if (!tip) return;
    tip.hidden = !f; if (!f) return;
    const r = tip.parentElement.getBoundingClientRect();
    tip.textContent = f.dataset.nm; tip.style.left = `${e.clientX - r.left + 14}px`; tip.style.top = `${e.clientY - r.top - 34}px`;
  });
  document.addEventListener("click", (e) => {
    const g = e.target.closest && e.target.closest("[data-mt],[data-mg]"); if (!g || g.classList.contains("is-empty")) return;
    const f = e.target.closest(".cty-f,.rdr-b");
    pickMap(g.dataset.mt, g.dataset.mg, f && f.dataset.pt);
  });
  document.addEventListener("keydown", (e) => { if ((e.key === "Enter" || e.key === " ") && e.target.closest && e.target.closest("svg [data-mt],svg [data-mg]")) { e.preventDefault(); const g = e.target.closest("[data-mt],[data-mg]"); pickMap(g.dataset.mt, g.dataset.mg); } });

  /* 2안 레이더 */
  function radarMap() {
    const C = 300, R = [86, 152, 222, 290], rings = ["in_force", "upcoming", "bill", "guidance"];
    const pol = (r, a) => [C + r * Math.cos(a), C + r * Math.sin(a)];
    let n = 0, blips = "", lists = {};
    const ringEl = R.slice().reverse().map((r, k) => `<circle cx="${C}" cy="${C}" r="${r}" class="rdr-ring r${3 - k}"/>`).join("");
    const step = (Math.PI * 2) / 5, a0 = -Math.PI / 2 - step / 2;
    const lines = TOPIC_ORDER.map((t, k) => { const [x, y] = pol(R[3], a0 + k * step); return `<line x1="${C}" y1="${C}" x2="${x}" y2="${y}" class="rdr-ln"/>`; }).join("");
    TOPIC_ORDER.forEach((tid, k) => {
      lists[tid] = [];
      rings.forEach((gid, ri) => {
        const list = mapCell(tid, gid), r0 = ri ? R[ri - 1] : 26, r1 = R[ri];
        list.forEach((i, j) => {
          n += 1;
          const two = list.length > 4, lane = two ? j % 2 : 0;
          const a = a0 + k * step + step * ((j + 0.5) / list.length) * 0.84 + step * 0.08, r = two ? r0 + (r1 - r0) * (lane ? 0.72 : 0.32) : (r0 + r1) / 2;
          const [x, y] = pol(r, a);
          blips += `<g class="rdr-b" data-mt="${tid}" data-mg="${gid}" data-pt="${esc(i.id)}" style="--c:var(--st-${gid})"><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${ri ? 11 : 9.5}"/><text x="${x.toFixed(1)}" y="${(y + 4).toFixed(1)}" class="${gid === "in_force" || gid === "upcoming" ? "w" : ""}">${n}</text><title>${esc(mapName(i))}</title></g>`;
          lists[tid].push(`<li><i>${n}</i><span class="dot" style="--c:var(--st-${gid})"></span>${esc(mapName(i))}</li>`);
        });
      });
    });
    const tl = TOPIC_ORDER.map((t, k) => { const [x, y] = pol(R[3] + 24, a0 + (k + 0.5) * step); return `<text class="rdr-tl" x="${x}" y="${y + 5}" text-anchor="${x < C - 60 ? "end" : x > C + 60 ? "start" : "middle"}">${TOPIC[t]}</text>`; }).join("");
    const rl = rings.map((g, k) => `<text class="rdr-rl" x="${C}" y="${C + R[k] - 10}">${BOARD.find((b) => b.id === g).name}</text>`).join("");
    return `<div class="rdr"><svg viewBox="-110 -36 820 660" role="img" aria-label="규제 레이더">${ringEl}${lines}${tl}${blips}${rl}</svg><div class="rdr-lists">${TOPIC_ORDER.map((t) => `<div><h4>${TOPIC[t]}</h4><ol>${lists[t].join("")}</ol></div>`).join("")}</div></div>`;
  }

  /* 3안 노선도 */
  function metroMap() {
    const cols = ["guidance", "bill", "upcoming", "in_force"], X = [215, 445, 675, 905], Y0 = 92, DY = 132;
    const LC = ["#123886", "#1f8a70", "#d9772b", "#7a4fb5", "#c0392b"];
    let lines = "", st = "", xfer = "";
    const y = (k, c) => Y0 + k * DY + (c >= 2 ? 22 : 0);
    TOPIC_ORDER.forEach((tid, k) => {
      const has = cols.map((g) => mapCell(tid, g));
      lines += `<path d="M130,${y(k, 0)} H${X[1] + 128} l22,22 H985" class="mtr-l" style="stroke:${LC[k]}"/><text class="mtr-nm" x="116" y="${y(k, 0) + 6}" text-anchor="end" style="fill:${LC[k]}">${TOPIC[tid]}</text>`;
      cols.forEach((g, c) => {
        const l = has[c]; if (!l.length) { st += `<circle cx="${X[c]}" cy="${y(k, c)}" r="4" class="mtr-e" style="stroke:${LC[k]}"/>`; return; }
        const r = 11 + Math.min(9, l.length);
        st += `<g class="mtr-st" data-mt="${tid}" data-mg="${g}" tabindex="0" role="button"><circle cx="${X[c]}" cy="${y(k, c)}" r="${r}" style="stroke:${LC[k]}"/><text class="mtr-n" x="${X[c]}" y="${y(k, c) + 5}">${l.length}</text>${l.slice(0, 2).map((i, j) => `<text class="mtr-t" x="${X[c]}" y="${y(k, c) + r + 19 + j * 18}">${esc(mapName(i))}</text>`).join("")}${l.length > 2 ? `<text class="mtr-t mtr-m" x="${X[c]}" y="${y(k, c) + r + 55}">외 ${l.length - 2}건</text>` : ""}</g>`;
      });
    });
    cols.forEach((g, c) => { for (let a = 0; a < 5; a += 1) for (let b = a + 1; b < 5; b += 1) { const A = new Set(mapCell(TOPIC_ORDER[a], g).map((i) => i.id)); const n = mapCell(TOPIC_ORDER[b], g).filter((i) => A.has(i.id)).length; if (n && b === a + 1) xfer += `<line x1="${X[c] + 88}" x2="${X[c] + 88}" y1="${y(a, c)}" y2="${y(b, c)}" class="mtr-x"/><circle cx="${X[c] + 88}" cy="${y(a, c)}" r="5" class="mtr-xc"/><circle cx="${X[c] + 88}" cy="${y(b, c)}" r="5" class="mtr-xc"/><text class="mtr-xt" x="${X[c] + 98}" y="${(y(a, c) + y(b, c)) / 2 + 5}">환승 ${n}건</text>`; } });
    const head = cols.map((g, c) => `<text class="mtr-h" x="${X[c]}" y="34">${BOARD.find((b) => b.id === g).name}</text>`).join("");
    return `<svg class="mtr" viewBox="0 0 1010 730" role="group" aria-label="규제 노선도">${head}${lines}${xfer}${st}</svg>`;
  }
  /* 세 가지 안을 나란히 보는 화면 (#regmap) */
  function viewRegMaps() {
    const o = (n, t, p, body, on) => `<section class="sec mapopt"><div class="mapopt-h"><h3>${n}안 ${t}${on ? ` <em>지금 규제 탭에 쓰는 안</em>` : ""}</h3><p>${p}</p></div>${body}</section>`;
    return `<div class="page-h"><h2>규제 지도 세 가지 안</h2><p>같은 자료를 세 가지 방식으로 그렸다. 규제 탭에는 1안을 넣었다.</p></div>
      ${o(1, "입체 지도", "칸마다 해당 주제와 단계에 속하는 제도를 한 층씩 쌓았다. 두 주제에 걸친 제도는 양쪽에 모두 들어간다.", regMap(), true)}
      ${o(2, "레이더", "가운데일수록 지금 적용되는 제도이다. 바깥 고리로 갈수록 아직 확정되지 않았거나 법이 아닌 것이다.", radarMap())}
      ${o(3, "노선도", "주제마다 노선 하나, 단계마다 역 하나이다. 두 주제에 걸친 법안은 환승역으로 이어진다.", metroMap())}`;
  }
  /* 제도 문서 한 줄: 왼쪽에 날짜와 상태, 오른쪽에 제목, 설명, 그리고 기관부터 원문 링크까지 한 줄 */
  function rgRow(i, hide) {
    const st = stageLabel(i);
    return `<li class="rg-row" ${hide ? "hidden" : ""}><div class="rg-when"><time>${d(i.date)}</time>${stChip(i.status)}</div><div class="rg-what">
      <h4>${i.source && i.source.url ? `<a href="${esc(i.source.url)}" target="_blank" rel="noopener">${T(i, "title")}</a>` : T(i, "title")} ${B(i)}</h4>
      <p class="rg-sum">${T(i, "summary")}</p>
      <p class="rg-meta">${[i.issuer, i.bill_no ? `의안 ${i.bill_no}` : "", st ? `국회 ${st}` : "", i.effective && i.effective > TODAY ? `${d(i.effective)} 시행` : ""].filter(Boolean).map((x) => `<span>${esc(x)}</span>`).join("")}${i.source && i.source.kind === "secondary" ? `<span class="sec-tag">보도</span>` : ""}${i.source && i.source.url ? `<a class="more" href="${esc(i.source.url)}" target="_blank" rel="noopener">${i.source.kind === "secondary" ? "기사 보기" : "원문 보기"} ↗</a>` : ""}${i.fp && i.fp.url ? `<a class="more" href="${esc(i.fp.url)}" title="${esc(i.fp.title || "")}" target="_blank" rel="noopener">포필러스 해설 ↗</a>` : ""}</p>
    </div></li>`;
  }
  const DOC_MAX = 5; // 묶음(연도, 주제)마다 먼저 보여 주는 문서 수. 상태로 거른 때는 모두 보여 준다
  function renderDocs() {
    const el = $("#docs");
    if (!el) return;
    let items = arr(REG.items).slice();
    if (regState.status) items = items.filter((i) => boardOf(regState.status).includes(i.status));
    items.sort(byDateDesc);
    const g = BOARD.find((x) => x.id === regState.status);
    $("#docStatusNote").innerHTML = g ? `${g.name} ${items.length}건 <button class="link" data-act="clearstatus">전체 보기</button>` : `전체 ${items.length}건`;
    if (!items.length) { el.innerHTML = `<div class="empty">해당하는 문서가 없다.</div>`; return; }
    const rows = (list) => {
      const bs = bundleBills(list), max = regState.status ? Infinity : DOC_MAX;
      return `<ol class="rg-list">${bs.map((i, k) => (i.bundle ? bundleItem(i, k >= max) : rgRow(i, k >= max))).join("")}</ol>${bs.length > max ? `<button class="rmx-more" data-act="rmxmore">${bs.length - max}건 더 보기</button>` : ""}`;
    };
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
  function bundleItem(g, hide) {
    return `<li class="rg-row" ${hide ? "hidden" : ""}><div class="rg-when"><time>${d(g.date)}</time>${stChip("bill")}</div><div class="rg-what">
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
    if (arg && arg.startsWith("lic:")) { licState.mode = "lic"; licState.lic = arg.slice(4); licState.cat = "all"; licState.status = "active"; licState.pend = false; if (!arr(VA.vasps).some((v) => v.licence === licState.lic)) { const lid = licState.lic; licState.lic = null; setTimeout(() => { const c = document.getElementById("lic-" + lid); if (c) c.scrollIntoView({ behavior: "smooth", block: "start" }); }, 80); } }
    if (arg && arg.startsWith("co:")) { licState.mode = "co"; licState.co = arg.slice(3); }
    const finder = `${licWall()}<div class="panel lic-panel">
      <div class="news-filter">${nfRow("찾는 기준", `<button data-mode="lic" aria-pressed="${licState.mode === "lic"}">라이선스</button><button data-mode="co" aria-pressed="${licState.mode === "co"}">기업</button>`, 'id="licMode"')}</div>
      <div id="licFinder"></div></div>`;
    const list = `<div class="licences">${arr(VA.licences).map((l) => {
      const n = l.holders_count || 0, future = l.effective && l.effective > TODAY;
      const listed = arr(VA.vasps).some((v) => v.licence === l.id);
      const groups = arr(l.requirement_groups).length ? l.requirement_groups : [{ name: "", items: arr(l.requirements) }];
      const nReq = groups.reduce((a, g) => a + arr(g.items).length, 0);
      return `
      <div class="licence panel" id="lic-${esc(l.id)}">
        <div class="licence-top"><strong class="${n ? "" : "zero"}">${n}</strong><span>${future ? `${d(l.effective)}<br>시행 전` : `곳 ${esc(l.count_label || "보유")}<br>${d(l.holders_as_of || VA.as_of)} 기준${l.count_note ? `<br>${T(l, "count_note")}` : ""}`}</span></div>
        <h3>${T(l, "name")} ${B(l)}</h3><p class="licence-by">${esc(l.regulator)}, ${T(l, "law")}</p>
        <p class="licence-covers">${T(l, "covers")}</p>
        ${l.outlook ? `<p class="licence-next">${T(l, "outlook")}</p>` : ""}
        <div class="licence-go">${listed ? `<button class="more" data-golic="${esc(l.id)}">${n}곳 바로 가기 →</button>` : ""}${l.register_url ? `<a class="more" href="${esc(l.register_url)}" target="_blank" rel="noopener">FIU 신고 현황 ↗</a>` : ""}</div>
        ${arr(l.prelim).length ? `<details><summary>예비인가 ${l.prelim.length}곳</summary><ul>${l.prelim.map((x) => `<li><b style="font-weight:600">${T(x, "name")}</b>: ${T(x, "detail")}</li>`).join("")}</ul></details>` : ""}
        ${nReq ? `<details><summary>요건 ${nReq}가지</summary>${groups.map((g) => `${g.name ? `<h5 class="req-h">${esc(g.name)}</h5>` : ""}<ul>${arr(g.items).map((r, k2) => `<li>${T(g.items, k2)}</li>`).join("")}</ul>`).join("")}</details>` : ""}
      </div>`; }).join("")}</div>`;
    return `
      <div class="page-h"><h2>라이선스</h2><p>한국에서 가상자산 사업을 하는 데 필요한 신고, 등록, 인가 ${arr(VA.licences).length}종이다. 종류마다 담당 기관과 요건, 받은 회사를 정리했다.</p></div>
      ${sec("l-find", "라이선스 탐색", `<span class="mut" style="font-size:13px">${d(VA.as_of)} 기준</span>`, finder)}
      ${sec("l-list", "라이선스 목록", "", list)}
      ${sec("l-trend", "라이선스 추이", "", trendBlock())}
    `;
  }
  /* 신고 사업자의 로고. 기업 탭에 있는 회사면 그 로고를 쓴다 */
  const vaspCo = (v) => arr(CO.companies).find((c) => (c.vasp_id || c.id) === v.id);
  const vaspMono = (v, cls = "") => { const co = vaspCo(v); return mono(v.name, cls, (co && co.website) || v.website, co && co.logo); };
  function licLogos(lic, k = 5) {
    const l = arr(VA.vasps).filter((v) => v.licence === lic).sort((a, b) => !!vaspCo(b) - !!vaspCo(a));
    return l.length ? l.slice(0, k).map((v) => vaspMono(v)).join("") + (l.length > k ? `<span class="cm-ocard-more">+${l.length - k}</span>` : "") : "";
  }
  /* 신고 사업자 한눈에 보기: 하는 일별로 회사를 모두 세운다. 누르면 아래에 그 회사의 라이선스가 열린다 */
  function licWall() {
    const all = arr(VA.vasps), pend = all.filter((v) => v.renewal_status === "pending").length;
    const g = [["krw_exchange", "원화 거래소"], ["coin_exchange", "코인마켓 거래소"], ["other", "기타"], ["custody_wallet", "수탁, 지갑"]].map(([id, nm]) => [nm, all.filter((v) => vaspCat(v) === id)]).filter((x) => x[1].length);
    return `<div class="licwall"><div class="licwall-n"><b>${all.length}</b><span>${d(VA.as_of)} 기준 FIU가 신고를 수리한 사업자.${pend ? ` ${pend}곳은 갱신 심사 중(점선 표시)` : ""}</span></div>${g.map(([nm, l]) => `<div class="licwall-g" style="--n:${l.length}"><h3>${nm}<b>${l.length}</b></h3><ul>${l.map((v) => `<li class="${v.renewal_status === "pending" ? "pend" : ""}"><a href="#licences/co:${esc(v.id)}">${vaspMono(v)}<span>${esc(v.name)}</span></a></li>`).join("")}</ul></div>`).join("")}</div>`;
  }
  /* 지분 막대: 회사 상세의 주주 전체를 비율대로 그린다. 보도 값은 옅게, 확인하지 못한 몫은 비워 둔다 */
  function ownBar(v) {
    const hs = arr(v.holders).filter((h) => h.pct > 0);
    if (!hs.length || hs.reduce((a, h) => a + h.pct, 0) > 101) return "";
    return `<span class="ownbar" aria-hidden="true">${hs.map((h) => `<i class="${h.kind === "보도" ? "rep" : ""}" style="width:${h.pct}%" title="${esc(h.name)} ${h.pct}%"></i>`).join("")}</span>`;
  }
  const holderLine = (h) => `${esc(h.name)}${h.pct != null ? ` ${esc(h.pct_text || h.pct)}%` : ""}`;
  const vaspType = (v) => (v.category === "krw_exchange" ? `원화 거래소${v.bank ? `, ${v.bank} 실명계좌` : ""}` : VCAT[v.category] || "");
  const vaspOp = (v) => { const o = opName(v.operator); return o && o !== v.name ? o : ""; };
  /* 유효기간: 3년 가운데 남은 만큼 막대로 */
  function expBar(v) {
    if (!v.expires) return v.renewal_status === "pending" ? `<span class="exp-wait">갱신 심사 중</span>${v.original_term_end ? `<small>${d(v.original_term_end)} 만료분</small>` : ""}` : "";
    const m = Math.max(0, (Date.parse(v.expires) - Date.parse(TODAY)) / 864e5 / 30.44), y = Math.floor(m / 12), mo = Math.floor(m % 12);
    return `<span class="expbar"><i style="width:${Math.min(100, (m / 36) * 100)}%"></i></span><span class="exp-d">${d(v.expires)}까지</span><small>${[y ? `${y}년` : "", mo ? `${mo}개월` : ""].filter(Boolean).join(" ") || "한 달 안"} 남음</small>`;
  }
  function vaspCat(v) { return v.category === "custody" || v.category === "wallet" ? "custody_wallet" : v.category; }
  function renderFinder() {
    const el = $("#licFinder");
    if (!el) return;
    if (licState.mode === "co") return renderCoFinder(el);
    const active = arr(VA.vasps);
    const gone = arr(VA.pipeline);
    const st = licState.status === "gone" ? "gone" : "active";
    const tabs = nfRow("상태", `<button data-st="active" aria-pressed="${st === "active"}">신고 수리<small>${active.length}</small></button><button data-st="gone" aria-pressed="${st === "gone"}">유효기간 만료<small>${gone.length}</small></button>`, 'id="licStatus"');
    if (st !== "active") {
      el.innerHTML = `<div class="news-filter">${tabs}</div>` + (gone.length ? `<table class="lt"><thead><tr><th>회사</th><th>유형</th><th>최초 수리일</th><th>만료일</th></tr></thead><tbody>${gone.map((p) => `<tr><td>${esc(p.name)}${p.operator && opName(p.operator) !== p.name ? ` <span class="mut">(${esc(opName(p.operator))})</span>` : ""} ${B(p)}</td><td>${esc(LIC_SHORT[p.licence] || "")}</td><td class="mut">${d(p.first_registered)}</td><td class="mut">${p.date_note ? esc(p.date_note) : d(p.date)}</td></tr>`).join("")}</tbody></table><p class="note">${T(VA, "pipeline_note")}</p>` : `<div class="empty">해당 사업자가 없다.</div>`);
      return;
    }
    // 신고 수리 목록
    const groups = [["all", "전체", active], ["krw_exchange", VCAT.krw_exchange], ["coin_exchange", VCAT.coin_exchange], ["other", VCAT.other], ["custody_wallet", "수탁, 지갑"]]
      .map(([id, name, list]) => [id, name, list || active.filter((v) => vaspCat(v) === id)]).filter((g) => g[0] === "all" || g[2].length);
    let rows = licState.cat === "all" ? active : active.filter((v) => vaspCat(v) === licState.cat);
    if (licState.lic) rows = rows.filter((v) => v.licence === licState.lic);
    if (licState.pend) rows = rows.filter((v) => v.renewal_status === "pending");
    const nPend = active.filter((v) => v.renewal_status === "pending").length;
    const licFilter = licState.lic ? `<p class="nw-count">${esc((arr(VA.licences).find((l) => l.id === licState.lic) || {}).name || licState.lic)}만 보는 중, <button class="link" data-act="clearlic">전체 보기</button></p>` : "";
    el.innerHTML = `<div class="news-filter">${tabs}${nfRow("유형", groups.map(([id, name, list]) => `<button data-cat="${id}" aria-pressed="${licState.cat === id}">${esc(name)}<small>${list.length}</small></button>`).join(""), 'id="licCats"')}${nfRow("유효기간", `<button data-pend="0" aria-pressed="${!licState.pend}">전체</button><button data-pend="1" aria-pressed="${!!licState.pend}">갱신 심사 중<small>${nPend}</small></button>`, 'id="licPend"')}</div>${licFilter}
      <table class="lt"><thead><tr><th>회사</th><th>유형</th><th>주요 주주</th><th class="hide-sm">유효기간</th></tr></thead><tbody>
      ${rows.map((v) => `<tr><td>${B(v)} <a class="co" href="#licences/co:${esc(v.id)}">${vaspMono(v, "sm")}<span>${esc(v.name)}${vaspOp(v) ? ` <span class="mut">(${esc(vaspOp(v))})</span>` : ""}</span></a></td>
        <td>${esc(vaspType(v))}</td>
        <td class="sub">${ownBar(v)}${v.holders_state ? `<span class="mut">${esc(v.holders_state)}</span>` : esc(v.major_shareholder || "")}</td>
        <td class="hide-sm mut exp">${expBar(v)}</td></tr>`).join("")}</tbody></table>
      ${rows.length ? `<p class="note">${T(VA, "table_note")}</p><p class="note">${T(VA, "type_note")}</p>` : `<div class="empty">해당 사업자가 없다.</div>`}`;
  }
  function renderCoFinder(el) {
    const all = arr(VA.vasps).map((v) => ({ id: v.id, name: v.name, operator: v.operator, st: v.renewal_status === "pending" ? "갱신 심사 중" : "신고 수리" }))
      .concat(arr((arr(VA.licences).find((l) => l.id === "sto_otc") || {}).prelim).map((x, k) => ({ id: "pre:" + k, name: x.name, st: "예비인가", pre: x })))
      .concat(arr(VA.pipeline).map((x, k) => ({ id: "exp:" + k, name: x.name, operator: x.operator, st: "만료", exp: x })));
    const q = licState.q.trim().toLowerCase();
    const shown = all.filter((v) => !q || [v.name, v.operator].join(" ").toLowerCase().includes(q));
    if (!licState.co && all[0]) licState.co = all[0].id;
    const pick = all.find((x) => x.id === licState.co);
    const v = arr(VA.vasps).find((x) => x.id === licState.co);
    const lic = v && arr(VA.licences).find((l) => l.id === v.licence);
    const co = v && arr(CO.companies).find((c) => (c.vasp_id || c.id) === v.id);
    const row = (k, val) => (val ? `<dt>${k}</dt><dd>${val}</dd>` : "");
    const src = v ? arr(v.sources) : [];
    const fiu = src.find((x) => /kofiu/.test(x.url || "")), dart = src.find((x) => /dart\.fss|kind\.krx/.test(x.url || ""));
    let detail = "";
    if (v) {
      const hs = arr(v.holders);
      const holders = hs.length ? `${ownBar(v)}<ul class="holders">${hs.map((h) => `<li><span>${holderLine(h)}</span><small>${[h.as_of ? d(h.as_of) : "", h.kind === "미확인" ? "지분율 미확인" : h.kind, h.note].filter(Boolean).map(esc).join(", ")}</small></li>`).join("")}</ul>${v.holders_unknown_top ? `<p class="mut" style="font-size:13.5px;margin-top:6px">최대주주는 확인되지 않았다. 막대의 빈 부분은 확인하지 못한 몫이다.</p>` : ""}`
        : `<span class="mut">${v.holders_state === "확인 전" ? "확인 전" : "공시 없음(DART에 등록되지 않은 회사)"}</span>`;
      detail = `<div class="co-detail">
        <div class="mut" style="font-size:14px">${esc(VCAT[v.category] || "")}${v.formerly ? `, ${esc(v.formerly)}` : ""}</div>
        <h3>${T(v, "name")} ${B(v)}</h3>${vaspOp(v) ? `<div class="mut" style="font-size:14px;margin-bottom:4px">${esc(vaspOp(v))}</div>` : ""}
        <dl>
          ${row("라이선스", `<b style="font-weight:500">${esc(lic ? lic.name : "가상자산사업자 신고")}</b>`)}
          ${row("신고 업무", esc(arr(v.activities).join(", ")))}
          ${row("최초 수리", d(v.first_registered))}
          ${row("최근 갱신", d(v.renewed))}
          ${row("유효기간", v.expires ? `${d(v.expires)}까지` : v.renewal_status === "pending" ? `최초 유효기간은 ${d(v.original_term_end)}에 끝났다. 갱신 심사 중이고, 결과가 나올 때까지 신고는 유효하다.` : "")}
          ${row("운영 상태", v.ops_status ? T(v, "ops_status") : "")}
          ${row("감독 조치", v.actions ? T(v, "actions") : "")}
          ${row("원화 실명계좌", v.bank ? `${esc(v.bank)}${v.bank_contract ? `, ${T(v, "bank_contract")}` : ""}` : "")}
          <dt>주요 주주</dt><dd>${holders}${v.holders_note ? `<p class="mut" style="font-size:13.5px;margin-top:6px">${T(v, "holders_note")}</p>` : ""}</dd>
          ${row("투자자(지분율 미공개)", v.investors ? T(v, "investors") : "")}
          ${row("제휴 금융사", v.partners ? T(v, "partners") : "")}
          ${row("예정된 변화", v.upcoming ? T(v, "upcoming") : "")}
          ${row("그 밖", v.memo ? T(v, "memo") : "")}
          ${co ? `<dt>기업 프로필</dt><dd><a class="link" href="#companies/${esc(co.id)}">기업 프로필 바로 가기 →</a></dd>` : ""}
          ${fiu || dart ? `<dt>출처</dt><dd>${[fiu ? `<a class="link" href="${esc(fiu.url)}" target="_blank" rel="noopener">FIU 신고 현황 ↗</a>` : "", dart ? `<a class="link" href="${esc(dart.url)}" target="_blank" rel="noopener">주주 공시 ↗</a>` : ""].filter(Boolean).join(" ")}</dd>` : ""}
        </dl></div>`;
    } else if (pick && pick.exp) {
      const x = pick.exp;
      detail = `<div class="co-detail"><div class="mut" style="font-size:14px">${esc(LIC_SHORT[x.licence] || "")}, 유효기간 만료</div><h3>${esc(x.name)}</h3>${x.operator && opName(x.operator) !== x.name ? `<div class="mut" style="font-size:14px;margin-bottom:4px">${esc(opName(x.operator))}</div>` : ""}
        <dl>${row("최초 수리", d(x.first_registered))}${row("만료일", x.date_note ? esc(x.date_note) : d(x.date))}${row("상태", "3년 유효기간이 끝난 뒤 갱신하지 않았다. 이용자 자산을 모두 돌려줄 때까지는 가상자산이용자보호법상 사업자로 남는다.")}</dl></div>`;
    } else if (pick && pick.pre) {
      detail = `<div class="co-detail"><div class="mut" style="font-size:14px">장외거래중개업, 예비인가</div><h3>${esc(pick.pre.name)}</h3><dl>${row("예비인가", d(pick.pre.date))}${row("상태", esc(pick.pre.detail))}</dl></div>`;
    }
    el.innerHTML = `
      <input class="search" id="licSearch" placeholder="회사 찾기" value="${esc(licState.q)}" autocomplete="off">
      <div class="namechips">${shown.map((x) => `<button data-coid="${esc(x.id)}" aria-pressed="${x.id === licState.co}">${esc(x.name)}${x.st !== "신고 수리" ? ` <small class="mut">${esc(x.st)}</small>` : ""}</button>`).join("") || `<span class="empty">검색 결과가 없다.</span>`}</div>
      ${detail}`;
  }

  const trendState = { lic: "exchange", table: false };
  function trendBlock() {
    return `<div class="lh panel" id="trend"></div>`;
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
      ${r.cancelled ? `<rect x="${x(k) - bw / 2}" y="${y(0)}" width="${bw}" height="${y(-r.cancelled) - y(0)}" rx="3" fill="var(--cancel)"><title>${r.year} 만료 ${r.cancelled}</title></rect>` : ""}
      <text x="${x(k)}" y="${H - 12}" text-anchor="middle">${r.year}${r.partial ? "*" : ""}</text>`).join("");
    const line = rows.map((r, k) => `${k ? "L" : "M"}${x(k)},${y(r.holders)}`).join(" ");
    const lastK = rows.length - 1;
    const names = { exchange: "거래소 신고", custody_wallet: "수탁, 지갑 신고" };
    el.innerHTML = `
      <div class="lh-head"><p>해마다 신고가 새로 수리된 곳과 유효기간이 끝난 곳, 연말에 남은 곳을 셌다.</p></div>
      <div class="lh-pick" id="trendTabs">${["exchange", "custody_wallet"].filter((k) => arr((VA.trend || {})[k]).length).map((k) => `<button data-tl="${k}" class="${trendState.lic === k ? "is-active" : ""}">${names[k] || k}</button>`).join("")}</div>
      <dl class="lh-stats">
        <div><dt><i class="lh-key lh-key-line"></i>지금 남은 곳</dt><dd>${last.holders}</dd></div>
        <div><dt><i class="lh-key lh-key-new"></i>${last.year}년 신규</dt><dd>+${last.new || 0}</dd></div>
        <div><dt><i class="lh-key lh-key-gone"></i>${last.year}년 만료</dt><dd>−${last.cancelled || 0}</dd></div>
      </dl>
      <div class="lh-plot"><svg viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="연도별 신규, 만료, 남은 곳 추이">${grid.replace(/stroke="var\(--rule\)"/g, 'class="lh-grid"').replace(/<text /g, '<text class="lh-tick" ')}<path class="lh-area" d="${line} L${x(rows.length - 1)},${y(0)} L${x(0)},${y(0)} Z"/><line class="lh-base" x1="${L}" x2="${W - R}" y1="${y(0)}" y2="${y(0)}"/>${bars.replace(/fill="var\(--new\)"/g, 'class="lh-new"').replace(/fill="var\(--cancel\)"/g, 'class="lh-gone"').replace(/<text /g, '<text class="lh-tick" ')}
        ${rows.map((r, k) => `${r.new ? `<text class="lh-v${r.new >= 5 ? " in" : ""}" x="${x(k)}" y="${r.new >= 5 ? y(r.new) + 24 : y(r.new) - 7}">+${r.new}</text>` : ""}${r.cancelled ? `<text class="lh-v g" x="${x(k)}" y="${y(-r.cancelled) + 17}">−${r.cancelled}</text>` : ""}`).join("")}<path class="lh-halo" d="${line}"/><path class="lh-line" d="${line}"/>
        ${rows.map((r, k) => `<circle class="lh-dot" cx="${x(k)}" cy="${y(r.holders)}" r="${k === lastK ? 5 : 3.5}"><title>${r.year} 남은 곳 ${r.holders}</title></circle>`).join("")}
        <text class="lh-end" x="${x(lastK)}" y="${y(last.holders) - 14}" text-anchor="middle">${last.holders}</text></svg></div>
      <details class="lh-table" ${trendState.table ? "open" : ""}><summary>숫자 보기</summary><table><thead><tr><th>연도</th><th>신규</th><th>만료</th><th>남은 곳</th></tr></thead><tbody>${rows.slice().reverse().map((r) => `<tr><th>${r.year}${r.partial ? " (진행 중)" : ""} ${B(r)}</th><td>+${r.new || 0}</td><td>${r.cancelled ? "−" + r.cancelled : "0"}</td><td>${r.holders}</td></tr>`).join("")}</tbody></table></details>
      ${VA.trend && VA.trend.method ? `<p class="lh-note"><strong>집계 방법</strong>: ${esc(VA.trend.method)}</p>` : ""}`;
  }

  /* =========================================================
     (5) 뉴스
     ========================================================= */
  const newsState = { kind: "all", topic: null, co: null, limit: 20 };
  function viewNews(arg) {
    if (arg && arg.startsWith("co:")) newsState.co = decodeURIComponent(arg.slice(3));
    const asa = arr(NW.asa);
    const asaBlock = asa.length ? `<div class="asa"><h3><img src="assets/brand/asa-wordmark-white.svg" alt="Asia Stablecoin Alliance" height="30"><span class="asa-tag">파트너</span></h3>
      <div class="items">${asa.slice(0, 3).map((a) => `<a href="${esc(a.url)}" target="_blank" rel="noopener"><time>${d(a.date)}</time> ${B(a)}<b>${T(a, "title")}</b><p>${T(a, "summary")}</p></a>`).join("")}</div></div>` : `<div class="asa"><h3>ASIA STABLECOIN ALLIANCE</h3><p class="sub" style="margin-top:8px;font-size:14.5px">한국 관련 ASA 소식이 여기에 표시된다.</p></div>`;
    const feed = `
      <div class="panel news-panel"><div class="news-filter" id="newsKind">
        ${nfRow("구분", [["all", "전체"], ["company", "기업"], ["regulation", "규제"]].map(([k, l]) => `<button data-kind="${k}" class="${newsState.kind === k ? "is-active" : ""}">${l}</button>`).join(""))}
        ${nfRow("주제", `<button data-ntopic="" class="${!newsState.topic ? "is-active" : ""}">전체</button>${Object.entries(NEWS_TOPIC).filter(([k]) => arr(NW.news).some((n) => arr(n.topics).includes(k))).map(([k, l]) => `<button data-ntopic="${k}" class="${newsState.topic === k ? "is-active" : ""}">${l}</button>`).join("")}`)}
      </div>
      <div id="newsCo"></div>
      <div id="newsList" class="news-list"></div></div>`;
    return `
      <div class="page-h"><h2>뉴스</h2><p>${T(NW, "criteria", "정부와 기업의 발표, 공시를 중심으로 최근 3개월 소식을 모았다.")} 1차 자료를 찾지 못한 기사에는 '보도'를 표시했다.</p></div>
      ${sec("n-asa", "ASA 뉴스", "", asaBlock)}
      ${sec("n-feed", "최근 뉴스", `<span class="mut" style="font-size:13px">${d(NW.as_of)} 기준</span>`, feed)}
    `;
  }
  // 매체 아이콘: 금융위 계열은 정부 로고를 쓰고, 아이콘이 없는 국회 사이트는 이름만 적는다
  const newsFav = (h) => (!h || /assembly\.go\.kr$/.test(h) ? "" : /fsc\.go\.kr$/.test(h) ? LOGO_URI[REG_LOGO.FSC] || `assets/logos/${REG_LOGO.FSC}` : favUrl(h, 32));
  function newsItem(n) {
    const h = hostOf(n.url);
    const tags = [KIND[n.kind]].concat(arr(n.topics).map((t) => NEWS_TOPIC[t] || t)).filter(Boolean);
    return `<details class="news-item"><summary><time>${d(n.date)}</time><span class="news-title">${T(n, "title")}</span><span class="news-src">${n.source_kind === "secondary" ? `<em class="sec-tag">보도</em>` : ""}${newsFav(h) ? `<img class="fav-s" src="${esc(newsFav(h))}" alt="" loading="lazy">` : ""}${esc(n.outlet || "")}</span></summary>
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
    el.innerHTML = list.length ? `<p class="nw-count">${list.length}건</p>` + list.slice(0, newsState.limit).map(newsItem).join("") + (list.length > newsState.limit ? `<div class="news-more"><button class="rmx-more" data-act="newsmore">${list.length - newsState.limit}건 더 보기</button></div>` : "") : `<div class="empty">조건에 맞는 소식이 없다.</div>`;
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
        <ul class="plan-list">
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
  let curHash = (() => { try { return location.hash || window.APC_START || "#overview"; } catch (e) { return window.APC_START || "#overview"; } })();
  function setHash(h, push) {
    curHash = h;
    try { if (location.hash !== h) history[push ? "pushState" : "replaceState"](null, "", h); } catch (e) { /* 미리보기 창 등 주소를 못 바꾸는 환경 */ }
  }
  function go(h) { setHash(h, true); route(); }
  function route() {
    const h = (curHash || "#overview").slice(1);
    const [tab, ...rest] = h.split("/");
    const arg = rest.join("/");
    const cur = ["overview", "companies", "regulation", "licences", "news", "plan", "regmap"].includes(tab) ? tab : "overview";
    renderTabs(cur);
    $("#hero").classList.toggle("is-sub", cur !== "overview");
    document.body.classList.toggle("sub-tab", cur !== "overview");
    const v = $("#view");
    v.classList.remove("view"); void v.offsetWidth; v.classList.add("view");
    const decHere = arr(DEC.items).filter((x) => x.tab === cur && x.status !== "decided");
    v.innerHTML = (decHere.length ? `<aside class="dec-pin"><b>이 탭에서 결정이 필요한 것 ${decHere.length}개</b><ul>${decHere.map((x) => `<li><span class="dec-block">${esc(x.block || "")}</span> ${esc(x.question)}</li>`).join("")}</ul><a class="more" href="#plan">구성안에서 자세히 →</a></aside>` : "") + { overview: viewOverview, companies: viewCompanies, regulation: viewRegulation, licences: viewLicences, news: viewNews, plan: viewPlan, regmap: viewRegMaps }[cur](arg);
    closeDrawerSilently();
    if (cur === "companies") {
      renderCm(); applyRelHighlight();
      if (arg === "rel") setTimeout(() => $("#relSec") && $("#relSec").scrollIntoView({ behavior: "smooth", block: "start" }), 60);
      if (coState.open) setTimeout(() => { const b = $(`.cm-co[data-co="${CSS.escape(coState.open)}"]`); if (b) b.scrollIntoView({ block: "center", behavior: "instant" }); openCompany(coState.open); }, 60);
    }
    if (cur === "regulation") { renderMapCard(); renderDocs(); }
    if (cur === "regmap") renderMapCard();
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
    if (t.dataset.pt) { regState.sel = regState.sel === t.dataset.pt ? null : t.dataset.pt; renderMapCard(); return; }
    if (act === "rmxmore") { $$("li[hidden]", t.parentNode).forEach((li) => { li.hidden = false; }); t.remove(); return; }
    // 라이선스
    if (t.dataset.mode) { licState.mode = t.dataset.mode; $$("#licMode button").forEach((b) => b.setAttribute("aria-pressed", b === t)); renderFinder(); return; }
    if (t.dataset.st) { licState.status = t.dataset.st; renderFinder(); return; }
    if (t.dataset.cat && t.closest("#licCats")) { licState.cat = t.dataset.cat; renderFinder(); return; }
    if (t.dataset.pend && t.closest("#licPend")) { licState.pend = t.dataset.pend === "1"; renderFinder(); return; }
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
