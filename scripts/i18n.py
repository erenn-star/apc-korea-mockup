#!/usr/bin/env python3
"""EN 번역 관리.

data/i18n/en.json  : {"한국어 원문": "English"} 데이터와 화면 문구 공용 사전
data/i18n/glossary.tsv : 고유명사 고정 번역 (korean<TAB>english<TAB>confidence<TAB>basis)
data/i18n/ui-ko.txt : 화면 문구(app.js, index.html) 원문 목록. 숫자는 {n}

사용법:
  python3 scripts/i18n.py status            # 빠진 번역 수
  python3 scripts/i18n.py translate [-j 6]  # 빠진 것만 Codex로 번역
  python3 scripts/i18n.py check             # 사전 검사(한글 잔존, 금지 부호, 숫자)
"""
import json, os, re, subprocess, sys, tempfile, hashlib, concurrent.futures as cf

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DIR = os.path.join(ROOT, "data", "i18n")
EN = os.path.join(DIR, "en.json")
GLOSS = os.path.join(DIR, "glossary.tsv")
UI = os.path.join(DIR, "ui-ko.txt")
PROMPT = os.path.join(DIR, "prompt.md")
H = re.compile("[가-힣]")
FILES = ["meta", "regulation", "companies", "vasps", "news"]
SKIP = {"notes", "unverified", "holders_note", "url"}
NAME = {"name", "from_name", "to_name", "operator", "outlet", "issuer", "regulator", "name_ko", "new_names", "cancelled_names", "companies"}


def load(p, default):
    try:
        with open(p, encoding="utf-8") as f:
            return json.load(f)
    except FileNotFoundError:
        return default


def save(p, d):
    with open(p, "w", encoding="utf-8") as f:
        f.write(json.dumps(d, ensure_ascii=False, indent=1, sort_keys=True) + "\n")


def glossary():
    g = {}
    if os.path.exists(GLOSS):
        for line in open(GLOSS, encoding="utf-8"):
            p = line.rstrip("\n").split("\t")
            if len(p) >= 2 and p[0] and p[1] and p[0] != "korean":
                g[p[0].strip()] = p[1].strip()
    return g


def collect():
    """번역해야 할 원문: {ko: kind}. kind는 name 또는 text."""
    out = {}
    for f in FILES:
        d = load(os.path.join(ROOT, "data", f + ".json"), {})

        def w(v, k):
            if isinstance(v, dict):
                for kk, x in v.items():
                    if kk not in SKIP:
                        w(x, kk)
            elif isinstance(v, list):
                for x in v:
                    w(x, k)
            elif isinstance(v, str) and H.search(v):
                out.setdefault(v.strip(), "name" if k in NAME else "text")

        w(d, "")
    if os.path.exists(UI):
        for line in open(UI, encoding="utf-8"):
            s = line.rstrip("\n")
            if s and H.search(s):
                out.setdefault(s, "ui")
    return out


def missing():
    en = load(EN, {})
    g = glossary()
    return {k: v for k, v in collect().items() if k not in en and k not in g}


NUM = re.compile(r"\d[\d,]*(?:\.\d+)?")


def problems(ko, en):
    p = []
    if H.search(en):
        p.append("hangul")
    if re.search("[—·ㆍ‧]", en):
        p.append("dash/dot")
    if "–" in en:
        p.append("en dash")
    if "{n}" in ko and en.count("{n}") != ko.count("{n}"):
        p.append("{n} count")
    kn = {x.replace(",", "") for x in NUM.findall(ko)}
    en_n = {x.replace(",", "") for x in NUM.findall(en)}
    lost = [x for x in kn if x not in en_n and not re.search(re.escape(x) + r"\s*(억|만|조|천)", ko)]
    # 날짜 2026-03-05 → Mar 5, 2026 같은 변환은 허용
    lost = [x for x in lost if not (len(x) <= 2 and re.search(r"(월|일|\.|-)", ko))]
    if lost:
        p.append("numbers? " + ",".join(sorted(lost)[:5]))
    return p


def batches(items, limit=int(os.environ.get("BATCH_CHARS", "4500"))):
    cur, size = {}, 0
    for i, ko in enumerate(items):
        if cur and size + len(ko) > limit:
            yield cur
            cur, size = {}, 0
        cur[str(i)] = ko
        size += len(ko)
    if cur:
        yield cur


def run_batch(b, g, model=None):
    text = "\n".join(b.values())
    terms = {k: v for k, v in g.items() if k in text}
    prompt = open(PROMPT, encoding="utf-8").read()
    prompt += "\n\n## Fixed glossary for this batch (use these English names exactly)\n"
    prompt += "\n".join(f"- {k} = {v}" for k, v in sorted(terms.items(), key=lambda x: -len(x[0]))) or "- (none)"
    prompt += "\n\n<strings>\n" + json.dumps(b, ensure_ascii=False, indent=0) + "\n</strings>\n"
    w = tempfile.mkdtemp()
    with open(os.path.join(w, "p.md"), "w", encoding="utf-8") as f:
        f.write(prompt)
    cmd = ["codex", "exec", "--skip-git-repo-check", "-s", "read-only", "-o", os.path.join(w, "out.txt"), "-"]
    if model:
        cmd[2:2] = ["-m", model]
    with open(os.path.join(w, "p.md"), "rb") as fin, open(os.path.join(w, "log.txt"), "wb") as log:
        r = subprocess.run(cmd, stdin=fin, stdout=log, stderr=subprocess.STDOUT, cwd=w, timeout=int(os.environ.get("CODEX_TIMEOUT", "420")))
    if r.returncode:
        raise RuntimeError("codex failed: " + open(os.path.join(w, "log.txt"), errors="ignore").read()[-800:])
    t = open(os.path.join(w, "out.txt"), encoding="utf-8").read().strip()
    m = re.search(r"\{.*\}", t, re.S)
    res = json.loads(m.group(0))
    return {b[k]: str(res[k]).strip() for k in b if k in res and str(res.get(k, "")).strip()}


def translate(jobs=6, limit=None, model=None, only=None):
    todo = missing()
    if only:
        todo = {k: v for k, v in todo.items() if v == only}
    items = sorted(todo, key=lambda s: (todo[s], s))
    if limit:
        items = items[:limit]
    g = glossary()
    bs = list(batches(items))
    print(f"{len(items)} strings, {len(bs)} batches, {jobs} at once", flush=True)
    done = 0
    with cf.ThreadPoolExecutor(jobs) as ex:
        futs = {ex.submit(run_batch, b, g, model): b for b in bs}
        for fu in cf.as_completed(futs):
            try:
                got = fu.result()
            except subprocess.TimeoutExpired:
                try:
                    got = run_batch(futs[fu], g, model)
                except Exception as e:  # noqa
                    print("  batch failed twice:", str(e)[:200], flush=True)
                    continue
            except Exception as e:  # noqa
                print("  batch failed:", str(e)[:300], flush=True)
                continue
            en = load(EN, {})
            en.update(got)
            save(EN, en)
            done += 1
            print(f"  {done}/{len(bs)} batches, +{len(got)}", flush=True)


def check():
    en = load(EN, {})
    bad = 0
    for ko, e in en.items():
        p = problems(ko, e)
        if p:
            bad += 1
            print(f"[{'; '.join(p)}]\n  KO {ko[:200]}\n  EN {e[:200]}")
    print(f"{len(en)} entries, {bad} flagged")


if __name__ == "__main__":
    a = sys.argv[1:] or ["status"]
    if a[0] == "status":
        m = missing()
        from collections import Counter
        print(len(collect()), "source strings;", len(m), "missing", dict(Counter(m.values())))
    elif a[0] == "translate":
        j = int(a[a.index("-j") + 1]) if "-j" in a else 6
        n = int(a[a.index("-n") + 1]) if "-n" in a else None
        md = a[a.index("-m") + 1] if "-m" in a else None
        only = a[a.index("--only") + 1] if "--only" in a else None
        translate(j, n, md, only)
    elif a[0] == "check":
        check()
