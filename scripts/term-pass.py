#!/usr/bin/env python3
"""화면에 나오는 우리 문장에서 '가상자산'을 '디지털자산'으로 통일한다.
법, 제도, 기관, 공식 문서 이름과 법률 용어(KEEP)는 그대로 둔다. 출처 제목과 주소, 내부 메모(notes)는 건드리지 않는다.
  python3 scripts/term-pass.py          # 고치기
  python3 scripts/term-pass.py --check  # 남은 곳만 보기
"""
import json, re, sys, pathlib
ROOT = pathlib.Path(__file__).resolve().parent.parent
# 이름과 법률 용어
KEEP = ["가상자산이용자보호법", "가상자산 이용자 보호 등에 관한", "가상자산사업자", "가상자산이전업", "가상자산위원회", "가상자산업감독규정", "가상자산기본법",
        "NFT의 가상자산 판단 가이드라인", "가상자산 대여 서비스 가이드라인", "가상자산 대여 가이드라인",
        "비영리법인과 거래소의 가상자산 매도 가이드라인", "가상자산 거래지원 모범사례",
        "NFT는 가상자산으로 보고", "기관향 디지털 자산 비즈니스의 기초"]  # 마지막은 법률상 '가상자산'에 해당하는지를 가르는 문장
# 출처로 단 보도자료와 기사의 원래 제목, 주소, 화면에 안 나오는 메모
SKIP = re.compile(r"(^|\.)(sources?|notes|url)(\.|$)")
PAT = re.compile("|".join(map(re.escape, sorted(KEEP, key=len, reverse=True))) + "|가상자산|디지털 자산(?=[을를은의에]?\\s)")

def fix(s):
    return PAT.sub(lambda m: m.group() if m.group() in KEEP else "디지털자산", s)

def walk(o, path, hits):
    if isinstance(o, dict):
        for k, v in o.items():
            p = f"{path}.{k}" if path else k
            if isinstance(v, str):
                if not SKIP.search(p) and fix(v) != v: hits.append((p, v, fix(v))); o[k] = fix(v)
            else: walk(v, p, hits)
    elif isinstance(o, list):
        for i, v in enumerate(o):
            p = f"{path}.{i}"
            if isinstance(v, str):
                if not SKIP.search(p) and fix(v) != v: hits.append((p, v, fix(v))); o[i] = fix(v)
            else: walk(v, p, hits)

check = "--check" in sys.argv; total = 0
for f in ("companies", "news", "regulation", "vasps", "meta", "decisions"):
    p = ROOT / "data" / f"{f}.json"; raw = p.read_text(); d = json.loads(raw); hits = []
    walk(d, "", hits); total += len(hits)
    for k, a, b in hits: print(f"{f}.{k}: {b}")
    if hits and not check: p.write_text(json.dumps(d, ensure_ascii=False, indent=2) + ("\n" if raw.endswith("\n") else ""))
print(f"{total}곳" + (" 남음" if check else " 고침"))
