/* 선생님용 진도 현황: 시트에 쌓인 퀴즈 기록을 학생별로 묶어 보여 줍니다. */
(() => {
  const $ = s => document.querySelector(s), view = $("#view");
  const esc = v => String(v ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const day = t => new Date(t).toLocaleString("ko-KR", { timeZone: "Asia/Seoul", month: "long", day: "numeric", hour: "2-digit", minute: "2-digit", hour12: false });
  const ss = { get(k) { try { return sessionStorage.getItem(k); } catch { return null; } }, set(k, v) { try { sessionStorage.setItem(k, v); } catch { } } };
  let code = ss.get("semicon-quiz-code") || "", students = [], loaded = 0, find = "", sort = "sid";

  function group(rows) {
    const by = {};
    for (const r of rows) {
      const s = by[r.sid + "|" + r.name] ||= { sid: r.sid, name: r.name, last: 0, tries: {} };
      s.last = Math.max(s.last, r.ts);
      (s.tries[r.unit + r.mode] ||= []).push(r);
    }
    return Object.values(by).map(s => {
      const best = (u, m) => { const t = s.tries[u.id + m]; return t ? Math.max(...t.map(r => r.score)) : null; };
      s.units = UNITS.map(u => ({ u, ox: best(u, "ox"), sa: best(u, "sa") }));
      s.done = s.units.findIndex(x => x.ox == null || x.sa == null);
      if (s.done < 0) s.done = UNITS.length;
      const got = s.units.flatMap(x => [x.ox, x.sa]).filter(v => v != null);
      s.avg = got.length ? got.reduce((a, b) => a + b, 0) / got.length : 0;
      return s;
    });
  }

  function gate(msg = "") {
    view.innerHTML = `<div class="wrap narrow"><h1>진도 현황</h1><p class="lead">선생님 암호를 쓰면 학생마다 몇 단원까지 공부했는지, 점수는 몇 점인지 볼 수 있어요. 암호는 자기소개서 첨삭지 출력 화면과 같아요.</p>
      <form class="login"><label>선생님 암호<input id="code" type="password" inputmode="numeric" autocomplete="off"></label><button class="btn main">들어가기</button></form><p class="warn" role="alert">${esc(msg)}</p></div>`;
    $(".login").onsubmit = e => { e.preventDefault(); code = $("#code").value.trim(); if (code) { $(".login button").disabled = true; load(); } };
  }

  async function load() {
    const w = $(".warn"); if (w) w.textContent = "기록을 불러오는 중이에요.";
    try {
      const r = await quizCall({ act: "teacher", code });
      ss.set("semicon-quiz-code", code); ss.set("semicon-quiz-teacher", "1");
      students = group(r.rows); loaded = Date.now(); route();
    } catch (e) { if (e.net && loaded) { $(".warn").textContent = e.message; } else { ss.set("semicon-quiz-code", ""); gate(e.message); } }
  }

  const dots = s => `<div class="dots">${s.units.map((x, i) => { const n = (x.ox != null) + (x.sa != null); return `<i class="${["", "half", "full"][n]}" title="${i + 1}. ${esc(x.u.title)}: OX ${x.ox ?? "-"}, 단답형 ${x.sa ?? "-"}">${i + 1}</i>`; }).join("")}</div>`;
  const upto = s => s.done === UNITS.length ? "모두 끝냄" : s.done ? `${s.done}단원까지` : "1단원 푸는 중";

  function list() {
    view.innerHTML = `<div class="wrap"><h1>진도 현황</h1><p class="lead">학생을 누르면 단원별 점수와 틀린 문제가 나와요.</p>
      <div class="tools"><input class="field" id="find" placeholder="학번·이름 찾기" aria-label="학번·이름 찾기" value="${esc(find)}">
        <select class="field" id="sort" aria-label="순서"><option value="sid">학번 순</option><option value="low">진도 느린 순</option><option value="high">진도 빠른 순</option></select>
        <button class="btn" id="re">새로 고침</button><a class="btn" href="../">문제·정답지 보기</a></div>
      <p class="warn" role="alert"></p><div id="tb"></div></div>`;
    $("#sort").value = sort;
    $("#find").oninput = e => { find = e.target.value; table(); };
    $("#sort").onchange = e => { sort = e.target.value; table(); };
    $("#re").onclick = e => { e.target.disabled = true; load().finally(() => e.target.disabled = false); };
    table();
  }

  function table() {
    const q = find.replace(/\s/g, "");
    const rows = students.filter(s => (s.sid + s.name).includes(q)).sort((a, b) => (sort === "low" ? a.done - b.done : sort === "high" ? b.done - a.done : 0) || a.sid.localeCompare(b.sid, "ko", { numeric: true }));
    $("#tb").innerHTML = rows.length ? `<div class="scroll"><table class="stu"><thead><tr><th>학번</th><th>이름</th><th>공부한 곳</th><th>단원별 (1~${UNITS.length})</th><th>평균 점수</th><th>마지막으로 푼 때</th></tr></thead><tbody>
      ${rows.map(s => `<tr data-k="${esc(s.sid + "|" + s.name)}"><td>${esc(s.sid)}</td><td><button>${esc(s.name)}</button></td><td class="done">${upto(s)}</td><td>${dots(s)}</td><td>${s.avg.toFixed(1)} / 10</td><td>${day(s.last)}</td></tr>`).join("")}</tbody></table></div>
      <div class="key"><span><span class="dots"><i class="full">1</i></span>OX와 단답형 모두 끝냄</span><span><span class="dots"><i class="half">2</i></span>하나만 풂</span><span><span class="dots"><i>3</i></span>아직 안 풂</span><span>학생 ${rows.length}명, ${day(loaded)} 기준</span></div>`
      : `<p class="lead">${students.length ? "찾는 학생이 없어요." : "아직 퀴즈를 푼 학생이 없어요. 학생이 OX나 단답형 하나를 끝까지 풀면 여기에 나와요."}</p>`;
    $("#tb").querySelectorAll("tr[data-k]").forEach(tr => tr.onclick = () => location.hash = encodeURIComponent(tr.dataset.k));
  }

  function detail(s) {
    const cell = (u, m) => {
      const t = s.tries[u.id + m]; if (!t) return "–";
      const last = t[t.length - 1], best = Math.max(...t.map(r => r.score));
      const wrong = last.wrong.map(n => u[m][n - 1]).filter(Boolean);
      return `<b>${best}</b> / ${last.total}${t.length > 1 ? ` <span class="muted">(${t.length}번 풂: ${t.map(r => r.score).join(", ")})</span>` : ""}
        ${wrong.length ? `<details><summary>${t.length > 1 ? "마지막에 " : ""}틀린 문제 ${wrong.length}개</summary><ul>${wrong.map(q => `<li>${esc(q.q)} <span class="muted">정답: ${m === "ox" ? (q.a ? "O" : "X") : esc(q.a[0])}</span></li>`).join("")}</ul></details>` : ""}
        ${last.self.length ? `<details><summary>학생이 직접 맞음 처리 ${last.self.length}개</summary><ul>${last.self.map(([n, a]) => `<li>쓴 답: ${esc(a)} <span class="muted">정답: ${esc(u[m][n - 1]?.a[0])}</span></li>`).join("")}</ul></details>` : ""}`;
    };
    view.innerHTML = `<div class="wrap"><a class="back" href="#">← 전체 학생</a><h1>${esc(s.name)} <small class="muted">${esc(s.sid)}</small></h1>
      <p class="lead"><b>${upto(s)}</b>, 평균 ${s.avg.toFixed(1)}점, 마지막으로 푼 때 ${day(s.last)}</p>
      <div class="scroll" style="margin-top:22px"><table class="detail"><thead><tr><th>단원</th><th>OX 최고 점수</th><th>단답형 최고 점수</th></tr></thead><tbody>
      ${s.units.filter(x => x.ox != null || x.sa != null).map(({ u }) => `<tr><td>${UNITS.indexOf(u) + 1}. ${esc(u.title)}</td><td>${cell(u, "ox")}</td><td>${cell(u, "sa")}</td></tr>`).join("")}</tbody></table></div></div>`;
    scrollTo(0, 0);
  }

  const route = () => {
    if (!loaded) return code ? (gate(), load()) : gate();
    let k = ""; try { k = decodeURIComponent(location.hash.slice(1)); } catch { }
    const s = students.find(x => x.sid + "|" + x.name === k); s ? detail(s) : list();
  };
  addEventListener("hashchange", route); route();
})();
