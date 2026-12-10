#!/usr/bin/env python3
"""화면 글 문체 패스 도구.
  export: data/*.json 의 화면 글을 .context/codex/in_<파일>_<n>.json 조각으로 뽑는다.
  import: Codex 결과(.context/codex/out_*.json)를 검사해 통과한 값만 data/*.json 에 넣는다.
검사: 숫자·날짜·영문/의안 토큰이 같아야 하고, 길이가 20% 넘게 늘면 안 되며, 중간점·대시·습니다가 없어야 한다."""
import json, pathlib, re, sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
CX = ROOT / ".context" / "codex"
VIS = {"title", "summary", "one_liner", "fact", "reg_note", "detail", "text", "reason", "role", "on_crypto",
       "covers", "one_line", "headline", "q", "desc", "question", "why", "current", "decision", "block"}
LISTS = {"bullets", "story", "requirements", "inclusion_criteria", "options"}
FILES = ("meta", "regulation", "vasps", "companies", "news", "decisions")
CHUNK = 60


def strings(d, f):
    out = []
    def walk(v, path, in_src):
        if isinstance(v, dict):
            for k, x in v.items():
                if k == "notes":
                    continue
                src = in_src or k in ("source", "sources", "fp")
                p = path + [k]
                if isinstance(x, str) and not src and k in VIS and len(x) >= 12:
                    out.append((".".join(map(str, p)), x))
                elif isinstance(x, list) and not src and k in LISTS:
                    for i, s in enumerate(x):
                        if isinstance(s, str) and len(s) >= 12:
                            out.append((".".join(map(str, p + [i])), s))
                else:
                    walk(x, p, src)
        elif isinstance(v, list):
            for i, x in enumerate(v):
                walk(x, path + [i], in_src)
    walk(d, [f], False)
    return out


TOK = re.compile(r"\d[\d,.]*|[A-Za-z][A-Za-z0-9&.\-]*")


def sents(t):
    return [x.strip() for x in re.split(r"(?<=[.?!])\s+", t.strip()) if x.strip()]


HEDGE = ("입장", "검토", "예정", "방침", "계획", "보인다", "가능성", "수 있다")


def guard(a, b, key=""):
    why = []
    sa, sb = sents(a), sents(b)
    if len(sb) > len(sa) and any(len(x) < 15 and x not in sa for x in sb):
        why.append("짧은 꼬리 문장 생성")
    if any(h in a and h not in b for h in HEDGE):
        why.append("단정 강도 변경")
    if key.endswith(".q") and a.rstrip().endswith("하기") and not b.rstrip().endswith("하기"):
        why.append("질문 형식 변경")
    if sorted(TOK.findall(a)) != sorted(TOK.findall(b)):
        why.append("숫자/영문 토큰 변경")
    if len(b) > len(a) * 1.2 + 4:
        why.append("길이 증가")
    if re.search(r"[·—–]|습니다|합니다", b):
        why.append("문체 규칙 위반")
    if a.rstrip().endswith(".") != b.rstrip().endswith(".") and not (b.rstrip().endswith("?") and a.rstrip().endswith("요.")):
        why.append("마침표 형식 변경")
    if not b.strip():
        why.append("빈 값")
    return why


def setp(d, path, val):
    ks = [int(k) if k.isdigit() else k for k in path.split(".")[1:]]
    o = d
    for k in ks[:-1]:
        o = o[k]
    o[ks[-1]] = val


def export():
    CX.mkdir(parents=True, exist_ok=True)
    for old in CX.glob("in_*.json"):
        old.unlink()
    n = 0
    for f in FILES:
        rows = strings(json.loads((ROOT / "data" / f"{f}.json").read_text()), f)
        for i in range(0, len(rows), CHUNK):
            part = dict(rows[i:i + CHUNK])
            (CX / f"in_{f}_{i // CHUNK:02d}.json").write_text(json.dumps(part, ensure_ascii=False, indent=1))
            n += len(part)
    print("뽑은 문장", n, "개 →", len(list(CX.glob("in_*.json"))), "조각")


def imp():
    data = {f: json.loads((ROOT / "data" / f"{f}.json").read_text()) for f in FILES}
    ok = bad = same = 0
    log = []
    for inp in sorted(CX.glob("in_*.json")):
        out = CX / inp.name.replace("in_", "out_", 1)
        if not out.exists():
            print("결과 없음:", out.name); continue
        a = json.loads(inp.read_text())
        try:
            b = json.loads(out.read_text())
        except json.JSONDecodeError as e:
            print("JSON 깨짐:", out.name, e); continue
        for k, v in a.items():
            w = b.get(k)
            if w is None or w == v:
                same += 1; continue
            why = guard(v, w, k)
            if why:
                bad += 1; log.append({"key": k, "before": v, "codex": w, "rejected": why}); continue
            setp(data[k.split(".")[0]], k, w); ok += 1
            log.append({"key": k, "before": v, "after": w})
    if "--dry" not in sys.argv:
        for f, d in data.items():
            (ROOT / "data" / f"{f}.json").write_text(json.dumps(d, ensure_ascii=False, indent=2) + "\n")
    (CX / "review.json").write_text(json.dumps(log, ensure_ascii=False, indent=1))
    print(f"반영 {ok}, 되돌림 {bad}, 그대로 {same}  (상세: .context/codex/review.json)")


{"export": export, "import": imp}[sys.argv[1]]()
