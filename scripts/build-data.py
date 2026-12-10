#!/usr/bin/env python3
"""data/*.json 을 docs/data/kr.js 하나로 묶는다. 사용: python3 scripts/build-data.py"""
import json, pathlib, sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
DATA = ROOT / "data"
OUT = ROOT / "docs" / "data" / "kr.js"

def load(name):
    p = DATA / f"{name}.json"
    if not p.exists():
        print(f"없음: {p.name} (빈 값으로 둠)", file=sys.stderr)
        return {}
    return json.loads(p.read_text(encoding="utf-8"))

bundle = {
    "meta": load("meta"),
    "regulation": load("regulation"),
    "companies": load("companies"),
    "vasps": load("vasps"),
    "news": load("news"),
    "decisions": load("decisions"),
}
OUT.parent.mkdir(parents=True, exist_ok=True)
OUT.write_text("/* 자동 생성: scripts/build-data.py. 직접 고치지 말고 data/*.json 을 고치세요. */\nwindow.KR = "
               + json.dumps(bundle, ensure_ascii=False, separators=(",", ":")) + ";\n", encoding="utf-8")
print(f"{OUT.relative_to(ROOT)} {OUT.stat().st_size // 1024}KB")
