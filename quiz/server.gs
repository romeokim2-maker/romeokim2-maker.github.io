/**
 * 이 파일은 저장용 사본입니다. 실제로는 자기소개서 제출 Apps Script 프로젝트의 "퀴즈.gs"로 동작합니다. (암호는 그 프로젝트 안에만 있음)
 *
 * 반도체 단원별 퀴즈 기록 (학생 화면: romeokim2-maker.github.io/quiz/ , 선생님 화면: /quiz/teacher/)
 * 자기소개서 제출기록과 같은 시트 파일의 '퀴즈기록' 탭에 쌓입니다.
 * 한 줄 = 학생이 한 단원의 OX 또는 단답형을 끝까지 한 번 푼 기록
 */
var QUIZ_SHEET = '퀴즈기록';
var QUIZ_HEADER = ['푼 시각', '학번', '이름', '단원 번호', '단원', '유형', '점수', '문항 수', '틀린 문제 번호', '학생이 직접 맞음 처리한 답', '단원 코드', '기록 번호'];

function getQuizSheet_() {
  var id = PropertiesService.getScriptProperties().getProperty('SHEET_ID');
  var ss = SpreadsheetApp.openById(id), sh = ss.getSheetByName(QUIZ_SHEET);
  if (!sh) {
    sh = ss.insertSheet(QUIZ_SHEET);
    sh.getRange(1, 1, sh.getMaxRows(), QUIZ_HEADER.length).setNumberFormat('@');
    sh.getRange(2, 1, sh.getMaxRows() - 1, 1).setNumberFormat('yyyy-mm-dd hh:mm');
    ['D', 'G', 'H'].forEach(function (c) { sh.getRange(c + '2:' + c).setNumberFormat('0'); });
    sh.getRange(1, 1, 1, QUIZ_HEADER.length).setValues([QUIZ_HEADER])
      .setFontWeight('bold').setBackground('#1428a0').setFontColor('#ffffff');
    sh.setFrozenRows(1);
  }
  return sh;
}

function quizRows_() {
  var v = getQuizSheet_().getDataRange().getValues(), out = [];
  for (var r = 1; r < v.length; r++) {
    var w = v[r];
    if (!w[1] || !w[10]) continue;
    var self = [];
    try { self = JSON.parse(w[9] || '[]'); } catch (e) {}
    out.push({ ts: new Date(w[0]).getTime(), sid: String(w[1]).replace("'", ''), name: String(w[2]), unit: String(w[10]),
               mode: w[5] === 'OX' ? 'ox' : 'sa', score: Number(w[6]), total: Number(w[7]),
               wrong: String(w[8]).split(',').map(Number).filter(Boolean), self: self });
  }
  return out;
}

function quizLogin_(d) {
  var id = checkId_(d), prog = {}, other = false, mine = false;
  quizRows_().forEach(function (r) {
    if (r.sid !== id[0]) return;
    if (r.name !== id[1]) { other = true; return; }
    mine = true;
    var k = r.unit + r.mode, p = prog[k];
    prog[k] = { best: Math.max(p ? p.best : 0, r.score), wrong: r.wrong.map(function (n) { return n - 1; }) };
  });
  return { ok: true, prog: prog, other: other && !mine };
}

function quizSave_(d) {
  var id = checkId_(d), score = Number(d.score), total = Number(d.total), no = Number(d.no);
  if (!/^[가-힣a-zA-Z]{2,20}$/.test(id[1]) || !/^[ab]\d-\d$/.test(d.unit) || (d.mode !== 'ox' && d.mode !== 'sa') ||
      !(total > 0 && total <= 50 && score >= 0 && score <= total && no > 0)) throw new Error('기록 형식이 맞지 않습니다.');
  var wrong = (d.wrong || []).map(Number).filter(Boolean).join(', ');
  var self = (d.self || []).slice(0, total).map(function (x) { return [Number(x[0]), String(x[1]).slice(0, 60)]; });
  var key = String(d.id).replace(/[^a-z0-9]/g, '').slice(0, 30);
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var sh = getQuizSheet_(), n = sh.getLastRow() + 1;
    // 연결이 끊겨 같은 기록이 두 번 온 경우는 한 번만 남깁니다.
    if (n > 2 && sh.getRange(2, 12, n - 2, 1).createTextFinder(key).matchEntireCell(true).findNext()) return { ok: true };
    if (n > sh.getMaxRows()) sh.insertRowsAfter(sh.getMaxRows(), 200);
    sh.getRange(n, 1, 1, 12).setNumberFormats([['yyyy-mm-dd hh:mm', '@', '@', '0', '@', '@', '0', '0', '@', '@', '@', '@']])
      .setValues([[new Date(), id[0], id[1], no, String(d.title).slice(0, 60), d.mode === 'ox' ? 'OX' : '단답형', score, total, wrong, self.length ? JSON.stringify(self) : '', d.unit, key]]);
  } finally {
    lock.releaseLock();
  }
  return { ok: true };
}

function doPost(e) {
  var out;
  try {
    var d = JSON.parse(e.postData.contents);
    if (d.act === 'login') out = quizLogin_(d);
    else if (d.act === 'save') out = quizSave_(d);
    else if (d.act === 'teacher') {
      if (String(d.code || '').trim() !== TEACHER_CODE) throw new Error('암호가 맞지 않습니다.');
      out = { ok: true, rows: quizRows_() };
    } else if (d.act === 'book') {
      // 교과서 파일의 비밀번호(BOOK_CODE)와 열쇠(BOOK_KEY)는 이 프로젝트의 '교과서.gs'에만 있습니다.
      if (String(d.code || '').trim() !== BOOK_CODE) throw new Error('비밀번호가 맞지 않아요.');
      out = { ok: true, key: BOOK_KEY };
    } else throw new Error('알 수 없는 요청입니다.');
  } catch (err) {
    out = { ok: false, error: err.message, retry: /lock|timed? ?out|시간|Service|서비스/i.test(err.message) };
  }
  return ContentService.createTextOutput(JSON.stringify(out)).setMimeType(ContentService.MimeType.JSON);
}
