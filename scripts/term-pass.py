#!/usr/bin/env python3
"""화면에 나오는 우리 문장에서 '가상자산'을 '디지털자산'으로 통일한다.
법, 법안, 제도, 기관, 문서 이름과 법률 용어는 그대로 둔다. 출처 제목과 주소, 원문 인용, 내부 메모(notes)는 건드리지 않는다.
  python3 scripts/term-pass.py          # 고치기
  python3 scripts/term-pass.py --check  # 남은 곳만 보기
"""
import json, re, sys, pathlib
ROOT = pathlib.Path(__file__).resolve().parent.parent
# 이름과 법률 용어
KEEP = ["가상자산이용자보호법", "가상자산사업자", "가상자산이전업", "가상자산위원회", "가상자산업감독규정", "가상자산기본법",
        "가상자산 이전 업무", "가상자산 이전 사업자",
        "NFT의 가상자산 판단 가이드라인", "가상자산 대여 서비스 가이드라인", "가상자산 대여 가이드라인",
        "법인 가상자산 거래 단계적 허용 로드맵", "법인 가상자산 거래 허용 로드맵", "비영리법인과 거래소의 가상자산 매도 가이드라인",
        "가상자산 거래지원 모범사례", "NFT는 가상자산으로 보고", '"예보의 가상자산 거래정보 요구']
# 남의 제목, 주소, 원문, 내부 메모
SKIP = re.compile(r"(^|\.)(sources?|notes|fp|url)(\.|$)|^companies\.\d+\.news\.\d+\.title$|^(asa|fp_research)\.\d+\.title$|^items\.\d+\.(title|short)$")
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
for f in ("companies", "news", "regulation", "vasps", "meta"):
    p = ROOT / "data" / f"{f}.json"; raw = p.read_text(); d = json.loads(raw); hits = []
    walk(d, "", hits); total += len(hits)
    for k, a, b in hits: print(f"{f}.{k}: {b}")
    if hits and not check: p.write_text(json.dumps(d, ensure_ascii=False, indent=2) + ("\n" if raw.endswith("\n") else ""))
print(f"{total}곳" + (" 남음" if check else " 고침"))
