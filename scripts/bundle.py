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
safe = lambda s: s.replace("</script", "<\\/script")

html = html.replace('<link rel="stylesheet" href="assets/style.css">', f"<style>\n{css}\n</style>")
# 공유 파일은 보기 전용: 로더 대신 데이터와 화면 코드를 직접 넣고, 편집 기능은 뺀다
html = html.replace('<script src="assets/loader.js"></script>', f"<script>\n{safe(data)}\n</script>\n<script>\n{safe(app)}\n</script>")
html = html.replace('<meta name="apc-repo"', '<meta name="apc-repo-disabled"')
# 로고 이미지도 파일 안에 넣기
import base64, mimetypes
for d in ("brand", "logos"):
    for f in (SITE / "assets" / d).glob("*"):
        mime = mimetypes.guess_type(f.name)[0] or ("image/svg+xml" if f.suffix == ".svg" else "application/octet-stream")
        uri = f"data:{mime};base64," + base64.b64encode(f.read_bytes()).decode()
        html = html.replace(f"assets/{d}/{f.name}", uri)
html = html.replace('`<span class="logo"><img src="assets/logos/${REG_LOGO[r.abbr]}"', '`<span class="logo"><img src="${LOGO_URI[REG_LOGO[r.abbr]] || ""}"')
logo_map = {f.name: f"data:{mimetypes.guess_type(f.name)[0]};base64," + base64.b64encode(f.read_bytes()).decode() for f in (SITE / "assets" / "logos").glob("*")}
html = html.replace('<script>\n/* 자동 생성', "<script>window.LOGO_URI_MAP=" + __import__("json").dumps(logo_map) + ";</script>\n<script>\n/* 자동 생성", 1)
assert "window.LOGO_URI_MAP=" in html, "로고 주입 실패"
assert 'src="assets/' not in html, "인라인 실패"
out.parent.mkdir(parents=True, exist_ok=True)
out.write_text(html, encoding="utf-8")
print(f"{out} {out.stat().st_size // 1024}KB")
