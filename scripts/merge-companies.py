#!/usr/bin/env python3
"""팩트체크 결과(.context/data/fc/companies_*.json)를 data/companies.json 에 합친다(id 기준)."""
import json, pathlib
ROOT = pathlib.Path(__file__).resolve().parent.parent
p = ROOT / "data" / "companies.json"
d = json.loads(p.read_text())
fc = ROOT / ".context" / "data" / "fc"
a = json.loads((fc / "companies_0_19.json").read_text())
b = json.loads((fc / "companies_20_39.json").read_text())
new = {c["id"]: c for c in (a if isinstance(a, list) else a["companies"]) + b["companies"]}
keep_logo = {c["id"]: c.get("logo") for c in d["companies"]}
d["companies"] = [{**new.get(c["id"], c), "logo": new.get(c["id"], c).get("logo") or keep_logo.get(c["id"])} for c in d["companies"]]
for k in ("relationships", "inclusion_criteria", "categories"):
    if k in b:
        d[k] = b[k]
p.write_text(json.dumps(d, ensure_ascii=False, indent=2) + "\n")
print("합침:", len(new), "곳, 관계", len(d["relationships"]))
