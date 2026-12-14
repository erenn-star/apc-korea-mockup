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
  // 법적 효력이 강한 순서: 시행 중 > 시행 예정(확정) > 입법 중(법안, 입법예고) > 당국 가이드라인(법 아님). 폐기는 기록용
  const STATUS = { in_force: "시행 중", upcoming: "시행 예정", bill: "입법 중", guidance: "당국 가이드라인", repealed: "폐기" };
  const TOPIC = { exchange_custody: "거래소 및 이용자 보호", stablecoin: "스테이블코인과 발행", sto_etf: "토큰증권과 ETF", tax: "세금", institutional: "법인 참여" };
  const TOPIC_ORDER = ["exchange_custody", "stablecoin", "sto_etf", "tax", "institutional"];
  const LVL = {
    established: ["시행", "제도가 마련되어 시행 중"],
    developing: ["추진 중", "입법이나 제도 정비를 진행 중. 법이 통과되었지만 시행 전인 경우도 포함함"],
    limited: ["제한적", "일부 규정만 있거나 기존 법률을 적용함"],
    absent: ["없음", "관련 제도가 없고 제도화 움직임도 없음"],
    prohibited: ["금지", "법이나 정부 방침으로 금지"],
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
  const NEWS_TOPIC = { exchange: "거래소", stablecoin: "스테이블코인", sto: "토큰 증권", tax: "세금", institutional: "법인 참여" };
  const KIND = { regulation: "규제", company: "산업" };
  const VCAT = { krw_exchange: "원화 거래소", coin_exchange: "코인마켓 거래소", custody: "수탁", wallet: "지갑", other: "기관 중개" };
  const VCAT_DO = { krw_exchange: "원화 거래소", coin_exchange: "코인마켓 거래소", custody: "수탁", wallet: "지갑 서비스", other: "기관 중개" };
  const LIC_SHORT = { exchange: "거래소", custody_wallet: "수탁, 지갑", sto_issuer_account: "토큰증권 계좌관리", sto_otc: "장외거래중개", fx_transfer: "가상자산이전업" };
  const CO_LIC = { vasp_exchange_krw: "가상자산사업자 신고(거래소)", vasp_exchange_coin: "가상자산사업자 신고(거래소)", vasp_custody: "가상자산사업자 신고(수탁, 지갑)", vasp_registered_type_unverified: "가상자산사업자 신고", bank: "은행", securities: "증권", asset_management: "자산운용", e_money_payment: "전자금융", innovative_finance_sandbox: "혁신금융서비스", otc_brokerage_preliminary: "장외중개 예비인가", electronic_registration_agency: "전자등록기관" };
  const REL_TYPE = { equity: "지분", required_contract: "사업 계약", mou: "MOU, 실증" };
  const REL_RANK = { equity: 0, required_contract: 1, mou: 2 };
  const REL_COLS_ALL = [["exchange", "거래소"], ["custody", "수탁"], ["stablecoin_payment", "스테이블코인, 결제"]];
  const relCols = () => REL_COLS_ALL.filter(([c]) => arr(CO.relationships).some((r) => r.to_col === c));
  const REG_LOGO = { FSC: "fsc.go.kr-952f9e.png", FSS: "fss.or.kr-f905ec.png", KoFIU: "kofiu.go.kr-952f9e.png", FIU: "kofiu.go.kr-952f9e.png", BOK: "bok.or.kr-4550a3.jpg", NTS: "nts.go.kr-952f9e.png", MOFE: "moef.go.kr-952f9e.png" };
  const LOGO_URI = window.LOGO_URI_MAP || {};
  const PALETTE = ["#123886", "#1f49a6", "#3a6fc4", "#5d79a8", "#d08a2e", "#2b7a6f", "#7a4fb5", "#b0483f", "#33475b", "#0e7490"];

  /* ---------- 유틸 ---------- */
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const arr = (x) => (Array.isArray(x) ? x : []);
  const EN = window.APC_LANG === "en";
  const MON = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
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
  const LOGO_FULL = new Set(arr(CO.companies).concat(arr(CO.partners)).filter((c) => c.logo_fit === "full").map((c) => c.logo || (CO.partner_logos || {})[c.id]).concat(["samsung-securities", "dunamu-partners", "vivre", "levvels", "posco-international", "optimism"].map((k) => (CO.partner_logos || {})[k])).concat(arr(VA.vasps).concat(arr(VA.pipeline)).filter((x) => x.logo_fit === "full").map((x) => x.logo)));
  // 로고가 없으면 회색 테두리 칸에 영문 첫 글자 하나. 영문 이름이 없으면 영문 id 의 첫 글자
  const EN_INIT = {};
  arr(CO.partners).concat(arr(CO.companies), arr(REG.regulators)).forEach((x) => { const s = String(x.name_en || x.abbr || x.id || "").replace(/[^A-Za-z0-9]/g, ""); if (!x.name || !s) return; [x.name, x.name.replace(/\s*\(.*?\)\s*/g, "")].forEach((k) => { if (!EN_INIT[k]) EN_INIT[k] = s[0].toUpperCase(); }); });
  // 거래소 목록과 관계 데이터에만 나오는 이름도 영문 글자를 갖게 한다(id, 영문 이름, 로고 파일 이름 순)
  const putInit = (k, src) => { const t = String(src || "").replace(/^(assets\/logos\/co\/)?(vasp-|p-)?/, "").replace(/[^A-Za-z0-9]/g, ""); const nm = String(k || ""); if (!nm || !t) return; [nm, nm.replace(/\s*\(.*?\)\s*/g, "").trim()].forEach((x) => { if (!EN_INIT[x]) EN_INIT[x] = t[0].toUpperCase(); }); };
  arr(VA.vasps).concat(arr(VA.pipeline)).forEach((x) => putInit(x.name, x.name_en || (x.id && /^[a-z0-9-]+$/.test(x.id) ? x.id : "") || String(x.logo || "").split("/").pop()));
  arr(CO.relationships).forEach((r) => { putInit(r.from_name, r.from_company || r.from); putInit(r.to_name, r.to_company || r.to); });
  // 로고가 없을 때 칸에 넣는 글자는 언제나 영문. 등록된 영문 이름, 괄호 안 영문, 영문 번역 순으로 찾는다
  const enInit = (name) => {
    const n = String(name || ""), bare = n.replace(/\s*\(.*?\)\s*/g, "").trim();
    if (EN_INIT[n]) return EN_INIT[n];
    if (EN_INIT[bare]) return EN_INIT[bare];
    const m = bare.match(/[A-Za-z0-9]/) || n.match(/[A-Za-z0-9]/) || String(window.trEN ? window.trEN(bare) : "").match(/[A-Za-z0-9]/);
    return m ? m[0].toUpperCase() : initials(n);
  };
  const mono = (name, cls = "", url = "", logo = "") => {
    const h = hostOf(url);
    const src = logo || (h ? favUrl(h, 64) : "");
    return `<span class="mono-logo ${cls} ${logo ? "has-logo" : ""}" style="--c:${colorOf(name)}" data-nm="${esc(name)}" aria-hidden="true">${esc(enInit(name))}${src ? `<img class="fav ${logo ? "real" : ""} ${LOGO_FULL.has(logo) ? "full" : ""}" alt="" loading="lazy" src="${esc(src)}">` : ""}</span>`;
  };
  // 날짜, 수치, 괄호가 든 어절이 줄 끝에서 쪼개지지 않게 묶기
  const keepTok = (x) => esc(x || "").split(" ").map((w) => (/[\d)]/.test(w) && w.length < 18 ? `<span class="nb">${w}</span>` : w)).join(" ");
  const noDot = (x) => String(x == null ? "" : x).replace(/\s*·\s*/g, ", ");
  const ext = (url, label, cls = "link ext") => (url ? `<a class="${cls}" href="${esc(url)}" target="_blank" rel="noopener">${esc(noDot(label))}</a>` : esc(noDot(label)));
  // 출처 링크: 1차가 아니면 '보도' 표시를 붙임
  const srcLink = (src, label) => (src && src.url ? ext(src.url, label || src.title) + (src.kind === "secondary" ? ` <span class="sec-tag" title="1차 자료를 찾지 못해 언론 보도를 출처로 둔 항목">보도</span>` : "") : "");
  const stChip = (st) => `<span class="rg-status"><span class="dot" style="--c:var(--st-${esc(st)})"></span>${esc(STATUS[st] || st)}</span>`;
  // 답 표시 네 가지. 추진 중은 개요의 규제 현황과 같은 뜻, 같은 모양(시행 예정과 입법 중을 합친 말)
  const ANS = { "가능": ["", "--blue"], "조건부": ["half", "--blue"], "추진 중": ["hollow", "--lvl-developing"], "불가": ["", "--lvl-absent"] };
  const ans = (o) => { if (!o) return ""; const a = ANS[KO(o, "status")]; return `<span class="ans"><span class="dot ${(a || ["dash"])[0]}" style="--c:var(${(a || ["", "--ink-3"])[1]})"></span>${esc(o.status)}</span>`; };
  const ansLegend = () => `<span class="ans-lg">${Object.keys(ANS).map((k) => ans({ status: k })).join("")}</span>`;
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
          <div class="rating ind">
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
  // 영문 보기에서 번역 전 한국어 원문(i18n.js 가 _ko 에 남김). 한국어 보기에서는 그대로
  // 영어 첫 문장. U.S. 같은 약어의 마침표에서는 자르지 않는다
  const enFirst = (x) => String(x || "").split(/(?<!\b[A-Z])\.\s+(?=[A-Z])/)[0].replace(/\.$/, "");
  const lcEN = (x) => (EN && x ? x[0].toLowerCase() + x.slice(1) : x);
  const trE = (x) => (EN && window.trEN ? window.trEN(x) : x);
  const KO = (o, k) => (o && o._ko && o._ko[k] != null ? o._ko[k] : o ? o[k] : undefined);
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
    "o-regulators": ["③ 규제기관", "누가 감독하나?", "기관별 역할, 디지털자산 관련 권한, 웹사이트", "접히는 행. 기본은 이름만"],
    "o-licences": ["④ 라이선스", "사업하려면 어떤 라이선스가 있고, 몇 곳이 갖고 있나?", "라이선스명, 감독기관, 근거법, 보유사 수", "행 + 큰 숫자. 누르면 라이선스 탭의 보유사 목록으로"],
    "o-qa": ["⑨ 자주 묻는 질문", "가장 많이 묻는 질문의 답은?", "대표 질문 5개. 상태 라벨 먼저, 설명은 펼쳐서", "접히는 Q&A. 전체는 규제 탭"],
    "o-companies": ["⑧ 마켓맵", "누가 이 시장을 움직이나?", "카테고리별 기업 수와 로고. 펼치면 회사마다 한 줄 소개", "접히는 줄. 회사 상자를 누르면 기업 탭의 상세로"],
    "o-watch": ["⑤ 다가오는 일정", "다음에 무엇이 바뀌나?", "날짜가 있는 다가오는 이벤트 3~4개", "날짜와 제목, 설명 줄 목록"],
    "o-news": ["⑥ 최근 뉴스", "이번 주에 무슨 일이 있었나?", "최신 5건: 날짜, 제목, 매체, 규제/기업 구분", "목록. 전체는 뉴스 탭"],
    "o-fp": ["⑦ 포필러스 리서치", "포필러스는 이 시장을 어떻게 보나?", "나라 태그가 붙은 research.4pillars.io 글을 자동으로 연결", "카드 3개"],
    "o-timeline": ["⑩ 타임라인", "어떻게 여기까지 왔나?", "주요 사건과 예정 일정. 가장 최근 일을 강조해 과거와 미래를 나눔", "날짜 칸 + 세로선 타임라인"],
    "c-map": ["① 마켓맵", "이 나라 업계에는 누가 있나?", "카테고리별 기업 카드: 한 줄 소개, 라이선스, 최근 뉴스. 상세: 주주, 관계, 뉴스 3개, 웹사이트", "카테고리 글자 탭 + 회사 목록 + 눌러서 뜨는 상세. 커버리지 기준은 토글로 공개"],
    "c-rel": ["② 관계도", "누가 누구와 이어져 있나?", "국내 금융사, 거래소, 체인, 글로벌 기업의 지분, 인수, 계약, 실증, 협약과 출처", "묶음 탭 10개. 회사를 누르면 관계 종류별 또는 상대별 관계도가 열림"],
    "r-board": ["① 제도 현황판", "제도가 얼마나 갖춰졌나?", "단계별 개수: 시행 중, 시행 예정, 입법 중, 당국 가이드라인", "상태 이름과 개수. 누르면 아래 제도 문서가 그 상태로 걸러짐"],
    "r-map": ["② 규제 지도", "규제가 어디까지 왔고 무엇이 시행 중인가?", "핵심 제도 8가지의 진척: 당국 방침, 국회 심사, 법 통과, 시행", "제도마다 막대 한 줄. 막대가 길수록 시행에 가깝다"],
    "r-qa": ["③ 자주 묻는 질문", "나는, 우리 회사는 이걸 할 수 있나?", "투자(개인/법인), 사업(국내/해외 사업자)별 가능 여부", "표. 상태 라벨만 보이고 설명은 눌러서 펼침"],
    "r-docs": ["④ 제도 문서", "근거가 되는 문서는 무엇인가?", "법, 시행령, 법안, 당국 가이드라인 전체와 1차 출처, 입법 단계", "연도별(기본)과 주제별 전환. 묶음마다 5건을 먼저 보여 줌"],
    "l-find": ["① 라이선스 탐색", "누가 어떤 라이선스를 갖고 있나?", "신고 사업자 전체 로고, 라이선스로 찾기(상태, 종류 필터 표), 기업으로 찾기", "표 + 검색"],
    "l-list": ["② 라이선스 목록", "각 라이선스는 무엇을 요구하나?", "보유사 수, 감독기관, 근거법, 다루는 업무, 요건, 공식 등록부", "줄 목록, 오른쪽에 보유사 수. 요건은 펼쳐서"],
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
      <div class="glance">
        <div class="story-text">
          <p class="sl-lead">${T(s, "title", glanceTitle(s))} ${B(s)}</p>
          <ul class="sl-lines">${arr(s.bullets).map((b, k) => `<li class="sl-line">${T(s.bullets, k)}</li>`).join("")}</ul>
          ${arr(s.story).length ? `<button class="more-btn" data-act="story">자세히 보기 <span>+</span></button>` : ""}
          <div class="sl-quotes" id="story">${arr(s.story).map((p, k) => `<blockquote class="sl-q">${T(s.story, k).replace(/\n/g, '<i class="pb"></i>')}</blockquote>`).join("")}</div>
        </div>
        <div>
          <h3 class="h-small">규제 현황</h3>
          <div class="ratings">
            ${ratings.map((r) => `
              <div class="rating">
                <button data-act="rating"><span class="nm" title="${esc(r.name || "")}">${esc(r.name_ko || r.name)}</span>${lvlTag(r.level)}</button>
                <div class="why">${T(r, "reason")} ${B(r)}${r.source ? `<p class="why-src">${srcLink(r.source)}</p>` : ""}</div>
              </div>`).join("")}
          </div>
          <details class="legend-lvl"><summary>등급 기준 보기</summary>
            <table>${Object.entries(LVL).map(([k, v]) => `<tr><td>${lvlTag(k)}</td><td class="sub">${esc(v[1])}</td></tr>`).join("")}</table>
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
    const progress = `<ul class="ov-peek ov-progress">${recent.map((i) => `<li><time>${d(i.date)}</time><div><a href="#regulation"><strong>${T(i, "title")}</strong>${i.one_liner ? `<span class="ov-desc">${T(i, "one_liner")}</span>` : ""}<span>${stChip(i.status)} ${B(i)}</span></a>${stepsBar(i)}</div></li>`).join("")}</ul>`;

    const regs = `<ul class="regs">${arr(REG.regulators).map((r) => `
      <li class="acc">
        <button data-act="acc"><span class="reg-id">${REG_LOGO[r.abbr] ? `<span class="logo"><img src="assets/logos/${REG_LOGO[r.abbr]}" alt="" loading="lazy"></span>` : `<span class="logo logo-ini">${esc(r.abbr)}</span>`}<strong>${esc(r.abbr)}</strong></span><span class="fn">${esc(EN ? String(r.name).replace(/\s*\([^)]*\)$/, "") : r.name)}</span><span class="pm">+</span></button>
        <div class="body reg-body"><div><p class="reg-k">역할</p><p>${T(r, "role")}</p></div><div><p class="reg-k">디지털자산 관련</p><p>${T(r, "on_crypto")}</p></div>${r.url ? `<a class="more" href="${esc(r.url)}" target="_blank" rel="noopener">${esc(r.abbr)} 웹사이트 <span aria-hidden="true">↗</span></a>` : ""} ${B(r)}</div>
      </li>`).join("")}</ul>`;

    const lics = arr(VA.licences).map((l) => {
      const n = l.holders_count || 0, future = l.effective && l.effective > TODAY;
      return `<a class="licrow" href="#licences/lic:${esc(l.id)}">
        <div><h4>${esc(l.name)}</h4>${future ? `<p>${d(l.effective)} 시행</p>` : ""}</div>
        <div class="cnt"><b class="${n ? "" : "zero"}">${n}<small>곳</small></b><span>${future ? "시행 전" : `${esc(l.count_label || "보유")}${l.count_note ? `, ${esc(lcEN(l.count_note.replace(/\s*\(.*\)$/, "")))}` : ""}`}</span></div></a>`;
    }).join("");

    const news = `<ul class="ov-peek">${arr(NW.news).slice().sort(byDateDesc).slice(0, 4).map((n) => `<li><time>${d(n.date)}</time><a href="${esc(n.url || "")}" target="_blank" rel="noopener"><strong>${T(n, "title")} <span aria-hidden="true">↗</span></strong><span>${esc(n.outlet || "")}${n.source_kind === "secondary" ? ` <em class="sec-tag">보도</em>` : ""}</span></a></li>`).join("")}</ul>`;
    const coMini = `<ul class="mm">${catStats().map((c) => `<li>
      <button data-act="mm" aria-expanded="false"><span class="mm-nm">${esc(c.name)}<b>${c.n}</b></span><span class="mm-logos">${cmLogos(c.list)}</span><span class="pm" aria-hidden="true">+</span></button>
      <div class="mm-body" inert><ul class="mm-cos">${c.list.map((x) => `<li><a href="#companies/${esc(x.id)}"><span class="mm-co">${mono(x.name, "", x.website, x.logo)}<strong>${esc(x.name)}</strong></span><span class="mm-what">${keepTok(x.one_liner)}</span></a></li>`).join("")}</ul></div>
    </li>`).join("")}</ul>`;

    return `
      ${sec("o-glance", "규제 현황", "", glance, "no-head")}
      ${sec("o-progress", "최근 규제 진전", moreLink("#regulation", "규제 바로 가기"), progress)}
      ${sec("o-regulators", "규제기관", "", regs + (REG.regulators_note ? `<p class="note">${T(REG, "regulators_note")}</p>` : ""))}
      ${sec("o-licences", "라이선스", moreLink("#licences", "라이선스 바로 가기"), lics)}
      ${arr(REG.watch).length ? sec("o-watch", "다가오는 일정", "", watchList()) : ""}
      ${sec("o-news", "최근 뉴스", moreLink("#news", "뉴스 바로 가기"), news)}
      ${sec("o-companies", "디지털자산 생태계", moreLink("#companies", "디지털자산 생태계 바로 가기"), coMini)}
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
    const first = arr(KO(s, "story") || s.story)[0] || "";
    const m = first.match(/^.+?다\./);
    if (!m) return s.one_line || "";
    const t = trE(m[0]);
    return /[가-힣]/.test(t) ? enFirst(arr(s.story)[0]) + "." : t;
  }
  function progItem(i) {
    const steps = stepsBar(i);
    const tps = arr(i.topics).map((t) => `<span class="chip">${esc(TOPIC[t] || t)}</span>`).join("");
    const eff = i.effective && i.effective > TODAY && !steps ? `<span class="chip">${d(i.effective)} 시행</span>` : "";
    return `<div class="prog rg-row"><div class="rg-when"><time>${d(i.date)}</time>${stChip(i.status)}${eff ? `<span class="rg-eff">${eff.replace(/<[^>]+>/g, "")}</span>` : ""}</div><div class="rg-what">
      <h4>${i.source && i.source.url ? `<a href="${esc(i.source.url)}" target="_blank" rel="noopener">${T(i, "title")}</a>` : T(i, "title")} ${B(i)}</h4>
      <p class="rg-sum">${T(i, "summary")}</p>${steps}
      <div class="rg-meta">${arr(i.topics).map((t) => `<span>${esc(TOPIC[t] || t)}</span>`).join("")}${i.issuer ? `<span>${esc(i.issuer)}</span>` : ""}${i.source && i.source.url ? `<a class="more" href="${esc(i.source.url)}" target="_blank" rel="noopener">${i.source.kind === "secondary" ? "보도 보기" : "원문 보기"} ↗</a>` : ""}${i.source && i.source.kind === "secondary" ? `<span class="sec-tag">보도</span>` : ""}</div>
      ${i.fp && i.fp.url ? `<div class="fp">포필러스 리서치: ${ext(i.fp.url, i.fp.title)}</div>` : ""}
    </div></div>`;
  }
  function stepsBar(i) {
    const st = i.stage;
    if (!st) return "";
    const cur = Number(st.current) || 0;
    return `<ol class="stage-bar" aria-label="입법 단계: ${esc(STAGES[cur] || "")}">${STAGES.map((s, k) => `<li class="${k < cur ? "done" : k === cur ? "cur" : ""}"><i></i><span>${esc(s)}</span></li>`).join("")}</ol>`;
  }

  function watchList() {
    return `<ul class="ov-peek ov-watch">${arr(REG.watch).filter((w) => w.date > TODAY).map((w) => `<li><time>${d(w.date)}</time><div><strong>${T(w, "title")} ${B(w)}</strong><p>${T(w, "detail")}</p></div></li>`).join("")}</ul>`;
  }
  // 지난 일은 timeline, 앞으로의 일은 watch(다가오는 일정)에서 가져온다. 같은 일정을 두 번 적지 않기 위해서다
  function timeline() {
    const asc = (a, b) => String(a.date).localeCompare(String(b.date));
    const past = arr(REG.timeline).filter((t) => t.date <= TODAY).sort(asc);
    const next = arr(REG.watch).filter((t) => t.date > TODAY).sort(asc);
    const li = (t, cls) => `<li class="${cls}"><time>${d(t.date)}</time><div><div class="tl-title">${T(t, "title")} ${B(t)}</div><p class="tl-detail">${T(t, "detail")}</p></div></li>`;
    return `<ol class="tl">${past.map((t, k) => li(t, k === past.length - 1 ? "is-latest" : "")).join("")}${next.map((t) => li(t, "fut")).join("")}</ol>`;
  }

  /* =========================================================
     (2) 기업
     ========================================================= */
  const catName = (id) => (arr(CO.categories).find((c) => c.id === id) || { name: id }).name;
  const companyById = (id) => arr(CO.companies).find((c) => c.id === id);
  // 회사 소식 = 회사 항목에 적힌 소식 + 뉴스 탭에서 그 회사를 다룬 소식(같은 날 소식이 이미 있으면 같은 건으로 본다)
  const coNewsMemo = new Map();
  function coNews(c) {
    if (coNewsMemo.has(c.id)) return coNewsMemo.get(c.id);
    const own = arr(c.news), names = [c.name, c.name_en].filter(Boolean);
    const more = arr(NW.news).filter((n) => arr(n.companies).some((x) => names.includes(x)) && !own.some((o) => o.date === n.date));
    const list = [...own, ...more].sort(byDateDesc);
    coNewsMemo.set(c.id, list);
    return list;
  }
  // 이번 달 = 오늘이 속한 달
  const isNew = (c) => coNews(c).some((n) => n.date && n.date.slice(0, 7) === TODAY.slice(0, 7) && n.date <= TODAY);
  const newDot = `<i class="new-dot" role="img" aria-label="이번 달 신규 소식"></i>`;
  function shiftDays(iso, n) { const t = new Date(iso + "T00:00:00Z"); t.setUTCDate(t.getUTCDate() + n); return t.toISOString().slice(0, 10); }
  function catStats() {
    return arr(CO.categories).map((c) => {
      const list = arr(CO.companies).filter((x) => x.category === c.id);
      return { ...c, list, n: list.length, inNews: list.filter((x) => coNews(x).length).length, news: list.filter(isNew).length };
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

  // 해시 인자 "lic:exchange&sub:won" 을 { lic: "exchange", sub: "won" } 로 읽음
  const argMap = (arg) => Object.fromEntries((arg || "").split("&").filter(Boolean).map((s) => { const i = s.indexOf(":"); return i < 0 ? [s, ""] : [s.slice(0, i), s.slice(i + 1)]; }));
  const coState = { cat: "all", q: "", open: null };
  function viewCompanies(arg) {
    coState.open = null;
    if (arg && arg.startsWith("cat:")) coState.cat = arg.slice(4);
    else if (arg && arg !== "rel") { const c = companyById(arg); if (c) { coState.cat = c.category; coState.open = c.id; coState.q = ""; } }
    else if (!arg) coState.cat = "all";
    return `
      <div class="page-h"><h2>디지털자산 생태계</h2></div><p class="sub rel-lead">한국 디지털자산 산업에 참여하는 거래소, 금융사, 결제사, 인프라 기업 등 ${arr(CO.companies).length}곳을 ${arr(CO.categories).length}개 카테고리로 정리</p>
      ${sec("c-map", "마켓맵", "", `<div class="cm" id="cm"></div>`, "no-head")}
      ${sec("c-rel", "기관 관계도", "", `<div class="page-h rel-h"><h2>기관 관계도</h2></div><p class="sub rel-lead">국내 금융사와 거래소, 블록체인 네트워크, 글로벌 기업 간 지분 투자, 인수, 사업 계약, 공동 실증, 업무협약 등 ${arr(CO.relationships).length}건의 협력 관계</p>${relPicker()}`, 'id="relSec" no-head')}`;
  }
  function cmLogos(list, k = 5) {
    return list.slice(0, k).map((x) => mono(x.name, "", x.website, x.logo)).join("") + (list.length > k ? `<span class="cm-ocard-more">+${list.length - k}</span>` : "");
  }
  // 상자에는 영문 이름 하나만. 운영사는 상세에서 보여준다
  // 영문 카드 이름: 번역 이름과 영문명 중 짧은 쪽(KOMSCO 처럼 긴 공식 이름이 카드 머리를 밀지 않게)
  const cardName = (c) => (EN && c.name_en && c.name_en.length < String(c.name).length ? c.name_en : c.name);
  const coSub = (c) => [EN ? KO(c, "name") : c.name_en, c.operator].find((x) => x && x !== c.name) || "";
  // 카드 소개: 한 줄 소개의 첫 문장. 영문은 한국어 첫 문장의 번역(짧은 카드용)을 쓰고, 없으면 영어 문장을 약어(U.S. 등)를 건너뛰며 자른다
  const coWhat = (c) => {
    const first = (s) => String(s || "").split(/\.\s/)[0].replace(/\.$/, "");
    if (!EN) return first(c.one_liner);
    const k = first(KO(c, "one_liner")), t = window.trEN ? window.trEN(k) : k;
    return t !== k ? t : enFirst(c.one_liner);
  };
  function cmCo(c) {
    const n = coNews(c)[0];
    return `<li><button class="cm-co ${coState.open === c.id ? "is-open" : ""}" data-co="${esc(c.id)}">
      ${isNew(c) ? newDot : ""}<span class="cm-co-head">${mono(c.name, "lg", c.website, c.logo)}<span class="cm-name"><span>${esc(cardName(c))}</span>${coSub(c) ? `<em translate="no">${esc(coSub(c))}</em>` : ""}</span></span>
      <span class="cm-co-what">${esc(coWhat(c))}</span>
      ${n ? `<span class="cm-co-news"><span><time>${d(n.date)}</time>${esc(n.title)}</span></span>` : ""}
    </button></li>`;
  }
  // 영문 탭은 짧은 이름(한국어 탭처럼 두 줄에 들어가게). 제목과 카드에는 전체 이름
  const CAT_TAB_EN = { exchange: "Exchanges", bank_group: "Banks", securities_am: "Securities", sto_rwa: "Security Tokens", bigtech_platform: "Conglomerates", stablecoin_payment: "Stablecoins", custody_wallet: "Custody", infra: "Blockchain", security_data: "Compliance", media_research: "Media", investor: "Investors", treasury: "Treasury", web3_gaming: "Gaming" };
  const catTab = (c) => (EN && CAT_TAB_EN[c.id]) || c.name;
  function renderCm(typing) {
    const el = $("#cm");
    if (!el) return;
    const cos = arr(CO.companies), cats = catStats(), q = coState.q.trim().toLowerCase();
    const inNews = cos.filter(isNew).length;
    let body;
    if (q) {
      const hit = cos.filter((c) => [c.name, c.name_en, c.operator, c.shareholders].join(" ").toLowerCase().includes(q));
      body = hit.length ? cats.map((cat) => { const l = hit.filter((c) => c.category === cat.id); return l.length ? `<div class="cm-rgroup"><h3>${esc(cat.name)}<span>${l.length}</span></h3><ul class="cm-cards">${l.map(cmCo).join("")}</ul></div>` : ""; }).join("") : `<p class="cm-empty">'${esc(coState.q)}'에 맞는 회사가 없다.</p>`;
    } else if (coState.cat === "all") {
      body = `<ul class="cm-overview">${cats.map((c) => `<li><button class="cm-ocard" data-cat="${esc(c.id)}">
        <span class="cm-ocard-top"><strong>${esc(c.name)}</strong><span class="cm-ocard-n">${c.n}</span></span>
        <span class="cm-ocard-body"><span class="cm-ocard-foot"><span class="cm-ocard-logos">${cmLogos(c.list)}</span></span>
        <span class="cm-ocard-blurb">${esc(c.desc || "")}</span></span>
      </button></li>`).join("")}</ul>`;
    } else {
      const k = cats.findIndex((c) => c.id === coState.cat);
      const cat = cats[k] || cats[0];
      const catNews = cat.list.flatMap((c) => coNews(c).map((n) => ({ ...n, co: c.name }))).sort(byDateDesc);
      const seenT = new Set(); const uniqNews = catNews.filter((n) => (seenT.has(n.title) ? false : seenT.add(n.title))).slice(0, 6);
      const prev = cats[(k - 1 + cats.length) % cats.length], next = cats[(k + 1) % cats.length];
      body = `<section class="cm-cat">
        <div class="cm-cat-head"><button class="cm-back" data-cat="all">← 모든 카테고리</button>
          <h3>${esc(cat.name)}</h3><p class="cm-cat-blurb">${esc(cat.desc || "")}</p>
          <dl class="cm-cat-stats">${[["기업", cat.n], [`이번 달 신규 소식${newDot}`, cat.news]].map(([l, v]) => `<div><dd>${v}</dd><dt>${l}</dt></div>`).join("")}</dl></div>
        <ul class="cm-cards">${cat.list.map(cmCo).join("")}</ul>
        ${uniqNews.length ? `<div class="cm-cat-news"><h4>이 카테고리 최근 소식</h4><ul>${uniqNews.map((n) => `<li><a href="${esc(n.url || "")}" target="_blank" rel="noopener"><span><strong>${esc(n.title)}</strong><small>${d(n.date)}, ${esc(n.co)}${n.outlet ? `, ${esc(n.outlet)}` : ""}</small></span></a></li>`).join("")}</ul></div>` : ""}
        <div class="cm-cat-pager"><button data-cat="${esc(prev.id)}"><small>${EN ? "Previous" : "이전"}</small>← ${esc(prev.name)}</button><button class="is-next" data-cat="${esc(next.id)}"><small>다음</small>${esc(next.name)} →</button></div>
      </section>`;
    }
    if (typing && $("#cmBody", el)) { $("#cmBody", el).innerHTML = body; $$("#coCats button", el).forEach((b) => b.classList.toggle("is-active", !q && b.dataset.cat === coState.cat)); return; }
    el.innerHTML = `
      <div class="cm-bar"><div class="cm-top"><div class="cm-stats"><span><strong>${cos.length}</strong>기업</span><span><strong>${cats.length}</strong>${EN ? "Categories" : "카테고리"}</span><span><strong>${inNews}</strong>이번 달 신규 소식${newDot}</span></div>
        <input class="cm-search" id="coSearch" placeholder="회사 찾기" value="${esc(coState.q)}" autocomplete="off"></div>
      <div class="cm-cats" id="coCats"><button data-cat="all" class="${coState.cat === "all" && !q ? "is-active" : ""}"><b class="tl" data-t="전체">전체</b><span>${cos.length}</span></button>${cats.map((c) => `<button data-cat="${esc(c.id)}" class="${coState.cat === c.id && !q ? "is-active" : ""}"><b class="tl" data-t="${esc(catTab(c))}">${esc(catTab(c))}</b><span>${c.n}</span></button>`).join("")}</div></div>
      <div id="cmBody">${body}</div>
      ${coState.cat === "all" && !q ? `<details class="legend-lvl cm-criteria"><summary>기업 포함 기준</summary>
        <ol class="sub">${arr(CO.inclusion_criteria).map((x, i) => `<li>${T(CO.inclusion_criteria, i)}</li>`).join("")}</ol>
        <div class="ed-only">${arr(CO.categories).map((c) => `<div>${T(c, "name")}: <span class="sub">${T(c, "desc")}</span> ${B(c)}</div>`).join("")}</div></details>` : ""}`;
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
    const old = $("#cmCard"), had = !!old; if (old) old.remove();
    const rels = arr(CO.relationships).filter((r) => r.to === id || r.from === id || r.from_company === id || r.to_company === id);
    const vasp = arr(VA.vasps).find((v) => v.id === (c.vasp_id || id));
    const gl = CO.licence_glossary || {};
    const allNews = coNews(c), news = allNews.slice(0, 4);
    const site = c.website ? c.website.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "") : "";
    const rows = [
      ["카테고리", esc(catName(c.category))],
      c.since ? ["설립", `${esc(c.since)}년`] : null,
      arr(c.licences).length ? ["라이선스", c.licences.map((l) => esc(gl[l] || CO_LIC[l] || l)).join(", ")] : null,
      vasp && vasp.bank ? ["원화 실명계좌", esc(vasp.bank)] : arr(c.licences).includes("vasp_exchange_coin") ? ["원화 실명계좌", "없음(코인마켓)"] : null,
      site ? ["웹사이트", `<a href="${esc(c.website)}" target="_blank" rel="noopener">${esc(site)} ↗</a>`] : null,
    ].filter(Boolean);
    const order = $$(".cm-co", cm).map((b) => b.dataset.co), ix = order.indexOf(id);
    const step = (k) => (order.length > 1 && ix >= 0 ? order[(ix + k + order.length) % order.length] : "");
    const relRow = (r) => { const mine = r.from === id || r.from_company === id; return `<li><span>${esc(mine ? r.to_name : r.from_name)}</span><em>${esc(r.short || r.label || "")}</em></li>`; };
    const REL_SHOW = 6;
    let dim = $("#cmDim");
    if (!dim) { dim = document.createElement("div"); dim.id = "cmDim"; dim.className = "co-dim"; document.body.appendChild(dim); }
    const card = document.createElement("aside");
    card.className = "co-panel"; card.id = "cmCard"; card.setAttribute("role", "dialog"); card.setAttribute("aria-label", c.name);
    card.innerHTML = `
      <div class="co-panel-top"><div class="cm-card-head">${mono(c.name, "lg", c.website, c.logo)}<div><strong>${EN ? esc(cardName(c)) : T(c, "name")}</strong><em translate="no">${esc([EN ? KO(c, "name") : c.name_en, c.operator && c.operator !== c.name ? c.operator : ""].filter(Boolean).join(", "))}</em></div><button class="cm-card-x" data-act="cmclose" aria-label="닫기">×</button></div>
        <div class="co-chips"><span class="is-cat">${esc(catName(c.category))}</span>${c.since ? `<span>${esc(c.since)}년 설립</span>` : ""}${isNew(c) ? `<span>${newDot}이번 달 신규 소식</span>` : ""}${B(c, "편집")}</div></div>
      <div class="co-panel-body">
        <p class="co-lead">${T(c, "one_liner")}</p>
        <section><h4>기본 정보</h4><dl class="co-kv">${rows.map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join("")}</dl></section>
        ${news.length ? `<section><h4>최근 소식 <span>${allNews.length}건</span></h4>
          <ul class="co-list co-news">${news.map((n) => `<li><a href="${esc(n.url || "")}" target="_blank" rel="noopener"><time>${d(n.date)}</time><span>${T(n, "title")}${n.outlet ? `<small>${esc(n.outlet)}${n.kind === "secondary" ? ", 보도" : ""}</small>` : ""}</span></a></li>`).join("")}</ul></section>` : ""}
        ${rels.length ? `<section><h4>관계 <span>${rels.length}건</span></h4>
          <ul class="co-list co-rels">${rels.slice(0, REL_SHOW).map(relRow).join("")}</ul>${rels.length > REL_SHOW ? `<p class="co-more">외 ${rels.length - REL_SHOW}건</p>` : ""}</section>` : ""}
        ${arr(c.sources).length ? `<details class="cm-card-src"><summary>출처 ${c.sources.length}건</summary>${c.sources.map((x) => `<p>${srcLink(x)}</p>`).join("")}</details>` : ""}
      </div>
      <div class="co-panel-foot">${rels.length ? `<button class="co-go" data-relfocus="${esc(id)}">관계도에서 보기 →</button>` : "<span></span>"}
        ${step(1) ? `<div class="co-step"><button data-costep="${esc(step(-1))}" aria-label="이전 기업">←</button><button data-costep="${esc(step(1))}" aria-label="다음 기업">→</button></div>` : ""}</div>`;
    document.body.appendChild(card);
    if (had) { card.classList.add("is-in", "no-anim"); dim.classList.add("is-in"); }
    else requestAnimationFrame(() => { card.classList.add("is-in"); dim.classList.add("is-in"); });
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
  function closeCompany() {
    const card = $("#cmCard"); if (card) card.remove();
    const dim = $("#cmDim"); if (dim) dim.remove();
    coState.open = null;
    $$(".cm-co.is-open").forEach((b) => b.classList.remove("is-open"));
    if (/^#companies\/(?!cat:|rel$|rm:)/.test(curHash)) setHash(coState.cat === "all" ? "#companies" : "#companies/cat:" + coState.cat);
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
  const REL_GROUPS = [["chain", "체인"], ["global", "글로벌 기업"], ["bank", "은행, 보험, 금융그룹"], ["sec", "증권, 자산운용"], ["sto", "토큰 증권"], ["pay", "스테이블코인, 결제"], ["plat", "대기업, 빅테크"], ["exch", "거래소"], ["cust", "수탁, 지갑"], ["infra", "블록체인, 인프라"], ["secd", "보안, 컴플라이언스, 데이터"], ["invest", "투자사"], ["web3", "웹3, 게임"], ["media", "미디어, 리서치"], ["gov", "공공기관, 협회"], ["etc", "그 외"]];
  const REL_CAT = { bank_group: "bank", securities_am: "sec", sto_rwa: "sto", stablecoin_payment: "pay", bigtech_platform: "plat", exchange: "exch", custody_wallet: "cust", infra: "infra", security_data: "secd", investor: "invest", web3_gaming: "web3", media_research: "media" };
  const REL_FIX = { bis: "gov", adgm: "gov", kaia: "chain", giwa: "chain", circle: "global", ripple: "global", moonpay: "global", binance: "global", okx: "global", "cryptocom-korea": "global", chainalysis: "global", krx: "gov", ksd: "gov", kftc: "gov" };
  const relGroup = (id) => { if (REL_FIX[id]) return REL_FIX[id]; const c = companyById(id); if (c) return REL_CAT[c.category] || "etc"; const p = relEnt(id); return p && REL_GROUPS.some(([g]) => g === p.group) ? p.group : "etc"; };
  const relLogo = (id) => { const e = relEnt(id); return (e && e.logo) || (CO.partner_logos || {})[id] || ""; };
  const relOther = (r, id) => (relKey(r, "from") === id || r.from === id ? relKey(r, "to") : relKey(r, "from"));
  function relPicker() {
    const ids = uniq(arr(CO.relationships).flatMap((r) => [relKey(r, "from"), relKey(r, "to")])).filter((id) => relEnt(id));
    if (!ids.length) return `<div class="empty">관계 데이터 준비 중</div>`;
    const order = arr(CO.categories).map((c) => REL_CAT[c.id]).filter(Boolean).flatMap((g) => (g === "pay" ? [g, "global"] : [g])).concat(["chain", "gov", "etc"]);
    const by = {};
    // 관계 3건 이상인 곳만 카드로. 관계 데이터는 모두 남기고 관계도 창에서는 전부 보임
    // 그 외, 투자사, 웹3 게임 묶음과 REL_HIDE 는 카드만 뺌. 관계도 창에서는 그대로 보임
    ids.forEach((id) => { const n = relsOf(id).length; const g = relGroup(id); if (n >= REL_MIN && !["etc", "invest", "web3"].includes(g) && !REL_HIDE.has(id)) (by[g] = by[g] || []).push({ id, e: relEnt(id), n }); });
    const gs = order.filter((g) => by[g]), nm = Object.assign(Object.fromEntries(REL_GROUPS), Object.fromEntries(arr(CO.categories).filter((c) => REL_CAT[c.id]).map((c) => [REL_CAT[c.id], catTab(c)])));
    return `<nav class="rel-jump" aria-label="관계도 묶음">${gs.map((g) => `<button data-reljump="${g}" class="${g === (relState.group || gs[0]) ? "is-active" : ""}"><b class="tl" data-t="${nm[g]}">${nm[g]}</b><span>${by[g].length}</span></button>`).join("")}</nav>${gs.map((g) => {
      const all = by[g].sort((a, b) => b.n - a.n || String(KO(a.e, "name")).localeCompare(String(KO(b.e, "name")), "ko"));
      const l = all, more = l.length - REL_MAX;
      return `<section class="rel-sec" id="rel-${g}" ${g === (relState.group || gs[0]) ? "" : "hidden"}><ul class="rel-pick">${l.map(({ id, e, n }, k) => {
        const os = uniq(relsOf(id).map((r) => relOther(r, id))).filter((o) => o !== id);
        return `<li ${k >= REL_MAX ? "hidden" : ""}><button data-relfocus="${esc(id)}"><span class="rel-top">${mono(e.name, "", e.website, relLogo(id))}<b>${esc(e.name)}</b><em>${n}</em></span><span class="rel-with">${os.slice(0, 7).map((o) => { const x = relEnt(o), r = relsOf(id).find((y) => relOther(y, id) === o); return mono(x ? x.name : relSideName(r, relKey(r, "from") === o ? "from" : "to"), "sm", x && x.website, relLogo(o)); }).join("")}${os.length > 7 ? `<span class="cm-ocard-more">+${os.length - 7}</span>` : ""}</span></button></li>`;
      }).join("")}</ul>${more > 0 ? `<button class="rmx-more" data-relmore="${g}">${more}곳 더 보기</button>` : ""}</section>`;
    }).join("")}`;
  }
  const REL_MAX = 18, REL_MIN = 3, REL_HIDE = new Set(["partior", "scbx", "hecto-wallet-one"]);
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
      <div class="rel-legend"><span><i class="str equity"></i>지분</span><span><i class="str required_contract"></i>사업 계약(실명계좌 포함)</span><span><i class="str mou"></i>MOU, 실증, 컨소시엄</span><button class="link" data-act="relreset" style="margin-left:auto;font-size:13.5px">전체 보기</button></div>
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
  const rmHash = (path) => "#companies/rm:" + path.map(encodeURIComponent).join("+");
  function openRelMap(id, deeper) {
    id = (relEnt(id) || {}).id || id;
    const open = !!$("#relm") && isOverlay(curHash);
    const path = deeper && open ? relmState.path.concat(id) : [id];
    if (!open) { closeCompany(); rmUnder = curHash; }
    const depth = open && history.state && history.state.rmDepth ? history.state.rmDepth + 1 : 1;
    setHash(rmHash(path), true, { rmDepth: depth });
    showRelMap(path);
  }
  function leaveRelMap() {
    if (!$("#relm")) return;
    const n = history.state && history.state.rmDepth;
    if (n) { history.go(-n); return; }
    closeRelMap(); setHash(rmUnder || "#companies", false);
  }
  function relMapBack() {
    if (history.state && history.state.rmDepth > 1) { history.back(); return; }
    relmState.path.pop(); setHash(rmHash(relmState.path), false); renderRelMap();
  }
  function showRelMap(path) {
    { const cc = $("#cmCard"), dd = $("#cmDim"); if (cc) cc.remove(); if (dd) dd.remove(); coState.open = null; $$(".cm-co.is-open").forEach((b) => b.classList.remove("is-open")); }
    relmState.path = path.slice();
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
    // 궤도: 주주(이 회사에 투자한 곳), 지분 투자(이 회사가 지분을 가진 곳), 사업 계약, 공동 실증, 업무협약
    const ring = (r) => (own(r) ? (isTo(r) ? 0 : 1) : { contract: 2, poc: 3 }[kindOf(r)] || 4);
    const RINGS = ["주주", "지분 투자", "사업 계약", "공동 실증", "업무협약"];
    const logoOf = (oid, nm, cls) => { const oc = relEnt(oid); return mono(nm, cls || "", oc && oc.website, relLogo(oid)); };
    // 실제 보유자가 계열사이면(하나은행, 미래에셋컨설팅 등) 이 회사가 직접 가진 것처럼 적지 않는다
    const viaAff = !op && rels.some((r) => own(r) && !isTo(r) && relChipName(r, "from") !== name);
    const ownSub = EN ? (viaAff ? "Includes stakes held by affiliates" : `Companies ${op || "this company"} holds stakes in`) : viaAff ? "계열사가 가진 지분 포함" : `${op ? josa(op) : "이 회사가"} 지분을 가진 회사`;
    const groups = (byWho ? REL_GROUPS.map(([g, t]) => [trE(t), "", rels.filter((r) => relGroup(oidOf(r)) === g)]) : [
      ["주주", op ? (EN ? `Shareholders of ${op}, operator of ${name}` : `${name} 운영사 ${op}의 주주`) : "", rels.filter((r) => own(r) && isTo(r))],
      ["인수, 계열사", "", rels.filter((r) => own(r) && !isTo(r) && (kindOf(r) === "subsidiary" || pctN(r) > 50))],
      ["지분 투자", ownSub, rels.filter((r) => own(r) && !isTo(r) && !(kindOf(r) === "subsidiary" || pctN(r) > 50))],
      ["사업 계약", "", rels.filter((r) => kindOf(r) === "contract")],
      ["공동 실증", "", rels.filter((r) => kindOf(r) === "poc")],
      ["업무협약", "", rels.filter((r) => kindOf(r) === "mou")],
    ]).filter((g) => g[2].length);
    const oids = uniq(rels.map(oidOf));

    // 궤도 그림
    const inner = oids.map((oid) => { const l = rels.filter((r) => oidOf(r) === oid); return { oid, r: l[0], n: l.length, k: Math.min(...l.map(ring)), t: uniq(l.slice().sort((x, y) => ring(x) - ring(y)).map((r) => r.short || REL_KIND[kindOf(r)])).slice(0, 2).join(", ") }; });
    const used = [0, 1, 2, 3, 4].filter((k) => inner.some((x) => x.k === k));
    const cnt = used.map((k) => inner.filter((x) => x.k === k).length);
    // 식구가 많은 궤도는 넓게, 나머지는 바깥 끝까지 고르게 벌린다
    const base = { 1: [34], 2: [24, 42], 3: [20, 32, 44.5], 4: [17, 26.5, 36, 45.5], 5: [15, 23, 30.5, 38, 45.5] }[used.length] || [34];
    // 맨 위 궤도 이름 양옆의 로고가 이름에 닿지 않을 만큼 반지름을 잡는다(이름 반폭 + 로고 반폭)
    const labHalf = (k) => (String(trE(RINGS[k])).length + 3) * (/[가-힣]/.test(trE(RINGS[k])) ? 0.95 : 0.55);
    const R = []; cnt.forEach((n, i) => { R.push(Math.max(base[i], ((n + 1) * 6.2) / (2 * Math.PI), (labHalf(used[i]) + 3) / Math.sin(Math.PI / (n + 1)), i ? R[i - 1] + 8.8 : 0)); });
    const over = Math.max(...R, 1) / 45.5; if (over > 1) R.forEach((x, i) => { R[i] = x / over; });
    // 로고 크기는 궤도마다 따로 정한다. 로고가 많은 궤도만 작아진다
    const size = 8.2 / Math.max(over, 1);
    const ringSz = cnt.map((n, i) => Math.min(size, (2 * Math.PI * R[i]) / (n + 1) / 1.32));
    const szOf = (x) => ` --sz:${ringSz[used.indexOf(x.k)].toFixed(2)}cqw;`;
    const named = oids.length <= 8;
    const pos = {}, put = [];
    // 맨 위는 궤도 이름 자리로 비우고, 안쪽 궤도 로고와 가장 멀어지는 각도를 고른다
    used.forEach((k, i) => {
      const l = inner.filter((x) => x.k === k), n = l.length, gap = 360 / (n + 1);
      const at = (t) => l.map((x, j) => { const g = ((-90 + gap * (j + 1) + t) * Math.PI) / 180; return [50 + R[i] * Math.cos(g), 50 + R[i] * Math.sin(g)]; });
      let best = null;
      for (let f = -0.45; f <= 0.451; f += 0.05) {
        const ps = at(f * gap);
        let m = 99; ps.forEach((p) => { put.forEach((q) => { m = Math.min(m, Math.hypot(p[0] - q[0], (p[1] - q[1]) * (named ? 0.7 : 1))); }); used.forEach((_, z) => { m = Math.min(m, Math.hypot((p[0] - 50) * 0.55, p[1] - (50 - R[z]))); }); });
        m = Math.min(m, 13) - Math.abs(f) * 0.5;
        if (!best || m > best.m) best = { m, ps };
      }
      l.forEach((x, j) => { pos[x.oid] = best.ps[j]; put.push(best.ps[j]); });
    });
    const prevId = relmState.path[relmState.path.length - 2];
    const sub = c ? [op ? "운영사 " + op : "", c.category ? catName(c.category) : Object.fromEntries(REL_GROUPS)[c.group]].filter(Boolean).join(", ") : "";
    $("#rmOrb").innerHTML = `
      <div class="ro-head">${prevId ? `<button class="ro-back" data-act="rmback">← ${esc((relEnt(prevId) || { name: prevId }).name)}</button>` : ""}<h3>${esc(name)}</h3><p>${esc(sub)}</p>${c && c.one_liner ? `<p class="ro-desc">${esc(c.one_liner)}</p>` : ""}</div>
      <div class="ro ${named ? "named" : ""}" style="--sz:${size.toFixed(2)}cqw">
        <svg viewBox="0 0 100 100" aria-hidden="true"><line class="ax" x1="50" y1="2" x2="50" y2="98"/><line class="ax" x1="2" y1="50" x2="98" y2="50"/>${R.slice().reverse().map((x) => `<circle cx="50" cy="50" r="${x.toFixed(2)}"/>`).join("")}${inner.map((x) => `<line data-o="${esc(x.oid)}" x1="50" y1="50" x2="${pos[x.oid][0].toFixed(2)}" y2="${pos[x.oid][1].toFixed(2)}" pathLength="1"/>`).join("")}</svg>
        <div class="ro-c">${mono(name, "", c && c.website, (c && c.logo) || relLogo(id))}</div>
        ${used.map((k, i) => `<span class="ro-l" style="top:${(50 - R[i]).toFixed(2)}%">${RINGS[k]}<b>${rels.filter((r) => ring(r) === k).length}</b></span>`).join("")}
        ${inner.map((x) => `<button class="ro-n" data-rmgo="${esc(x.oid)}" data-o="${esc(x.oid)}" style="left:${pos[x.oid][0].toFixed(2)}%;top:${pos[x.oid][1].toFixed(2)}%;${szOf(x)}" aria-label="${esc(nmOf(x.r))}">${logoOf(x.oid, nmOf(x.r))}<span><b>${esc(nmOf(x.r))}</b>${named ? "" : `<small>${esc(x.t)}</small>`}</span></button>`).join("")}
      </div>`;

    // 이름이 보이는 작은 관계도: 이름이 궤도 밖으로 나가거나 다른 로고에 닿으면 옆으로 밀거나 로고 위로 올린다
    if (named) requestAnimationFrame(() => {
      const orb = $("#rmOrb .ro"); if (!orb) return;
      const ob = orb.getBoundingClientRect(), ns = $$("#rmOrb .ro-n"), hit = (a, b) => a.left < b.right - 2 && b.left < a.right - 2 && a.top < b.bottom - 2 && b.top < a.bottom - 2;
      const logos = ns.map((n) => n.querySelector(".mono-logo").getBoundingClientRect()).concat([$("#rmOrb .ro-c").getBoundingClientRect()]);
      const placed = [];
      ns.forEach((n, i) => {
        const lb = n.querySelector("span:not(.mono-logo)"); if (!lb) return;
        let r = lb.getBoundingClientRect(), dx = 0;
        if (r.left < ob.left + 4) dx = ob.left + 4 - r.left; else if (r.right > ob.right - 4) dx = ob.right - 4 - r.right;
        if (dx) { lb.style.transform = `translateX(calc(-50% + ${dx.toFixed(1)}px))`; r = lb.getBoundingClientRect(); }
        if (logos.some((b, j) => j !== i && hit(r, b)) || placed.some((b) => hit(r, b))) { lb.style.top = "auto"; lb.style.bottom = "calc(100% + 6px)"; r = lb.getBoundingClientRect(); }
        placed.push(r);
      });
    });

    // 목록
    const vw = $("#rmView"); vw.innerHTML = [["kind", "관계 종류"], ["who", "상대 업종"]].map(([k, t]) => `<button data-relview="${k}" aria-pressed="${(relmState.view || "kind") === k}">${t}</button>`).join("");
    const when = (r) => String(r.date || "");
    const fact = (r) => `<div class="rl-f"><p class="rl-k"><b>${esc([byWho && !own(r) ? trE(REL_KIND[kindOf(r)]) : "", r.short || trE(REL_KIND[kindOf(r)])].filter(Boolean).join(", "))}</b>${r.date ? `<time>${d(r.date)}</time>` : ""}</p><p>${esc(r.fact || "")}</p>${r.reg_note ? `<p class="rl-r">${esc(r.reg_note)}</p>` : ""}${r.source ? `<p class="rl-s">${srcLink(r.source)}</p>` : ""}</div>`;
    $("#rmList").innerHTML = groups.map(([t, s2, l]) => {
      const os = uniq(l.slice().sort((x, y) => when(y).localeCompare(when(x))).map(oidOf));
      return `<section class="rl-g"><h4>${t}<span>${l.length}</span>${s2 ? `<small>${esc(s2)}</small>` : ""}</h4>${os.map((oid) => {
        const rs = l.filter((r) => oidOf(r) === oid).sort((x, y) => when(y).localeCompare(when(x))), nm = nmOf(rs[0]);
        return `<article class="rl" data-o="${esc(oid)}">${logoOf(oid, nm)}<div class="rl-b"><button class="rl-n" data-rmgo="${esc(oid)}">${esc(nm)}<i aria-hidden="true">→</i></button>${rs.map(fact).join("")}</div></article>`;
      }).join("")}</section>`;
    }).join("") || `<p class="sub">기록된 관계가 없다.</p>`;
    $("#rmList").scrollTop = 0; const box = $("#relm .rm"); if (box) box.scrollTop = 0;
  }
  // 그림과 목록을 서로 비춘다: 한쪽에 올리면 다른 쪽이 밝아진다. 로고나 목록 칸을 고르면 그 회사의 관계도로 간다
  function relLight(oid) {
    $$("#relm [data-o]").forEach((x) => x.classList.toggle("on", !!oid && x.dataset.o === oid));
    const o = $("#rmOrb"); if (o) o.classList.toggle("lit", !!oid);
  }
  document.addEventListener("mouseover", (e) => { if (!$("#relm") || !e.target.closest) return; const b = e.target.closest("#relm [data-o]"); relLight(b ? b.dataset.o : ""); });
  document.addEventListener("focusin", (e) => { const b = e.target.closest && e.target.closest("#relm [data-o]"); if (b) relLight(b.dataset.o); });
  document.addEventListener("click", (e) => {
    // 단추(로고, 이름)는 data-rmgo 로 처리된다. 여기는 목록 칸의 나머지 자리
    const b = e.target.closest && e.target.closest("#relm .rl"); if (!b || e.target.closest("a, button") || String(getSelection())) return;
    openRelMap(b.dataset.o, true); relLight("");
  });

  function relChips(rs) {
    const by = {};
    rs.forEach((x) => { (by[x.to] = by[x.to] || []).push(x); });
    return Object.values(by).map((g) => g.sort((a, b) => REL_RANK[a.type] - REL_RANK[b.type]))
      .sort((a, b) => REL_RANK[a[0].type] - REL_RANK[b[0].type])
      .map((g) => { const x = g[0]; const g0 = g.find((y) => y.type === "equity" && y.pct), pct0 = g0 && g0.pct, pk = g0 && KO(g0, "pct"); const pm = pk && String(pk).match(/^(약\s*)?[\d.]+%/); const pct = pm ? trE(pm[0]) : pct0;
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
      p.innerHTML = `<h4>관계 ${n}건</h4><p class="hint">지분 ${eq}건, 사업 계약 ${rc}건, MOU, 실증 ${n - eq - rc}건. 왼쪽에서 회사나 그룹을 선택하세요.</p>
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
  const regState = { status: null, topic: null, view: "timeline" };
  const BOARD = [
    { id: "in_force", name: "시행 중", of: ["in_force"], hint: "현재 적용되는 법과 규칙" },
    { id: "upcoming", name: "시행 예정", of: ["upcoming"], hint: "확정되어 시행일을 기다리는 법과 규칙" },
    { id: "bill", name: "입법 중", of: ["bill"], hint: "국회 심사 중이거나 입법예고된 법안과 하위법규" },
    { id: "guidance", name: "당국 가이드라인", of: ["guidance"], hint: "법이 아닌 당국의 기준과 방침" },
  ];
  const boardOf = (id) => (BOARD.find((g) => g.id === id) || { of: [id] }).of;
  function viewRegulation(arg) {
    const items = arr(REG.items);
    const cnt = (s) => items.filter((i) => i.status === s).length;
    const num = (g) => g.of.reduce((n, x) => n + cnt(x), 0);
    const board = `<div class="rg-glance" id="board">${BOARD.map((g) =>
      `<button class="rg-tile" data-status="${g.id}" aria-pressed="${regState.status === g.id}"><svg class="rg-tile-arr" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h13M13 6l6 6-6 6"/></svg><strong>${num(g)}</strong><span class="rg-tile-k">${g.name}</span></button>`).join("")}</div>`;

    const rmap = regMap();

    const docs = `
      <div class="rg-bar"><div class="rg-view" id="docView"><button data-view="timeline" class="${regState.view === "timeline" ? "is-on" : ""}">타임라인</button><button data-view="topic" class="${regState.view === "topic" ? "is-on" : ""}">주제별</button></div><p class="rg-count" id="docStatusNote"></p></div>
      <div id="docs"></div>`;

    // 답은 칸 이름을 붙여 적는다(개인 가능). 답이 없는 칸은 비워 둔다
    // 열 머리글에 "개인", "법인"을 한 번만 쓰고 칸에는 상태만 둠
    const cid = (rows, cols, keys, lg = "") => `${lg ? `<div class="cid-lg">${lg}</div>` : ""}<table class="cid"><thead><tr><th class="cid-t"><h3>${cols[0]}</h3></th>${keys.map((k, n) => `<th class="cid-col">${cols[n + 1]}</th>`).join("")}<th class="pmc"></th></tr></thead><tbody>
      ${rows.map((r) => `<tr data-act="cid"><td class="q">${T(r, "q")} ${B(r)}</td>${keys.map((k, n) => `<td class="st ${r[k] ? "" : "no"}">${r[k] ? ans(r[k]) : `<span class="cid-na">–</span>`}</td>`).join("")}<td class="pmc"><span class="pm" aria-hidden="true">+</span></td></tr>
      <tr class="cid-d"><td colspan="${cols.length + 1}"><dl>${keys.map((k, n) => r[k] ? `<div><dt>${cols[n + 1]}</dt><dd>${T(r[k], "text")}</dd></div>` : "").join("")}</dl>${r.source ? `<p class="cid-src">${[r.source, r.source2].filter(Boolean).map((x, i, a) => ext(x.url, a.length > 1 ? `출처 ${i + 1}` : "출처")).join(" ")}</p>` : ""}</td></tr>`).join("")}</tbody></table>`;
    const qa = `<div class="cid-top">${cid(arr(REG.qa_users), ["투자", "개인", "법인"], ["individual", "corporate"])}</div>
      <div class="cid-gap"></div><div>${cid(arr(REG.qa_business), ["사업", "국내 사업자", "해외 사업자"], ["domestic", "foreign"])}</div>`;

    return `
      <div class="page-h"><h2>규제</h2></div>
      ${sec("r-board", "제도 현황판", "", board)}
      ${sec("r-map", "규제 지도", "", rmap)}
      ${sec("r-qa", "자주 묻는 질문", `<button class="more" data-act="cidall">답 모두 펼치기</button>`, qa, 'id="qa"')}
      ${sec("r-docs", "제도 문서", "", docs)}
    `;
  }

  /* 규제 지도: 제도마다 방침, 심사, 통과, 시행 가운데 어디까지 왔는지 막대 길이로 보인다.
     단계와 시행일은 제도 문서(items)에서 읽으므로 문서를 고치면 막대도 따라 바뀐다 */
  const PROG = ["당국 방침", "국회 심사", "법 통과", "시행"];
  function progLevel(i) {
    if (i.status === "in_force") return 4;
    if (i.status === "upcoming") return 3;
    if (i.status === "bill") return Number(i.stage && i.stage.current) >= 2 ? 3 : 2;
    return 1;
  }
  function progWhen(i) {
    if (i.status === "bill") return stageLabel(i) === "통과" ? "본회의 통과" : stageLabel(i) ? `국회 ${stageLabel(i)}` : i.effective ? `${d(i.effective)} 시행 예정` : d(i.date);
    if (i.status === "guidance") return `당국 가이드라인, ${d(i.effective || i.date)}`;
    return `${d(i.effective || i.date)} 시행${i.status === "upcoming" ? " 예정" : ""}`;
  }
  function progDoc(i) {
    const links = [i.source && i.source.url ? `<a class="more" href="${esc(i.source.url)}" target="_blank" rel="noopener">${i.source.kind === "secondary" ? "기사 보기" : "원문 보기"} ↗</a>` : "", i.fp && i.fp.url ? `<a class="more" href="${esc(i.fp.url)}" target="_blank" rel="noopener">포필러스 리서치 ↗</a>` : ""].join("");
    return `<li><details><summary><span>${esc(i.short || i.title)}</span><time>${esc(progWhen(i))}</time></summary><div class="rp-i"><p>${T(i, "summary")} ${B(i)}</p><p class="rmx-links">${links}</p></div></details></li>`;
  }
  function regMap() {
    const pg = REG.progress || {}, item = (id) => arr(REG.items).find((x) => x.id === id);
    const rows = arr(pg.rows).map((r) => ({ r, i: item(r.item) })).filter((x) => x.i);
    return `<div class="rp">${pg.lead ? `<p class="rp-lead">${T(pg, "lead")}</p>` : ""}
      <div class="rp-row rp-head" aria-hidden="true"><span></span><ol>${PROG.map((x) => `<li>${x}</li>`).join("")}</ol></div>
      ${rows.map(({ r, i }) => {
        const n = progLevel(i), when = n === 4 ? `${year(i.effective || i.date)}년 시행` : n === 3 && i.effective ? `${d(i.effective)} 시행 예정` : "";
        return `<details class="rp-d"><summary class="rp-row"><strong>${EN ? esc(String(r.name).replace(/\s*\(STO\)$/, "")) : T(r, "name")}</strong><div class="rp-track" aria-label="${PROG[n - 1]}"><div class="rp-t"><span>${T(r, "label")}</span>${when || r.note ? `<small>${[esc(when), r.note ? T(r, "note") : ""].filter(Boolean).join(", ")}</small>` : ""}</div><i class="rp-bar l${n}"></i></div><span class="pm" aria-hidden="true">+</span></summary><ul class="rp-list">${arr(r.items).map(item).filter(Boolean).map(progDoc).join("")}</ul></details>`;
      }).join("")}</div>`;
  }
  /* 제도 문서 한 줄: 왼쪽에 날짜와 상태, 오른쪽에 제목, 설명, 그리고 기관부터 원문 링크까지 한 줄 */
  function rgRow(i, hide) {
    const st = stageLabel(i);
    return `<li class="rg-row" ${hide ? "hidden" : ""}><div class="rg-when"><time>${d(i.date)}</time>${stChip(i.status)}</div><div class="rg-what">
      <h4>${i.source && i.source.url ? `<a href="${esc(i.source.url)}" target="_blank" rel="noopener">${T(i, "title")}</a>` : T(i, "title")} ${B(i)}</h4>
      <p class="rg-sum">${T(i, "summary")}</p>
      <p class="rg-meta">${[i.issuer, st ? `국회 ${st}` : "", i.effective && i.effective > TODAY ? `${d(i.effective)} 시행` : ""].filter(Boolean).map((x) => `<span>${esc(x)}</span>`).join("")}${i.source && i.source.kind === "secondary" ? `<span class="sec-tag">보도</span>` : ""}${i.source && i.source.url ? `<a class="more" href="${esc(i.source.url)}" target="_blank" rel="noopener">${i.source.kind === "secondary" ? "기사 보기" : "원문 보기"} ↗</a>` : ""}${i.fp && i.fp.url ? `<a class="more" href="${esc(i.fp.url)}" title="${esc(i.fp.title || "")}" target="_blank" rel="noopener">포필러스 리서치 ↗</a>` : ""}</p>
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
    $("#docStatusNote").innerHTML = g ? `${g.name} ${items.length}건 <button class="link" data-act="clearstatus">전체 보기</button>` : "";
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

  /* 같은 날의 의원 법안(해설 없는 것)은 한 묶음으로 */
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
    return `<table class="doc-table" style="margin-top:12px"><tbody>${list.map((b) => `<tr><td style="white-space:normal">${b.source && b.source.url ? `<a href="${esc(b.source.url)}" target="_blank" rel="noopener">${T(b, "title")}</a>` : T(b, "title")} ${B(b)}<div class="mut" style="font-size:13px;margin-top:3px">${T(b, "summary")}</div></td><td style="white-space:nowrap">${esc(stageLabel(b))}</td></tr>`).join("")}</tbody></table>`;
  }
  function bundleItem(g, hide) {
    return `<li class="rg-row" ${hide ? "hidden" : ""}><div class="rg-when"><time>${d(g.date)}</time>${stChip("bill")}</div><div class="rg-what">
      <h4>먼저 발의된 의원 법안 ${g.items.length}건</h4>
      <p class="rg-sum">사업자 인가와 스테이블코인 발행 규율을 담은 법안이다.</p>
      <details class="rg-bundle"><summary>법안 ${g.items.length}건 보기</summary>${billList(g.items)}</details>
    </div></li>`;
  }

  /* =========================================================
     (4) 라이선스
     ========================================================= */
  const licState = { mode: "lic", lic: "exchange", sub: "all", co: null, q: "" };
  // 라이선스 카드에 쓰는 짧은 이름
  const licHash = () => (licState.mode === "co" ? "#licences/co" + (licState.co ? ":" + licState.co : "") : "#licences/lic:" + licState.lic + (licState.sub && licState.sub !== "all" ? "&sub:" + licState.sub : ""));
  const LIC_CARD = { exchange: "거래소 신고", custody_wallet: "수탁, 지갑 신고", fx_transfer: "가상자산이전업 등록", sto_otc: "장외거래중개업 인가", sto_issuer_account: "발행인계좌관리기관 등록" };
  function viewLicences(arg) {
    const kv = argMap(arg);
    if ("co" in kv) { licState.mode = "co"; if (kv.co) licState.co = kv.co; }
    else {
      licState.mode = "lic";
      if (kv.lic && kv.lic !== licState.lic) { licState.lic = kv.lic; licState.more = false; }
      licState.sub = kv.sub || "all";
    }
    const finder = `
      <div class="lf-mode" id="licMode"><button data-mode="lic" aria-pressed="${licState.mode === "lic"}">라이선스로 찾기</button><button data-mode="co" aria-pressed="${licState.mode === "co"}">기업으로 찾기</button></div>
      <div id="licFinder"></div>`;
    return `
      <div class="page-h"><h2>라이선스</h2></div>
      ${sec("l-find", "라이선스 탐색", `<span class="mut" style="font-size:13px">${d(VA.as_of)} 기준</span>`, finder)}
      ${sec("l-trend", "라이선스 추이", "", trendBlock())}
    `;
  }
  /* 신고 사업자의 로고. 기업 탭에 있는 회사면 그 로고를 쓴다 */
  const vaspCo = (v) => arr(CO.companies).find((c) => (c.vasp_id || c.id) === v.id);
  const vaspMono = (v, cls = "") => { const co = vaspCo(v); return mono(v.name, cls, (co && co.website) || v.website, (co && co.logo) || v.logo); };
  const holderLine = (h) => `${esc(h.name)}${h.pct != null ? ` ${esc(h.pct_text || h.pct)}%` : ""}`;
  const vaspType = (v) => (v.category === "krw_exchange" ? `원화 거래소${v.bank ? `<small>${esc(v.bank)} ${EN ? "account" : "실명계좌"}</small>` : ""}` : VCAT[v.category] || "");
  const vaspOp = (v) => { const o = opName(v.operator); return o && o !== v.name ? o : ""; };
  /* 유효기간과 남은 기간 */
  function expBar(v) {
    if (!v.expires) return v.renewal_status === "pending" ? `<span class="exp-wait">갱신 심사 중</span>${v.original_term_end ? `<small>${d(v.original_term_end)} 만료분</small>` : ""}` : "";
    const m = Math.max(0, (Date.parse(v.expires) - Date.parse(TODAY)) / 864e5 / 30.44), y = Math.floor(m / 12), mo = Math.floor(m % 12);
    if (EN) return `<span class="exp-d">Through ${d(v.expires)}</span><small>${[y ? `${y} year${y > 1 ? "s" : ""}` : "", mo ? `${mo} month${mo > 1 ? "s" : ""}` : ""].filter(Boolean).join(" ") || "Under a month"} left</small>`;
    return `<span class="exp-d">${d(v.expires)}까지</span><small>${[y ? `${y}년` : "", mo ? `${mo}개월` : ""].filter(Boolean).join(" ") || "한 달 안"} 남음</small>`;
  }
  function vaspCat(v) { return v.category === "custody" || v.category === "wallet" ? "custody_wallet" : v.category; }
  const LT_MAX = 10; // 표에서 먼저 보여 주는 회사 수
  document.addEventListener("click", (e) => { const b = e.target.closest && e.target.closest("[data-reqtoggle]"); if (!b) return; licState.req = !licState.req; const box = b.closest(".licence"); if (box) box.classList.toggle("req-open", licState.req); b.setAttribute("aria-expanded", licState.req); });
  document.addEventListener("click", (e) => { if (e.target.closest && e.target.closest("[data-ltmore]")) { licState.more = true; renderFinder(); } });
  /* 라이선스로 찾기: 카드로 라이선스를 고르고, 그 라이선스의 설명과 요건, 가진 회사를 차례로 본다 */
  function renderFinder() {
    const el = $("#licFinder");
    if (!el) return;
    if (licState.mode === "co") return renderCoFinder(el);
    const lics = arr(VA.licences);
    const l = lics.find((x) => x.id === licState.lic) || lics[0];
    if (!l) { el.innerHTML = ""; return; }
    const future = (x) => x.effective && x.effective > TODAY;
    const kd = (iso) => { const m = String(iso || "").match(/^(\d{4})-(\d{2})-(\d{2})/); return m ? (EN ? `${MON[+m[2] - 1]} ${+m[3]}, ${m[1]}` : `${m[1]}년 ${+m[2]}월 ${+m[3]}일`) : d(iso); };
    const cards = `<div class="lf-cards" id="licCards">${lics.map((x) => { const n = +x.holders_count || 0;
      return `<button class="lf-card" data-lic="${esc(x.id)}" aria-pressed="${x.id === l.id}"><b>${esc(LIC_CARD[x.id] || x.name)}</b>
        <span class="n ${n ? "" : "zero"}">${future(x) ? "시행 전" : `${n}<small>곳</small>`}</span><span class="k">${arr(x.prelim).length ? `예비인가 ${x.prelim.length}곳` : x.holders_unlisted ? "명단 미공개" : future(x) ? `${d(x.effective)} 시행` : "&nbsp;"}</span></button>`; }).join("")}</div>`;
    const n = +l.holders_count || 0;
    const groups = arr(l.requirement_groups).length ? l.requirement_groups : [{ name: "요건", items: arr(l.requirements), keys: arr(l.requirement_keys) }];
    const nReq = groups.reduce((a, g) => a + arr(g.items).length, 0);
    const law = l.law ? `<p class="req-law"><span>근거 법령</span>${l.law_url ? `<a class="link ext" href="${esc(l.law_url)}" target="_blank" rel="noopener">${T(l, "law")}</a>` : T(l, "law")}</p>` : "";
    const info = `<div class="licence${licState.req ? " req-open" : ""}" id="lic-${esc(l.id)}">
        <div class="licence-main"><h3>${T(l, "name")} ${B(l)}</h3><p class="licence-by">${esc(l.regulator)}${l.law_short ? `, ${esc(l.law_short)}` : ""}</p>
        <p class="licence-covers">${T(l, "covers")}</p>
        ${l.outlook ? `<p class="licence-next">${T(l, "outlook")}</p>` : ""}
        ${nReq ? `<div class="req-d"><div class="req-in"><div class="req3${groups.length === 1 ? " is-one" : ""}">${groups.map((g) => `<div class="req-col"><h5>${esc(g.name)}</h5><ul>${arr(g.items).map((r, k2) => `<li>${arr(g.keys)[k2] ? `<b>${esc(g.keys[k2])}</b>` : ""}${T(g.items, k2)}</li>`).join("")}</ul></div>`).join("")}</div>${law}</div></div>` : law}</div>
        <div class="licence-side"><strong class="${n ? "" : "zero"}">${n}<small>곳</small></strong>${future(l) ? `<span>${d(l.effective)} 시행 전</span>` : ""}
          ${l.register_url ? `<a class="more" href="${esc(l.register_url)}" target="_blank" rel="noopener">FIU 신고 현황 ↗</a>` : ""}
          ${nReq ? `<button class="req-btn" data-reqtoggle aria-expanded="${!!licState.req}">요건 ${nReq}가지<i></i></button>` : ""}</div>
      </div>`;
    // 가진 회사
    const hs = arr(VA.vasps).filter((v) => v.licence === l.id), gone = arr(VA.pipeline).filter((p) => p.licence === l.id);
    let who = "";
    if (hs.length) {
      const cats = uniq(hs.map((v) => v.category)), pend = hs.filter((v) => v.renewal_status === "pending");
      const sub = licState.sub;
      const fb = (id, name, c) => `<button data-sub="${id}" aria-pressed="${sub === id}">${esc(name)}<small>${c}</small></button>`;
      const subs = `<div class="lf-cats" id="licSubs">${fb("all", "전체", hs.length)}${cats.length > 1 ? cats.map((c) => fb(c, VCAT[c], hs.filter((v) => v.category === c).length)).join("") : ""}<i aria-hidden="true"></i>${fb("pending", "갱신 심사 중", pend.length)}${fb("gone", "유효기간 만료", gone.length)}</div>`;
      if (sub === "gone") {
        who = subs + (gone.length ? `<table class="lt"><thead><tr><th>회사</th><th>최초 수리일</th><th>만료일</th></tr></thead><tbody>${gone.map((p) => `<tr><td>${esc(p.name)}${p.operator && opName(p.operator) !== p.name ? ` <span class="mut">(${esc(opName(p.operator))})</span>` : ""} ${B(p)}</td><td class="mut">${d(p.first_registered)}</td><td class="mut">${p.date_note ? esc(p.date_note) : d(p.date)}</td></tr>`).join("")}</tbody></table>` : `<div class="empty">해당 사업자가 없다.</div>`);
      } else {
        const rows = hs.filter((v) => sub === "all" || (sub === "pending" ? v.renewal_status === "pending" : v.category === sub));
        who = `${subs}
      <table class="lt"><thead><tr><th>회사</th><th>유형</th><th>주요 주주</th><th class="hide-sm">유효기간</th></tr></thead><tbody>
      ${rows.map((v, k) => `<tr ${k >= LT_MAX && !licState.more ? "hidden" : ""}><td>${B(v)} <a class="co" href="#licences/co:${esc(v.id)}">${vaspMono(v, "sm")}<span>${esc(v.name)}${vaspOp(v) ? ` <span class="mut">(${esc(vaspOp(v))})</span>` : ""}</span></a></td>
        <td class="ty">${vaspType(v)}</td>
        <td class="sub">${v.holders_state ? `<span class="mut">${esc(v.holders_state)}</span>` : esc(v.major_shareholder || "")}</td>
        <td class="hide-sm mut exp">${expBar(v)}</td></tr>`).join("")}</tbody></table>${rows.length > LT_MAX && !licState.more ? `<button class="rmx-more" data-ltmore>${rows.length - LT_MAX}곳 더 보기</button>` : ""}
      ${rows.length ? "" : `<div class="empty">해당 사업자가 없다.</div>`}`;
      }
    } else if (arr(l.prelim).length) {
      who = `<div class="lf-cats"><button aria-pressed="true">예비인가<small>${l.prelim.length}</small></button></div><table class="lt"><thead><tr><th>회사</th><th>예비인가</th><th>상태</th></tr></thead><tbody>${l.prelim.map((x) => `<tr><td>${T(x, "name")} ${B(x)}</td><td class="mut">${d(x.date)}</td><td class="mut">${esc(trE(String(KO(x, "detail") || "").replace(/^.*?예비인가,\s*/, "")))}</td></tr>`).join("")}</tbody></table>`;
    } else if (l.holders_unlisted) {
      const fx = VA.fx_transfer || {}, of = +fx.of || 0;
      who = `<div class="lf-none"><p>${esc(l.regulator)}는 ${kd(l.holders_as_of)} ${of ? `신고 사업자 ${of}곳 중 ` : ""}${n}곳이 등록을 마쳤다고 발표했다. 명단은 공개되지 않았다.</p>${of ? `<div class="lf-bar"><span style="width:${((n / of) * 100).toFixed(1)}%"></span></div><small>${n} / ${of}</small>` : ""}</div>`;
    } else {
      who = `<div class="lf-none"><p>${future(l) ? `${d(l.effective)} 시행 전이라 등록한 곳이 없다.` : "보유한 곳이 없다."}</p></div>`;
    }
    el.innerHTML = cards + info + who;
  }
  /* 기업으로 찾기: 왼쪽에 유형별로 묶은 회사 목록, 오른쪽에 고른 회사의 상세 */
  function renderCoFinder(el) {
    const lics = arr(VA.licences);
    const all = arr(VA.vasps).map((v) => ({ id: v.id, name: v.name, operator: v.operator, k: "v", g: v.category === "custody" || v.category === "wallet" ? "custody_wallet" : v.category, v }))
      .concat(arr((lics.find((l) => l.id === "sto_otc") || {}).prelim).map((x, k) => ({ id: "pre:" + k, name: x.name, k: "p", g: "pre", pre: x })))
      .concat(arr(VA.pipeline).map((x, k) => ({ id: "exp:" + k, name: x.name, operator: x.operator, k: "g", g: "gone", exp: x })));
    const GROUPS = [["krw_exchange", VCAT.krw_exchange], ["coin_exchange", VCAT.coin_exchange], ["other", VCAT.other], ["custody_wallet", "수탁, 지갑"], ["pre", "장외거래중개업 예비인가"], ["gone", "유효기간 만료"]];
    const q = licState.q.trim().toLowerCase();
    const shown = all.filter((x) => !q || [x.name, opName(x.operator)].join(" ").toLowerCase().includes(q));
    if (!licState.co && all[0]) licState.co = all[0].id;
    if (q && shown.length && !shown.some((x) => x.id === licState.co)) licState.co = shown[0].id;
    const pick = all.find((x) => x.id === licState.co) || all[0];
    const logoOf = (x, cls = "") => (x.k === "v" ? vaspMono(x.v, cls) : mono(x.name, cls, (x.pre || x.exp || {}).website, (x.pre || x.exp || {}).logo));
    const tag = (x) => (x.k === "p" ? ["예비인가", ""] : x.k === "g" ? ["만료", ""] : x.v.renewal_status === "pending" ? ["갱신 심사 중", "w"] : x.v.expires ? [`${d(x.v.expires).slice(0, 7)}까지`, ""] : ["", ""]);
    const list = GROUPS.map(([g, t]) => { const l = shown.filter((x) => x.g === g); return l.length ? `<h4>${esc(t)}<span>${l.length}</span></h4>${l.map((x) => { const [tx, c] = tag(x); return `<button class="cf-row" data-coid="${esc(x.id)}" aria-pressed="${x.id === pick.id}">${logoOf(x)}<b>${esc(x.name)}</b><small class="${c}">${esc(tx)}</small></button>`; }).join("")}` : ""; }).join("") || `<p class="empty">검색 결과가 없다.</p>`;
    const row = (k, val) => (val ? `<dt>${k}</dt><dd>${val}</dd>` : "");
    const head = (x, sub, kicker) => `<div class="cf-hd">${logoOf(x, "lg")}<div>${kicker ? `<p class="cf-k">${kicker}</p>` : ""}<h3>${esc(x.name)} ${B(x.v || x.pre || x.exp)}</h3>${sub ? `<p class="cf-op">${esc(sub)}</p>` : ""}</div></div>`;
    const strip = (cells) => `<div class="cf-st">${cells.map(([k, val, c]) => `<div><span>${k}</span><b class="${c || ""}">${val}</b></div>`).join("")}</div>`;
    let detail = "";
    if (pick && pick.k === "v") {
      const v = pick.v, lic = lics.find((l) => l.id === v.licence), co = vaspCo(v), pend = v.renewal_status === "pending";
      const src = arr(v.sources), fiu = src.find((x) => /kofiu/.test(x.url || "")), dart = src.find((x) => /dart\.fss|kind\.krx/.test(x.url || ""));
      const hs = arr(v.holders);
      const holders = hs.length ? `<ul class="holders">${hs.map((h) => `<li><span>${holderLine(h)}</span><small>${[h.as_of ? d(h.as_of) : "", KO(h, "kind") === "미확인" ? trE("지분율 미확인") : h.kind, h.note].filter(Boolean).map(esc).join(", ")}</small></li>`).join("")}</ul>${v.holders_unknown_top ? `<p class="mut" style="font-size:13.5px;margin-top:6px">최대주주 미확인. 막대의 빈 부분은 미확인 지분</p>` : ""}` : `<span class="mut">공시 없음</span>`;
      let term = "";
      if (v.expires) {
        const st = v.renewed || v.first_registered, a = Date.parse(st), b = Date.parse(v.expires), p = Math.max(0, Math.min(1, (Date.parse(TODAY) - a) / (b - a))) * 100;
        term = `<div class="cf-term"><div class="cf-bar" style="--p:${p.toFixed(1)}%"><i></i></div><div class="cf-ax"><span>${d(st)} ${v.renewed ? "갱신" : "최초 수리"}</span><em style="left:${p.toFixed(1)}%">오늘</em><span>${d(v.expires)} 만료</span></div></div>`;
      } else if (pend) {
        term = `<div class="cf-term"><div class="cf-bar p"></div><div class="cf-ax"><span>${d(v.first_registered)} 최초 수리</span><span>${d(v.original_term_end)} 만료, 갱신 심사 중</span></div></div>`;
      }
      detail = `${head(pick, vaspOp(v), `${esc(trE(VCAT[v.category] || ""))}${v.formerly ? `, ${esc(v.formerly)}` : ""}`)}
        ${strip([["라이선스", esc(LIC_CARD[v.licence] || (lic && lic.name) || "가상자산사업자 신고")], ["상태", pend ? "갱신 심사 중" : "신고 유효", pend ? "w" : ""], ["유효기간", v.expires ? `${d(v.expires)}까지` : pend ? "심사 결과 대기" : ""], ["원화 실명계좌", v.bank ? esc(v.bank) : "없음", v.bank ? "" : "n"]])}
        ${term}
        <dl>
          ${row("신고 업무", esc(arr(v.activities).join(", ")))}
          ${row("최초 수리", d(v.first_registered))}
          ${row("최근 갱신", d(v.renewed))}
          ${row("실명계좌 계약", v.bank_contract ? T(v, "bank_contract") : "")}
          ${row("운영 상태", v.ops_status ? T(v, "ops_status") : "")}
          ${row("감독 조치", v.actions ? T(v, "actions") : "")}
          <dt>주요 주주</dt><dd>${holders}${v.holders_note ? `<p class="mut" style="font-size:13.5px;margin-top:6px">${T(v, "holders_note")}</p>` : ""}</dd>
          ${row("투자자(지분율 미공개)", v.investors ? T(v, "investors") : "")}
          ${row("제휴 금융사", v.partners ? T(v, "partners") : "")}
          ${row("예정된 변화", v.upcoming ? T(v, "upcoming") : "")}
          ${row("그 밖", v.memo ? T(v, "memo") : "")}
          ${co ? `<dt>기업 프로필</dt><dd><a class="link" href="#companies/${esc(co.id)}">기업 프로필 바로 가기 →</a></dd>` : ""}
          ${fiu || dart ? `<dt>출처</dt><dd>${[fiu ? `<a class="link" href="${esc(fiu.url)}" target="_blank" rel="noopener">FIU 신고 현황 ↗</a>` : "", dart ? `<a class="link" href="${esc(dart.url)}" target="_blank" rel="noopener">주주 공시 ↗</a>` : ""].filter(Boolean).join(" ")}</dd>` : ""}
        </dl>`;
    } else if (pick && pick.k === "g") {
      const x = pick.exp;
      detail = `${head(pick, x.operator && opName(x.operator) !== x.name ? opName(x.operator) : "", `${esc(LIC_CARD[x.licence] || "")}`)}
        ${strip([["상태", "유효기간 만료", "n"], ["최초 수리", d(x.first_registered)], ["만료", x.date_note ? esc(x.date_note) : d(x.date)]])}
        <p class="cf-note">3년 유효기간 만료 뒤 갱신하지 않음</p>`;
    } else if (pick && pick.k === "p") {
      const x = pick.pre;
      detail = `${head(pick, "", "장외거래중개업 인가")}
        ${strip([["상태", "예비인가"], ["예비인가일", d(x.date)], ["본인가", "심사 중(보도)", "n"]])}`;
    }
    if (!$("#licHits", el)) el.innerHTML = `<div class="cf"><div class="cf-side"><label class="lf-search"><svg viewBox="0 0 16 16" width="18" height="18" aria-hidden="true"><circle cx="7" cy="7" r="5" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M11 11l3.5 3.5" stroke="currentColor" stroke-width="1.5"/></svg><input id="licSearch" placeholder="회사나 운영사 이름" aria-label="회사 찾기" value="${esc(licState.q)}" autocomplete="off"></label><div class="cf-list" id="licHits"></div></div><div class="cf-detail co-detail" id="licDetail"></div></div>`;
    $("#licHits", el).innerHTML = list;
    $("#licDetail", el).innerHTML = q && !shown.length ? "" : detail;
    const on = $("#licHits [aria-pressed=true]", el); if (on && !q) { const L = $("#licHits", el), r = on.getBoundingClientRect(), R = L.getBoundingClientRect(); if (r.top < R.top || r.bottom > R.bottom) L.scrollTop += r.top - R.top - 60; }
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
      ${r.cancelled ? `<rect x="${x(k) - bw / 2}" y="${y(0)}" width="${bw}" height="${y(-r.cancelled) - y(0)}" rx="3" fill="var(--cancel)"><title>${r.year} 만료 ${r.cancelled}</title></rect>` : ""}
      <text x="${x(k)}" y="${H - 12}" text-anchor="middle">${r.year}${r.partial ? "*" : ""}</text>`).join("");
    const line = rows.map((r, k) => `${k ? "L" : "M"}${x(k)},${y(r.holders)}`).join(" ");
    const lastK = rows.length - 1;
    const names = { exchange: "거래소 신고", custody_wallet: "수탁, 지갑 신고" };
    el.innerHTML = `
      
      <div class="lh-pick" id="trendTabs">${["exchange", "custody_wallet"].filter((k) => arr((VA.trend || {})[k]).length).map((k) => `<button data-tl="${k}" class="${trendState.lic === k ? "is-active" : ""}">${names[k] || k}</button>`).join("")}</div>
      <dl class="lh-stats">
        <div><dt><i class="lh-key lh-key-line"></i>현재 사업자 수</dt><dd>${last.holders}</dd></div>
        <div><dt><i class="lh-key lh-key-new"></i>${last.year}년 신규 수리</dt><dd>+${last.new || 0}</dd></div>
        <div><dt><i class="lh-key lh-key-gone"></i>${last.year}년 유효기간 만료</dt><dd>−${last.cancelled || 0}</dd></div>
      </dl>
      <div class="lh-plot"><svg viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="연도별 신규, 만료, 사업자 수 추이">${grid.replace(/stroke="var\(--rule\)"/g, 'class="lh-grid"').replace(/<text /g, '<text class="lh-tick" ')}<path class="lh-area" d="${line} L${x(rows.length - 1)},${y(0)} L${x(0)},${y(0)} Z"/><line class="lh-base" x1="${L}" x2="${W - R}" y1="${y(0)}" y2="${y(0)}"/>${bars.replace(/fill="var\(--new\)"/g, 'class="lh-new"').replace(/fill="var\(--cancel\)"/g, 'class="lh-gone"').replace(/<text /g, '<text class="lh-tick" ')}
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
  const newsHash = () => { const a = [newsState.topic && "topic:" + newsState.topic, newsState.kind !== "all" && "kind:" + newsState.kind, newsState.co && "co:" + encodeURIComponent(newsState.co)].filter(Boolean).join("&"); return "#news" + (a ? "/" + a : ""); };
  function viewNews(arg) {
    const kv = argMap(arg);
    const topic = kv.topic || null, kind = kv.kind || "all";
    if (topic !== newsState.topic || kind !== newsState.kind) newsState.limit = 20;
    newsState.topic = topic; newsState.kind = kind; newsState.co = kv.co ? decodeURIComponent(kv.co) : null;
    const asa = arr(NW.asa);
    const asaBlock = asa.length ? `<div class="asa"><h3><img class="on-light" src="assets/brand/logo-wordmark-color.svg" alt="Asia Stablecoin Alliance" height="28"><img class="on-dark" src="assets/brand/asa-wordmark-white.svg" alt="Asia Stablecoin Alliance" height="28"><span class="asa-tag">파트너</span></h3>
      <div class="items">${asa.slice(0, 3).map((a) => `<a href="${esc(a.url)}" target="_blank" rel="noopener"><time>${d(a.date)}</time> ${B(a)}<b>${T(a, "title")}</b><p>${T(a, "summary")}</p></a>`).join("")}</div></div>` : `<div class="asa"><h3>ASIA STABLECOIN ALLIANCE</h3><p class="sub" style="margin-top:8px;font-size:14.5px">한국 관련 ASA 소식이 여기에 표시된다.</p></div>`;
    const feed = `
      <div class="news-panel"><div class="nb" id="newsKind"><div class="nb-tabs" id="newsTopics"></div>
        <div class="nb-seg">${[["all", "전체"], ["regulation", "규제"], ["company", "산업"]].map(([k, l]) => `<button data-kind="${k}" class="${newsState.kind === k ? "is-active" : ""}">${l}</button>`).join("")}</div>
      </div>
      <div id="newsCo"></div>
      <div id="newsList" class="news-list"></div></div>`;
    return `
      <div class="page-h"><h2>뉴스</h2></div>
      ${sec("n-asa", "ASA 뉴스", "", asaBlock)}
      ${sec("n-feed", "최근 뉴스", `<span class="mut" style="font-size:13px">${d(NW.as_of)} 기준</span>`, feed)}
    `;
  }
  // 매체 아이콘: 금융위 계열은 정부 로고를 쓰고, 아이콘이 없는 국회 사이트는 이름만 적는다
  const newsFav = (h) => (!h || /assembly\.go\.kr$/.test(h) ? "" : /fsc\.go\.kr$/.test(h) ? LOGO_URI[REG_LOGO.FSC] || `assets/logos/${REG_LOGO.FSC}` : favUrl(h, 32));
  function newsItem(n) {
    const h = hostOf(n.url);
    const tags = [KIND[n.kind]].concat(arr(n.topics).map((t) => NEWS_TOPIC[t] || t)).filter(Boolean);
    return `<details class="news-item"><summary><time>${d(n.date)}</time><span class="news-k">${EN ? { regulation: "Policy", company: "Industry" }[n.kind] || "" : KIND[n.kind] || ""}</span><span class="news-title">${T(n, "title")}</span><span class="news-src">${newsFav(h) ? `<img class="fav-s" src="${esc(newsFav(h))}" alt="" loading="lazy">` : ""}${esc(n.outlet || "")}${n.source_kind === "secondary" ? ` <em class="sec-tag">보도</em>` : ""}</span></summary>
      <div class="news-body">${n.summary != null ? `<p>${T(n, "summary")}</p>` : ""}
        <div class="news-tags">${tags.map((x) => `<span>${esc(x)}</span>`).join("")}${arr(n.companies).map((c) => `<a href="#news/co:${encodeURIComponent(c)}">${esc(c)}</a>`).join("")}${B(n)}</div>
        <a class="more" href="${esc(n.url || "")}" target="_blank" rel="noopener">${n.source_kind === "secondary" ? "기사 보기" : "원문 보기"} ↗</a></div></details>`;
  }
  function renderNews() {
    const el = $("#newsList");
    if (!el) return;
    // 구분과 기업 조건을 먼저 걸고, 주제 탭의 건수는 그 결과로 센다
    let base = arr(NW.news).slice().sort(byDateDesc);
    if (newsState.kind !== "all") base = base.filter((n) => n.kind === newsState.kind);
    if (newsState.co) base = base.filter((n) => arr(n.companies).includes(newsState.co));
    const tps = Object.entries(NEWS_TOPIC).filter(([k]) => arr(NW.news).some((n) => arr(n.topics).includes(k)));
    $("#newsTopics").innerHTML = [["", "전체"]].concat(tps).map(([k, l]) => { const c = base.filter((n) => !k || arr(n.topics).includes(k)).length; return `<button data-ntopic="${k}" class="${(newsState.topic || "") === k ? "is-active" : c ? "" : "is-empty"}">${l}<small>${c}</small></button>`; }).join("");
    const list = newsState.topic ? base.filter((n) => arr(n.topics).includes(newsState.topic)) : base;
    $("#newsCo").innerHTML = newsState.co ? `<p class="nw-count">${esc(newsState.co)} 관련 소식만 보는 중, <button class="link" data-act="clearnco">전체 보기</button></p>` : "";
    let m = "";
    const shown = list.slice(0, newsState.limit);
    el.innerHTML = list.length ? uniq(shown.map((n) => ym(n.date))).map((m) => `<h4 class="nw-month">${EN ? `${MON[+m.slice(5, 7) - 1]} ${m.slice(0, 4)}` : `${m.slice(0, 4)}년 ${+m.slice(5, 7)}월`}<span>${list.filter((n) => ym(n.date) === m).length}건</span></h4>` + shown.filter((n) => ym(n.date) === m).map(newsItem).join("")).join("") + (list.length > newsState.limit ? `<div class="news-more"><button class="rmx-more" data-act="newsmore">${list.length - newsState.limit}건 더 보기</button></div>` : "") : `<div class="empty">조건에 맞는 소식이 없다.</div>`;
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
          <li><b>상태 라벨이 먼저, 설명은 펼쳐서.</b> 시행 중, 시행 예정, 입법 중, 당국 가이드라인, 가능, 조건부, 추진 중, 불가를 먼저 보여 주고 근거는 한 번 더 눌러 본다.</li>
          <li><b>모든 숫자와 사실에 1차 출처.</b> 등급, 관계, 라이선스, 문서마다 출처 링크가 붙는다.</li>
        </ul>
      </section>
      <section class="sec"><div class="sec-h"><h2>현재 사이트 대비 바뀐 점</h2></div>
        <table class="plan-table"><thead><tr><th>영역</th><th>현재 policy.4pillars.io</th><th>시안</th></tr></thead><tbody>
          <tr><td>탭</td><td>Overview, Regulatory progress, Licences, News, Companies</td><td>개요, 기업, 규제, 라이선스, 뉴스. 탭 안 블록은 원본 구조에 노션 확정안을 더함</td></tr>
          <tr><td>등급</td><td>5항목, Comprehensive/Developing</td><td>7항목, Established/Developing/Limited/Absent/Prohibited + 보조 지표 3개 + 기준 공개</td></tr>
          <tr><td>규제 진척</td><td>날짜, 제목 목록</td><td>상태, 주제 라벨 + 법안 진척도 막대 + 포필러스 리서치</td></tr>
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
  // 뒤로가기 원칙: 탭, 카테고리, 라이선스 카드, 찾기 방식, 고른 기업, 뉴스 주제, 관계도 창은 기록을 남김.
  // 검색어, 세부 필터, 펼치기는 주소만 바꾸고 기록은 남기지 않음. 돌아오면 스크롤 위치까지 되살림
  try { history.scrollRestoration = "manual"; } catch (e) {}
  const isOverlay = (h) => /^#companies\/rm:/.test(h || "");
  let rmUnder = null, lastHash = null, lastTab = null, yT = null;
  const saveY = () => { try { history.replaceState(Object.assign({}, history.state, { y: window.scrollY }), ""); } catch (e) {} };
  function setHash(h, push, extra) {
    curHash = h;
    try {
      if (location.hash === h) return;
      if (push) { clearTimeout(yT); saveY(); history.pushState(Object.assign({ y: window.scrollY }, extra), "", h); }
      else history.replaceState(Object.assign({}, history.state, extra), "", h);
    } catch (e) { /* 미리보기 창 등 주소를 못 바꾸는 환경 */ }
    if (!isOverlay(h)) lastHash = h;
  }
  // 다른 탭으로 갈 때는 화면을 잠깐 흐리게 한 뒤 맨 위에서 새 탭을 보여줌
  let goT = null;
  function go(h) {
    const tabOf = (x) => (x || "#overview").slice(1).split("/")[0];
    const switching = tabOf(h) !== tabOf(curHash) && !isOverlay(h);
    setHash(h, true);
    if (!switching) { route(); return; }
    const m = $("#main"); m.classList.add("is-leaving"); clearTimeout(goT);
    goT = setTimeout(() => { route(); m.classList.remove("is-leaving"); }, 100);
  }
  // y 가 있으면 뒤로가기, 앞으로가기로 온 것: 그 자리로 스크롤을 되돌림
  function route(y) {
    const full = curHash || "#overview";
    if (isOverlay(full)) {
      const path = full.slice("#companies/rm:".length).split("+").map(decodeURIComponent).filter(Boolean);
      if (!$("#cm")) { renderView(rmUnder && !isOverlay(rmUnder) ? rmUnder : "#companies", y); }
      else if (y != null) window.scrollTo({ top: y, behavior: "smooth" });
      showRelMap(path);
      return;
    }
    const same = $("#relm") && full === rmUnder && $("#cm");
    closeRelMap();
    lastHash = full;
    if (same) { if (y != null) window.scrollTo({ top: y, behavior: "smooth" }); return; }
    renderView(full, y);
  }
  function renderView(full, y) {
    const back = y != null;
    const h = full.slice(1);
    const [tab, ...rest] = h.split("/");
    const arg = rest.join("/");
    const cur = ["overview", "companies", "regulation", "licences", "news", "plan"].includes(tab) ? tab : "overview";
    renderTabs(cur);
    $("#hero").classList.toggle("is-sub", cur !== "overview");
    document.body.classList.toggle("sub-tab", cur !== "overview");
    const v = $("#view");
    const newTab = cur !== lastTab;
    if (newTab) { v.classList.remove("view"); void v.offsetWidth; v.classList.add("view"); }
    lastTab = cur;
    const decHere = arr(DEC.items).filter((x) => x.tab === cur && x.status !== "decided");
    v.innerHTML = (decHere.length ? `<aside class="dec-pin"><b>이 탭에서 결정이 필요한 것 ${decHere.length}개</b><ul>${decHere.map((x) => `<li><span class="dec-block">${esc(x.block || "")}</span> ${esc(x.question)}</li>`).join("")}</ul><a class="more" href="#plan">구성안에서 자세히 →</a></aside>` : "") + { overview: viewOverview, companies: viewCompanies, regulation: viewRegulation, licences: viewLicences, news: viewNews, plan: viewPlan }[cur](arg);
    closeDrawerSilently();
    if (cur === "companies") {
      renderCm(); applyRelHighlight();
      if (arg === "rel" && !back) setTimeout(() => $("#relSec") && $("#relSec").scrollIntoView({ behavior: "smooth", block: "start" }), 60);
      if (coState.open) setTimeout(() => { const b = $(`.cm-co[data-co="${CSS.escape(coState.open)}"]`); if (b) b.scrollIntoView({ block: "center", behavior: "instant" }); openCompany(coState.open); }, 60);
    }
    if (cur === "regulation") renderDocs();
    if (cur === "licences") { if (!arg) setHash(licHash(), false); renderFinder(); renderTrend(); }
    if (cur === "news") renderNews();
    const target = back ? null : arg === "qa" ? $("#qa") : cur === "licences" && (arg.startsWith("lic:") || arg.startsWith("co:")) ? $("#licFinder") : null;
    if (back) { window.scrollTo({ top: y, behavior: "smooth" }); setTimeout(() => window.scrollTo({ top: y, behavior: "smooth" }), 80); }
    else if (target) setTimeout(() => target.scrollIntoView({ behavior: "smooth", block: "start" }), 60);
    // 다른 탭으로 옮기면 항상 맨 위에서 시작. 같은 탭 안의 이동은 자리를 지킴
    else if (newTab) window.scrollTo({ top: 0, behavior: "instant" });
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
    const t = e.target.closest("button, [data-act], [data-jump], tr[data-act]");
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
    if (act === "trendtable") { trendState.table = !trendState.table; renderTrend(); return; }
    if (act === "clearnco") { newsState.co = null; setHash(newsHash(), true); renderNews(); return; }
    // 기업
    if (act === "cmclose") { closeCompany(); return; }
    if (t.dataset.cat && t.closest("#cm")) { coState.cat = t.dataset.cat; coState.q = ""; coState.open = null; setHash(coState.cat === "all" ? "#companies" : "#companies/cat:" + coState.cat, true); renderCm(); if (!t.closest("#coCats")) $("#cm").scrollIntoView({ behavior: "smooth", block: "start" }); return; }
    if (t.dataset.costep) { setHash("#companies/" + t.dataset.costep); openCompany(t.dataset.costep); return; }
    if (t.dataset.co) {
      const c = companyById(t.dataset.co);
      if (!c) return;
      if (!t.closest("#cm")) { go("#companies/" + c.id); return; }
      if (coState.open === c.id) return;
      setHash("#companies/" + c.id); openCompany(c.id); return;
    }
    if (t.dataset.relfocus) { openRelMap(t.dataset.relfocus); return; }
    if (t.dataset.jump) { const el = document.getElementById(t.dataset.jump); if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 120, behavior: "smooth" }); return; }
    if (t.dataset.relrow) { openRelMap(t.dataset.relrow); return; }
    if (t.dataset.relto) { const r = arr(CO.relationships).find((x) => x.to === t.dataset.relto); openRelMap(r ? relKey(r, "to") : t.dataset.relto); return; }
    if (t.dataset.rmgo) { openRelMap(t.dataset.rmgo, true); return; }
    if (act === "rmclose") { leaveRelMap(); return; }
    if (act === "rmback") { relMapBack(); return; }
    // 규제
    if (t.dataset.status) { regState.status = regState.status === t.dataset.status ? null : t.dataset.status; $$("#board button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.status === regState.status)); renderDocs(); $("#docs").scrollIntoView({ behavior: "smooth", block: "start" }); return; }
    if (t.dataset.topic !== undefined && t.closest("#docTopics")) { regState.topic = t.dataset.topic || null; $$("#docTopics .fbtn").forEach((b) => b.setAttribute("aria-pressed", b === t)); renderDocs(); return; }
    if (t.dataset.view) { regState.view = t.dataset.view; $$("#docView button").forEach((b) => b.classList.toggle("is-on", b === t)); renderDocs(); return; }
    if (act === "rmxmore") { $$("li[hidden]", t.parentNode).forEach((li) => { li.hidden = false; }); t.remove(); return; }
    // 라이선스
    if (t.dataset.mode) { if (licState.mode === t.dataset.mode) return; licState.mode = t.dataset.mode; $$("#licMode button").forEach((b) => b.setAttribute("aria-pressed", b === t)); setHash(licHash(), true); renderFinder(); return; }
    if (t.dataset.sub && t.closest("#licSubs")) { licState.sub = t.dataset.sub; licState.more = false; setHash(licHash(), false); renderFinder(); return; }
    if (t.dataset.lic && t.closest("#licCards")) { if (licState.lic === t.dataset.lic) return; licState.lic = t.dataset.lic; licState.sub = "all"; licState.more = false; setHash(licHash(), true); renderFinder(); return; }
    if (t.dataset.coid) { if (licState.co === t.dataset.coid) return; licState.co = t.dataset.coid; setHash(licHash(), true); renderFinder(); return; }
    if (t.dataset.tl) { trendState.lic = t.dataset.tl; trendState.table = !!($("#trend details") && $("#trend details").open); renderTrend(); return; }
    // 뉴스
    if (act === "newsmore") { newsState.limit += 20; renderNews(); return; }
    if (t.dataset.kind) { newsState.limit = 20; newsState.kind = t.dataset.kind; $$("#newsKind [data-kind]").forEach((b) => b.classList.toggle("is-active", b === t)); setHash(newsHash(), false); renderNews(); return; }
    if (t.dataset.ntopic !== undefined && t.closest("#newsKind")) { const nt = t.dataset.ntopic || null; if (nt === newsState.topic) return; newsState.limit = 20; newsState.topic = nt; setHash(newsHash(), true); renderNews(); return; }
  });
  document.addEventListener("input", (e) => {
    if (e.target.id === "coSearch") { coState.q = e.target.value; coState.open = null; renderCm(true); }
    if (e.target.id === "licSearch") { licState.q = e.target.value; renderFinder(); }
  });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") { closeDrawer(); closeCompany(); leaveRelMap(); } });
  document.addEventListener("click", (e) => { const card = $("#cmCard"); if (card && !card.contains(e.target) && !e.target.closest('[data-co], [data-costep], a[href^="#companies/"], .rq-bar, .rq-pop, .rq-list')) closeCompany(); });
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
  $$(".lang-sw button").forEach((b) => {
    b.setAttribute("aria-pressed", b.dataset.lang === (window.APC_LANG || "ko"));
    b.addEventListener("click", () => {
      if (b.dataset.lang === (window.APC_LANG || "ko")) return;
      try { localStorage.setItem("apc-lang", b.dataset.lang); } catch (e) {}
      const u = new URL(location.href); u.searchParams.set("lang", b.dataset.lang); location.href = u.toString();
    });
  });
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
  $("#cite").innerHTML = `<strong>이 페이지 인용하기</strong>: 포필러스 Asia Digital Asset Policy Center, "대한민국 디지털자산 규제", 원문 대조 ${d(KR.meta && KR.meta.reviewed || TODAY)}, https://policy.4pillars.io/south-korea. 출처를 밝히면 자유롭게 인용할 수 있다. 이 화면은 내부 공유용 시안이다.`;

  { const n = arr(DEC.items).filter((x) => x.status !== "decided").length; const l = $("#decLink"); if (l && n) { l.hidden = false; $("#decN").textContent = n; } }
  window.APC = {
    KR, route, go, reindex, pathOf, closeDrawer,
    ENUMS: { STATUS, TOPIC, LVL, IND, NEWS_TOPIC, KIND, VCAT, LIC_SHORT, CO_LIC, REL_TYPE, REL_COLS: Object.fromEntries(REL_COLS_ALL), FT: { financial_group: "금융그룹", bank: "은행", platform: "플랫폼", telco: "통신사", securities: "증권" } },
    rerenderHeader() { $("#lede").innerHTML = KR.meta ? T(KR.meta, "headline") : ""; },
  };
  window.addEventListener("popstate", (e) => {
    clearTimeout(yT);
    try { curHash = location.hash || "#overview"; } catch (err) {}
    const y = e.state && typeof e.state.y === "number" ? e.state.y : 0;
    route(y);
  });
  // 주소창에서 직접 바꾼 경우만. 뒤로가기는 popstate 가 이미 처리함
  window.addEventListener("hashchange", () => { const h = location.hash || "#overview"; if (h !== curHash) { curHash = h; route(); } });
  window.addEventListener("scroll", () => { clearTimeout(yT); yT = setTimeout(saveY, 150); }, { passive: true });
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
