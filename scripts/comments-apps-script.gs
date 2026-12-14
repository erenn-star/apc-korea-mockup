/**
 * @OnlyCurrentDoc
 */
/* 시안 코멘트 받기: 구글 시트 > 확장 프로그램 > Apps Script 에 붙여 넣고 웹 앱으로 배포한다.
   배포 설정: 다음 사용자로 실행 = 나, 액세스 권한 = 모든 사용자 */
const SHEET = "코멘트";
const HEAD = ["받은 시각", "이름", "언어", "탭", "위치", "원래 글", "고친 글", "코멘트", "화면 주소", "상태", "ID"];
const safe = (v) => { const s = String(v == null ? "" : v).slice(0, 5000); return /^[=+\-@]/.test(s) ? "'" + s : s; };
const TAB = { overview: "개요", companies: "기업", regulation: "규제", licences: "라이선스", news: "뉴스", plan: "템플릿 구성안" };

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    const body = JSON.parse(e.postData.contents);
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const sh = ss.getSheetByName(SHEET) || ss.insertSheet(SHEET);
    if (sh.getLastRow() === 0) { sh.appendRow(HEAD); sh.setFrozenRows(1); }
    const n = sh.getLastRow() - 1;
    const ids = n > 0 ? sh.getRange(2, HEAD.length, n, 1).getValues().map((r) => String(r[0])) : [];
    (body.requests || []).slice(0, 200).forEach((r) => {
      const row = [new Date()].concat([body.name, body.lang, TAB[r.tab] || r.tab, r.section, r.orig || r.quote || r.label, r.text, r.memo,
        String(body.page || "").split("#")[0] + (r.hash || ""), r.status === "cancelled" ? "취소" : "새 코멘트", r.id].map(safe));
      const k = ids.indexOf(String(r.id));
      if (k >= 0) { row[9] = r.status === "cancelled" ? "취소" : "수정됨"; sh.getRange(k + 2, 1, 1, row.length).setValues([row]); }
      else { sh.appendRow(row); ids.push(String(r.id)); }
    });
    return out({ ok: true });
  } catch (err) {
    return out({ ok: false, error: String(err) });
  } finally {
    lock.releaseLock();
  }
}
function doGet() { return out({ ok: true }); }
function out(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
