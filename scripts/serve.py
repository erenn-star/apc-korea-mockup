#!/usr/bin/env python3
"""시안 미리보기 + 편집 저장 서버.

사용: python3 scripts/serve.py [포트]   (포트 기본값: $CONDUCTOR_PORT 또는 8000)

- docs/ 를 그대로 보여 준다.
- 화면의 '편집 모드'에서 고친 내용을 POST /api/save 로 받아 data/<파일>.json 에 쓰고
  docs/data/kr.js 를 다시 만든다. 내 컴퓨터(127.0.0.1)에서만 열린다.
"""
import http.server
import json
import os
import pathlib
import subprocess
import sys
import time

ROOT = pathlib.Path(__file__).resolve().parent.parent
SITE = ROOT / "docs"
DATA = ROOT / "data"
FILES = {"meta", "regulation", "companies", "vasps", "news", "decisions"}


def rebuild():
    subprocess.run([sys.executable, str(ROOT / "scripts" / "build-data.py")], check=True,
                   stdout=subprocess.DEVNULL)


class Handler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *a, **kw):
        super().__init__(*a, directory=str(SITE), **kw)

    def end_headers(self):
        # 데이터와 코드는 항상 새로 읽게
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def _json(self, code, body):
        raw = json.dumps(body, ensure_ascii=False).encode("utf-8")
        self.send_response(code)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(raw)))
        self.end_headers()
        self.wfile.write(raw)

    def do_GET(self):
        if self.path == "/api/ping":
            return self._json(200, {"ok": True, "editable": True})
        return super().do_GET()

    def do_POST(self):
        if self.path == "/api/requests":
            return self._save_requests()
        if self.path != "/api/save":
            return self._json(404, {"ok": False, "error": "not found"})
        try:
            n = int(self.headers.get("Content-Length", "0"))
            body = json.loads(self.rfile.read(n).decode("utf-8"))
            name = body.get("file")
            data = body.get("data")
            if name not in FILES or not isinstance(data, dict):
                return self._json(400, {"ok": False, "error": f"저장할 수 없는 파일: {name}"})
            path = DATA / f"{name}.json"
            tmp = path.with_suffix(".json.tmp")
            tmp.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
            tmp.replace(path)
            rebuild()
            stamp = time.strftime("%H:%M:%S")
            print(f"[{stamp}] 저장: data/{name}.json", flush=True)
            return self._json(200, {"ok": True, "file": f"data/{name}.json", "at": stamp})
        except Exception as e:  # noqa: BLE001
            return self._json(500, {"ok": False, "error": str(e)})

    def _save_requests(self):
        """문구 편집에서 보낸 수정 요청을 docs/data/requests.json 에 합친다."""
        try:
            n = int(self.headers.get("Content-Length", "0"))
            new = json.loads(self.rfile.read(n).decode("utf-8")).get("requests")
            if not isinstance(new, list):
                return self._json(400, {"ok": False, "error": "요청 형식이 맞지 않음"})
            path = SITE / "data" / "requests.json"
            doc = json.loads(path.read_text(encoding="utf-8")) if path.exists() else {"requests": []}
            by_id = {r["id"]: r for r in doc["requests"]}
            by_id.update({r["id"]: r for r in new})
            path.write_text(json.dumps({"requests": list(by_id.values())}, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
            return self._json(200, {"ok": True})
        except Exception as e:  # noqa: BLE001
            return self._json(500, {"ok": False, "error": str(e)})

    def log_message(self, fmt, *args):
        request_line = str(args[0]) if args else ""
        if "/api/" in request_line:
            return
        if os.environ.get("APC_VERBOSE"):
            super().log_message(fmt, *args)


def main():
    port = int(sys.argv[1]) if len(sys.argv) > 1 and sys.argv[1] else int(os.environ.get("CONDUCTOR_PORT") or 8000)
    rebuild()
    srv = http.server.ThreadingHTTPServer(("127.0.0.1", port), Handler)
    print(f"시안 미리보기: http://localhost:{port}   (편집 모드 사용 가능, 끄려면 Ctrl+C)", flush=True)
    try:
        srv.serve_forever()
    except KeyboardInterrupt:
        pass


if __name__ == "__main__":
    main()
