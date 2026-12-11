#!/usr/bin/env python3
"""data/*.json 점검: 날짜 형식, 정해진 값(상태·주제 등), 빠진 출처, 중복 ID, 숫자 불일치를 찾는다.
사용: python3 scripts/check-data.py      (문제가 있어도 고치지는 않고 목록만 보여 준다)"""
import json
import pathlib
import re
import sys
from collections import Counter
from datetime import date

ROOT = pathlib.Path(__file__).resolve().parent.parent
DATA = ROOT / "data"
DATE = re.compile(r"^\d{4}(-\d{2}(-\d{2})?)?$")
DATE_KEYS = {"date", "effective", "first_registered", "renewed", "expires", "as_of", "today", "reviewed", "pct_as_of"}

problems = []


def warn(file, where, msg):
    problems.append((file, where, msg))


def load(name):
    p = DATA / f"{name}.json"
    try:
        return json.loads(p.read_text(encoding="utf-8"))
    except json.JSONDecodeError as e:
        print(f"[오류] {p.name}: JSON 형식이 깨졌어요 ({e.lineno}행 {e.colno}열). 화면이 비어 보일 수 있어요.")
        sys.exit(1)


def walk_dates(file, v, path=""):
    if isinstance(v, dict):
        for k, x in v.items():
            if k in DATE_KEYS and isinstance(x, str) and x and not DATE.match(x):
                warn(file, f"{path}.{k}".lstrip("."), f"날짜 형식이 YYYY-MM-DD가 아님: {x!r}")
            walk_dates(file, x, f"{path}.{k}")
    elif isinstance(v, list):
        for i, x in enumerate(v):
            walk_dates(file, x, f"{path}[{i}]")


def enum(file, where, val, allowed, label):
    if val is not None and val not in allowed:
        warn(file, where, f"{label} 값 {val!r}은(는) 정해진 값이 아님 (가능: {', '.join(allowed)})")


def dup_ids(file, items, where):
    for k, n in Counter(x.get("id") for x in items if isinstance(x, dict) and x.get("id")).items():
        if n > 1:
            warn(file, where, f"ID {k!r}가 {n}번 나옴")


reg, co, va, nw, meta, dec = (load(n) for n in ("regulation", "companies", "vasps", "news", "meta", "decisions"))
for name, d in (("regulation", reg), ("companies", co), ("vasps", va), ("news", nw), ("meta", meta), ("decisions", dec)):
    walk_dates(name, d)

# 규제
ST = ["in_force", "upcoming", "guidance", "bill", "repealed"]
TP = ["exchange_custody", "stablecoin", "sto_etf", "tax", "institutional"]
LV = ["established", "developing", "limited", "absent", "prohibited"]
ANS = ["가능", "조건부", "불가", "시행 예정", "입법 중"]
dup_ids("regulation", reg.get("items", []), "items")
for i, it in enumerate(reg.get("items", [])):
    w = f"items[{i}] {it.get('title', '')[:30]}"
    enum("regulation", w, it.get("status"), ST, "status")
    for t in it.get("topics") or []:
        enum("regulation", w, t, TP, "topics")
    if not (it.get("source") or {}).get("url"):
        warn("regulation", w, "1차 출처 링크(source.url)가 없음")
    st = it.get("stage")
    if st and not (0 <= int(st.get("current", 0)) < 5):  # 발의, 심사, 통과, 공포, 시행
        warn("regulation", w, "stage.current 는 0(발의)부터 4(시행)까지")
    if it.get("status") == "upcoming" and not it.get("effective"):
        warn("regulation", w, "시행 예정인데 시행일(effective)이 없음")
for r in (reg.get("progress") or {}).get("rows", []):
    for x in [r.get("item"), *r.get("items", [])]:
        if x not in {it.get("id") for it in reg.get("items", [])}:
            warn("regulation", f"progress {r.get('name')}", f"제도 문서(items)에 없는 id: {x}")
for t in reg.get("topics", []):
    enum("regulation", f"topics {t.get('name')}", t.get("status"), ST, "status")
for i, r in enumerate(reg.get("ratings", [])):
    enum("regulation", f"ratings[{i}] {r.get('name')}", r.get("level"), LV, "level")
INDS = {"entry": ["open", "moderate", "demanding", "closed"],
        "retail": ["friendly", "moderate", "restrictive", "prohibited"],
        "tax": ["none", "reasonable", "heavy", "punitive"]}
for t in reg.get("indicators", []):
    w = f"indicators {t.get('name_ko')}"
    scale = INDS.get(t.get("id"))
    if not scale:
        warn("regulation", w, f"화면에 없는 보조 지표 id: {t.get('id')}")
        continue
    enum("regulation", w, t.get("now"), scale, "now")
    if t.get("next"):
        enum("regulation", w, t.get("next"), scale, "next")
    if not t.get("sources"):
        warn("regulation", w, "1차 출처(sources)가 없음")
for grp, keys in (("qa_users", ("individual", "corporate")), ("qa_business", ("domestic", "foreign"))):
    for i, q in enumerate(reg.get(grp, [])):
        for k in keys:
            if q.get(k):
                enum("regulation", f"{grp}[{i}] {q.get('q', '')[:24]}", q[k].get("status"), ANS, f"{k}.status")

# 기업
cats = [c["id"] for c in co.get("categories", [])]
cids = {c["id"] for c in co.get("companies", [])}
dup_ids("companies", co.get("companies", []), "companies")
for i, c in enumerate(co.get("companies", [])):
    w = f"companies[{i}] {c.get('name')}"
    enum("companies", w, c.get("category"), cats, "category")
    if not c.get("one_liner"):
        warn("companies", w, "한 줄 소개가 비어 있음")
    if not c.get("news") and c.get("review") != "pending":
        warn("companies", w, "1차 자료 최근 소식이 없음 (회사 발표·공시가 나오면 추가)")
    dates = [n.get("date") or "" for n in c.get("news", [])]
    if dates != sorted(dates, reverse=True):
        warn("companies", w, "최근 소식이 날짜 내림차순이 아님")
    # 결제 기업의 전자금융업 칩은 회사 공시만으로 추정하지 않고
    # 금융위원회의 법인별 등록 공고가 있을 때만 표시한다.
    if c.get("category") == "stablecoin_payment" and "e_money_payment" in (c.get("licences") or []):
        source_urls = [s.get("url", "") for s in c.get("sources", [])]
        if not any("fsc.go.kr/po040200/" in u for u in source_urls):
            warn("companies", w, "전자금융업 칩이 있지만 금융위원회 등록 공고 출처가 없음")
        if any("등록 원문" in str(x) for x in (c.get("unverified") or [])):
            warn("companies", w, "금융위원회 등록 공고가 있는데도 등록 원문 미확인으로 표시됨")
pending = [c for c in co.get("companies", []) if c.get("review") == "pending"]
if pending:
    warn("companies", "review", f"1차 출처 확인 전인 기업 {len(pending)}곳 (확인하면 review 를 지움)")
for i, r in enumerate(co.get("relationships", [])):
    w = f"relationships[{i}] {r.get('from_name')} → {r.get('to_name')}"
    enum("companies", w, r.get("type"), ["equity", "required_contract", "mou"], "type")
    enum("companies", w, r.get("to_col"), ["exchange", "custody", "stablecoin_payment", "other"], "to_col")
    for k in ("from_company", "to_company"):
        if r.get(k) and r[k] not in cids:
            warn("companies", w, f"{k} {r[k]!r}에 해당하는 기업 카드가 없음")
    if not (r.get("source") or {}).get("url"):
        warn("companies", w, "출처 링크가 없음")
    if (r.get("source") or {}).get("kind") == "secondary" and not r.get("reported_only"):
        warn("companies", w, "언론 보도 출처인데 reported_only가 false임")
    if (r.get("source") or {}).get("kind") == "primary" and r.get("reported_only"):
        warn("companies", w, "1차 출처인데 reported_only가 true임")

# 라이선스
dup_ids("vasps", va.get("vasps", []), "vasps")
for i, v in enumerate(va.get("vasps", [])):
    w = f"vasps[{i}] {v.get('name')}"
    enum("vasps", w, v.get("category"), ["krw_exchange", "coin_exchange", "custody", "wallet", "other"], "category")
    enum("vasps", w, v.get("licence"), [l["id"] for l in va.get("licences", [])], "licence")
    enum("vasps", w, v.get("renewal_status"), ["renewed", "pending", "not_due"], "renewal_status")
    rs = v.get("renewal_status")
    if rs == "renewed" and not (v.get("renewed") and v.get("expires")):
        warn("vasps", w, "갱신 완료인데 renewed 또는 expires가 비어 있음")
    if rs == "pending" and (v.get("renewed") or v.get("expires")):
        warn("vasps", w, "갱신 심사 중인데 새 갱신일 또는 만료일이 들어 있음")
    if rs == "not_due" and not v.get("expires"):
        warn("vasps", w, "갱신 전인데 최초 만료일(expires)이 없음")
cnt = Counter(v.get("licence") for v in va.get("vasps", []))
for l in va.get("licences", []):
    if l.get("holders_count") and not l.get("holders_unlisted") and cnt.get(l["id"], 0) != l["holders_count"]:
        warn("vasps", f"licences {l['id']}", f"보유사 수 {l['holders_count']}와 명단 수 {cnt.get(l['id'], 0)}가 다름")

# 기업 카드와 VASP 등록부의 중복 사실
vasp_by_id = {v.get("id"): v for v in va.get("vasps", [])}
for c in co.get("companies", []):
    vid = c.get("vasp_id")
    if not vid:
        continue
    v = vasp_by_id.get(vid)
    w = f"companies {c.get('name')} ↔ vasps {vid}"
    if not v:
        warn("cross", w, "vasp_id에 해당하는 등록부 항목이 없음")
        continue
    detail = c.get("licence_detail") or {}
    for ck, vk, label in (("vasp_registered", "first_registered", "최초 수리일"),
                          ("vasp_renewed", "renewed", "갱신일"),
                          ("krw_bank", "bank", "실명계좌 은행")):
        if detail.get(ck) != v.get(vk):
            warn("cross", w, f"{label} 불일치: companies={detail.get(ck)!r}, vasps={v.get(vk)!r}")
    if c.get("shareholders") != v.get("major_shareholder"):
        warn("cross", w, "주요 주주 문자열이 companies와 vasps에서 다름")

# 연도별 추이 산술
for series in ("exchange", "custody_wallet"):
    prev = None
    for row in va.get("trend", {}).get(series, []):
        expected = (prev or 0) + int(row.get("new") or 0) - int(row.get("cancelled") or 0)
        if int(row.get("holders") or 0) != expected:
            warn("vasps", f"trend.{series}.{row.get('year')}", f"보유 수 산식 불일치: {prev or 0}+{row.get('new') or 0}-{row.get('cancelled') or 0}={expected}, 표시는 {row.get('holders')}")
        prev = int(row.get("holders") or 0)

# 뉴스
for i, n in enumerate(nw.get("news", [])):
    w = f"news[{i}] {n.get('title', '')[:30]}"
    enum("news", w, n.get("kind"), ["regulation", "company"], "kind")
    for t in n.get("topics") or []:
        enum("news", w, t, ["exchange", "stablecoin", "sto", "tax", "institutional"], "topics")
    if not n.get("url"):
        warn("news", w, "기사 링크가 없음")
news_dates = [n.get("date") or "" for n in nw.get("news", [])]
if news_dates != sorted(news_dates, reverse=True):
    warn("news", "news", "최근 뉴스가 날짜 내림차순이 아님")
urls = Counter(n.get("url") for n in nw.get("news", []) if n.get("url"))
for u, k in urls.items():
    if k > 1:
        warn("news", "news", f"같은 기사 링크가 {k}번 나옴: {u}")

# 결정 메모
dup_ids("decisions", dec.get("items", []), "items")
for i, x in enumerate(dec.get("items", [])):
    w = f"items[{i}] {x.get('id')}"
    enum("decisions", w, x.get("status"), ["open", "decided"], "status")
    enum("decisions", w, x.get("priority"), ["high", "medium", "low"], "priority")
    enum("decisions", w, x.get("tab"), ["overview", "companies", "regulation", "licences", "news"], "tab")
    if x.get("status") == "decided" and not x.get("decision"):
        warn("decisions", w, "결정함 상태인데 decision이 비어 있음")

# 기준일과 미래 수치
today = date.fromisoformat(meta["today"])
for name, d in (("regulation", reg), ("companies", co), ("vasps", va), ("news", nw), ("decisions", dec)):
    if d.get("as_of") and date.fromisoformat(d["as_of"]) > today:
        warn(name, "as_of", f"기준일 {d['as_of']}이 meta.today {meta['today']}보다 미래임")
for i, r in enumerate(co.get("relationships", [])):
    if r.get("pct_as_of") and date.fromisoformat(r["pct_as_of"]) > today:
        warn("companies", f"relationships[{i}] {r.get('from_name')} → {r.get('to_name')}", "현재 관계의 지분 기준일이 미래임")

# 출처 종류 집계: 1차 자료 비율
def count_kinds(v, acc):
    if isinstance(v, dict):
        if "url" in v and "title" in v and ("kind" in v or "source_kind" in v):
            acc[v.get("kind") or v.get("source_kind")] += 1
        if "source_kind" in v:
            acc[v["source_kind"]] += 1
        for x in v.values():
            count_kinds(x, acc)
    elif isinstance(v, list):
        for x in v:
            count_kinds(x, acc)
for name, d in (("regulation", reg), ("companies", co), ("vasps", va), ("news", nw)):
    acc = Counter()
    count_kinds(d, acc)
    if acc:
        print(f"출처 종류 data/{name}.json: 1차 {acc.get('primary', 0)} · 언론 보도 {acc.get('secondary', 0)}")
print()

# 결과
if not problems:
    print("문제 없음. data/*.json 이 모두 형식에 맞아요.")
    sys.exit(0)
by = Counter(p[0] for p in problems)
print(f"확인할 것 {len(problems)}건 ({', '.join(f'{k} {v}' for k, v in by.items())})\n")
cur = None
for f, where, msg in problems:
    if f != cur:
        print(f"── data/{f}.json")
        cur = f
    print(f"  · {where}: {msg}")
