#!/usr/bin/env python3
"""docs/ 를 HTML 파일 하나로 묶는다(CSS, JS, 데이터 인라인). 슬랙·메일로 그대로 보낼 수 있다.
사용: python3 scripts/bundle.py [출력경로]  (기본 dist/apc-korea.html)"""
import pathlib, sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
SITE = ROOT / "docs"
out = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else ROOT / "dist" / "apc-korea.html"

html = (SITE / "index.html").read_text(encoding="utf-8")
css = (SITE / "assets" / "style.css").read_text(encoding="utf-8")
data = (SITE / "data" / "kr.js").read_text(encoding="utf-8")
app = (SITE / "assets" / "app.js").read_text(encoding="utf-8")
en = (SITE / "data" / "en.js").read_text(encoding="utf-8") if (SITE / "data" / "en.js").exists() else ""
i18n = (SITE / "assets" / "i18n.js").read_text(encoding="utf-8")
safe = lambda s: s.replace("</script", "<\\/script")

import re
html = re.sub(r"(assets/loader\.js)\?v=\w+", r"\1", html)  # 캐시 방지용 버전 표시 제거
html, n_css = re.subn(r"<script>document\.write\('<link rel=\"stylesheet\".*?</script>", lambda m: f"<style>\n{css}\n</style>", html)
assert n_css == 1, "CSS 교체 실패"
# 공유 파일은 보기 전용: 로더 대신 데이터와 화면 코드를 직접 넣고, 편집 기능은 뺀다
assert '<script src="assets/loader.js"></script>' in html, "로더 교체 실패"
html = html.replace('<script src="assets/loader.js"></script>', f"<script>\n{safe(data)}\n</script>\n<script>\n{safe(en)}\n</script>\n<script>\n{safe(i18n)}\n</script>\n<script>\n{safe(app)}\n</script>")
html = html.replace('<meta name="apc-repo"', '<meta name="apc-repo-disabled"')
# 로고 이미지도 파일 안에 넣기
import base64, mimetypes
for d in ("brand", "logos", "logos/co"):
    for f in (p for p in (SITE / "assets" / d).glob("*") if p.is_file()):
        mime = {".svg": "image/svg+xml", ".ico": "image/x-icon"}.get(f.suffix) or mimetypes.guess_type(f.name)[0] or "application/octet-stream"
        uri = f"data:{mime};base64," + base64.b64encode(f.read_bytes()).decode()
        html = html.replace(f"assets/{d}/{f.name}", uri)
html = html.replace('`<span class="logo"><img src="assets/logos/${REG_LOGO[r.abbr]}"', '`<span class="logo"><img src="${LOGO_URI[REG_LOGO[r.abbr]] || ""}"')
logo_map = {f.name: f"data:{mimetypes.guess_type(f.name)[0]};base64," + base64.b64encode(f.read_bytes()).decode() for f in (SITE / "assets" / "logos").glob("*") if f.is_file()}
html = html.replace('<script>\n/* 자동 생성', "<script>window.LOGO_URI_MAP=" + __import__("json").dumps(logo_map) + ";</script>\n<script>\n/* 자동 생성", 1)
assert "window.LOGO_URI_MAP=" in html, "로고 주입 실패"
assert 'src="assets/' not in html, "인라인 실패"

# 국기와 회사·매체 아이콘도 파일 안에 넣기 (인터넷 없이 열어도 보이게)
import json, re, urllib.parse, urllib.request
CACHE = ROOT / ".cache" / "img"
CACHE.mkdir(parents=True, exist_ok=True)
def fetch(url):
    f = CACHE / urllib.parse.quote(url, safe="")[:180]
    if not f.exists():
        try:
            req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
            with urllib.request.urlopen(req, timeout=15) as r:
                if r.status != 200:
                    return None
                f.write_bytes(r.read())
        except Exception:
            return None
    raw = f.read_bytes()
    mime = "image/png" if raw[:4] == b"\x89PNG" else "image/jpeg" if raw[:2] == b"\xff\xd8" else "image/x-icon"
    return f"data:{mime};base64," + base64.b64encode(raw).decode()
for url in sorted(set(re.findall(r"https://flagcdn\.com/w\d+/[a-z]{2}\.png", html))):
    uri = fetch(url)
    if uri:
        html = html.replace(url, uri)
kr = json.loads(data[data.index("window.KR = ") + len("window.KR = "):].rstrip().rstrip(";"))
hosts = set()
for c in kr["companies"].get("companies", []):
    if c.get("website"):
        hosts.add((urllib.parse.urlparse(c["website"]).hostname or "").removeprefix("www."))
for n in kr["news"].get("news", []):
    if n.get("url"):
        hosts.add((urllib.parse.urlparse(n["url"]).hostname or "").removeprefix("www."))
fav = {}
for h in sorted(x for x in hosts if x):
    raw_uri = fetch(f"https://www.google.com/s2/favicons?domain={h}&sz=64")
    # 구글이 기본 아이콘(16px)만 주면 넣지 않음: 화면에서 이니셜로 대신 보여 줌
    if raw_uri and len(raw_uri) > 600:
        fav[h] = raw_uri
html = html.replace("<script>window.LOGO_URI_MAP=", "<script>window.FAV_MAP=" + json.dumps(fav) + ";window.LOGO_URI_MAP=", 1)
left = re.findall(r"https://flagcdn\.com/[^\"' )]+", html)
print(f"국기 {'모두 넣음' if not left else f'{len(left)}개 못 넣음'} · 회사·매체 아이콘 {len(fav)}/{len(hosts)}곳 넣음 (나머지는 원래도 이니셜로 표시)")
out.parent.mkdir(parents=True, exist_ok=True)
out.write_text(html, encoding="utf-8")
print(f"{out} {out.stat().st_size // 1024}KB")
