#!/usr/bin/env python3
"""화면에서 남긴 메모를 보고 반영한다. 내 맥에서 남긴 것(.context/requests.json)과 웹에서 보낸 것(docs/data/requests.json)을 함께 본다.

사용:
  python3 scripts/requests.py               남은 요청 보기
  python3 scripts/requests.py apply         위치가 확실한 글 수정을 data/*.json 에 반영(메모 있는 것은 사람이 확인)
  python3 scripts/requests.py done ID...    반영을 마친 요청 표시 (all 이면 전부). 끝에 --say "한마디"를 붙이면 화면에 보인다
"""
import datetime, json, pathlib, re, sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
SRC = [ROOT / ".context" / "requests.json", ROOT / "docs" / "data" / "requests.json"]
norm = lambda s: re.sub(r"\s+", " ", str(s or "")).strip()


def steps(path):
    return [("id", m[1]) if m[1] else ("i", int(m[2])) if m[2] else ("k", m[3])
            for m in re.finditer(r"\[id=([^\]]+)\]|\[(\d+)\]|([^.\[\]]+)", path)]


def locate(doc, parts):
    """마지막 칸의 (부모, 키). 없으면 None"""
    o, parent, key = doc, None, None
    for kind, v in parts:
        parent = o
        try:
            key = next(i for i, x in enumerate(o) if isinstance(x, dict) and x.get("id") == v) if kind == "id" else v
            o = o[key]
        except (StopIteration, KeyError, IndexError, TypeError):
            return None
    return parent, key


docs = {p: json.loads(p.read_text(encoding="utf-8")) for p in SRC if p.exists()}
todo = [r for d in docs.values() for r in d["requests"] if r.get("status") == "open"]


def save():
    for p, d in docs.items():
        p.write_text(json.dumps(d, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


def finish(r, say=""):
    r["status"] = "done"
    r["doneAt"] = datetime.datetime.now(datetime.timezone.utc).strftime("%Y-%m-%dT%H:%M:%S.999Z")
    if say:
        r["say"] = say


cmd = sys.argv[1] if len(sys.argv) > 1 else "list"

if cmd == "done":
    args = sys.argv[2:]
    say = args[args.index("--say") + 1] if "--say" in args else ""
    ids = set(args)
    hit = [r for r in todo if r["id"] in ids or "all" in ids]
    for r in hit:
        finish(r, say)
    save()
    print(f"반영 완료로 표시: {len(hit)}건")
elif cmd == "apply":
    files, left = {}, []
    for r in todo:
        ok = False
        if r["kind"] == "text" and r.get("path") and norm(r.get("text")) != norm(r["orig"]) and not r.get("memo"):
            name, rest = re.match(r"(\w+)(.*)", r["path"]).groups()
            if name not in files:
                files[name] = json.loads((ROOT / "data" / f"{name}.json").read_text(encoding="utf-8"))
            at = locate(files[name], steps(rest))
            if at and norm(at[0][at[1]]) == norm(r["orig"]):
                at[0][at[1]] = r["text"]
                finish(r)
                ok = True
                print(f"반영 #{r['id']} {r['path']}\n  {r['orig']}\n  → {r['text']}")
        if not ok:
            left.append(r["id"])
    for name, d in files.items():
        (ROOT / "data" / f"{name}.json").write_text(json.dumps(d, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    save()
    print(f"\n직접 봐야 할 요청: {' '.join(left) or '없음'}")
else:
    print(f"남은 요청 {len(todo)}건\n")
    for r in todo:
        print(f"#{r['id']}  {r.get('tab')} > {r.get('section')}{' > ' + r['label'] if r.get('label') else ''}  ({r.get('hash')})")
        if r.get("path"):
            print(f"  위치: {r['path']}")
        elif r.get("cands"):
            print(f"  후보: {', '.join(r['cands'])}")
        if r["kind"] == "text":
            print(f"  원래: {r['orig']}")
            if norm(r.get("text")) != norm(r["orig"]):
                print(f"  고침: {r.get('text') or '(지움)'}")
        if r.get("quote"):
            print(f"  고른 부분: {r['quote']}")
        if r.get("memo"):
            print(f"  메모: {r['memo']}")
        print()
