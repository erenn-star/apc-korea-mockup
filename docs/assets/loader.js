/* 데이터를 읽고 화면 코드를 붙이는 첫 단계.
   - 편집 토큰이 있으면(웹 편집) GitHub 저장소의 data/*.json 을 바로 읽음: 방금 고친 내용이 곧바로 보임
   - 아니면 data/kr.js 를 읽음(매번 새로 받아서 1분 안에 최신 반영) */
(function () {
  "use strict";
  const meta = (n) => (document.querySelector(`meta[name="${n}"]`) || {}).content || "";
  const REPO = meta("apc-repo");
  const BRANCH = meta("apc-branch") || "main";
  const isLocalServer = /^(localhost|127\.0\.0\.1)$/.test(location.hostname) && !/[?&]gh=1/.test(location.search);
  let token = "";
  try { token = localStorage.getItem("apc-gh-token") || ""; } catch (e) {}
  window.APC_CONFIG = { repo: REPO, branch: BRANCH, token, isLocalServer };

  const load = (src) => new Promise((ok, bad) => {
    const s = document.createElement("script");
    s.src = src; s.onload = ok; s.onerror = () => bad(new Error(src));
    document.body.appendChild(s);
  });

  async function fromGitHub() {
    const files = ["meta", "regulation", "companies", "vasps", "news", "decisions"];
    const out = {};
    await Promise.all(files.map(async (f) => {
      const r = await fetch(`https://api.github.com/repos/${REPO}/contents/data/${f}.json?ref=${BRANCH}&t=${Date.now()}`, {
        headers: { Authorization: "Bearer " + token, Accept: "application/vnd.github.raw+json" }, cache: "no-store",
      });
      if (!r.ok) throw new Error(`${f}.json 읽기 실패 (${r.status})`);
      out[f] = await r.json();
    }));
    return out;
  }

  (async function boot() {
    if (token && REPO && location.protocol.startsWith("http") && !isLocalServer) {
      try { window.KR = await fromGitHub(); window.APC_CONFIG.source = "github"; }
      catch (e) { window.APC_CONFIG.loadError = String(e.message || e); }
    }
    if (!window.KR) await load("data/kr.js?t=" + Date.now());
    if (window.APC_LANG === "en") {
      try { await load("data/en.js?t=" + Date.now()); await load("assets/i18n.js?t=" + Date.now()); } catch (e) {}
    }
    await load("assets/app.js?t=" + Date.now());
    if (window.APC_LANG !== "en") await load("assets/edit.js?t=" + Date.now());
    const css = document.createElement("link");
    css.rel = "stylesheet"; css.href = "assets/request.css?t=" + Date.now();
    document.head.appendChild(css);
    await load("assets/request.js?t=" + Date.now());
  })();
})();
