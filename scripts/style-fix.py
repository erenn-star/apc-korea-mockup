#!/usr/bin/env python3
"""화면 글 문체 규칙 적용: 중간점(·) 없애기, 대시 없애기, ~습니다체 바꾸기.
data/*.json 의 화면 글(notes·출처 제목 제외)을 고친다. 사용: python3 scripts/style-fix.py [--check]"""
import json, pathlib, re, sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
VIS = {"title", "summary", "one_liner", "fact", "reg_note", "detail", "text", "reason", "role", "on_crypto",
       "shareholders", "major_shareholder", "covers", "one_line", "headline", "q", "desc", "status_label",
       "name", "label", "law", "law_short", "regulator", "issuer", "outlet", "question", "why", "current", "decision", "block"}
LISTS = {"bullets", "story", "requirements", "inclusion_criteria", "options"}

# 쉼표로 바꾸면 어색한 짝은 먼저 통째로 바꾼다
SPECIAL = [
    ("송·수신인", "송신인과 수신인"), ("민·관", "민관"), ("개인·법인용", "개인용과 법인용"),
    ("검사·감독한다", "검사하고 감독한다"), ("부과·징수하고", "부과하고 징수하며"),
    ("보관·관리하거나", "보관하고 관리하거나"), ("결제·송금하는", "결제하고 송금하는"),
    ("예치·신탁한다", "예치하거나 신탁한다"), ("개설·관리할", "개설하고 관리할"),
    ("수탁·지갑업도", "수탁업과 지갑업도"), ("지갑·보관업자", "지갑업자와 보관업자"),
    ("인가·등록·신고제", "인가제, 등록제, 신고제"), ("인가·등록제로", "인가제와 등록제로"),
    ("인가·등록제와", "인가제, 등록제와"), ("매매·중개·보관업은", "매매업, 중개업, 보관업은"),
    ("상정·소위 회부", "상정과 소위 회부"), ("보관·관리·이전", "보관, 관리, 이전"),
    ("발행·유통을", "발행과 유통을"), ("결제·송금을", "결제와 송금을"), ("발행·상환을", "발행과 상환을"),
    ("대표·임원에서", "대표와 임원에서"), ("매도·매수", "매도와 매수"), ("매수자·매도자", "매수자와 매도자"),
    ("본인·특수관계인과", "본인과 특수관계인"), ("고유·이용자 자산", "고유 자산과 이용자 자산"),
]


def fix(s):
    if not isinstance(s, str):
        return s
    for a, b in SPECIAL:
        s = s.replace(a, b)
    s = re.sub(r"\s*·\s*", ", ", s)            # 남은 중간점은 쉼표로
    s = re.sub(r"\s*[—–]\s*", ", ", s)          # 대시도 쉼표로
    s = s.replace("습니다.", "다.").replace("합니다.", "한다.")
    return s


def walk(v, key=None, in_src=False, changes=None):
    if isinstance(v, dict):
        for k, x in list(v.items()):
            if k == "notes":
                continue
            src = in_src or k in ("source", "sources", "fp")
            if isinstance(x, str) and not src and k in VIS:
                y = fix(x)
                if y != x:
                    changes.append((x, y)); v[k] = y
            elif isinstance(x, list) and not src and k in LISTS:
                for i, s in enumerate(x):
                    y = fix(s)
                    if y != s:
                        changes.append((s, y)); x[i] = y
            else:
                walk(x, k, src, changes)
    elif isinstance(v, list):
        for x in v:
            walk(x, key, in_src, changes)


check = "--check" in sys.argv
total = 0
for f in ("meta", "regulation", "vasps", "companies", "news", "decisions"):
    p = ROOT / "data" / f"{f}.json"
    d = json.loads(p.read_text())
    ch = []
    walk(d, changes=ch)
    total += len(ch)
    if ch and not check:
        p.write_text(json.dumps(d, ensure_ascii=False, indent=2) + "\n")
    print(f"data/{f}.json: {len(ch)}곳 {'(고칠 곳)' if check else '고침'}")
sys.exit(1 if check and total else 0)
