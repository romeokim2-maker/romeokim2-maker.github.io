/* 퀴즈 화면 코드. 문제는 questions.js 에서 고치세요. */
(() => {
  const $ = s => document.querySelector(s), view = $("#view"), paper = $("#paper");
  const esc = v => String(v ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const NAME = { ox: "OX 퀴즈", sa: "단답형" };

  /* 기록은 이 기기의 브라우저에만 저장됩니다. best: 최고 점수, wrong: 틀린 문제 번호 */
  const KEY = "semicon-quiz-1";
  let rec = {};
  try { rec = JSON.parse(localStorage.getItem(KEY)) || {}; } catch { }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(rec)); } catch { } };
  const get = (u, m) => rec[u.id + m] || { best: null, wrong: [] };

  /* 단답형 채점: 띄어쓰기, 대소문자, 붙임표, 괄호 속 풀이는 달라도 맞게 처리 */
  const norm = s => s.normalize("NFC").toLowerCase().replace(/[\s\-–—_·.,'’‘"“”\/()[\]]/g, "").replace(/₂/g, "2").replace(/₃/g, "3");
  const variants = s => {
    const inside = [...s.matchAll(/[(\[]([^)\]]*)[)\]]/g)].map(m => m[1]);
    const base = [s, s.replace(/[(\[][^)\]]*[)\]]/g, ""), ...inside].map(norm).filter(Boolean);
    return base.flatMap(v => [v, v.replace(/(입니다|이다|이에요|예요)$/, "")]).flatMap(v => [v, v.length > 3 ? v.replace(/(공정|방식|현상|기술|업체)$/, "") : v]).filter(Boolean);
  };
  const isRight = (q, text) => { const ok = new Set(q.a.flatMap(variants)); return variants(text).some(v => ok.has(v)); };

  const CHO = "ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ";
  const hint = a => [...a].map(c => {
    const n = c.charCodeAt(0) - 0xAC00;
    return n >= 0 && n < 11172 ? CHO[Math.floor(n / 588)] : /[a-z0-9]/i.test(c) ? "○" : c;
  }).join("").replace(/^○/, () => a[0]);

  const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const show = html => { view.innerHTML = html; scrollTo(0, 0); };

  function home() {
    const books = [...new Set(UNITS.map(u => u.book))];
    const sc = (u, m) => { const b = get(u, m).best, n = u[m].length; return `<span>${m === "ox" ? "OX" : "단답"} <b class="${b === n ? "full" : ""}">${b ?? "–"}</b>/${n}</span>`; };
    show(`<div class="wrap"><h1>반도체 단원별 퀴즈</h1>
      <p class="lead">교과서에서 공부한 단원을 골라 OX와 단답형 문제를 풀어 보세요. 점수는 이 기기에만 저장돼요.</p>
      ${books.map(b => { const us = UNITS.filter(u => u.book === b);
        return `<section class="book"><h2>${esc(b)}</h2>${[...new Set(us.map(u => u.part))].map(p => `<h3 class="part">${esc(p)}</h3><div class="units">
          ${us.filter(u => u.part === p).map(u => `<a class="unit" href="#${u.id}"><h3>${esc(u.title)}</h3><span class="pg">교과서 ${u.from}~${u.to}쪽</span><div class="score">${sc(u, "ox")}${sc(u, "sa")}</div></a>`).join("")}</div>`).join("")}</section>`; }).join("")}
    </div>`);
  }

  function unit(u) {
    const btn = m => { const r = get(u, m); return `<button class="mode" data-m="${m}"><strong>${NAME[m]}</strong><span>${u[m].length}문제${r.best != null ? `, 최고 ${r.best}점` : ""}</span></button>`; };
    const wr = ["ox", "sa"].filter(m => get(u, m).wrong.length);
    show(`<div class="wrap narrow"><a class="back" href="#">← 단원 고르기</a>
      <h1>${esc(u.title)}</h1><p class="lead">${esc(u.book)} ${esc(u.part)}, 교과서 ${u.from}~${u.to}쪽</p>
      <div class="modes">${btn("ox")}${btn("sa")}</div>
      ${wr.length ? `<div class="row">${wr.map(m => `<button class="btn" data-w="${m}">틀린 ${m === "ox" ? "OX" : "단답형"} ${get(u, m).wrong.length}문제 다시 풀기</button>`).join("")}</div>` : ""}
      <div class="row"><button class="btn text" data-p="q">문제지 인쇄</button><button class="btn text" data-p="k">정답지 인쇄</button></div></div>`);
    view.querySelectorAll("[data-m]").forEach(b => b.onclick = () => play(u, b.dataset.m, u[b.dataset.m].map((_, i) => i), true));
    view.querySelectorAll("[data-w]").forEach(b => b.onclick = () => play(u, b.dataset.w, get(u, b.dataset.w).wrong, false));
    view.querySelectorAll("[data-p]").forEach(b => b.onclick = () => print_(u, b.dataset.p === "k"));
  }

  /* full: 단원 전체를 푸는 중이면 최고 점수에 반영 */
  function play(u, m, ids, full) {
    const order = shuffle(ids), res = [];
    let k = 0;
    const step = () => {
      const q = u[m][order[k]];
      show(`<div class="wrap narrow"><button class="btn text" id="quit">← 그만두기</button>
        <div class="prog"><span>${k + 1} / ${order.length}</span><div class="bar"><i style="width:${k / order.length * 100}%"></i></div><span>맞음 ${res.filter(r => r.ok).length}</span></div>
        <p class="q">${esc(q.q)}</p>
        ${m === "ox" ? `<div class="oxs"><button class="ox o" data-v="1" aria-label="맞다 O">O</button><button class="ox x" data-v="0" aria-label="틀리다 X">X</button></div>`
          : `<form class="ans"><input aria-label="답" placeholder="답을 쓰세요" autocomplete="off" autocapitalize="off" spellcheck="false"><button class="btn main">확인</button></form>
             <div class="row" style="margin-top:8px" id="help"><button class="btn text" id="hint">초성 힌트</button><button class="btn text" id="skip">모르겠어요</button></div><p class="hint" id="h" hidden></p>`}
        <div id="fb" aria-live="polite"></div></div>`);
      $("#quit").onclick = () => unit(u);
      if (m === "ox") view.querySelectorAll(".ox").forEach(b => b.onclick = () => {
        const v = b.dataset.v === "1";
        view.querySelectorAll(".ox").forEach(x => { x.disabled = true; if ((x.dataset.v === "1") === q.a) x.classList.add("right"); });
        if (v !== q.a) b.classList.add("wrong");
        done(q, v === q.a, v ? "O" : "X");
      });
      else {
        const inp = $(".ans input"); inp.focus();
        const end = (ok, t) => { inp.disabled = true; $(".ans button").disabled = true; $("#help").remove(); done(q, ok, t); };
        $(".ans").onsubmit = e => { e.preventDefault(); const t = inp.value.trim(); if (t && !inp.disabled) end(isRight(q, t), t); };
        $("#hint").onclick = () => { $("#h").hidden = false; $("#h").textContent = hint(q.a[0]); inp.focus(); };
        $("#skip").onclick = () => end(false, "");
      }
    };
    const done = (q, ok, mine) => {
      const r = { i: order[k], ok, mine }; res.push(r);
      const last = k + 1 === order.length;
      const draw = () => {
        $("#fb").innerHTML = `<div class="fb ${r.ok ? "ok" : "no"}"><h3>${r.ok ? "맞았어요" : m === "ox" ? `정답은 ${q.a ? "O" : "X"}예요` : `정답: ${esc(q.a[0])}`}</h3>
          ${r.ok && m === "sa" ? `<p>대표 정답: ${esc(q.a[0])}</p>` : ""}${q.e ? `<p>${esc(q.e)}</p>` : ""}<p class="pg">교과서 ${q.p}쪽</p></div>
          <div class="row"><button class="btn main" id="next">${last ? "결과 보기" : "다음 문제"}</button>${!r.ok && m === "sa" && mine ? `<button class="btn text" id="mine">같은 뜻으로 썼어요 (맞음 처리)</button>` : ""}</div>`;
        $("#next").onclick = () => { k++; last ? result() : step(); };
        if ($("#mine")) $("#mine").onclick = () => { r.ok = true; draw(); };
        $("#next").focus({ preventScroll: true }); $("#next").scrollIntoView({ block: "nearest" });
      };
      draw();
    };
    const result = () => {
      const n = res.filter(r => r.ok).length, bad = res.filter(r => !r.ok), old = get(u, m);
      const wrong = full ? bad.map(r => r.i) : old.wrong.filter(i => !res.some(r => r.i === i && r.ok));
      rec[u.id + m] = { best: full ? Math.max(old.best ?? 0, n) : old.best, wrong }; save();
      const other = m === "ox" ? "sa" : "ox", nx = UNITS[UNITS.indexOf(u) + 1];
      show(`<div class="wrap narrow"><h1>${esc(u.title)} ${NAME[m]}</h1><p class="big">${n}<small> / ${res.length}</small></p>
        <p class="lead">${bad.length ? "틀린 문제의 쪽수를 교과서에서 다시 찾아보세요." : "모두 맞았어요!"}</p>
        <div class="row">${bad.length ? `<button class="btn main" id="again">틀린 ${bad.length}문제 다시 풀기</button>` : ""}<button class="btn" id="other">${NAME[other]} 풀기</button>
          ${nx ? `<a class="btn" href="#${nx.id}">다음 단원: ${esc(nx.title)}</a>` : ""}<a class="btn text" href="#">단원 고르기</a></div>
        ${bad.length ? `<ul class="wrongs">${bad.map(r => { const q = u[m][r.i]; return `<li><strong>${esc(q.q)}</strong><p>정답: ${m === "ox" ? (q.a ? "O" : "X") : esc(q.a[0])}${r.mine ? ` <span class="muted">(내 답: ${esc(r.mine)})</span>` : ""}</p>${q.e ? `<p class="muted">${esc(q.e)}</p>` : ""}<p class="muted">교과서 ${q.p}쪽</p></li>`; }).join("")}</ul>` : ""}</div>`);
      if ($("#again")) $("#again").onclick = () => play(u, m, bad.map(r => r.i), false);
      $("#other").onclick = () => play(u, other, u[other].map((_, i) => i), true);
    };
    step();
  }

  function print_(u, key) {
    const li = (q, m) => key
      ? `<li><b>${m === "ox" ? (q.a ? "O" : "X") : esc(q.a[0])}</b> <small>${q.e ? esc(q.e) + " " : ""}(${q.p}쪽)</small></li>`
      : `<li><div class="l"><span>${esc(q.q)}</span><span>${m === "ox" ? "(　　)" : "(　　　　　　　　　　)"}</span></div></li>`;
    paper.className = key ? "key" : "";
    paper.innerHTML = `<h1>${esc(u.title)}${key ? " 정답" : ""}</h1><div class="who"><span>${esc(u.book)} ${esc(u.part)} (${u.from}~${u.to}쪽)</span>${key ? "" : "<span>학번 __________ 이름 ____________</span>"}</div>
      <h2>1. OX 문제${key ? "" : " (맞으면 O, 틀리면 X)"}</h2><ol>${u.ox.map(q => li(q, "ox")).join("")}</ol>
      <h2>2. 단답형${key ? "" : " (알맞은 용어를 쓰세요)"}</h2><ol>${u.sa.map(q => li(q, "sa")).join("")}</ol>`;
    print();
  }

  /* 키보드: OX 문제에서 O, X 키 */
  addEventListener("keydown", e => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const v = { KeyO: "1", KeyX: "0" }[e.code], b = v && view.querySelector(`.ox[data-v="${v}"]:enabled`);
    if (b) b.click();
  });
  const route = () => { const u = UNITS.find(x => "#" + x.id === location.hash); u ? unit(u) : home(); };
  addEventListener("hashchange", route); route();
})();
