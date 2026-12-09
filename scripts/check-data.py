#!/usr/bin/env python3
"""data/*.json 점검: 날짜 형식, 정해진 값(상태·주제 등), 빠진 출처, 중복 ID, 숫자 불일치를 찾는다.
사용: python3 scripts/check-data.py      (문제가 있어도 고치지는 않고 목록만 보여 준다)"""
import json
import pathlib
import re
import sys
from collections import Counter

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


reg, co, va, nw, meta = (load(n) for n in ("regulation", "companies", "vasps", "news", "meta"))
for name, d in (("regulation", reg), ("companies", co), ("vasps", va), ("news", nw), ("meta", meta)):
    walk_dates(name, d)

# 규제
ST = ["in_force", "upcoming", "guidance", "bill", "repealed"]
TP = ["exchange_custody", "stablecoin", "sto_etf", "tax", "institutional"]
LV = ["established", "developing", "limited", "absent", "prohibited"]
ANS = ["가능", "조건부", "불가", "예정", "법안 계류"]
dup_ids("regulation", reg.get("items", []), "items")
for i, it in enumerate(reg.get("items", [])):
    w = f"items[{i}] {it.get('title', '')[:30]}"
    enum("regulation", w, it.get("status"), ST, "status")
    for t in it.get("topics") or []:
        enum("regulation", w, t, TP, "topics")
    if not (it.get("source") or {}).get("url"):
        warn("regulation", w, "1차 출처 링크(source.url)가 없음")
    st = it.get("stage")
    if st and not (0 <= int(st.get("current", 0)) < len(st.get("steps", []))):
        warn("regulation", w, "stage.current 가 단계 수를 벗어남")
    if it.get("status") == "upcoming" and not it.get("effective"):
        warn("regulation", w, "시행 예정인데 시행일(effective)이 없음")
for i, r in enumerate(reg.get("ratings", [])):
    enum("regulation", f"ratings[{i}] {r.get('name')}", r.get("level"), LV, "level")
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
    if not c.get("news"):
        warn("companies", w, "1차 자료 최근 소식이 없음 (회사 발표·공시가 나오면 추가)")
for i, r in enumerate(co.get("relationships", [])):
    w = f"relationships[{i}] {r.get('from_name')} → {r.get('to_name')}"
    enum("companies", w, r.get("type"), ["equity", "required_contract", "mou"], "type")
    enum("companies", w, r.get("to_col"), ["exchange", "custody", "stablecoin_payment"], "to_col")
    for k in ("from_company", "to_company"):
        if r.get(k) and r[k] not in cids:
            warn("companies", w, f"{k} {r[k]!r}에 해당하는 기업 카드가 없음")
    if not (r.get("source") or {}).get("url"):
        warn("companies", w, "출처 링크가 없음")

# 라이선스
dup_ids("vasps", va.get("vasps", []), "vasps")
for i, v in enumerate(va.get("vasps", [])):
    w = f"vasps[{i}] {v.get('name')}"
    enum("vasps", w, v.get("category"), ["krw_exchange", "coin_exchange", "custody", "wallet", "other"], "category")
    enum("vasps", w, v.get("licence"), [l["id"] for l in va.get("licences", [])], "licence")
cnt = Counter(v.get("licence") for v in va.get("vasps", []))
for l in va.get("licences", []):
    if l.get("holders_count") and cnt.get(l["id"], 0) != l["holders_count"]:
        warn("vasps", f"licences {l['id']}", f"보유사 수 {l['holders_count']}와 명단 수 {cnt.get(l['id'], 0)}가 다름")

# 뉴스
for i, n in enumerate(nw.get("news", [])):
    w = f"news[{i}] {n.get('title', '')[:30]}"
    enum("news", w, n.get("kind"), ["regulation", "company"], "kind")
    for t in n.get("topics") or []:
        enum("news", w, t, ["exchange", "stablecoin", "sto", "etf", "tax"], "topics")
    if not n.get("url"):
        warn("news", w, "기사 링크가 없음")
urls = Counter(n.get("url") for n in nw.get("news", []) if n.get("url"))
for u, k in urls.items():
    if k > 1:
        warn("news", "news", f"같은 기사 링크가 {k}번 나옴: {u}")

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
