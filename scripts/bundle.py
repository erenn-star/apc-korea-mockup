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
assert "assets/" not in html.split("<style>")[0], "인라인 실패"
out.parent.mkdir(parents=True, exist_ok=True)
out.write_text(html, encoding="utf-8")
print(f"{out} {out.stat().st_size // 1024}KB")
